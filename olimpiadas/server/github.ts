import type { CollaboratorInviteResult, TeamMember } from '../shared/types.js';
import { GITHUB_ORG, slugify } from '../shared/utils.js';
import { HttpError } from './validation.js';

const GITHUB_API_BASE = 'https://api.github.com';

interface GitHubRequestOptions {
  method?: string;
  token?: string;
  body?: unknown;
}

async function githubFetch(path: string, options: GitHubRequestOptions = {}): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'UPTPC-Olimpiadas-System/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  return fetch(`${GITHUB_API_BASE}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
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
  token: string;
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

async function getReadmeShaWithRetry(repoName: string, token: string): Promise<string | undefined> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await githubFetch(`/repos/${GITHUB_ORG}/${repoName}/contents/README.md`, { token });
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

  // 1. Ensure repo does not already exist in UPTPC
  const existingCheck = await githubFetch(`/repos/${GITHUB_ORG}/${repoName}`, { token });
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
      description: description.slice(0, 300) || `Proyecto Olimpiadas UPTPC: ${repoName}`,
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
  const htmlUrl = createdData.html_url || `https://github.com/${GITHUB_ORG}/${finalRepoName}`;

  // 3. Apply sanitized GitHub topics (max 20, lowercase alphanumeric + hyphens)
  const cleanTopics = Array.from(
    new Set(
      topics
        .map((t) => slugify(t, 35))
        .filter((t) => t.length > 0)
    )
  ).slice(0, 10);

  if (cleanTopics.length > 0) {
    await githubFetch(`/repos/${GITHUB_ORG}/${finalRepoName}/topics`, {
      method: 'PUT',
      token,
      body: { names: cleanTopics },
    });
  }

  // 4. Write/overwrite README.md on main with the rendered olympiad template
  const existingSha = await getReadmeShaWithRetry(finalRepoName, token);
  const putReadmeRes = await githubFetch(`/repos/${GITHUB_ORG}/${finalRepoName}/contents/README.md`, {
    method: 'PUT',
    token,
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
      `/repos/${GITHUB_ORG}/${finalRepoName}/collaborators/${encodeURIComponent(member.github)}`,
      {
        method: 'PUT',
        token,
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

export async function fetchRepoBranches(repoName: string, token?: string): Promise<GitHubBranchInfo[]> {
  const res = await githubFetch(`/repos/${GITHUB_ORG}/${repoName}/branches?per_page=100`, { token });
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
  token?: string
): Promise<GitHubCommitInfo[]> {
  const res = await githubFetch(
    `/repos/${GITHUB_ORG}/${repoName}/commits?sha=${encodeURIComponent(branchName)}&per_page=40`,
    { token }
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
 * Attempts to apply/remove GitHub branch protection on `main` when freezing deliveries.
 * Fails gracefully if org plan or permissions disallow branch protection API.
 */
export async function applyGitHubMainFreeze(
  repoName: string,
  freeze: boolean,
  token?: string
): Promise<{ applied: boolean; warning?: string }> {
  if (!token) {
    return { applied: false, warning: 'Estado guardado en Turso; sin GITHUB_TOKEN para proteger rama en GitHub.' };
  }

  const path = `/repos/${GITHUB_ORG}/${repoName}/branches/main/protection`;
  const res = freeze
    ? await githubFetch(path, {
        method: 'PUT',
        token,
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
        token,
      });

  if (res.ok || (!freeze && res.status === 404)) {
    return { applied: true };
  }

  const msg = await readGitHubErrorMessage(res);
  return {
    applied: false,
    warning: `Estado guardado en Turso. Nota GitHub branch protection: ${msg}`,
  };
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
