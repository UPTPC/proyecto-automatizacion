import type { CollaboratorInviteResult, GitHubPagesInfo, TeamMember } from '../shared/types.js';
import { GITHUB_ORG, normalizeDeployHttpUrl, normalizeGitHubUsername, slugify } from '../shared/utils.js';
import { HttpError } from './validation.js';

const GITHUB_API_BASE = 'https://api.github.com';

export type GitHubTokenInput = string | readonly (string | undefined)[] | undefined;

export function resolveGitHubTokens(token?: GitHubTokenInput): string[] {
  if (!token) return [];
  if (typeof token === 'string') {
    const clean = token.trim();
    return clean ? [clean] : [];
  }
  const seen = new Set<string>();
  const tokens: string[] = [];
  for (const item of token) {
    const clean = item?.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      tokens.push(clean);
    }
  }
  return tokens;
}

interface GitHubRequestOptions {
  method?: string;
  token?: GitHubTokenInput;
  body?: unknown;
  /** HTTP statuses that trigger retrying with the next fallback token when multiple tokens are supplied. */
  fallbackStatuses?: readonly number[];
}

async function githubFetch(path: string, options: GitHubRequestOptions = {}): Promise<Response> {
  const tokens = resolveGitHubTokens(options.token);
  const fallbackStatuses = options.fallbackStatuses ?? [401, 403];
  const attempts: Array<string | undefined> = tokens.length > 0 ? tokens : [undefined];
  const payload = options.body !== undefined ? JSON.stringify(options.body) : undefined;

  let lastRes: Response | null = null;
  for (let i = 0; i < attempts.length; i++) {
    const activeToken = attempts[i];
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'UPTPC-Olimpiadas-System/1.0',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    if (activeToken) {
      headers.Authorization = `Bearer ${activeToken}`;
    }
    if (payload !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(`${GITHUB_API_BASE}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: payload,
    });
    lastRes = res;

    const hasNextToken = i + 1 < attempts.length;
    if (res.ok || !hasNextToken || !fallbackStatuses.includes(res.status)) {
      return res;
    }
  }

  return lastRes!;
}

async function readGitHubErrorMessage(res: Response): Promise<string> {
  try {
    const json = (await res.json()) as { message?: string; errors?: Array<{ message?: string }> };
    const extra = json.errors?.map((e) => e.message).filter(Boolean).join('; ');
    return [json.message, extra].filter(Boolean).join(' - ') || `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

export interface CreateOrgRepoParams {
  repoName: string;
  description: string;
  topics: string[];
  readmeContent: string;
  members: TeamMember[];
  token: GitHubTokenInput;
  commitMessage?: string;
}

export interface CreateOrgRepoResult {
  repoName: string;
  htmlUrl: string;
  invitationsUrl: string;
  collaborators: CollaboratorInviteResult[];
  readmeCommitted: boolean;
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function getReadmeShaWithRetry(
  repoName: string,
  token: GitHubTokenInput,
  fallbackStatuses: readonly number[] = [401, 403]
): Promise<string | undefined> {
  const encodedRepo = encodeURIComponent(repoName);
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await githubFetch(`/repos/${GITHUB_ORG}/${encodedRepo}/contents/README.md`, {
      token,
      fallbackStatuses,
    });
    if (res.ok) {
      const data = (await res.json()) as { sha?: string };
      return data.sha;
    }
    if (res.status === 404 && attempt < 3) {
      await sleep(500);
      continue;
    }
    return undefined;
  }
  return undefined;
}

/**
 * Provisions a repository in UPTPC org with GPL-3.0 license, topics, README.md, and team push collaborators.
 */
export async function createOlympiadRepository(params: CreateOrgRepoParams): Promise<CreateOrgRepoResult> {
  const { repoName, description, topics, readmeContent, members, token } = params;
  const encodedInitialRepo = encodeURIComponent(repoName);

  // 1. Ensure repo does not already exist in UPTPC
  const existingCheck = await githubFetch(`/repos/${GITHUB_ORG}/${encodedInitialRepo}`, { token });
  if (existingCheck.ok) {
    throw new HttpError(
      409,
      `El repositorio "${GITHUB_ORG}/${repoName}" ya existe en GitHub. Usa otro nombre de equipo o proyecto.`
    );
  }

  // 2. Create repository in UPTPC org with auto_init & GNU GPL v3.0
  const createRes = await githubFetch(`/orgs/${GITHUB_ORG}/repos`, {
    method: 'POST',
    token,
    body: {
      name: repoName,
      description:
        description.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 350) ||
        `Proyecto Institucional UPTPC: ${repoName}`,
      private: false,
      auto_init: true,
      license_template: 'gpl-3.0',
    },
  });

  if (!createRes.ok) {
    const errMsg = await readGitHubErrorMessage(createRes);
    throw new HttpError(502, `No se pudo crear el repositorio en GitHub (${GITHUB_ORG}): ${errMsg}`);
  }

  const createdData = (await createRes.json()) as { html_url?: string; name?: string };
  const finalRepoName = createdData.name || repoName;
  const encodedFinalRepo = encodeURIComponent(finalRepoName);
  const htmlUrl = createdData.html_url || `https://github.com/${GITHUB_ORG}/${finalRepoName}`;

  // 3. Apply sanitized GitHub topics (max 20, lowercase alphanumeric + hyphens)
  const cleanTopics = Array.from(
    new Set(
      topics
        .map((t) => slugify(t, 35))
        .filter((t) => t.length > 0)
    )
  ).slice(0, 20);

  if (cleanTopics.length > 0) {
    await githubFetch(`/repos/${GITHUB_ORG}/${encodedFinalRepo}/topics`, {
      method: 'PUT',
      token,
      fallbackStatuses: [401, 403, 404],
      body: { names: cleanTopics },
    });
  }

  // 4. Write/overwrite README.md on main with the rendered olympiad template
  const existingSha = await getReadmeShaWithRetry(finalRepoName, token);
  const putReadmeRes = await githubFetch(`/repos/${GITHUB_ORG}/${encodedFinalRepo}/contents/README.md`, {
    method: 'PUT',
    token,
    fallbackStatuses: [401, 403, 404],
    body: {
      message: params.commitMessage || 'docs: inicializar README oficial de Olimpiadas UPTPC',
      content: Buffer.from(readmeContent, 'utf8').toString('base64'),
      branch: 'main',
      ...(existingSha ? { sha: existingSha } : {}),
    },
  });

  // 5. Invite each team member as collaborator with push permissions
  const collaborators: CollaboratorInviteResult[] = [];
  for (const member of members) {
    const inviteRes = await githubFetch(
      `/repos/${GITHUB_ORG}/${encodedFinalRepo}/collaborators/${encodeURIComponent(member.github)}`,
      {
        method: 'PUT',
        token,
        fallbackStatuses: [401, 403, 404],
        body: { permission: 'push' },
      }
    );

    if (inviteRes.status === 201) {
      collaborators.push({ username: member.github, status: 'invited' });
    } else if (inviteRes.status === 204) {
      collaborators.push({ username: member.github, status: 'already_collaborator' });
    } else if (inviteRes.status === 404) {
      collaborators.push({
        username: member.github,
        status: 'not_found',
        detail: 'Usuario de GitHub no encontrado',
      });
    } else {
      const msg = await readGitHubErrorMessage(inviteRes);
      collaborators.push({ username: member.github, status: 'error', detail: msg });
    }
  }

  return {
    repoName: finalRepoName,
    htmlUrl,
    invitationsUrl: `${htmlUrl}/invitations`,
    collaborators,
    readmeCommitted: putReadmeRes.ok,
  };
}

export interface CollaboratorRemovalResult {
  username: string;
  status: 'removed' | 'not_found' | 'error';
  detail?: string;
}

/**
 * Syncs repository collaborators when team members are changed:
 * removes push access (and pending invitations) from removed users,
 * and invites newly added users with push permissions.
 */
export async function syncTeamRepositoryCollaborators(
  repoName: string,
  addedUsernames: string[],
  removedUsernames: string[],
  token?: GitHubTokenInput
): Promise<{
  added: CollaboratorInviteResult[];
  removed: CollaboratorRemovalResult[];
}> {
  const added: CollaboratorInviteResult[] = [];
  const removed: CollaboratorRemovalResult[] = [];
  const tokens = resolveGitHubTokens(token);

  if (tokens.length === 0) {
    return {
      added: addedUsernames.map((username) => ({
        username,
        status: 'error',
        detail: 'Sin GITHUB_TOKEN configurado en el servidor.',
      })),
      removed: removedUsernames.map((username) => ({
        username,
        status: 'error',
        detail: 'Sin GITHUB_TOKEN configurado en el servidor.',
      })),
    };
  }

  const encodedRepo = encodeURIComponent(repoName);

  // Fetch pending invitations once if we need to remove anyone
  let pendingInvites: Array<{ id: number; invitee?: { login?: string } }> = [];
  if (removedUsernames.length > 0) {
    const invRes = await githubFetch(`/repos/${GITHUB_ORG}/${encodedRepo}/invitations`, {
      token: tokens,
      fallbackStatuses: [401, 403, 404],
    });
    if (invRes.ok) {
      const data = (await invRes.json()) as Array<{ id: number; invitee?: { login?: string } }>;
      if (Array.isArray(data)) pendingInvites = data;
    }
  }

  for (const username of removedUsernames) {
    const clean = normalizeGitHubUsername(username);
    if (!clean) continue;

    // 1) Revoke pending invitation if present
    const pending = pendingInvites.find(
      (inv) => inv.invitee?.login?.toLowerCase() === clean.toLowerCase()
    );
    let inviteRevoked = false;
    if (pending) {
      const delInvRes = await githubFetch(
        `/repos/${GITHUB_ORG}/${encodedRepo}/invitations/${pending.id}`,
        { method: 'DELETE', token: tokens, fallbackStatuses: [401, 403, 404] }
      );
      if (delInvRes.ok || delInvRes.status === 204) {
        inviteRevoked = true;
      }
    }

    // 2) Remove active collaborator access
    const delRes = await githubFetch(
      `/repos/${GITHUB_ORG}/${encodedRepo}/collaborators/${encodeURIComponent(clean)}`,
      { method: 'DELETE', token: tokens, fallbackStatuses: [401, 403, 404] }
    );

    if (delRes.ok || delRes.status === 204 || inviteRevoked) {
      removed.push({ username: clean, status: 'removed' });
    } else if (delRes.status === 404) {
      removed.push({ username: clean, status: 'not_found', detail: 'No era colaborador activo' });
    } else if (delRes.status === 401 || delRes.status === 403) {
      const msg = await readGitHubErrorMessage(delRes);
      removed.push({
        username: clean,
        status: 'error',
        detail: `Permiso insuficiente en token GitHub del servidor (requiere Administration: Read and write en ${GITHUB_ORG}): ${msg}`,
      });
    } else {
      const msg = await readGitHubErrorMessage(delRes);
      removed.push({ username: clean, status: 'error', detail: msg });
    }
  }

  for (const username of addedUsernames) {
    const clean = normalizeGitHubUsername(username);
    if (!clean) continue;

    const inviteRes = await githubFetch(
      `/repos/${GITHUB_ORG}/${encodedRepo}/collaborators/${encodeURIComponent(clean)}`,
      {
        method: 'PUT',
        token: tokens,
        fallbackStatuses: [401, 403, 404],
        body: { permission: 'push' },
      }
    );

    if (inviteRes.status === 201) {
      added.push({ username: clean, status: 'invited' });
    } else if (inviteRes.status === 204) {
      added.push({ username: clean, status: 'already_collaborator' });
    } else if (inviteRes.status === 404) {
      // Distinguish a non-existent GitHub user from a Fine-Grained PAT lacking repo scope/admin access.
      const userProbe = await githubFetch(`/users/${encodeURIComponent(clean)}`, {
        token: tokens,
        fallbackStatuses: [401, 403],
      }).catch(() => null);
      if (userProbe && userProbe.ok) {
        added.push({
          username: clean,
          status: 'error',
          detail: `El usuario @${clean} existe en GitHub, pero el token del servidor no tiene acceso de Administración sobre ${GITHUB_ORG}/${repoName} (verifica permisos Administration: Read and write y alcance de repositorios en ${GITHUB_ORG}).`,
        });
      } else {
        added.push({
          username: clean,
          status: 'not_found',
          detail: 'Usuario de GitHub no encontrado (verifica que esté escrito exactamente igual)',
        });
      }
    } else if (inviteRes.status === 401 || inviteRes.status === 403) {
      const msg = await readGitHubErrorMessage(inviteRes);
      added.push({
        username: clean,
        status: 'error',
        detail: `Permiso insuficiente en token GitHub del servidor (requiere Administration: Read and write en ${GITHUB_ORG}): ${msg}`,
      });
    } else {
      const msg = await readGitHubErrorMessage(inviteRes);
      added.push({ username: clean, status: 'error', detail: msg });
    }
  }

  return { added, removed };
}

/**
 * Renames a repository inside the UPTPC organization via GitHub REST API.
 */
export async function renameGitHubRepository(
  currentRepoName: string,
  newRepoName: string,
  token?: GitHubTokenInput
): Promise<{ repoName: string; htmlUrl: string }> {
  const tokens = resolveGitHubTokens(token);
  if (tokens.length === 0) {
    throw new HttpError(
      500,
      'Falta configurar GITHUB_TOKEN o GITHUB_TOKEN_OLIMPIADAS en el servidor para renombrar el repositorio en GitHub.'
    );
  }

  const res = await githubFetch(
    `/repos/${GITHUB_ORG}/${encodeURIComponent(currentRepoName)}`,
    {
      method: 'PATCH',
      token: tokens,
      fallbackStatuses: [401, 403, 404],
      body: { name: newRepoName },
    }
  );

  if (!res.ok) {
    const msg = await readGitHubErrorMessage(res);
    if (res.status === 401 || res.status === 403) {
      throw new HttpError(
        403,
        `El token de GitHub del servidor no tiene permiso "Administration (Read and write)" en ${GITHUB_ORG} para renombrar el repositorio (${currentRepoName} → ${newRepoName}): ${msg}`
      );
    }
    if (res.status === 404) {
      throw new HttpError(
        404,
        `No se encontró el repositorio "${GITHUB_ORG}/${currentRepoName}" en GitHub o el token del servidor no tiene acceso sobre él: ${msg}`
      );
    }
    throw new HttpError(
      res.status >= 400 && res.status < 500 ? 409 : 502,
      `No se pudo renombrar el repositorio en GitHub (${currentRepoName} → ${newRepoName}): ${msg}`
    );
  }

  const json = (await res.json()) as { name?: string; html_url?: string };
  const finalName = json.name || newRepoName;
  const htmlUrl = json.html_url || `https://github.com/${GITHUB_ORG}/${finalName}`;
  return { repoName: finalName, htmlUrl };
}

/**
 * Updates README.md on the `main` branch of a GitHub repository.
 */
export async function updateRepositoryReadme(
  repoName: string,
  readmeContent: string,
  commitMessage: string,
  token?: GitHubTokenInput
): Promise<{ updated: boolean; warning?: string }> {
  const tokens = resolveGitHubTokens(token);
  if (tokens.length === 0) {
    return {
      updated: false,
      warning: 'Sin GITHUB_TOKEN configurado para actualizar README.md en GitHub.',
    };
  }

  const encodedRepo = encodeURIComponent(repoName);
  const fetchCurrentSha = async (): Promise<string | undefined> => {
    const getRes = await githubFetch(
      `/repos/${GITHUB_ORG}/${encodedRepo}/contents/README.md?ref=main`,
      { token: tokens, fallbackStatuses: [401, 403, 404] }
    );
    if (getRes.ok) {
      const json = (await getRes.json()) as { sha?: string };
      return json.sha;
    }
    return undefined;
  };

  let existingSha = await fetchCurrentSha();

  const submitPut = (sha?: string) =>
    githubFetch(`/repos/${GITHUB_ORG}/${encodedRepo}/contents/README.md`, {
      method: 'PUT',
      token: tokens,
      fallbackStatuses: [401, 403, 404],
      body: {
        message: commitMessage,
        content: Buffer.from(readmeContent, 'utf8').toString('base64'),
        branch: 'main',
        ...(sha ? { sha } : {}),
      },
    });

  let putRes = await submitPut(existingSha);

  // If GitHub rejected due to stale/missing SHA (e.g. immediately after renaming repo), refresh SHA and retry once.
  if (putRes.status === 409 || putRes.status === 422) {
    const refreshedSha = await fetchCurrentSha();
    if (refreshedSha && refreshedSha !== existingSha) {
      existingSha = refreshedSha;
      putRes = await submitPut(existingSha);
    }
  }

  if (putRes.ok) {
    return { updated: true };
  }

  const msg = await readGitHubErrorMessage(putRes);
  return {
    updated: false,
    warning: `No se pudo actualizar README.md en GitHub (verifica si main está congelada o si el token tiene Contents: Read and write): ${msg}`,
  };
}

export interface GitHubBranchInfo {
  name: string;
  headSha: string;
}

export interface GitHubCommitInfo {
  sha: string;
  message: string;
  authorUsername: string;
  date: string;
  isMerge: boolean;
}

export async function fetchRepoBranches(repoName: string, token?: GitHubTokenInput): Promise<GitHubBranchInfo[]> {
  const res = await githubFetch(`/repos/${GITHUB_ORG}/${encodeURIComponent(repoName)}/branches?per_page=100`, {
    token,
    fallbackStatuses: [401, 403, 404],
  });
  if (!res.ok) {
    const msg = await readGitHubErrorMessage(res);
    throw new Error(`Error leyendo ramas de ${repoName}: ${msg}`);
  }
  const data = (await res.json()) as Array<{ name: string; commit?: { sha?: string } }>;
  return data.map((b) => ({ name: b.name, headSha: b.commit?.sha || '' }));
}

export async function fetchRepoCommits(
  repoName: string,
  branchName: string,
  token?: GitHubTokenInput
): Promise<GitHubCommitInfo[]> {
  const res = await githubFetch(
    `/repos/${GITHUB_ORG}/${encodeURIComponent(repoName)}/commits?sha=${encodeURIComponent(branchName)}&per_page=40`,
    { token, fallbackStatuses: [401, 403, 404] }
  );
  if (res.status === 409) {
    // Empty repository
    return [];
  }
  if (!res.ok) {
    const msg = await readGitHubErrorMessage(res);
    throw new Error(`Error leyendo commits (${branchName}) de ${repoName}: ${msg}`);
  }
  const data = (await res.json()) as Array<{
    sha: string;
    parents?: Array<{ sha: string }>;
    author?: { login?: string } | null;
    commit?: {
      message?: string;
      author?: { name?: string; date?: string };
    };
  }>;

  return data.map((c) => {
    const fullMessage = c.commit?.message || 'Commit sin mensaje';
    const firstLine = fullMessage.split('\n')[0]?.trim() || 'Commit';
    const isMerge =
      (c.parents?.length ?? 0) > 1 || /^Merge (pull request|branch|remote-tracking)/i.test(firstLine);
    return {
      sha: c.sha,
      message: firstLine.slice(0, 200),
      authorUsername: c.author?.login || c.commit?.author?.name || 'desconocido',
      date: c.commit?.author?.date || new Date().toISOString(),
      isMerge,
    };
  });
}

/**
 * Attempts to apply/remove GitHub branch protection on a branch (`main`, `produccion`, etc.)
 * when freezing deliveries or closing an olympiad.
 * Fails gracefully if org plan, permissions, or missing branch disallow branch protection API.
 */
export async function applyGitHubBranchFreeze(
  repoName: string,
  branchName: string,
  freeze: boolean,
  token?: GitHubTokenInput
): Promise<{ applied: boolean; branchMissing?: boolean; warning?: string }> {
  const tokens = resolveGitHubTokens(token);
  if (tokens.length === 0) {
    return { applied: false, warning: 'Estado guardado en Turso; sin GITHUB_TOKEN para proteger rama en GitHub.' };
  }

  const encodedBranch = encodeURIComponent(branchName);
  const path = `/repos/${GITHUB_ORG}/${encodeURIComponent(repoName)}/branches/${encodedBranch}/protection`;
  const res = freeze
    ? await githubFetch(path, {
        method: 'PUT',
        token: tokens,
        body: {
          required_status_checks: null,
          enforce_admins: true,
          required_pull_request_reviews: null,
          restrictions: null,
          lock_branch: true,
        },
      })
    : await githubFetch(path, {
        method: 'DELETE',
        token: tokens,
      });

  if (res.ok || (!freeze && res.status === 404)) {
    return { applied: true };
  }

  if (freeze && res.status === 404) {
    return {
      applied: false,
      branchMissing: true,
      warning: `La rama "${branchName}" no existe en ${repoName}.`,
    };
  }

  const msg = await readGitHubErrorMessage(res);
  return {
    applied: false,
    warning: `Rama "${branchName}" (${repoName}): ${msg}`,
  };
}

/**
 * Convenience wrapper for freezing/unfreezing the `main` branch.
 */
export async function applyGitHubMainFreeze(
  repoName: string,
  freeze: boolean,
  token?: GitHubTokenInput
): Promise<{ applied: boolean; warning?: string }> {
  return applyGitHubBranchFreeze(repoName, 'main', freeze, token);
}

export interface GitHubOAuthUser {
  login: string;
  name: string;
  avatarUrl: string;
  accessToken: string;
  scopes: string[];
}

/**
 * Exchanges GitHub OAuth `code` for access token and resolves the authenticated GitHub user profile.
 */
export async function exchangeOAuthCodeForUser(params: {
  code: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}): Promise<GitHubOAuthUser> {
  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'UPTPC-Olimpiadas-System/1.0',
    },
    body: JSON.stringify({
      client_id: params.clientId,
      client_secret: params.clientSecret,
      code: params.code,
      redirect_uri: params.redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    throw new HttpError(502, `Error intercambiando código OAuth con GitHub (HTTP ${tokenRes.status}).`);
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    scope?: string;
    error?: string;
    error_description?: string;
  };
  if (!tokenData.access_token) {
    throw new HttpError(401, tokenData.error_description || tokenData.error || 'GitHub OAuth no devolvió access_token.');
  }

  const userRes = await githubFetch('/user', { token: tokenData.access_token });
  if (!userRes.ok) {
    throw new HttpError(502, `No se pudo leer el perfil de GitHub (HTTP ${userRes.status}).`);
  }

  const user = (await userRes.json()) as { login?: string; name?: string | null; avatar_url?: string };
  if (!user.login) {
    throw new HttpError(502, 'GitHub no devolvió el nombre de usuario.');
  }

  const rawScopeHeader = userRes.headers.get('x-oauth-scopes') || tokenData.scope || '';
  const scopes = rawScopeHeader
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    login: user.login,
    name: user.name?.trim() || user.login,
    avatarUrl: user.avatar_url || '',
    accessToken: tokenData.access_token,
    scopes,
  };
}

/**
 * Accepts the pending collaborator invitation on `UPTPC/<repoName>` using the user's own OAuth token
 * (requires `public_repo` scope) so the browser can immediately commit files directly to GitHub API.
 */
export async function acceptRepositoryInvitationAsUser(
  repoName: string,
  userOAuthToken: string
): Promise<{ accepted: boolean; warning?: string }> {
  const fullTarget = `${GITHUB_ORG}/${repoName}`.toLowerCase();

  for (let attempt = 0; attempt < 3; attempt++) {
    const listRes = await githubFetch('/user/repository_invitations?per_page=50', {
      token: userOAuthToken,
    });
    if (listRes.ok) {
      const invites = (await listRes.json()) as Array<{
        id: number;
        repository?: { full_name?: string };
      }>;
      const match = invites.find(
        (inv) => (inv.repository?.full_name || '').toLowerCase() === fullTarget
      );
      if (match) {
        const acceptRes = await githubFetch(`/user/repository_invitations/${match.id}`, {
          method: 'PATCH',
          token: userOAuthToken,
        });
        if (acceptRes.status === 204 || acceptRes.ok) {
          return { accepted: true };
        }
        const msg = await readGitHubErrorMessage(acceptRes);
        return {
          accepted: false,
          warning: `No se pudo auto-aceptar la invitación (${msg}). Acepta manualmente en GitHub.`,
        };
      }
    } else if (listRes.status === 403 || listRes.status === 401) {
      const msg = await readGitHubErrorMessage(listRes);
      return {
        accepted: false,
        warning: `Permiso OAuth insuficiente o bloqueado por la organización (${msg}).`,
      };
    }

    if (attempt < 2) {
      await sleep(450);
    }
  }

  return {
    accepted: false,
    warning: 'La invitación quedó pendiente de aceptar manualmente antes de subir archivos.',
  };
}

const INSTITUTIONAL_EDITION_BRANCH = 'edicion';
const INSTITUTIONAL_RULESET_NAME = 'Proteccion entrega inicial main (UPTPC)';

export interface InstitutionalProtectionResult {
  editionBranchCreated: boolean;
  rulesetApplied: boolean;
  warning?: string;
}

async function resolveMainBranchSha(repoName: string, token: GitHubTokenInput): Promise<string> {
  const encodedRepo = encodeURIComponent(repoName);
  for (let attempt = 0; attempt < 3; attempt++) {
    const refRes = await githubFetch(`/repos/${GITHUB_ORG}/${encodedRepo}/git/ref/heads/main`, {
      token,
      fallbackStatuses: [401, 403, 404],
    });
    if (refRes.ok) {
      const refData = (await refRes.json()) as { object?: { sha?: string } };
      if (refData.object?.sha) {
        return refData.object.sha;
      }
    }
    if (attempt < 2) {
      await sleep(400);
    }
  }
  return '';
}

function buildMainProtectionRulesetPayload(includeOrgAdmin: boolean) {
  const bypassActors: Array<{
    actor_id: number | null;
    actor_type: string;
    bypass_mode: string;
  }> = [{ actor_id: 5, actor_type: 'RepositoryRole', bypass_mode: 'always' }];

  if (includeOrgAdmin) {
    bypassActors.push({
      actor_id: null,
      actor_type: 'OrganizationAdmin',
      bypass_mode: 'always',
    });
  }

  return {
    name: INSTITUTIONAL_RULESET_NAME,
    target: 'branch',
    enforcement: 'active',
    bypass_actors: bypassActors,
    conditions: {
      ref_name: {
        include: ['refs/heads/main'],
        exclude: [],
      },
    },
    rules: [
      { type: 'deletion' },
      { type: 'non_fast_forward' },
      {
        type: 'pull_request',
        parameters: {
          dismiss_stale_reviews_on_push: false,
          require_code_owner_review: false,
          require_last_push_approval: false,
          required_approving_review_count: 1,
          required_review_thread_resolution: false,
        },
      },
    ],
  };
}

async function ensureRepoBranch(
  repoName: string,
  branchName: string,
  token: GitHubTokenInput
): Promise<{ exists: boolean; created: boolean; warning?: string }> {
  const cleanRepo = repoName.trim();
  const encodedRepo = encodeURIComponent(cleanRepo);
  const mainSha = await resolveMainBranchSha(cleanRepo, token);
  if (!mainSha) {
    return {
      exists: false,
      created: false,
      warning:
        branchName === 'main'
          ? 'La rama main todavía no tiene commits iniciales en GitHub.'
          : `No se pudo obtener el SHA de la rama main para crear la rama ${branchName}.`,
    };
  }

  if (branchName === 'main') {
    return { exists: true, created: false };
  }

  const branchRes = await githubFetch(`/repos/${GITHUB_ORG}/${encodedRepo}/git/refs`, {
    method: 'POST',
    token,
    fallbackStatuses: [401, 403, 404],
    body: {
      ref: `refs/heads/${branchName}`,
      sha: mainSha,
    },
  });
  if (branchRes.ok || branchRes.status === 201) {
    return { exists: true, created: true };
  }

  const msg = await readGitHubErrorMessage(branchRes);
  if (branchRes.status === 422 && /already exists/i.test(msg)) {
    return { exists: true, created: false };
  }
  return {
    exists: false,
    created: false,
    warning: `Rama ${branchName}: ${msg}`,
  };
}

/**
 * Option A post-initial-delivery protection for institutional `/` repositories:
 * 1) Creates the `edicion` branch from the current `main` HEAD commit.
 * 2) Applies a GitHub Repository Ruleset on `main` blocking deletion, blocking force-push,
 *    and requiring a Pull Request (with 1 approval) to merge updates from `edicion` → `main`.
 */
export async function setupInstitutionalEditionAndMainRuleset(
  repoName: string,
  token?: GitHubTokenInput
): Promise<InstitutionalProtectionResult> {
  if (resolveGitHubTokens(token).length === 0) {
    return {
      editionBranchCreated: false,
      rulesetApplied: false,
      warning: 'Sin GITHUB_TOKEN configurado para crear la rama edicion y proteger main.',
    };
  }

  const warnings: string[] = [];
  let rulesetApplied = false;

  const editionBranchRes = await ensureRepoBranch(
    repoName,
    INSTITUTIONAL_EDITION_BRANCH,
    token
  );
  const editionBranchCreated = editionBranchRes.exists;
  if (!editionBranchRes.exists && editionBranchRes.warning) {
    warnings.push(editionBranchRes.warning);
  }

  const listRulesetsRes = await githubFetch(
    `/repos/${GITHUB_ORG}/${repoName}/rulesets?includes_parents=false`,
    { token }
  );
  if (listRulesetsRes.ok) {
    const existingRulesets = (await listRulesetsRes.json()) as Array<{ name?: string }>;
    if (existingRulesets.some((rs) => rs.name === INSTITUTIONAL_RULESET_NAME)) {
      rulesetApplied = true;
    }
  }

  if (!rulesetApplied) {
    let rulesetRes = await githubFetch(`/repos/${GITHUB_ORG}/${repoName}/rulesets`, {
      method: 'POST',
      token,
      body: buildMainProtectionRulesetPayload(true),
    });

    if (!rulesetRes.ok && rulesetRes.status === 422) {
      rulesetRes = await githubFetch(`/repos/${GITHUB_ORG}/${repoName}/rulesets`, {
        method: 'POST',
        token,
        body: buildMainProtectionRulesetPayload(false),
      });
    }

    if (rulesetRes.ok || rulesetRes.status === 201) {
      rulesetApplied = true;
    } else {
      const msg = await readGitHubErrorMessage(rulesetRes);
      warnings.push(`Ruleset en main: ${msg}`);
    }
  }

  return {
    editionBranchCreated,
    rulesetApplied,
    ...(warnings.length > 0 ? { warning: warnings.join(' | ') } : {}),
  };
}

/**
 * Reads the repository's GitHub "About -> Website" (`homepage`) field and returns
 * a validated public HTTPS URL if present, or `null` otherwise.
 */
export async function getGitHubRepoHomepage(
  repoName: string,
  token?: GitHubTokenInput
): Promise<string | null> {
  const cleanRepo = repoName.trim();
  const tokens = resolveGitHubTokens(token);
  if (!cleanRepo || tokens.length === 0) return null;

  const res = await githubFetch(
    `/repos/${GITHUB_ORG}/${encodeURIComponent(cleanRepo)}`,
    { token: tokens }
  );
  if (!res.ok) return null;

  const data = (await res.json()) as { homepage?: string | null };
  const rawHomepage = typeof data.homepage === 'string' ? data.homepage.trim() : '';
  if (!rawHomepage) return null;

  const normalized = normalizeDeployHttpUrl(rawHomepage);
  return normalized.ok ? normalized.url : null;
}

/**
 * Inspects GitHub Pages configuration and live URL for a repository in UPTPC.
 */
export async function getGitHubPagesStatus(
  repoName: string,
  token?: GitHubTokenInput
): Promise<GitHubPagesInfo> {
  const cleanRepo = repoName.trim();
  const emptyInfo: GitHubPagesInfo = {
    enabled: false,
    htmlUrl: null,
    status: null,
    branch: null,
    path: null,
    httpsEnforced: false,
    buildType: null,
  };
  const tokens = resolveGitHubTokens(token);
  if (tokens.length === 0) {
    return {
      ...emptyInfo,
      warning: 'Falta configurar GITHUB_TOKEN_OLIMPIADAS o GITHUB_TOKEN en el servidor.',
    };
  }

  const res = await githubFetch(
    `/repos/${GITHUB_ORG}/${encodeURIComponent(cleanRepo)}/pages`,
    { token: tokens }
  );
  if (res.status === 404) {
    return emptyInfo;
  }
  if (!res.ok) {
    const msg = await readGitHubErrorMessage(res);
    return {
      ...emptyInfo,
      warning: msg,
    };
  }

  const data = (await res.json()) as {
    html_url?: string;
    status?: string | null;
    build_type?: string | null;
    https_enforced?: boolean;
    source?: { branch?: string | null; path?: string | null } | null;
  };

  return {
    enabled: true,
    htmlUrl: data.html_url || `https://uptpc.github.io/${encodeURIComponent(cleanRepo)}/`,
    status: data.status ?? null,
    branch: data.source?.branch ?? null,
    path: data.source?.path ?? null,
    httpsEnforced: Boolean(data.https_enforced),
    buildType: data.build_type ?? 'legacy',
  };
}

export type GitHubPagesBuildMode = 'auto' | 'legacy' | 'workflow';

async function detectPagesActionsWorkflow(
  repoName: string,
  preferredBranch: string,
  tokens: GitHubTokenInput
): Promise<{ detected: boolean; workflowPath?: string; branch?: string }> {
  const encodedRepo = encodeURIComponent(repoName.trim());
  const refsToCheck = preferredBranch === 'main' ? ['main'] : [preferredBranch, 'main'];

  for (const ref of refsToCheck) {
    const dirRes = await githubFetch(
      `/repos/${GITHUB_ORG}/${encodedRepo}/contents/.github/workflows?ref=${encodeURIComponent(ref)}`,
      { token: tokens, fallbackStatuses: [401, 403] }
    );
    if (!dirRes.ok) continue;

    const entries = (await dirRes.json()) as Array<{
      name?: string;
      path?: string;
      type?: string;
    }>;
    if (!Array.isArray(entries)) continue;

    const yamlFiles = entries
      .filter(
        (item) =>
          item.type === 'file' &&
          typeof item.path === 'string' &&
          /\.ya?ml$/i.test(item.name || item.path)
      )
      .slice(0, 6);

    for (const wf of yamlFiles) {
      if (!wf.path) continue;
      const fileRes = await githubFetch(
        `/repos/${GITHUB_ORG}/${encodedRepo}/contents/${wf.path}?ref=${encodeURIComponent(ref)}`,
        { token: tokens, fallbackStatuses: [401, 403] }
      );
      if (!fileRes.ok) continue;
      const fileData = (await fileRes.json()) as { content?: string };
      if (!fileData.content) continue;
      const decoded = Buffer.from(fileData.content, 'base64').toString('utf8');
      if (/actions\/deploy-pages|actions\/upload-pages-artifact/i.test(decoded)) {
        return { detected: true, workflowPath: wf.path, branch: ref };
      }
    }
  }

  return { detected: false };
}

async function dispatchPagesActionsWorkflow(
  repoName: string,
  workflowPath: string | undefined,
  preferredBranch: string,
  tokens: GitHubTokenInput
): Promise<boolean> {
  const encodedRepo = encodeURIComponent(repoName.trim());
  const listRes = await githubFetch(`/repos/${GITHUB_ORG}/${encodedRepo}/actions/workflows`, {
    token: tokens,
    fallbackStatuses: [401, 403],
  });
  if (!listRes.ok) return false;

  const listJson = (await listRes.json()) as {
    workflows?: Array<{ id: number; path?: string; state?: string; name?: string }>;
  };
  const workflows = Array.isArray(listJson.workflows) ? listJson.workflows : [];
  const targetWf =
    (workflowPath ? workflows.find((w) => w.path === workflowPath) : undefined) ??
    workflows.find(
      (w) =>
        typeof w.path === 'string' &&
        w.path.startsWith('.github/workflows/') &&
        /pages|deploy/i.test(`${w.path} ${w.name ?? ''}`)
    );

  if (!targetWf) return false;

  const refs = preferredBranch === 'main' ? ['main'] : [preferredBranch, 'main'];
  for (const ref of refs) {
    const dispatchRes = await githubFetch(
      `/repos/${GITHUB_ORG}/${encodedRepo}/actions/workflows/${targetWf.id}/dispatches`,
      {
        method: 'POST',
        token: tokens,
        body: { ref },
        fallbackStatuses: [401, 403],
      }
    );
    if (dispatchRes.ok || dispatchRes.status === 204) {
      return true;
    }
  }
  return false;
}

/**
 * Enables or updates GitHub Pages on a UPTPC repository (`workflow` via GitHub Actions
 * or `legacy` from a static branch). In `auto` mode, detects `.github/workflows/*.yml`
 * using `deploy-pages` and selects `workflow` automatically so Vite/React/Phaser builds compile.
 */
export async function configureGitHubPages(params: {
  repoName: string;
  branch: 'produccion' | 'main';
  path?: '/' | '/docs';
  buildType?: GitHubPagesBuildMode;
  token?: GitHubTokenInput;
}): Promise<GitHubPagesInfo> {
  const cleanRepo = params.repoName.trim();
  const encodedRepo = encodeURIComponent(cleanRepo);
  const branch = params.branch;
  const path: '/' | '/docs' = params.path === '/docs' ? '/docs' : '/';
  const requestedMode: GitHubPagesBuildMode = params.buildType ?? 'auto';
  const tokens = resolveGitHubTokens(params.token);

  if (tokens.length === 0) {
    throw new HttpError(
      503,
      'Falta configurar GITHUB_TOKEN_OLIMPIADAS (o GITHUB_TOKEN) en el servidor para activar GitHub Pages.'
    );
  }

  const workflowCheck =
    requestedMode === 'legacy'
      ? { detected: false }
      : await detectPagesActionsWorkflow(cleanRepo, branch, tokens);
  const resolvedBuildType: 'legacy' | 'workflow' =
    requestedMode === 'workflow' || (requestedMode === 'auto' && workflowCheck.detected)
      ? 'workflow'
      : 'legacy';

  let branchCreated = false;
  if (resolvedBuildType === 'legacy') {
    const branchRes = await ensureRepoBranch(cleanRepo, branch, tokens);
    if (!branchRes.exists) {
      throw new HttpError(
        422,
        branchRes.warning || `No se pudo verificar o crear la rama ${branch} en ${GITHUB_ORG}/${cleanRepo}.`
      );
    }
    branchCreated = branchRes.created;
  }

  const pagesPayload =
    resolvedBuildType === 'workflow'
      ? { build_type: 'workflow' }
      : { build_type: 'legacy', source: { branch, path } };

  let postPayload: { html_url?: string; status?: string | null; https_enforced?: boolean } | null = null;
  let finalRes = await githubFetch(`/repos/${GITHUB_ORG}/${encodedRepo}/pages`, {
    method: 'POST',
    token: tokens,
    body: pagesPayload,
  });

  if (finalRes.status === 409) {
    finalRes = await githubFetch(`/repos/${GITHUB_ORG}/${encodedRepo}/pages`, {
      method: 'PUT',
      token: tokens,
      body: pagesPayload,
    });
    if (finalRes.status === 422 && resolvedBuildType === 'legacy') {
      finalRes = await githubFetch(`/repos/${GITHUB_ORG}/${encodedRepo}/pages`, {
        method: 'PUT',
        token: tokens,
        body: {
          source: { branch, path },
        },
      });
    }
  } else if (finalRes.ok) {
    try {
      postPayload = (await finalRes.json()) as {
        html_url?: string;
        status?: string | null;
        https_enforced?: boolean;
      };
    } catch {
      postPayload = null;
    }
  }

  if (!finalRes.ok) {
    const msg = await readGitHubErrorMessage(finalRes);
    if (finalRes.status === 403) {
      throw new HttpError(
        403,
        `El token GITHUB_TOKEN_OLIMPIADAS no tiene permisos suficientes para activar GitHub Pages en ${GITHUB_ORG}/${cleanRepo} (verifica Pages: Read and write y Administration/Contents). Detalle: ${msg}`
      );
    }
    if (finalRes.status === 422) {
      throw new HttpError(
        422,
        resolvedBuildType === 'workflow'
          ? `GitHub rechazó activar Pages con GitHub Actions: ${msg}`
          : `GitHub rechazó activar Pages en ${branch} (${path}): ${msg}`
      );
    }
    throw new HttpError(502, `Error activando GitHub Pages en ${GITHUB_ORG}/${cleanRepo}: ${msg}`);
  }

  let workflowDispatched = false;
  if (resolvedBuildType === 'workflow') {
    workflowDispatched = await dispatchPagesActionsWorkflow(
      cleanRepo,
      workflowCheck.workflowPath,
      workflowCheck.branch ?? branch,
      tokens
    );
  }

  const refreshed = await getGitHubPagesStatus(cleanRepo, tokens);
  if (refreshed.enabled) {
    return {
      ...refreshed,
      buildType: refreshed.buildType ?? resolvedBuildType,
      branchCreated,
      ...(resolvedBuildType === 'workflow' ? { workflowDispatched } : {}),
    };
  }

  return {
    enabled: true,
    htmlUrl: postPayload?.html_url || `https://uptpc.github.io/${encodedRepo}/`,
    status: postPayload?.status ?? 'queued',
    branch: resolvedBuildType === 'workflow' ? null : branch,
    path: resolvedBuildType === 'workflow' ? null : path,
    httpsEnforced: Boolean(postPayload?.https_enforced),
    buildType: resolvedBuildType,
    branchCreated,
    ...(resolvedBuildType === 'workflow' ? { workflowDispatched } : {}),
  };
}

/**
 * Inspects a GitHub repository's file tree and README deterministically
 * for automated rubric evaluation (without AI/LLM).
 */
export async function inspectRepositoryForDeterministicEval(
  repoName: string,
  token?: GitHubTokenInput
): Promise<{
  hasLicense: boolean;
  readmeLength: number;
  readmeIsUntouchedTemplate: boolean;
  totalFiles: number;
  codeFiles: number;
  testFiles: number;
  hasPackageOrManifest: boolean;
  modularDirsCount: number;
  hasDbOrSchema: boolean;
  hasDockerOrCi: boolean;
  hasGitignoreOrEnvExample: boolean;
  inspectionOk: boolean;
  inspectionWarning?: string;
}> {
  const cleanRepo = repoName.trim().replace(/^UPTPC\//i, '');
  let [treeRes, readmeRes] = await Promise.all([
    githubFetch(`/repos/${GITHUB_ORG}/${encodeURIComponent(cleanRepo)}/git/trees/HEAD?recursive=1`, { token }),
    githubFetch(`/repos/${GITHUB_ORG}/${encodeURIComponent(cleanRepo)}/readme`, { token }),
  ]);

  if (!treeRes.ok && (treeRes.status === 404 || treeRes.status === 409)) {
    const mainTreeRes = await githubFetch(
      `/repos/${GITHUB_ORG}/${encodeURIComponent(cleanRepo)}/git/trees/main?recursive=1`,
      { token }
    );
    if (mainTreeRes.ok) {
      treeRes = mainTreeRes;
    }
  }

  let readmeLength = 0;
  let readmeIsUntouchedTemplate = false;
  const warnings: string[] = [];

  if (readmeRes.ok) {
    const readmeJson = (await readmeRes.json()) as { content?: string; size?: number };
    if (typeof readmeJson.content === 'string') {
      const readmeText = Buffer.from(readmeJson.content, 'base64').toString('utf8').trim();
      readmeLength = readmeText.length;
      readmeIsUntouchedTemplate =
        readmeText.includes('*(Colocar aquí el enlace del despliegue cuando esté disponible)*') &&
        readmeText.includes('*(Indicar lenguajes, frameworks, bases de datos y herramientas utilizadas por el equipo)*');
    } else if (typeof readmeJson.size === 'number') {
      readmeLength = readmeJson.size;
    }
  } else if (readmeRes.status !== 404) {
    const msg = await readGitHubErrorMessage(readmeRes);
    warnings.push(`README (${readmeRes.status}): ${msg}`);
  }

  let hasLicense = false;
  let totalFiles = 0;
  let codeFiles = 0;
  let testFiles = 0;
  let hasPackageOrManifest = false;
  let hasDbOrSchema = false;
  let hasDockerOrCi = false;
  let hasGitignoreOrEnvExample = false;
  let inspectionOk = true;
  const modularDirs = new Set<string>();

  if (treeRes.ok) {
    const treeJson = (await treeRes.json()) as { tree?: Array<{ path?: string; type?: string }> };
    const entries = Array.isArray(treeJson.tree) ? treeJson.tree : [];

    const codeExtRe =
      /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs|py|php|java|cs|vb|go|rs|cpp|cxx|cc|hpp|hh|hxx|c|h|html|htm|css|scss|sass|less|sql|vue|svelte|astro|ejs|hbs|pug|dart|kt|kts|rb|gd|gdscript|gdshader|shader|hlsl|glsl|wgsl|lua|gml|rpy|ipynb|ino|pde|asm|swift|scala|ex|exs|erl|clj|hs|r|jl|pl|sh|bash|ps1|bat|xaml|fxml|proto|graphql|gql|prisma)$/i;
    const manifestRe =
      /(^|\/)(package\.json|deno\.json|requirements\.txt|pyproject\.toml|composer\.json|pom\.xml|build\.gradle(?:\.kts)?|settings\.gradle(?:\.kts)?|cargo\.toml|go\.mod|pubspec\.yaml|project\.godot|platformio\.ini|cmakelists\.txt|makefile|gemfile|mix\.exs|package\.swift|[^/]+\.(?:csproj|sln))$/i;
    const sidecarMetaRe = /\.(uid|import|meta|lock)$/i;
    const testPathRe =
      /(^|\/)(__tests__|tests?|specs?)(\/|$)|\.(test|spec)\.[^/]+$|(_test|_spec)\.[^/]+$|^(test|spec)_/i;
    const modularRe =
      /^(src|app|server|client|api|components|routes|models|controllers|services|utils|shared|tests|sql|db|lib|modules|scenes|scripts|shaders|addons|resources|core|autoload)(\/|$)/i;

    for (const item of entries) {
      if (item.type !== 'blob' || !item.path) continue;
      const p = item.path;
      totalFiles += 1;

      if (/^(LICENSE|LICENSE\.md|LICENSE\.txt|COPYING|COPYING\.md)$/i.test(p)) hasLicense = true;
      if (codeExtRe.test(p)) codeFiles += 1;
      if (!sidecarMetaRe.test(p) && testPathRe.test(p)) testFiles += 1;
      if (manifestRe.test(p)) hasPackageOrManifest = true;
      if (/(\.sql$|schema|migration|prisma|sqlite|turso)/i.test(p)) hasDbOrSchema = true;
      if (/(dockerfile|docker-compose|\.github\/workflows|vercel\.json|netlify\.toml|render\.yaml|railway\.json|fly\.toml|\.gitlab-ci\.yml|procfile)/i.test(p)) {
        hasDockerOrCi = true;
      }
      if (/(\.gitignore|\.env\.example|\.env\.sample)$/i.test(p)) hasGitignoreOrEnvExample = true;

      const firstSeg = p.split('/')[0] || '';
      if (modularRe.test(firstSeg)) {
        modularDirs.add(firstSeg.toLowerCase());
      } else if (p.includes('/') && !p.startsWith('.')) {
        modularDirs.add(firstSeg.toLowerCase());
      }
    }
  } else {
    inspectionOk = false;
    const msg = await readGitHubErrorMessage(treeRes);
    warnings.push(`Árbol GitHub (${treeRes.status}): ${msg}`);
  }

  return {
    hasLicense,
    readmeLength,
    readmeIsUntouchedTemplate,
    totalFiles,
    codeFiles,
    testFiles,
    hasPackageOrManifest,
    modularDirsCount: modularDirs.size,
    hasDbOrSchema,
    hasDockerOrCi,
    hasGitignoreOrEnvExample,
    inspectionOk,
    ...(warnings.length > 0 ? { inspectionWarning: warnings.join(' | ') } : {}),
  };
}
