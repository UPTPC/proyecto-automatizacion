import type { Client } from '@libsql/client';
import type { ActivityType, OlympiadTeam, SyncReport } from '../shared/types.js';
import { fetchRepoBranches, fetchRepoCommits } from './github.js';
import { mapTeamRow } from './mappers.js';

interface InsertLogInput {
  teamId: number;
  githubUsername: string;
  activityType: ActivityType;
  refName: string;
  summary: string;
  externalId: string;
  recordedAt?: string;
}

export async function insertActivityLogIdempotent(
  client: Client,
  entry: InsertLogInput
): Promise<boolean> {
  const result = await client.execute({
    sql: `INSERT OR IGNORE INTO olympiad_activity_logs
            (team_id, github_username, activity_type, ref_name, summary, external_id, recorded_at)
          VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, datetime('now')))`,
    args: [
      entry.teamId,
      entry.githubUsername.slice(0, 80),
      entry.activityType,
      entry.refName.slice(0, 120),
      entry.summary.slice(0, 240),
      entry.externalId,
      entry.recordedAt ?? null,
    ],
  });
  return Number(result.rowsAffected ?? 0) > 0;
}

/**
 * Syncs branches, commits, and merges of one participating team repository into Turso.
 */
export async function syncSingleTeam(
  client: Client,
  team: OlympiadTeam,
  githubToken?: string
): Promise<number> {
  let insertedCount = 0;

  const branches = await fetchRepoBranches(team.githubRepo, githubToken);
  const ownerFallback = team.members[0]?.github || team.teamSlug;

  for (const branch of branches) {
    const added = await insertActivityLogIdempotent(client, {
      teamId: team.id,
      githubUsername: ownerFallback,
      activityType: 'BRANCH',
      refName: branch.name,
      summary: `Rama activa: ${branch.name}`,
      externalId: `branch:${branch.name}`,
    });
    if (added) insertedCount++;
  }

  // Prioritize main, avance, produccion, plus up to 4 additional branches
  const priority = ['main', 'avance', 'produccion'];
  const orderedBranches = [
    ...branches.filter((b) => priority.includes(b.name)),
    ...branches.filter((b) => !priority.includes(b.name)).slice(0, 4),
  ];

  const seenCommitShas = new Set<string>();
  for (const branch of orderedBranches) {
    const commits = await fetchRepoCommits(team.githubRepo, branch.name, githubToken);
    for (const commit of commits) {
      if (seenCommitShas.has(`${branch.name}:${commit.sha}`)) continue;
      seenCommitShas.add(`${branch.name}:${commit.sha}`);

      const activityType: ActivityType = commit.isMerge ? 'MERGE' : 'COMMIT';
      const added = await insertActivityLogIdempotent(client, {
        teamId: team.id,
        githubUsername: commit.authorUsername,
        activityType,
        refName: branch.name,
        summary: commit.message,
        externalId: `${activityType.toLowerCase()}:${branch.name}:${commit.sha}`,
        recordedAt: commit.date,
      });
      if (added) insertedCount++;
    }
  }

  await client.execute({
    sql: `UPDATE olympiad_teams SET last_synced_at = datetime('now') WHERE id = ?`,
    args: [team.id],
  });

  return insertedCount;
}

export async function syncTeamsForOlympiad(
  client: Client,
  olympiadId: number,
  teamId?: number,
  githubToken?: string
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
      const added = await syncSingleTeam(client, team, githubToken);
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
 * Processes GitHub `push` or `create` webhook events for registered olympiad repos.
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
      refName: payload.ref,
      summary: `Rama creada: ${payload.ref}`,
      externalId: `branch:${payload.ref}`,
    });
    if (added) newLogs++;
  } else if (eventName === 'push' && typeof payload.ref === 'string') {
    const branchName = payload.ref.replace(/^refs\/heads\//, '');
    const addedBranch = await insertActivityLogIdempotent(client, {
      teamId,
      githubUsername: fallbackUser,
      activityType: 'BRANCH',
      refName: branchName,
      summary: `Rama activa: ${branchName}`,
      externalId: `branch:${branchName}`,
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
