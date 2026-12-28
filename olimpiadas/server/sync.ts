import type { Client } from '@libsql/client';
import type { ActivitySubtype, ActivityType, OlympiadTeam, SyncReport } from '../shared/types.js';
import {
  fetchRepoBranches,
  fetchRepoCommits,
  getGitHubPagesStatus,
  getGitHubRepoHomepage,
  type GitHubTokenInput,
} from './github.js';
import { mapTeamRow } from './mappers.js';

interface InsertLogInput {
  teamId: number;
  githubUsername: string;
  activityType: ActivityType;
  eventSubtype?: ActivitySubtype;
  refName: string;
  summary: string;
  externalId: string;
  recordedAt?: string;
}

export async function insertActivityLogIdempotent(
  client: Client,
  entry: InsertLogInput
): Promise<boolean> {
  const subtype: ActivitySubtype =
    entry.eventSubtype ?? (entry.activityType === 'BRANCH' ? 'CREATED' : entry.activityType);

  const result = await client.execute({
    sql: `INSERT OR IGNORE INTO olympiad_activity_logs
            (team_id, github_username, activity_type, event_subtype, ref_name, summary, external_id, recorded_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, COALESCE(?, datetime('now')))`,
    args: [
      entry.teamId,
      entry.githubUsername.slice(0, 80),
      entry.activityType,
      subtype,
      entry.refName.slice(0, 120),
      entry.summary.slice(0, 240),
      entry.externalId,
      entry.recordedAt ?? null,
    ],
  });
  return Number(result.rowsAffected ?? 0) > 0;
}

export type DeployUrlLivenessChecker = (url: string) => Promise<boolean>;

/**
 * Checks whether a registered Vercel/custom deployment URL is still live.
 * Returns `false` only when the remote host definitively reports the deployment
 * no longer exists (HTTP 404/410 or Vercel's `DEPLOYMENT_NOT_FOUND` / `NOT_FOUND`).
 */
export async function isDeployUrlAlive(url: string): Promise<boolean> {
  const probe = async (method: 'HEAD' | 'GET'): Promise<Response> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    try {
      return await fetch(url, {
        method,
        redirect: 'follow',
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    let res = await probe('HEAD');
    if (res.status === 405) {
      res = await probe('GET');
    }
    const vercelErr = (res.headers.get('x-vercel-error') ?? '').toUpperCase();
    if (vercelErr === 'DEPLOYMENT_NOT_FOUND' || vercelErr === 'NOT_FOUND') {
      return false;
    }
    if (res.status === 404 || res.status === 410) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

/**
 * Syncs branches (created, updated, deleted), commits, and merges of one participating team repository into Turso.
 */
export async function syncSingleTeam(
  client: Client,
  team: OlympiadTeam,
  githubToken?: GitHubTokenInput,
  options?: { checkDeployUrl?: DeployUrlLivenessChecker }
): Promise<number> {
  let insertedCount = 0;

  const branches = await fetchRepoBranches(team.githubRepo, githubToken);
  const ownerFallback = team.members[0]?.github || team.teamSlug;

  // Read existing branch lifecycle history to detect updates, recreations, and deletions
  const existingBranchLogs = await client.execute({
    sql: `SELECT ref_name, event_subtype, external_id
          FROM olympiad_activity_logs
          WHERE team_id = ? AND activity_type = 'BRANCH'
          ORDER BY recorded_at ASC, id ASC`,
    args: [team.id],
  });

  const branchState = new Map<string, { lastSubtype: string; hasInit: boolean; deleteCount: number }>();
  for (const row of existingBranchLogs.rows) {
    const refName = String(row.ref_name);
    const subtype = String(row.event_subtype || 'CREATED');
    const prev = branchState.get(refName) ?? { lastSubtype: '', hasInit: false, deleteCount: 0 };
    prev.lastSubtype = subtype;
    prev.hasInit = true;
    if (subtype === 'DELETED') prev.deleteCount++;
    branchState.set(refName, prev);
  }

  // Prioritize main, avance, produccion, plus up to 6 additional branches
  const priority = ['main', 'avance', 'produccion'];
  const orderedBranches = [
    ...branches.filter((b) => priority.includes(b.name)),
    ...branches.filter((b) => !priority.includes(b.name)).slice(0, 6),
  ];

  const liveNames = new Set(branches.map((b) => b.name));
  const branchHeadInfo = new Map<string, { author: string; date: string }>();

  const seenCommitShas = new Set<string>();
  for (const branch of orderedBranches) {
    const commits = await fetchRepoCommits(team.githubRepo, branch.name, githubToken);
    if (commits[0]) {
      branchHeadInfo.set(branch.name, {
        author: commits[0].authorUsername,
        date: commits[0].date,
      });
    }
    for (const commit of commits) {
      if (seenCommitShas.has(`${branch.name}:${commit.sha}`)) continue;
      seenCommitShas.add(`${branch.name}:${commit.sha}`);

      const activityType: ActivityType = commit.isMerge ? 'MERGE' : 'COMMIT';
      const added = await insertActivityLogIdempotent(client, {
        teamId: team.id,
        githubUsername: commit.authorUsername,
        activityType,
        eventSubtype: activityType,
        refName: branch.name,
        summary: commit.message,
        externalId: `${activityType.toLowerCase()}:${branch.name}:${commit.sha}`,
        recordedAt: commit.date,
      });
      if (added) insertedCount++;
    }
  }

  for (const branch of branches) {
    const head = branchHeadInfo.get(branch.name);
    const actor = head?.author || ownerFallback;
    const shortSha = branch.headSha ? branch.headSha.slice(0, 7) : '';
    const existing = branchState.get(branch.name);

    if (!existing || existing.lastSubtype === 'DELETED') {
      const extId = existing
        ? `branch-recreate:${branch.name}:${branch.headSha || existing.deleteCount}`
        : `branch:${branch.name}`;
      const added = await insertActivityLogIdempotent(client, {
        teamId: team.id,
        githubUsername: actor,
        activityType: 'BRANCH',
        eventSubtype: 'CREATED',
        refName: branch.name,
        summary: shortSha ? `Rama creada: ${branch.name} (${shortSha})` : `Rama creada: ${branch.name}`,
        externalId: extId,
        recordedAt: head?.date,
      });
      if (added) insertedCount++;
    } else if (branch.headSha) {
      const addedUpdate = await insertActivityLogIdempotent(client, {
        teamId: team.id,
        githubUsername: actor,
        activityType: 'BRANCH',
        eventSubtype: 'UPDATED',
        refName: branch.name,
        summary: `Rama actualizada: ${branch.name} (${shortSha})`,
        externalId: `branch-upd:${branch.name}:${branch.headSha}`,
        recordedAt: head?.date,
      });
      if (addedUpdate) insertedCount++;
    }
  }

  // Detect branches previously tracked in Turso that were deleted on GitHub
  for (const [refName, st] of branchState.entries()) {
    if (!liveNames.has(refName) && st.lastSubtype !== 'DELETED') {
      const addedDel = await insertActivityLogIdempotent(client, {
        teamId: team.id,
        githubUsername: ownerFallback,
        activityType: 'BRANCH',
        eventSubtype: 'DELETED',
        refName,
        summary: `Rama eliminada: ${refName}`,
        externalId: `branch-del:${refName}:${st.deleteCount + 1}`,
      });
      if (addedDel) insertedCount++;
    }
  }

  const [pagesInfo, repoHomepage] = githubToken
    ? await Promise.all([
        getGitHubPagesStatus(team.githubRepo, githubToken).catch(() => null),
        getGitHubRepoHomepage(team.githubRepo, githubToken).catch(() => null),
      ])
    : [null, null];

  const checkDeployUrl = options?.checkDeployUrl ?? isDeployUrlAlive;
  const effectivePagesUrl =
    pagesInfo && !pagesInfo.warning
      ? pagesInfo.enabled && pagesInfo.htmlUrl
        ? pagesInfo.htmlUrl
        : null
      : team.githubPagesUrl;

  const normalizeComparable = (u: string | null | undefined): string =>
    (u ?? '').trim().replace(/\/+$/, '').toLowerCase();

  let shouldUpdateVercel = false;
  let nextVercelUrl: string | null = team.vercelUrl;

  if (
    repoHomepage &&
    normalizeComparable(repoHomepage) !== normalizeComparable(effectivePagesUrl)
  ) {
    const alive = await checkDeployUrl(repoHomepage).catch(() => true);
    if (alive) {
      const targetComparable = normalizeComparable(repoHomepage);
      const otherTeams = await client.execute({
        sql: `SELECT vercel_url FROM olympiad_teams
              WHERE olympiad_id = ? AND id != ? AND vercel_url IS NOT NULL`,
        args: [team.olympiadId, team.id],
      });
      const hasConflict = otherTeams.rows.some(
        (r) => normalizeComparable(String(r.vercel_url ?? '')) === targetComparable
      );
      if (!hasConflict && normalizeComparable(team.vercelUrl) !== targetComparable) {
        nextVercelUrl = repoHomepage;
        shouldUpdateVercel = true;
      }
    } else if (team.vercelUrl && normalizeComparable(team.vercelUrl) === normalizeComparable(repoHomepage)) {
      nextVercelUrl = null;
      shouldUpdateVercel = true;
    }
  } else if (team.vercelUrl) {
    const alive = await checkDeployUrl(team.vercelUrl).catch(() => true);
    if (!alive) {
      nextVercelUrl = null;
      shouldUpdateVercel = true;
    }
  }

  const setClauses = ["last_synced_at = datetime('now')"];
  const updateArgs: Array<string | number | null> = [];
  if (pagesInfo && !pagesInfo.warning) {
    setClauses.push('github_pages_url = ?');
    updateArgs.push(effectivePagesUrl);
  }
  if (shouldUpdateVercel) {
    setClauses.push('vercel_url = ?');
    updateArgs.push(nextVercelUrl);
  }
  updateArgs.push(team.id);

  await client.execute({
    sql: `UPDATE olympiad_teams SET ${setClauses.join(', ')} WHERE id = ?`,
    args: updateArgs,
  });

  return insertedCount;
}

export async function syncTeamsForOlympiad(
  client: Client,
  olympiadId: number,
  teamId?: number,
  githubToken?: GitHubTokenInput,
  options?: { checkDeployUrl?: DeployUrlLivenessChecker }
): Promise<SyncReport> {
  const query = teamId
    ? {
        sql: 'SELECT * FROM olympiad_teams WHERE olympiad_id = ? AND id = ?',
        args: [olympiadId, teamId],
      }
    : {
        sql: 'SELECT * FROM olympiad_teams WHERE olympiad_id = ? ORDER BY created_at DESC',
        args: [olympiadId],
      };

  const rows = await client.execute(query);
  const teams = rows.rows.map(mapTeamRow);

  let syncedTeams = 0;
  let newLogs = 0;
  const errors: SyncReport['errors'] = [];

  for (const team of teams) {
    try {
      const added = await syncSingleTeam(client, team, githubToken, options);
      syncedTeams++;
      newLogs += added;
    } catch (err) {
      errors.push({
        teamId: team.id,
        githubRepo: team.githubRepo,
        message: err instanceof Error ? err.message : 'Error desconocido de sincronización',
      });
    }
  }

  return { syncedTeams, newLogs, errors };
}

/**
 * Processes GitHub `push`, `create`, or `delete` webhook events for registered olympiad repos.
 */
export async function handleGitHubWebhookEvent(
  client: Client,
  eventName: string,
  payload: Record<string, unknown>
): Promise<{ processed: boolean; newLogs: number }> {
  const repoObj = payload.repository as Record<string, unknown> | undefined;
  const repoName = typeof repoObj?.name === 'string' ? repoObj.name : '';
  if (!repoName) return { processed: false, newLogs: 0 };

  const teamRes = await client.execute({
    sql: 'SELECT id FROM olympiad_teams WHERE LOWER(github_repo) = LOWER(?) LIMIT 1',
    args: [repoName],
  });
  const teamRow = teamRes.rows[0];
  if (!teamRow) return { processed: false, newLogs: 0 };

  const teamId = Number(teamRow.id);
  const sender = (payload.sender as Record<string, unknown> | undefined)?.login;
  const fallbackUser = typeof sender === 'string' ? sender : 'github-webhook';
  let newLogs = 0;

  if (eventName === 'create' && payload.ref_type === 'branch' && typeof payload.ref === 'string') {
    const added = await insertActivityLogIdempotent(client, {
      teamId,
      githubUsername: fallbackUser,
      activityType: 'BRANCH',
      eventSubtype: 'CREATED',
      refName: payload.ref,
      summary: `Rama creada: ${payload.ref}`,
      externalId: `branch:${payload.ref}`,
    });
    if (added) newLogs++;
  } else if (eventName === 'delete' && payload.ref_type === 'branch' && typeof payload.ref === 'string') {
    const added = await insertActivityLogIdempotent(client, {
      teamId,
      githubUsername: fallbackUser,
      activityType: 'BRANCH',
      eventSubtype: 'DELETED',
      refName: payload.ref,
      summary: `Rama eliminada: ${payload.ref}`,
      externalId: `branch-del:${payload.ref}:${Date.now()}`,
    });
    if (added) newLogs++;
  } else if (eventName === 'push' && typeof payload.ref === 'string') {
    const branchName = payload.ref.replace(/^refs\/heads\//, '');
    const afterSha = typeof payload.after === 'string' ? payload.after : '';
    const isDeleted = payload.deleted === true;
    const isCreated = payload.created === true;

    const branchSubtype: ActivitySubtype = isDeleted ? 'DELETED' : isCreated ? 'CREATED' : 'UPDATED';
    const branchExternalId = isDeleted
      ? `branch-del:${branchName}:${Date.now()}`
      : isCreated
        ? `branch:${branchName}`
        : `branch-upd:${branchName}:${afterSha || Date.now()}`;
    const branchSummary = isDeleted
      ? `Rama eliminada: ${branchName}`
      : isCreated
        ? `Rama creada: ${branchName}`
        : `Rama actualizada: ${branchName}`;

    const addedBranch = await insertActivityLogIdempotent(client, {
      teamId,
      githubUsername: fallbackUser,
      activityType: 'BRANCH',
      eventSubtype: branchSubtype,
      refName: branchName,
      summary: branchSummary,
      externalId: branchExternalId,
    });
    if (addedBranch) newLogs++;

    const commits = Array.isArray(payload.commits) ? payload.commits : [];
    for (const c of commits) {
      if (!c || typeof c !== 'object') continue;
      const rec = c as Record<string, unknown>;
      const sha = typeof rec.id === 'string' ? rec.id : '';
      const msg = typeof rec.message === 'string' ? rec.message.split('\n')[0] || 'Commit' : 'Commit';
      const authorObj = rec.author as Record<string, unknown> | undefined;
      const username =
        (typeof authorObj?.username === 'string' && authorObj.username) ||
        (typeof authorObj?.name === 'string' && authorObj.name) ||
        fallbackUser;
      const isMerge = /^Merge (pull request|branch|remote-tracking)/i.test(msg);
      const activityType: ActivityType = isMerge ? 'MERGE' : 'COMMIT';
      const timestamp = typeof rec.timestamp === 'string' ? rec.timestamp : undefined;

      if (sha) {
        const added = await insertActivityLogIdempotent(client, {
          teamId,
          githubUsername: username,
          activityType,
          eventSubtype: activityType,
          refName: branchName,
          summary: msg,
          externalId: `${activityType.toLowerCase()}:${branchName}:${sha}`,
          recordedAt: timestamp,
        });
        if (added) newLogs++;
      }
    }
  }

  await client.execute({
    sql: `UPDATE olympiad_teams SET last_synced_at = datetime('now') WHERE id = ?`,
    args: [teamId],
  });

  return { processed: true, newLogs };
}
