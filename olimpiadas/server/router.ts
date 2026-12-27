import type { Client } from '@libsql/client';
import type {
  AuthUser,
  BranchInsight,
  InstitutionalAuthor,
  LeaderboardEntry,
  Olympiad,
  OlympiadStatus,
  ParticipantTeamOverview,
  ProgressTotals,
  TeamActivitySummary,
  TeamProgressSummaryRow,
  TeamRegistrationResponse,
  UserActivitySummary,
  UserRole,
} from '../shared/types.js';
import {
  buildGitHubRepoName,
  buildInstitutionalAboutDescription,
  buildInstitutionalRepoName,
  buildInstitutionalSearchTopics,
  DEFAULT_OLYMPIAD_CATEGORY,
  getTeamCaptain,
  isTeamCaptain,
  isValidGitHubUsername,
  MAX_ALLOWED_TEAM_MEMBERS,
  MAX_TEAM_MEMBERS,
  normalizeDeployHttpUrl,
  normalizeGitHubRepoInput,
  parseMembersJson,
  renderInstitutionalReadme,
  sanitizeMembers,
  slugify,
  splitEvaluatorNotes,
  syncReadmeTemplateMembers,
} from '../shared/utils.js';
import { validateReadmeContainsTeamAndRepo } from '../shared/readme.js';
import {
  buildClearParticipantCookie,
  buildClearSessionCookie,
  buildParticipantCookie,
  buildSessionCookie,
  requireRole,
  resolveParticipantOAuthToken,
  resolveParticipantSession,
  resolveSessionUser,
} from './auth.js';
import { getServerConfig } from './config.js';
import { scoreRubricDeterministically } from './autoEvaluate.js';
import { handleCompetenciasRoute } from './competencias/router.js';
import {
  hashPassword,
  signSignedPayload,
  verifyGitHubWebhookSignature,
  verifyPassword,
  verifySignedPayload,
} from './crypto.js';
import { ensureDatabaseReady, SEED_SUPER_ADMIN_USER } from './db.js';
import {
  acceptRepositoryInvitationAsUser,
  applyGitHubBranchFreeze,
  applyGitHubMainFreeze,
  configureGitHubPages,
  getGitHubPagesStatus,
  type GitHubPagesBuildMode,
  inspectRepositoryForDeterministicEval,
  renameGitHubRepository,
  syncTeamRepositoryCollaborators,
  updateRepositoryReadme,
  createOlympiadRepository,
  exchangeOAuthCodeForUser,
  setupInstitutionalEditionAndMainRuleset,
} from './github.js';
import {
  mapActivityLogRow,
  mapInstitutionalRepoRow,
  mapOlympiadRow,
  mapPublicInstitutionalSearchItem,
  mapRubricRow,
  mapTeamRow,
  mapUserRow,
} from './mappers.js';
import { DEFAULT_README_TEMPLATE, renderReadmeTemplate } from './readme.js';
import { uploadImageToR2 } from './r2.js';
import {
  handleGitHubWebhookEvent,
  insertActivityLogIdempotent,
  syncSingleTeam,
  syncTeamsForOlympiad,
} from './sync.js';
import {
  HttpError,
  optionalString,
  parsePositiveInt,
  requireFiniteNumber,
  requireNonEmptyString,
} from './validation.js';

export interface InternalRequest {
  method: string;
  route: string;
  query: Record<string, string | undefined>;
  headers: Record<string, string | undefined>;
  rawBody: string;
  isHttps: boolean;
  origin?: string;
}

export interface InternalResponse {
  status: number;
  headers: Record<string, string>;
  body: unknown;
  redirectLocation?: string;
  rawBuffer?: Buffer;
}

const DEFAULT_R2_PUBLIC_URL = 'https://pub-e65d45697c344a7195adfe2e7e3910f2.r2.dev';
const GIT_CHEATSHEET_OBJECT_KEY = 'docs/hoja-referencia-github-git.pdf';

function parseBody(rawBody: string): Record<string, unknown> {
  if (!rawBody.trim()) return {};
  try {
    const parsed = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new HttpError(400, 'El cuerpo JSON debe ser un objeto.');
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, 'JSON inválido en la solicitud.');
  }
}

function ok<T>(data: T, status = 200, headers: Record<string, string> = {}): InternalResponse {
  return { status, headers, body: { ok: true, data } };
}

async function recalculateTeamRubricScore(client: Client, teamId: number): Promise<number> {
  const sumRes = await client.execute({
    sql: `SELECT COALESCE(SUM(s.score), 0) AS total
          FROM olympiad_team_scores s
          INNER JOIN olympiad_rubrics r ON r.id = s.rubric_id
          WHERE s.team_id = ?`,
    args: [teamId],
  });
  const total = Math.round(Number(sumRes.rows[0]?.total ?? 0) * 100) / 100;
  await client.execute({
    sql: 'UPDATE olympiad_teams SET rubric_score = ? WHERE id = ?',
    args: [total, teamId],
  });
  return total;
}

async function getOlympiadOrThrow(client: Client, olympiadId: number): Promise<Olympiad> {
  const res = await client.execute({
    sql: 'SELECT * FROM olympiads WHERE id = ? LIMIT 1',
    args: [olympiadId],
  });
  const row = res.rows[0];
  if (!row) throw new HttpError(404, 'Olimpiada no encontrada.');
  return mapOlympiadRow(row);
}

function sanitizeOlympiadDescription(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (trimmed.length > 2000) {
    throw new HttpError(400, 'La descripción de la olimpiada no puede exceder los 2000 caracteres.');
  }
  return trimmed;
}

function sanitizeOlympiadImageUrl(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== 'string') {
    throw new HttpError(400, 'La URL de la imagen del evento debe ser texto.');
  }
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.length > 600) {
    throw new HttpError(400, 'La URL de la imagen es demasiado larga.');
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new HttpError(400, 'La URL de la imagen del evento no es válida.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new HttpError(400, 'La URL de la imagen debe comenzar por https:// o http://.');
  }
  return trimmed;
}

function parseMaxReposPerCaptain(raw: unknown, fallback = 1): number {
  const val = raw !== undefined ? Number(raw) : fallback;
  if (!Number.isInteger(val) || val < 1 || val > 20) {
    throw new HttpError(400, 'El máximo de repositorios por capitán debe estar entre 1 y 20.');
  }
  return val;
}

async function createOlympiadRecord(
  client: Client,
  userId: number,
  input: {
    name: unknown;
    slug: unknown;
    githubTopic: unknown;
    category: unknown;
    maxMembers: unknown;
    maxReposPerCaptain?: unknown;
    description?: unknown;
    imageUrl?: unknown;
    status: unknown;
    readmeTemplate: unknown;
  },
  fallbackTemplate = DEFAULT_README_TEMPLATE
): Promise<Olympiad> {
  const name = requireNonEmptyString(input.name, 'nombre de olimpiada', 120);
  const rawSlug = typeof input.slug === 'string' && input.slug.trim() ? input.slug : name;
  const slug = slugify(rawSlug, 40);
  if (!slug) throw new HttpError(400, 'El slug de la olimpiada no es válido.');

  const githubTopic = slugify(
    typeof input.githubTopic === 'string' && input.githubTopic.trim() ? input.githubTopic : slug,
    35
  );
  if (!githubTopic) throw new HttpError(400, 'El topic de GitHub no es válido.');

  const category =
    typeof input.category === 'string' && input.category.trim()
      ? input.category.trim().slice(0, 80)
      : DEFAULT_OLYMPIAD_CATEGORY;

  const maxMembersRaw = input.maxMembers !== undefined ? Number(input.maxMembers) : MAX_TEAM_MEMBERS;
  if (!Number.isInteger(maxMembersRaw) || maxMembersRaw < 1 || maxMembersRaw > 20) {
    throw new HttpError(400, 'El máximo de integrantes por equipo debe estar entre 1 y 20.');
  }
  const maxReposPerCaptain = parseMaxReposPerCaptain(input.maxReposPerCaptain, 1);

  const description = sanitizeOlympiadDescription(input.description);
  const imageUrl = sanitizeOlympiadImageUrl(input.imageUrl);

  const status = (typeof input.status === 'string' ? input.status : 'DRAFT') as OlympiadStatus;
  if (!['DRAFT', 'ACTIVE', 'CLOSED'].includes(status)) {
    throw new HttpError(400, 'Estado inválido. Usa DRAFT, ACTIVE o CLOSED.');
  }

  const rawTemplate =
    typeof input.readmeTemplate === 'string' && input.readmeTemplate.trim()
      ? input.readmeTemplate
      : fallbackTemplate;
  const readmeTemplate = syncReadmeTemplateMembers(rawTemplate, maxMembersRaw);

  const dup = await client.execute({
    sql: 'SELECT id FROM olympiads WHERE slug = ? LIMIT 1',
    args: [slug],
  });
  if (dup.rows.length > 0) {
    throw new HttpError(409, `Ya existe una olimpiada con el slug "${slug}".`);
  }

  const ins = await client.execute({
    sql: `INSERT INTO olympiads (name, slug, github_topic, category, max_members, max_repos_per_captain, description, image_url, readme_template, status, created_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      name,
      slug,
      githubTopic,
      category,
      maxMembersRaw,
      maxReposPerCaptain,
      description,
      imageUrl,
      readmeTemplate,
      status,
      userId,
    ],
  });

  return getOlympiadOrThrow(client, Number(ins.lastInsertRowid));
}

async function fetchLeaderboard(client: Client, olympiadId: number): Promise<LeaderboardEntry[]> {
  const [teamsRes, countsRes] = await Promise.all([
    client.execute({
      sql: `SELECT * FROM olympiad_teams
            WHERE olympiad_id = ?
            ORDER BY (rubric_score + manual_bonus_score) DESC, rubric_score DESC, created_at ASC`,
      args: [olympiadId],
    }),
    client.execute({
      sql: `SELECT l.team_id,
                   SUM(CASE WHEN l.activity_type = 'COMMIT' THEN 1 ELSE 0 END) AS commits,
                   SUM(CASE WHEN l.activity_type = 'BRANCH' AND l.event_subtype != 'MEMBER_CHANGE' THEN 1 ELSE 0 END) AS branches,
                   SUM(CASE WHEN l.activity_type = 'MERGE' THEN 1 ELSE 0 END) AS merges
            FROM olympiad_activity_logs l
            INNER JOIN olympiad_teams t ON t.id = l.team_id
            WHERE t.olympiad_id = ?
            GROUP BY l.team_id`,
      args: [olympiadId],
    }),
  ]);

  const countsMap = new Map<number, TeamActivitySummary>();
  for (const row of countsRes.rows) {
    countsMap.set(Number(row.team_id), {
      commits: Number(row.commits ?? 0),
      branches: Number(row.branches ?? 0),
      merges: Number(row.merges ?? 0),
    });
  }

  return teamsRes.rows.map((row, idx) => {
    const team = mapTeamRow(row);
    const activity = countsMap.get(team.id) ?? { commits: 0, branches: 0, merges: 0 };
    return { ...team, rank: idx + 1, activity };
  });
}

interface RawActivityStatRow {
  refName: string;
  activityType: string;
  eventSubtype: string;
  githubUsername: string;
  recordedAt: string;
}

function summarizeBranchActivity(rows: RawActivityStatRow[]): {
  branchInsights: BranchInsight[];
  totals: ProgressTotals;
} {
  const branchMap = new Map<
    string,
    {
      status: 'ACTIVE' | 'UPDATED' | 'DELETED';
      commits: number;
      merges: number;
      updates: number;
      lastAuthor: string;
      lastActivityAt: string;
    }
  >();

  for (const row of rows) {
    if (row.eventSubtype === 'MEMBER_CHANGE') continue;
    const cur = branchMap.get(row.refName) ?? {
      status: 'ACTIVE',
      commits: 0,
      merges: 0,
      updates: 0,
      lastAuthor: row.githubUsername,
      lastActivityAt: row.recordedAt,
    };

    if (row.activityType === 'COMMIT') cur.commits++;
    else if (row.activityType === 'MERGE') cur.merges++;
    else if (row.activityType === 'BRANCH') {
      if (row.eventSubtype === 'DELETED') cur.status = 'DELETED';
      else if (row.eventSubtype === 'UPDATED') {
        cur.status = 'UPDATED';
        cur.updates++;
      } else {
        cur.status = 'ACTIVE';
      }
    }

    cur.lastAuthor = row.githubUsername;
    cur.lastActivityAt = row.recordedAt;
    branchMap.set(row.refName, cur);
  }

  let topBranchName: string | null = null;
  let topBranchScore = -1;
  for (const [refName, info] of branchMap.entries()) {
    if (info.status === 'DELETED') continue;
    const score = info.commits + info.merges + info.updates;
    if (score > topBranchScore) {
      topBranchScore = score;
      topBranchName = refName;
    }
  }

  const branchInsights: BranchInsight[] = Array.from(branchMap.entries())
    .map(([refName, info]) => ({
      refName,
      status: info.status,
      commits: info.commits,
      merges: info.merges,
      updates: info.updates,
      isMostActive: topBranchName !== null && refName === topBranchName,
      lastAuthor: info.lastAuthor,
      lastActivityAt: info.lastActivityAt,
    }))
    .sort((a, b) => {
      if (a.status === 'DELETED' && b.status !== 'DELETED') return 1;
      if (a.status !== 'DELETED' && b.status === 'DELETED') return -1;
      return b.commits + b.merges + b.updates - (a.commits + a.merges + a.updates);
    });

  const totals: ProgressTotals = {
    totalCommits: branchInsights.reduce((s, b) => s + b.commits, 0),
    totalMerges: branchInsights.reduce((s, b) => s + b.merges, 0),
    activeBranches: branchInsights.filter((b) => b.status !== 'DELETED').length,
    updatedBranches: branchInsights.filter((b) => b.updates > 0 && b.status !== 'DELETED').length,
    deletedBranches: branchInsights.filter((b) => b.status === 'DELETED').length,
    mostActiveBranch: topBranchName,
  };

  return { branchInsights, totals };
}

function matchPath(route: string, pattern: RegExp): string[] | null {
  const m = route.match(pattern);
  return m ? m.slice(1) : null;
}

async function resolveTeamForDeployAccess(
  client: Client,
  cookieHeader: string | undefined,
  teamId: number,
  requireWrite: boolean
): Promise<{ olympiadId: number; githubRepo: string; olympiadStatus: string }> {
  const res = await client.execute({
    sql: `SELECT t.olympiad_id, t.github_repo, t.members_json, o.status AS olympiad_status
          FROM olympiad_teams t
          JOIN olympiads o ON o.id = t.olympiad_id
          WHERE t.id = ?
          LIMIT 1`,
    args: [teamId],
  });
  const row = res.rows[0];
  if (!row) {
    throw new HttpError(404, 'Equipo no encontrado.');
  }

  const olympiadId = Number(row.olympiad_id);
  const githubRepo = String(row.github_repo);
  const olympiadStatus = String(row.olympiad_status ?? 'ACTIVE');

  const staff = await resolveSessionUser(client, cookieHeader);
  const canStaffAccess =
    staff !== null &&
    (staff.role === 'SUPER_ADMIN' ||
      staff.role === 'ADMIN' ||
      (!requireWrite && staff.role === 'EVALUADOR'));
  if (canStaffAccess) {
    return { olympiadId, githubRepo, olympiadStatus };
  }

  const participant = resolveParticipantSession(cookieHeader);
  if (!participant) {
    throw new HttpError(
      401,
      'Inicia sesión con GitHub para consultar o gestionar el despliegue de tu equipo.'
    );
  }

  const members = parseMembersJson(String(row.members_json ?? '[]'));
  const isMember = members.some(
    (member) => member.github.toLowerCase() === participant.githubUsername.toLowerCase()
  );
  if (!isMember) {
    throw new HttpError(
      403,
      'Solo los integrantes registrados de este equipo pueden gestionar el enlace o GitHub Pages.'
    );
  }

  if (requireWrite && olympiadStatus === 'CLOSED') {
    throw new HttpError(
      409,
      'La olimpiada está cerrada; solo un administrador puede modificar su configuración de despliegue.'
    );
  }

  return { olympiadId, githubRepo, olympiadStatus };
}

async function persistTeamGithubPagesUrl(
  client: Client,
  teamId: number,
  pages: { enabled: boolean; htmlUrl: string | null; warning?: string }
): Promise<void> {
  if (pages.warning) return;
  const nextUrl = pages.enabled && pages.htmlUrl ? pages.htmlUrl : null;
  await client.execute({
    sql: 'UPDATE olympiad_teams SET github_pages_url = ? WHERE id = ?',
    args: [nextUrl, teamId],
  });
}

export async function routeRequest(req: InternalRequest): Promise<InternalResponse> {
  const method = req.method.toUpperCase();
  const cleanRoute = (req.route.split('?')[0] ?? '').replace(/^\/+|\/+$/g, '');
  const route = `/${cleanRoute}`;

  try {
    if (route === '/__forbidden') {
      throw new HttpError(404, 'Recurso no disponible.');
    }

    if (route === '/competencias' || route.startsWith('/competencias/')) {
      return await handleCompetenciasRoute({ ...req, route });
    }

    if (method === 'GET' && route === '/resources/git-cheatsheet') {
      const cfg = getServerConfig();
      const baseUrl = cfg.r2?.publicUrl ?? DEFAULT_R2_PUBLIC_URL;
      const upstreamUrl = `${baseUrl}/${GIT_CHEATSHEET_OBJECT_KEY}`;
      const upstreamRes = await fetch(upstreamUrl);
      if (!upstreamRes.ok) {
        throw new HttpError(
          502,
          `No se pudo obtener la hoja de referencia Git desde Cloudflare R2 (HTTP ${upstreamRes.status}).`
        );
      }
      const pdfBuffer = Buffer.from(await upstreamRes.arrayBuffer());
      const isDownload = req.query.download === '1' || req.query.download === 'true';
      const disposition = isDownload
        ? 'attachment; filename="Hoja-de-Referencia-GitHub-Git.pdf"'
        : 'inline; filename="Hoja-de-Referencia-GitHub-Git.pdf"';

      return {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': disposition,
          'Content-Length': String(pdfBuffer.length),
          'Cache-Control': 'public, max-age=86400',
        },
        body: null,
        rawBuffer: pdfBuffer,
      };
    }

    if (method === 'GET' && route === '/health') {
      await ensureDatabaseReady();
      return ok({ status: 'ok', dbReady: true });
    }

    const client = await ensureDatabaseReady();
    const cookieHeader = req.headers.cookie;

    // ------------------------------------------------------------------
    // AUTHENTICATION
    // ------------------------------------------------------------------
    if (method === 'GET' && route === '/auth/me') {
      const user = await resolveSessionUser(client, cookieHeader);
      return ok({ user });
    }

    if (method === 'POST' && route === '/auth/login') {
      const body = parseBody(req.rawBody);
      const username = requireNonEmptyString(body.username, 'usuario', 64);
      const password = requireNonEmptyString(body.password, 'contraseña', 128);

      const res = await client.execute({
        sql: 'SELECT * FROM olympiad_users WHERE UPPER(username) = UPPER(?) LIMIT 1',
        args: [username],
      });
      const row = res.rows[0];
      if (!row || Number(row.is_active) !== 1) {
        throw new HttpError(401, 'Credenciales inválidas o cuenta desactivada.');
      }

      const valid = await verifyPassword(password, String(row.password_hash));
      if (!valid) {
        throw new HttpError(401, 'Credenciales inválidas o cuenta desactivada.');
      }

      const user = mapUserRow(row);
      const setCookie = buildSessionCookie(user, req.isHttps);
      return ok({ user }, 200, { 'Set-Cookie': setCookie });
    }

    if (method === 'POST' && route === '/auth/logout') {
      return ok(
        { loggedOut: true },
        200,
        { 'Set-Cookie': buildClearSessionCookie(req.isHttps) }
      );
    }

    if (method === 'PATCH' && route === '/auth/password') {
      const user = await requireRole(client, cookieHeader);
      const body = parseBody(req.rawBody);
      const currentPassword = requireNonEmptyString(body.currentPassword, 'contraseña actual', 128);
      const newPassword = requireNonEmptyString(body.newPassword, 'nueva contraseña', 128);

      if (newPassword.length < 6) {
        throw new HttpError(400, 'La nueva contraseña debe tener al menos 6 caracteres.');
      }

      const rowRes = await client.execute({
        sql: 'SELECT password_hash FROM olympiad_users WHERE id = ? LIMIT 1',
        args: [user.id],
      });
      const row = rowRes.rows[0];
      if (!row || !(await verifyPassword(currentPassword, String(row.password_hash)))) {
        throw new HttpError(401, 'La contraseña actual es incorrecta.');
      }

      const newHash = await hashPassword(newPassword);
      await client.execute({
        sql: 'UPDATE olympiad_users SET password_hash = ? WHERE id = ?',
        args: [newHash, user.id],
      });
      return ok({ changed: true });
    }

    // ------------------------------------------------------------------
    // PARTICIPANT GITHUB OAUTH & AUTO-SESSION
    // ------------------------------------------------------------------
    if (method === 'GET' && route === '/auth/github/status') {
      const cfg = getServerConfig();
      const participant = resolveParticipantSession(cookieHeader);
      return ok({
        oauthEnabled: Boolean(cfg.githubClientId && cfg.githubClientSecret),
        participant,
      });
    }

    const sanitizeOAuthNextPath = (raw: string | undefined): string => {
      if (raw === '/' || raw === '/index.html') return '/';
      if (raw === '/lista' || raw === '/lista/' || raw === '/lista.html') return '/lista';
      if (raw === '/olimpiadas' || raw === '/olimpiadas/') return '/olimpiadas/';
      if (
        raw &&
        /^(\/olimpiadas)?\/(registro|registrar|reglas|rubrica|guia|avances|progreso|clasificacion|podio)\/?$/i.test(
          raw
        )
      ) {
        return raw.replace(/\/+$/, '');
      }
      return '/olimpiadas/';
    };

    if (method === 'GET' && route === '/auth/github/login') {
      const cfg = getServerConfig();
      const nextPath = sanitizeOAuthNextPath(req.query.next);
      if (!cfg.githubClientId || !cfg.githubClientSecret) {
        return {
          status: 302,
          headers: {},
          body: null,
          redirectLocation: `${nextPath}?oauth=unconfigured`,
        };
      }
      const requestedScope =
        req.query.scope === 'public_repo' ? 'read:user public_repo' : 'read:user';
      const origin = req.origin || 'http://localhost:3000';
      const callbackUrl = `${origin}/olimpiadas/api/auth/github/callback`;
      const stateToken = signSignedPayload(
        { nonce: Date.now(), next: nextPath, requestedScope },
        cfg.sessionSecret,
        600
      );
      const authorizeUrl =
        `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(cfg.githubClientId)}` +
        `&redirect_uri=${encodeURIComponent(callbackUrl)}` +
        `&scope=${encodeURIComponent(requestedScope)}` +
        `&state=${encodeURIComponent(stateToken)}`;
      return {
        status: 302,
        headers: {},
        body: null,
        redirectLocation: authorizeUrl,
      };
    }

    if (method === 'GET' && route === '/auth/github/callback') {
      const cfg = getServerConfig();
      const code = req.query.code || '';
      const stateToken = req.query.state || '';
      const verifiedState = stateToken
        ? verifySignedPayload<{ next?: string; requestedScope?: string } & Record<string, unknown>>(
            stateToken,
            cfg.sessionSecret
          )
        : null;
      const nextPath = sanitizeOAuthNextPath(verifiedState?.next);

      if (!cfg.githubClientId || !cfg.githubClientSecret) {
        return { status: 302, headers: {}, body: null, redirectLocation: `${nextPath}?oauth=unconfigured` };
      }
      if (!code || !verifiedState) {
        return { status: 302, headers: {}, body: null, redirectLocation: `${nextPath}?oauth=error` };
      }

      const origin = req.origin || 'http://localhost:3000';
      const callbackUrl = `${origin}/olimpiadas/api/auth/github/callback`;
      const ghUser = await exchangeOAuthCodeForUser({
        code,
        clientId: cfg.githubClientId,
        clientSecret: cfg.githubClientSecret,
        redirectUri: callbackUrl,
      });

      const requestedWrite =
        typeof verifiedState.requestedScope === 'string' &&
        verifiedState.requestedScope.includes('public_repo');
      const hasRepoWriteScope =
        ghUser.scopes.includes('public_repo') ||
        ghUser.scopes.includes('repo') ||
        (requestedWrite && ghUser.accessToken.startsWith('ghu_'));

      const cookie = buildParticipantCookie(
        {
          githubUsername: ghUser.login,
          displayName: ghUser.name,
          avatarUrl: ghUser.avatarUrl,
          authMode: 'github_oauth',
          hasRepoWriteScope,
          oauthToken: hasRepoWriteScope ? ghUser.accessToken : undefined,
        },
        req.isHttps
      );

      return {
        status: 302,
        headers: { 'Set-Cookie': cookie },
        body: null,
        redirectLocation: `${nextPath}?oauth=ok`,
      };
    }

    if (method === 'POST' && route === '/auth/github/logout') {
      return ok(
        { loggedOut: true },
        200,
        { 'Set-Cookie': buildClearParticipantCookie(req.isHttps) }
      );
    }

    if (method === 'GET' && route === '/my-teams') {
      const participant = resolveParticipantSession(cookieHeader);
      if (!participant) {
        return ok({ participant: null, teams: [] as ParticipantTeamOverview[] });
      }

      const [teamsRes, countsRes] = await Promise.all([
        client.execute({
          sql: `SELECT t.*, o.name AS olympiad_name, o.category AS olympiad_category, o.status AS olympiad_status,
                       o.max_members AS olympiad_max_members, o.max_repos_per_captain AS olympiad_max_repos_per_captain
                FROM olympiad_teams t
                INNER JOIN olympiads o ON o.id = t.olympiad_id
                ORDER BY t.created_at DESC`,
          args: [],
        }),
        client.execute({
          sql: `SELECT team_id,
                       SUM(CASE WHEN activity_type = 'COMMIT' THEN 1 ELSE 0 END) AS commits,
                       SUM(CASE WHEN activity_type = 'BRANCH' AND event_subtype != 'MEMBER_CHANGE' THEN 1 ELSE 0 END) AS branches,
                       SUM(CASE WHEN activity_type = 'MERGE' THEN 1 ELSE 0 END) AS merges
                FROM olympiad_activity_logs
                GROUP BY team_id`,
          args: [],
        }),
      ]);

      const countsMap = new Map<number, TeamActivitySummary>();
      for (const row of countsRes.rows) {
        countsMap.set(Number(row.team_id), {
          commits: Number(row.commits ?? 0),
          branches: Number(row.branches ?? 0),
          merges: Number(row.merges ?? 0),
        });
      }

      const targetUserLower = participant.githubUsername.toLowerCase();
      const myTeams: ParticipantTeamOverview[] = [];

      for (const row of teamsRes.rows) {
        const mapped = mapTeamRow(row);
        const matchesMember = mapped.members.some((m) => m.github.toLowerCase() === targetUserLower);
        const matchesRegisteredTeam = participant.teamId !== undefined && mapped.id === participant.teamId;
        if (!matchesMember && !matchesRegisteredTeam) continue;

        myTeams.push({
          ...mapped,
          rank: 0,
          activity: countsMap.get(mapped.id) ?? { commits: 0, branches: 0, merges: 0 },
          olympiadName: String(row.olympiad_name),
          olympiadCategory: String(row.olympiad_category || 'Desarrollo de Software'),
          olympiadStatus: String(row.olympiad_status) as OlympiadStatus,
          olympiadMaxMembers: Math.max(1, Number(row.olympiad_max_members ?? MAX_TEAM_MEMBERS)),
          olympiadMaxReposPerCaptain: Math.max(1, Number(row.olympiad_max_repos_per_captain ?? 1)),
        });
      }

      return ok({ participant, teams: myTeams });
    }

    // ------------------------------------------------------------------
    // USERS (SUPER_ADMIN ONLY)
    // ------------------------------------------------------------------
    if (method === 'GET' && route === '/users') {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN']);
      const res = await client.execute(
        'SELECT id, username, role, display_name, is_active, created_at FROM olympiad_users ORDER BY id ASC'
      );
      return ok({ users: res.rows.map(mapUserRow) });
    }

    if (method === 'POST' && route === '/users') {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN']);
      const body = parseBody(req.rawBody);
      const username = requireNonEmptyString(body.username, 'usuario', 50).toUpperCase();
      const displayName = requireNonEmptyString(body.displayName, 'nombre visible', 80);
      const password = requireNonEmptyString(body.password, 'contraseña', 128);
      const role = requireNonEmptyString(body.role, 'rol', 20) as UserRole;

      if (password.length < 6) {
        throw new HttpError(400, 'La contraseña debe tener al menos 6 caracteres.');
      }
      if (role !== 'ADMIN' && role !== 'EVALUADOR') {
        throw new HttpError(400, 'Solo se pueden crear cuentas con rol ADMIN o EVALUADOR.');
      }
      if (!/^[A-Z0-9_.-]{3,50}$/.test(username)) {
        throw new HttpError(400, 'El usuario solo puede contener letras, números, "_", "." o "-".');
      }

      const dup = await client.execute({
        sql: 'SELECT id FROM olympiad_users WHERE UPPER(username) = UPPER(?) LIMIT 1',
        args: [username],
      });
      if (dup.rows.length > 0) {
        throw new HttpError(409, `El usuario "${username}" ya existe.`);
      }

      const passwordHash = await hashPassword(password);
      const inserted = await client.execute({
        sql: `INSERT INTO olympiad_users (username, password_hash, role, display_name, is_active)
              VALUES (?, ?, ?, ?, 1)`,
        args: [username, passwordHash, role, displayName],
      });
      const createdRow = await client.execute({
        sql: 'SELECT id, username, role, display_name, is_active, created_at FROM olympiad_users WHERE id = ?',
        args: [Number(inserted.lastInsertRowid)],
      });
      return ok({ user: mapUserRow(createdRow.rows[0]!) }, 201);
    }

    const userMatch = matchPath(route, /^\/users\/(\d+)$/);
    if (method === 'PATCH' && userMatch) {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN']);
      const targetId = parsePositiveInt(userMatch[0], 'id');

      const existingRes = await client.execute({
        sql: 'SELECT id, username, role, display_name, is_active, created_at FROM olympiad_users WHERE id = ? LIMIT 1',
        args: [targetId],
      });
      const existingRow = existingRes.rows[0];
      if (!existingRow) throw new HttpError(404, 'Usuario no encontrado.');

      const targetUser = mapUserRow(existingRow);
      if (targetUser.username.toUpperCase() === SEED_SUPER_ADMIN_USER || targetUser.role === 'SUPER_ADMIN') {
        throw new HttpError(403, 'La cuenta raíz CIENCIA_TECNOLOGIA (SUPER_ADMIN) no puede ser alterada desde este módulo.');
      }

      const body = parseBody(req.rawBody);
      const displayName =
        body.displayName !== undefined
          ? requireNonEmptyString(body.displayName, 'nombre visible', 80)
          : targetUser.displayName;
      const role =
        body.role !== undefined ? (requireNonEmptyString(body.role, 'rol', 20) as UserRole) : targetUser.role;
      if (role !== 'ADMIN' && role !== 'EVALUADOR') {
        throw new HttpError(400, 'El rol asignable debe ser ADMIN o EVALUADOR.');
      }
      const isActive = body.isActive !== undefined ? (body.isActive ? 1 : 0) : targetUser.isActive ? 1 : 0;

      await client.execute({
        sql: 'UPDATE olympiad_users SET display_name = ?, role = ?, is_active = ? WHERE id = ?',
        args: [displayName, role, isActive, targetId],
      });

      if (typeof body.password === 'string' && body.password.trim().length > 0) {
        if (body.password.trim().length < 6) {
          throw new HttpError(400, 'La nueva contraseña debe tener al menos 6 caracteres.');
        }
        const newHash = await hashPassword(body.password.trim());
        await client.execute({
          sql: 'UPDATE olympiad_users SET password_hash = ? WHERE id = ?',
          args: [newHash, targetId],
        });
      }

      const updated = await client.execute({
        sql: 'SELECT id, username, role, display_name, is_active, created_at FROM olympiad_users WHERE id = ?',
        args: [targetId],
      });
      return ok({ user: mapUserRow(updated.rows[0]!) });
    }

    if (method === 'DELETE' && userMatch) {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN']);
      const targetId = parsePositiveInt(userMatch[0], 'id');
      const existingRes = await client.execute({
        sql: 'SELECT id, username, role FROM olympiad_users WHERE id = ? LIMIT 1',
        args: [targetId],
      });
      const existingRow = existingRes.rows[0];
      if (!existingRow) throw new HttpError(404, 'Usuario no encontrado.');
      if (
        String(existingRow.username).toUpperCase() === SEED_SUPER_ADMIN_USER ||
        String(existingRow.role) === 'SUPER_ADMIN'
      ) {
        throw new HttpError(403, 'La cuenta raíz CIENCIA_TECNOLOGIA (SUPER_ADMIN) no puede eliminarse.');
      }
      await client.execute({ sql: 'DELETE FROM olympiad_users WHERE id = ?', args: [targetId] });
      return ok({ deleted: true });
    }

    // ------------------------------------------------------------------
    // MEDIA UPLOADS (Cloudflare R2)
    // ------------------------------------------------------------------
    if (method === 'POST' && route === '/uploads/olympiad-image') {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const cfg = getServerConfig();
      if (!cfg.r2) {
        throw new HttpError(
          503,
          'Cloudflare R2 no está configurado en el servidor (faltan R2_ENDPOINT, R2_PUBLIC_URL, R2_ACCESS_KEY_ID o R2_SECRET_ACCESS_KEY).'
        );
      }
      const body = parseBody(req.rawBody);
      const base64Data = requireNonEmptyString(body.base64Data, 'archivo de imagen', 6_000_000);
      const contentType = optionalString(body.contentType);
      const slugHint = optionalString(body.slugHint);
      const uploaded = await uploadImageToR2(cfg.r2, {
        base64Data,
        contentType,
        slugHint,
      });
      return ok(
        {
          imageUrl: uploaded.url,
          key: uploaded.key,
          contentType: uploaded.contentType,
          sizeBytes: uploaded.sizeBytes,
        },
        201
      );
    }

    // ------------------------------------------------------------------
    // OLYMPIADS
    // ------------------------------------------------------------------
    if (method === 'GET' && route === '/olympiads/default-template') {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const maxMembersParam = req.query.maxMembers ? Number(req.query.maxMembers) : MAX_TEAM_MEMBERS;
      const safeMax = Number.isInteger(maxMembersParam) && maxMembersParam >= 1 && maxMembersParam <= 20
        ? maxMembersParam
        : MAX_TEAM_MEMBERS;
      return ok({ template: syncReadmeTemplateMembers(DEFAULT_README_TEMPLATE, safeMax) });
    }

    if (method === 'GET' && route === '/olympiads') {
      const user = await resolveSessionUser(client, cookieHeader);
      const includeAll = Boolean(user) && req.query.scope === 'all';
      const sql = includeAll
        ? 'SELECT * FROM olympiads ORDER BY CASE status WHEN \'ACTIVE\' THEN 0 WHEN \'DRAFT\' THEN 1 ELSE 2 END, id DESC'
        : "SELECT * FROM olympiads WHERE status IN ('ACTIVE', 'CLOSED') ORDER BY CASE status WHEN 'ACTIVE' THEN 0 ELSE 1 END, id DESC";
      const res = await client.execute(sql);
      return ok({ olympiads: res.rows.map(mapOlympiadRow) });
    }

    if (method === 'POST' && route === '/olympiads') {
      const user = await requireRole(client, cookieHeader, ['SUPER_ADMIN']);
      const body = parseBody(req.rawBody);
      const created = await createOlympiadRecord(client, user.id, {
        name: body.name,
        slug: body.slug,
        githubTopic: body.githubTopic,
        category: body.category,
        maxMembers: body.maxMembers,
        maxReposPerCaptain: body.maxReposPerCaptain,
        description: body.description,
        imageUrl: body.imageUrl,
        status: body.status,
        readmeTemplate: body.readmeTemplate,
      });
      return ok({ olympiad: created }, 201);
    }

    const duplicateOlympiadMatch = matchPath(route, /^\/olympiads\/(\d+)\/duplicate$/);
    if (method === 'POST' && duplicateOlympiadMatch) {
      const user = await requireRole(client, cookieHeader, ['SUPER_ADMIN']);
      const sourceId = parsePositiveInt(duplicateOlympiadMatch[0], 'olympiadId');
      const source = await getOlympiadOrThrow(client, sourceId);
      const body = parseBody(req.rawBody);

      const created = await createOlympiadRecord(
        client,
        user.id,
        {
          name: body.name,
          slug: body.slug,
          githubTopic: body.githubTopic,
          category: body.category ?? source.category,
          maxMembers: body.maxMembers ?? source.maxMembers,
          maxReposPerCaptain: body.maxReposPerCaptain ?? source.maxReposPerCaptain,
          description: body.description !== undefined ? body.description : source.description,
          imageUrl: body.imageUrl !== undefined ? body.imageUrl : source.imageUrl,
          status: body.status ?? 'DRAFT',
          readmeTemplate: body.readmeTemplate ?? source.readmeTemplate,
        },
        source.readmeTemplate
      );

      let copiedRubricsCount = 0;
      const copyRubrics = body.copyRubrics !== false;
      if (copyRubrics) {
        const rubricsRes = await client.execute({
          sql: 'SELECT title, description, max_points, sort_order FROM olympiad_rubrics WHERE olympiad_id = ? ORDER BY sort_order ASC, id ASC',
          args: [sourceId],
        });
        for (const r of rubricsRes.rows) {
          await client.execute({
            sql: `INSERT INTO olympiad_rubrics (olympiad_id, title, description, max_points, sort_order)
                  VALUES (?, ?, ?, ?, ?)`,
            args: [
              created.id,
              String(r.title),
              String(r.description ?? ''),
              Number(r.max_points ?? 0),
              Number(r.sort_order ?? 0),
            ],
          });
          copiedRubricsCount++;
        }
      }

      return ok({ olympiad: created, copiedRubricsCount }, 201);
    }

    const olympiadMatch = matchPath(route, /^\/olympiads\/(\d+)$/);
    if (method === 'PATCH' && olympiadMatch) {
      const user = await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const olympiadId = parsePositiveInt(olympiadMatch[0], 'olympiadId');
      const current = await getOlympiadOrThrow(client, olympiadId);
      const body = parseBody(req.rawBody);

      const readmeTemplate =
        body.readmeTemplate !== undefined
          ? requireNonEmptyString(body.readmeTemplate, 'plantilla README.md', 40000)
          : current.readmeTemplate;
      const maxMembers =
        body.maxMembers !== undefined ? Number(body.maxMembers) : current.maxMembers;
      if (!Number.isInteger(maxMembers) || maxMembers < 1 || maxMembers > 20) {
        throw new HttpError(400, 'El máximo de integrantes por equipo debe estar entre 1 y 20.');
      }
      const maxReposPerCaptain = parseMaxReposPerCaptain(body.maxReposPerCaptain, current.maxReposPerCaptain);
      const finalTemplate =
        body.maxMembers !== undefined && maxMembers !== current.maxMembers
          ? syncReadmeTemplateMembers(readmeTemplate, maxMembers)
          : readmeTemplate;

      if (user.role === 'ADMIN') {
        // ADMIN can manage README template, max_members and max_repos_per_captain, while SUPER_ADMIN manages metadata/status
        await client.execute({
          sql: 'UPDATE olympiads SET readme_template = ?, max_members = ?, max_repos_per_captain = ? WHERE id = ?',
          args: [finalTemplate, maxMembers, maxReposPerCaptain, olympiadId],
        });
      } else {
        const name = body.name !== undefined ? requireNonEmptyString(body.name, 'nombre', 120) : current.name;
        const slug =
          body.slug !== undefined ? slugify(requireNonEmptyString(body.slug, 'slug', 40), 40) : current.slug;
        if (!slug) throw new HttpError(400, 'El slug no es válido.');
        const githubTopic =
          body.githubTopic !== undefined
            ? slugify(requireNonEmptyString(body.githubTopic, 'topic', 35), 35)
            : current.githubTopic;
        if (!githubTopic) throw new HttpError(400, 'El topic de GitHub no es válido.');
        const category =
          body.category !== undefined
            ? requireNonEmptyString(body.category, 'categoría', 80)
            : current.category;
        const status =
          body.status !== undefined
            ? (requireNonEmptyString(body.status, 'estado', 12) as OlympiadStatus)
            : current.status;
        if (!['DRAFT', 'ACTIVE', 'CLOSED'].includes(status)) {
          throw new HttpError(400, 'Estado inválido.');
        }

        const description =
          body.description !== undefined
            ? sanitizeOlympiadDescription(body.description)
            : current.description;
        const imageUrl =
          body.imageUrl !== undefined
            ? sanitizeOlympiadImageUrl(body.imageUrl)
            : current.imageUrl;

        await client.execute({
          sql: `UPDATE olympiads
                SET name = ?, slug = ?, github_topic = ?, category = ?, max_members = ?, max_repos_per_captain = ?, description = ?, image_url = ?, readme_template = ?, status = ?
                WHERE id = ?`,
          args: [
            name,
            slug,
            githubTopic,
            category,
            maxMembers,
            maxReposPerCaptain,
            description,
            imageUrl,
            finalTemplate,
            status,
            olympiadId,
          ],
        });

        let closureSummary:
          | {
              totalTeams: number;
              lockedMainCount: number;
              lockedProduccionCount: number;
              missingProduccionCount: number;
              warnings: string[];
            }
          | undefined;

        if (status === 'CLOSED' && current.status !== 'CLOSED') {
          const cfg = getServerConfig();
          await client.execute({
            sql: 'UPDATE olympiad_teams SET main_frozen = 1 WHERE olympiad_id = ?',
            args: [olympiadId],
          });

          const teamsRes = await client.execute({
            sql: 'SELECT id, github_repo FROM olympiad_teams WHERE olympiad_id = ?',
            args: [olympiadId],
          });

          let lockedMainCount = 0;
          let lockedProduccionCount = 0;
          let missingProduccionCount = 0;
          const warnings: string[] = [];

          await Promise.all(
            teamsRes.rows.map(async (row) => {
              const repoName = String(row.github_repo);
              const [mainRes, prodRes] = await Promise.all([
                applyGitHubBranchFreeze(repoName, 'main', true, cfg.olympiadsGithubTokens),
                applyGitHubBranchFreeze(repoName, 'produccion', true, cfg.olympiadsGithubTokens),
              ]);

              if (mainRes.applied) {
                lockedMainCount += 1;
              } else if (mainRes.warning) {
                warnings.push(mainRes.warning);
              }

              if (prodRes.applied) {
                lockedProduccionCount += 1;
              } else if (prodRes.branchMissing) {
                missingProduccionCount += 1;
              } else if (prodRes.warning) {
                warnings.push(prodRes.warning);
              }
            })
          );

          closureSummary = {
            totalTeams: teamsRes.rows.length,
            lockedMainCount,
            lockedProduccionCount,
            missingProduccionCount,
            warnings: warnings.slice(0, 10),
          };
        }

        const updated = await getOlympiadOrThrow(client, olympiadId);
        return ok({ olympiad: updated, ...(closureSummary ? { closureSummary } : {}) });
      }

      const updated = await getOlympiadOrThrow(client, olympiadId);
      return ok({ olympiad: updated });
    }

    if (method === 'DELETE' && olympiadMatch) {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN']);
      const olympiadId = parsePositiveInt(olympiadMatch[0], 'olympiadId');
      await getOlympiadOrThrow(client, olympiadId);
      await client.execute({ sql: 'DELETE FROM olympiads WHERE id = ?', args: [olympiadId] });
      return ok({ deleted: true });
    }

    // ------------------------------------------------------------------
    // RUBRICS
    // ------------------------------------------------------------------
    if (method === 'GET' && route === '/rubrics') {
      const olympiadId = parsePositiveInt(req.query.olympiadId, 'olympiadId');
      const res = await client.execute({
        sql: 'SELECT * FROM olympiad_rubrics WHERE olympiad_id = ? ORDER BY sort_order ASC, id ASC',
        args: [olympiadId],
      });
      return ok({ rubrics: res.rows.map(mapRubricRow) });
    }

    if (method === 'POST' && route === '/rubrics') {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const body = parseBody(req.rawBody);
      const olympiadId = parsePositiveInt(body.olympiadId, 'olympiadId');
      await getOlympiadOrThrow(client, olympiadId);
      const title = requireNonEmptyString(body.title, 'título del criterio', 120);
      const description = optionalString(body.description, 500);
      const maxPoints = requireFiniteNumber(body.maxPoints, 'puntaje máximo', 0, 1000);
      const sortOrder = body.sortOrder !== undefined ? requireFiniteNumber(body.sortOrder, 'orden', 0, 1000) : 0;

      const ins = await client.execute({
        sql: `INSERT INTO olympiad_rubrics (olympiad_id, title, description, max_points, sort_order)
              VALUES (?, ?, ?, ?, ?)`,
        args: [olympiadId, title, description, maxPoints, Math.trunc(sortOrder)],
      });
      const row = await client.execute({
        sql: 'SELECT * FROM olympiad_rubrics WHERE id = ?',
        args: [Number(ins.lastInsertRowid)],
      });
      return ok({ rubric: mapRubricRow(row.rows[0]!) }, 201);
    }

    const rubricMatch = matchPath(route, /^\/rubrics\/(\d+)$/);
    if (method === 'PATCH' && rubricMatch) {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const rubricId = parsePositiveInt(rubricMatch[0], 'rubricId');
      const curRes = await client.execute({
        sql: 'SELECT * FROM olympiad_rubrics WHERE id = ? LIMIT 1',
        args: [rubricId],
      });
      const curRow = curRes.rows[0];
      if (!curRow) throw new HttpError(404, 'Criterio de rúbrica no encontrado.');
      const cur = mapRubricRow(curRow);

      const body = parseBody(req.rawBody);
      const title = body.title !== undefined ? requireNonEmptyString(body.title, 'título', 120) : cur.title;
      const description = body.description !== undefined ? optionalString(body.description, 500) : cur.description;
      const maxPoints =
        body.maxPoints !== undefined ? requireFiniteNumber(body.maxPoints, 'puntaje máximo', 0, 1000) : cur.maxPoints;
      const sortOrder =
        body.sortOrder !== undefined ? Math.trunc(requireFiniteNumber(body.sortOrder, 'orden', 0, 1000)) : cur.sortOrder;

      await client.execute({
        sql: 'UPDATE olympiad_rubrics SET title = ?, description = ?, max_points = ?, sort_order = ? WHERE id = ?',
        args: [title, description, maxPoints, sortOrder, rubricId],
      });
      const updated = await client.execute({
        sql: 'SELECT * FROM olympiad_rubrics WHERE id = ?',
        args: [rubricId],
      });
      return ok({ rubric: mapRubricRow(updated.rows[0]!) });
    }

    if (method === 'DELETE' && rubricMatch) {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const rubricId = parsePositiveInt(rubricMatch[0], 'rubricId');
      const affectedRes = await client.execute({
        sql: 'SELECT DISTINCT team_id FROM olympiad_team_scores WHERE rubric_id = ?',
        args: [rubricId],
      });
      await client.execute({
        sql: 'DELETE FROM olympiad_team_scores WHERE rubric_id = ?',
        args: [rubricId],
      });
      const del = await client.execute({
        sql: 'DELETE FROM olympiad_rubrics WHERE id = ?',
        args: [rubricId],
      });
      if (Number(del.rowsAffected ?? 0) === 0) {
        throw new HttpError(404, 'Criterio de rúbrica no encontrado.');
      }
      for (const row of affectedRes.rows) {
        await recalculateTeamRubricScore(client, Number(row.team_id));
      }
      return ok({ deleted: true });
    }

    // ------------------------------------------------------------------
    // TEAMS, REGISTRATION & LEADERBOARD (ONLY PARTICIPATING TEAMS)
    // ------------------------------------------------------------------
    if (method === 'GET' && route === '/teams') {
      const olympiadId = parsePositiveInt(req.query.olympiadId, 'olympiadId');
      const teams = await fetchLeaderboard(client, olympiadId);
      return ok({ teams });
    }

    if (method === 'POST' && route === '/teams/register') {
      const body = parseBody(req.rawBody);
      const olympiadId = parsePositiveInt(body.olympiadId, 'olimpiada');
      const olympiad = await getOlympiadOrThrow(client, olympiadId);
      if (olympiad.status !== 'ACTIVE') {
        throw new HttpError(400, 'La olimpiada seleccionada no está abierta para inscripciones.');
      }

      const projectName = requireNonEmptyString(body.projectName, 'nombre del proyecto', 100);
      const teamName = requireNonEmptyString(body.teamName, 'nombre del equipo', 80);
      const description = optionalString(body.description, 1200);
      if (Array.isArray(body.members) && body.members.length > olympiad.maxMembers) {
        throw new HttpError(
          400,
          `Esta olimpiada permite un máximo de ${olympiad.maxMembers} integrante(s) por equipo.`
        );
      }
      const members = sanitizeMembers(body.members, olympiad.maxMembers);

      if (members.length === 0) {
        throw new HttpError(400, 'Debes registrar al menos 1 integrante con nombre y usuario de GitHub.');
      }
      if (!members.some((m) => m.isCaptain)) {
        members[0]!.isCaptain = true;
      }
      for (const member of members) {
        if (!isValidGitHubUsername(member.github)) {
          throw new HttpError(400, `El usuario de GitHub "${member.github}" no tiene un formato válido.`);
        }
      }

      const teamSlug = slugify(teamName, 44);
      if (!teamSlug) {
        throw new HttpError(400, 'El nombre del equipo debe contener letras o números válidos.');
      }

      const githubRepo = buildGitHubRepoName(olympiad.slug, teamSlug);

      const dupTeam = await client.execute({
        sql: 'SELECT id FROM olympiad_teams WHERE (olympiad_id = ? AND team_slug = ?) OR LOWER(github_repo) = LOWER(?) LIMIT 1',
        args: [olympiadId, teamSlug, githubRepo],
      });
      if (dupTeam.rows.length > 0) {
        throw new HttpError(
          409,
          `Ya existe un equipo registrado con nombre similar o repositorio "${githubRepo}" en esta olimpiada.`
        );
      }

      const existingTeamsRes = await client.execute({
        sql: 'SELECT id, team_name, members_json FROM olympiad_teams WHERE olympiad_id = ?',
        args: [olympiadId],
      });
      const maxReposPerCaptain = Math.max(1, olympiad.maxReposPerCaptain || 1);
      const captain = getTeamCaptain(members)!;
      const captainKey = captain.github.toLowerCase();
      const captainTeams: string[] = [];
      const memberTeamsMap = new Map<string, string[]>();

      for (const row of existingTeamsRes.rows) {
        const tName = String(row.team_name ?? '');
        const parsedMembers = parseMembersJson(String(row.members_json ?? '[]'));
        if (isTeamCaptain(parsedMembers, captain.github)) {
          captainTeams.push(tName);
        }
        for (const m of parsedMembers) {
          const k = m.github.toLowerCase();
          const list = memberTeamsMap.get(k) ?? [];
          list.push(tName);
          memberTeamsMap.set(k, list);
        }
      }

      if (captainTeams.length >= maxReposPerCaptain) {
        throw new HttpError(
          409,
          maxReposPerCaptain === 1
            ? `El capitán @${captain.github} ya creó 1 repositorio ("${captainTeams[0]}") en esta olimpiada. Máximo permitido: 1.`
            : `El capitán @${captain.github} ya creó ${captainTeams.length} repositorio(s) en esta olimpiada (máximo permitido por capitán: ${maxReposPerCaptain}).`
        );
      }

      for (const member of members) {
        const key = member.github.toLowerCase();
        const joinedTeams = memberTeamsMap.get(key) ?? [];
        if (maxReposPerCaptain === 1 && joinedTeams.length > 0) {
          throw new HttpError(
            409,
            `El integrante @${member.github} ya pertenece al equipo "${joinedTeams[0]}" en esta olimpiada. Solo se permite 1 equipo por integrante.`
          );
        }
        if (maxReposPerCaptain > 1 && key !== captainKey && joinedTeams.length >= maxReposPerCaptain) {
          throw new HttpError(
            409,
            `El integrante @${member.github} ya participa en ${joinedTeams.length} equipo(s) dentro de esta olimpiada (máximo ${maxReposPerCaptain}).`
          );
        }
      }

      const cfg = getServerConfig();
      if (cfg.olympiadsGithubTokens.length === 0) {
        throw new HttpError(
          503,
          'Falta configurar GITHUB_TOKEN_OLIMPIADAS o GITHUB_TOKEN en el servidor para crear repositorios en UPTPC.'
        );
      }

      const expectedRepoUrl = `https://github.com/UPTPC/${githubRepo}`;
      const readmeContent = renderReadmeTemplate(olympiad.readmeTemplate, {
        projectName,
        teamName,
        description,
        members,
        repoUrl: expectedRepoUrl,
        repoSlug: githubRepo,
        olympiadName: olympiad.name,
      });

      const ghResult = await createOlympiadRepository({
        repoName: githubRepo,
        description: `${projectName} — Equipo ${teamName} (${olympiad.name})`,
        topics: [olympiad.githubTopic, 'uptpc', 'olimpiadas-programacion'],
        readmeContent,
        members,
        token: cfg.olympiadsGithubTokens,
      });

      const ins = await client.execute({
        sql: `INSERT INTO olympiad_teams
                (olympiad_id, project_name, team_name, team_slug, github_repo, github_url, members_json, description, last_synced_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        args: [
          olympiadId,
          projectName,
          teamName,
          teamSlug,
          ghResult.repoName,
          ghResult.htmlUrl,
          JSON.stringify(members),
          description,
        ],
      });

      const teamId = Number(ins.lastInsertRowid);
      const leadUser = captain.github || members[0]?.github || teamSlug;
      await insertActivityLogIdempotent(client, {
        teamId,
        githubUsername: leadUser,
        activityType: 'BRANCH',
        refName: 'main',
        summary: 'Rama inicial main creada al registrar equipo',
        externalId: 'branch:main',
      });
      if (ghResult.readmeCommitted) {
        await insertActivityLogIdempotent(client, {
          teamId,
          githubUsername: leadUser,
          activityType: 'COMMIT',
          refName: 'main',
          summary: 'docs: inicializar README oficial de Olimpiadas UPTPC',
          externalId: `init-readme:${ghResult.repoName}`,
        });
      }

      const createdRow = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ?',
        args: [teamId],
      });
      const createdTeam = mapTeamRow(createdRow.rows[0]!);
      const existingParticipant = resolveParticipantSession(cookieHeader);
      const responseHeaders: Record<string, string> = {};
      if (!existingParticipant) {
        responseHeaders['Set-Cookie'] = buildParticipantCookie(
          {
            githubUsername: leadUser,
            displayName: captain.name || members[0]?.name || leadUser,
            avatarUrl: '',
            authMode: 'team_registration',
            teamId: createdTeam.id,
          },
          req.isHttps
        );
      }

      const responseData: TeamRegistrationResponse = {
        team: createdTeam,
        invitationsUrl: ghResult.invitationsUrl,
        collaborators: ghResult.collaborators,
        readmeGenerated: ghResult.readmeCommitted,
      };
      return ok(responseData, 201, responseHeaders);
    }

    const teamMatch = matchPath(route, /^\/teams\/(\d+)$/);
    if (method === 'PATCH' && teamMatch) {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN']);
      const teamId = parsePositiveInt(teamMatch[0], 'teamId');
      const curRes = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ? LIMIT 1',
        args: [teamId],
      });
      const curRow = curRes.rows[0];
      if (!curRow) throw new HttpError(404, 'Equipo no encontrado.');
      const cur = mapTeamRow(curRow);

      const body = parseBody(req.rawBody);
      const projectName =
        body.projectName !== undefined
          ? requireNonEmptyString(body.projectName, 'nombre del proyecto', 100)
          : cur.projectName;
      const teamName =
        body.teamName !== undefined
          ? requireNonEmptyString(body.teamName, 'nombre del equipo', 80)
          : cur.teamName;
      const description =
        body.description !== undefined ? optionalString(body.description, 1200) : cur.description;

      let members = cur.members;
      let collaboratorsSync:
        | Awaited<ReturnType<typeof syncTeamRepositoryCollaborators>>
        | undefined;
      if (body.members !== undefined) {
        const olympiad = await getOlympiadOrThrow(client, cur.olympiadId);
        if (Array.isArray(body.members) && body.members.length > olympiad.maxMembers) {
          throw new HttpError(
            400,
            `Esta olimpiada permite un máximo de ${olympiad.maxMembers} integrante(s) por equipo.`
          );
        }
        const sanitized = sanitizeMembers(body.members, olympiad.maxMembers);
        if (sanitized.length === 0) {
          throw new HttpError(400, 'Debe permanecer al menos 1 integrante válido.');
        }
        for (const m of sanitized) {
          if (!isValidGitHubUsername(m.github)) {
            throw new HttpError(400, `Usuario GitHub "${m.github}" inválido.`);
          }
        }

        // Preserve existing roles and captaincy when the simple modal only edits name | @github
        const prevMap = new Map(cur.members.map((m) => [m.github.toLowerCase(), m]));
        const merged = sanitized.map((m) => {
          const prev = prevMap.get(m.github.toLowerCase());
          return {
            name: m.name,
            github: m.github,
            ...(m.role ? { role: m.role } : prev?.role ? { role: prev.role } : {}),
            ...(m.isCaptain !== undefined
              ? m.isCaptain
                ? { isCaptain: true }
                : {}
              : prev?.isCaptain
                ? { isCaptain: true }
                : {}),
          };
        });
        const capIdx = merged.findIndex((m) => m.isCaptain);
        const resolvedCapIdx = capIdx >= 0 ? capIdx : 0;
        merged.forEach((m, idx) => {
          if (idx === resolvedCapIdx) m.isCaptain = true;
          else delete m.isCaptain;
        });

        const nextKeys = new Set(merged.map((m) => m.github.toLowerCase()));
        const added = merged.filter((m) => !prevMap.has(m.github.toLowerCase())).map((m) => m.github);
        const removed = cur.members.filter((m) => !nextKeys.has(m.github.toLowerCase())).map((m) => m.github);
        if (added.length > 0 || removed.length > 0) {
          const cfg = getServerConfig();
          if (cfg.olympiadsGithubTokens.length > 0) {
            collaboratorsSync = await syncTeamRepositoryCollaborators(
              cur.githubRepo,
              added,
              removed,
              cfg.olympiadsGithubTokens
            );
          }
        }
        members = merged;
      }

      await client.execute({
        sql: `UPDATE olympiad_teams
              SET project_name = ?, team_name = ?, description = ?, members_json = ?
              WHERE id = ?`,
        args: [projectName, teamName, description, JSON.stringify(members), teamId],
      });
      const updatedRes = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ?',
        args: [teamId],
      });
      return ok({
        team: mapTeamRow(updatedRes.rows[0]!),
        ...(collaboratorsSync ? { collaborators: collaboratorsSync } : {}),
      });
    }

    const teamMembersMatch = matchPath(route, /^\/teams\/(\d+)\/members$/);
    if (method === 'PUT' && teamMembersMatch) {
      const teamId = parsePositiveInt(teamMembersMatch[0], 'teamId');
      const teamRes = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ? LIMIT 1',
        args: [teamId],
      });
      const teamRow = teamRes.rows[0];
      if (!teamRow) throw new HttpError(404, 'Equipo no encontrado.');

      const currentTeam = mapTeamRow(teamRow);
      const olympiad = await getOlympiadOrThrow(client, currentTeam.olympiadId);

      // Autorización: SUPER_ADMIN, ADMIN o el Capitán del equipo autenticado por GitHub
      const adminUser = await resolveSessionUser(client, cookieHeader);
      const isStaffManager = adminUser?.role === 'SUPER_ADMIN' || adminUser?.role === 'ADMIN';
      const participant = isStaffManager ? null : resolveParticipantSession(cookieHeader);

      if (!isStaffManager) {
        if (!participant) {
          if (adminUser) {
            throw new HttpError(
              403,
              `Tu rol (${adminUser.role}) no tiene permisos para modificar integrantes, roles ni repositorios.`
            );
          }
          throw new HttpError(401, 'Debes iniciar sesión con GitHub (como Capitán) o como Administrador.');
        }
        if (!isTeamCaptain(currentTeam.members, participant.githubUsername)) {
          const currentCap = getTeamCaptain(currentTeam.members);
          const capHint = currentCap ? ` (Capitán actual: @${currentCap.github})` : '';
          throw new HttpError(
            403,
            `Solo el Capitán del equipo${capHint} o un Administrador pueden modificar integrantes, roles y repositorio.`
          );
        }
      }

      const body = parseBody(req.rawBody);
      const reason = requireNonEmptyString(body.reason, 'justificación del cambio', 500);
      if (reason.length < 5) {
        throw new HttpError(400, 'La justificación debe tener al menos 5 caracteres.');
      }

      const nextProjectName =
        body.projectName !== undefined
          ? requireNonEmptyString(body.projectName, 'nombre del proyecto', 100)
          : currentTeam.projectName;
      const nextTeamName =
        body.teamName !== undefined
          ? requireNonEmptyString(body.teamName, 'nombre del equipo', 80)
          : currentTeam.teamName;
      const nextDescription =
        body.description !== undefined
          ? optionalString(body.description, 1200)
          : currentTeam.description;
      const reinviteAll = body.reinviteAll === true;

      const nextTeamSlug = slugify(nextTeamName, 44);
      if (!nextTeamSlug) {
        throw new HttpError(400, 'El nombre del equipo debe contener letras o números válidos.');
      }

      const cleanedRepoInput =
        body.githubRepo !== undefined
          ? normalizeGitHubRepoInput(requireNonEmptyString(body.githubRepo, 'nombre del repositorio', 200))
          : currentTeam.githubRepo;
      const nextGithubRepo =
        cleanedRepoInput === currentTeam.githubRepo
          ? currentTeam.githubRepo
          : slugify(cleanedRepoInput, 100);
      if (!nextGithubRepo) {
        throw new HttpError(400, 'El nombre del repositorio no es válido.');
      }

      if (nextTeamSlug !== currentTeam.teamSlug) {
        const dupSlug = await client.execute({
          sql: 'SELECT id FROM olympiad_teams WHERE olympiad_id = ? AND team_slug = ? AND id != ? LIMIT 1',
          args: [currentTeam.olympiadId, nextTeamSlug, teamId],
        });
        if (dupSlug.rows.length > 0) {
          throw new HttpError(409, 'Ya existe otro equipo con ese nombre en esta olimpiada.');
        }
      }

      if (nextGithubRepo.toLowerCase() !== currentTeam.githubRepo.toLowerCase()) {
        const dupRepo = await client.execute({
          sql: 'SELECT id FROM olympiad_teams WHERE LOWER(github_repo) = LOWER(?) AND id != ? LIMIT 1',
          args: [nextGithubRepo, teamId],
        });
        if (dupRepo.rows.length > 0) {
          throw new HttpError(409, 'Ya existe otro repositorio registrado con ese nombre.');
        }
      }

      if (!Array.isArray(body.members)) {
        throw new HttpError(400, 'Debes enviar el arreglo de integrantes.');
      }

      const nextMembers = sanitizeMembers(body.members, MAX_ALLOWED_TEAM_MEMBERS);
      if (nextMembers.length === 0) {
        throw new HttpError(400, 'El equipo debe tener al menos 1 integrante.');
      }
      for (const m of nextMembers) {
        if (!isValidGitHubUsername(m.github)) {
          throw new HttpError(400, `El usuario de GitHub "${m.github}" no tiene un formato válido.`);
        }
      }

      // Garantizar un único capitán
      const captainIdx = nextMembers.findIndex((m) => m.isCaptain);
      const resolvedCaptainIdx = captainIdx >= 0 ? captainIdx : 0;
      nextMembers.forEach((m, idx) => {
        if (idx === resolvedCaptainIdx) m.isCaptain = true;
        else delete m.isCaptain;
      });
      const nextCaptain = nextMembers[resolvedCaptainIdx]!;

      const oldMap = new Map(currentTeam.members.map((m) => [m.github.toLowerCase(), m]));
      const newMap = new Map(nextMembers.map((m) => [m.github.toLowerCase(), m]));
      const currentCaptain = getTeamCaptain(currentTeam.members);
      const captainChanged =
        !currentCaptain || currentCaptain.github.toLowerCase() !== nextCaptain.github.toLowerCase();

      const removedUsernames: string[] = [];
      const addedUsernames: string[] = [];
      const changeParts: string[] = [];

      for (const [key, oldM] of oldMap.entries()) {
        if (!newMap.has(key)) {
          removedUsernames.push(oldM.github);
          changeParts.push(`Salida: @${oldM.github} (${oldM.role || 'Sin rol'})`);
        }
      }

      for (const [key, newM] of newMap.entries()) {
        const prev = oldMap.get(key);
        if (!prev) {
          addedUsernames.push(newM.github);
          changeParts.push(`Ingreso: @${newM.github} [${newM.role || 'Sin rol'}]`);
        } else {
          const prevRole = prev.role || '';
          const nextRole = newM.role || '';
          const prevCap = Boolean(prev.isCaptain);
          const nextCap = Boolean(newM.isCaptain);
          if (prevRole !== nextRole || prevCap !== nextCap || prev.name !== newM.name) {
            const capTag = nextCap && !prevCap ? ' (Nuevo Capitán)' : '';
            changeParts.push(
              `Actualización @${newM.github}: ${prevRole || 'Sin rol'} → ${nextRole || 'Sin rol'}${capTag}`
            );
          }
        }
      }

      if (
        nextMembers.length > olympiad.maxMembers &&
        (addedUsernames.length > 0 || nextMembers.length > currentTeam.members.length)
      ) {
        throw new HttpError(
          400,
          `Esta olimpiada permite un máximo de ${olympiad.maxMembers} integrante(s) por equipo.`
        );
      }

      const otherTeamsRes = await client.execute({
        sql: 'SELECT team_name, members_json FROM olympiad_teams WHERE olympiad_id = ? AND id != ?',
        args: [currentTeam.olympiadId, teamId],
      });
      const maxReposPerCaptain = Math.max(1, olympiad.maxReposPerCaptain || 1);
      const otherCaptainTeams: string[] = [];
      const otherMembersMap = new Map<string, string[]>();

      for (const row of otherTeamsRes.rows) {
        const tName = String(row.team_name ?? '');
        const parsedOther = parseMembersJson(String(row.members_json ?? '[]'));
        if (isTeamCaptain(parsedOther, nextCaptain.github)) {
          otherCaptainTeams.push(tName);
        }
        for (const m of parsedOther) {
          const k = m.github.toLowerCase();
          const list = otherMembersMap.get(k) ?? [];
          list.push(tName);
          otherMembersMap.set(k, list);
        }
      }

      // Only enforce captain repo limit when transferring captaincy to a different user,
      // so existing captains aren't blocked from editing their repos if the limit was later lowered.
      if (captainChanged && otherCaptainTeams.length >= maxReposPerCaptain) {
        throw new HttpError(
          409,
          `@${nextCaptain.github} ya figura como capitán en ${otherCaptainTeams.length} repositorio(s) de esta olimpiada (máximo permitido: ${maxReposPerCaptain}).`
        );
      }

      // Only enforce cross-team membership conflicts for NEWLY added members so existing members
      // never block renaming a repository or adding a different teammate.
      for (const m of nextMembers) {
        const k = m.github.toLowerCase();
        if (oldMap.has(k)) continue;
        const joinedOther = otherMembersMap.get(k) ?? [];
        if (maxReposPerCaptain === 1 && joinedOther.length > 0) {
          throw new HttpError(
            409,
            `El integrante @${m.github} ya pertenece al equipo "${joinedOther[0]}" en esta olimpiada. Solo se permite 1 equipo por integrante.`
          );
        }
        if (maxReposPerCaptain > 1 && k !== nextCaptain.github.toLowerCase() && joinedOther.length >= maxReposPerCaptain) {
          throw new HttpError(
            409,
            `El integrante @${m.github} ya participa en ${joinedOther.length} otro(s) equipo(s) de esta olimpiada (máximo ${maxReposPerCaptain}).`
          );
        }
      }

      if (nextProjectName !== currentTeam.projectName) {
        changeParts.unshift(`Proyecto: "${currentTeam.projectName}" → "${nextProjectName}"`);
      }
      if (nextTeamName !== currentTeam.teamName) {
        changeParts.unshift(`Equipo: "${currentTeam.teamName}" → "${nextTeamName}"`);
      }
      if (nextDescription !== currentTeam.description) {
        changeParts.push('Descripción del proyecto actualizada');
      }
      if (nextGithubRepo !== currentTeam.githubRepo) {
        changeParts.unshift(`Repositorio: "${currentTeam.githubRepo}" → "${nextGithubRepo}"`);
      }
      if (reinviteAll) {
        changeParts.push('Reenvío de invitaciones push en GitHub a integrantes actuales');
      }

      if (changeParts.length === 0) {
        throw new HttpError(400, 'No se detectaron cambios en el equipo, repositorio, integrantes o roles.');
      }

      const cfg = getServerConfig();
      let finalRepoName = currentTeam.githubRepo;
      let finalRepoUrl = currentTeam.githubUrl;
      if (nextGithubRepo !== currentTeam.githubRepo) {
        const renamed = await renameGitHubRepository(
          currentTeam.githubRepo,
          nextGithubRepo,
          cfg.olympiadsGithubTokens
        );
        finalRepoName = renamed.repoName;
        finalRepoUrl = renamed.htmlUrl;
      }

      const usernamesToInvite = reinviteAll ? nextMembers.map((m) => m.github) : addedUsernames;
      const ghSync = await syncTeamRepositoryCollaborators(
        finalRepoName,
        usernamesToInvite,
        removedUsernames,
        cfg.olympiadsGithubTokens
      );

      let renderedReadme = renderReadmeTemplate(olympiad.readmeTemplate, {
        projectName: nextProjectName,
        teamName: nextTeamName,
        description: nextDescription,
        members: nextMembers,
        repoUrl: finalRepoUrl,
        repoSlug: finalRepoName,
        olympiadName: olympiad.name,
      });

      if (!validateReadmeContainsTeamAndRepo(renderedReadme, nextTeamName, finalRepoName)) {
        renderedReadme = `${renderedReadme.trim()}\n\n## Datos Oficiales del Equipo\n- **Equipo:** ${nextTeamName}\n- **Repositorio:** ${finalRepoName} (${finalRepoUrl})\n`;
      }
      const readmeValidated = validateReadmeContainsTeamAndRepo(
        renderedReadme,
        nextTeamName,
        finalRepoName
      );

      const readmeResult = await updateRepositoryReadme(
        finalRepoName,
        renderedReadme,
        `docs: actualizar datos del equipo (${nextTeamName}) y repositorio (${finalRepoName})`,
        cfg.olympiadsGithubTokens
      );

      await client.execute({
        sql: `UPDATE olympiad_teams
              SET project_name = ?, team_name = ?, team_slug = ?, github_repo = ?, github_url = ?, members_json = ?, description = ?
              WHERE id = ?`,
        args: [
          nextProjectName,
          nextTeamName,
          nextTeamSlug,
          finalRepoName,
          finalRepoUrl,
          JSON.stringify(nextMembers),
          nextDescription,
          teamId,
        ],
      });

      const actorUsername = isStaffManager
        ? `${adminUser!.role}:${adminUser!.username}`
        : participant!.githubUsername;
      const auditSummary = `[Bitácora de Equipo] ${changeParts.join(' • ')} | README validado: ${readmeValidated ? 'Sí' : 'No'} | Justificación: ${reason}`;

      await client.execute({
        sql: `INSERT INTO olympiad_activity_logs
              (team_id, github_username, activity_type, event_subtype, ref_name, summary, external_id, recorded_at)
              VALUES (?, ?, 'BRANCH', 'MEMBER_CHANGE', 'equipo/integrantes', ?, ?, datetime('now'))`,
        args: [
          teamId,
          actorUsername,
          auditSummary.slice(0, 1000),
          `member-change-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ],
      });

      const updatedRes = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ?',
        args: [teamId],
      });

      return ok({
        team: mapTeamRow(updatedRes.rows[0]!),
        invitationsUrl: `${finalRepoUrl}/invitations`,
        collaborators: ghSync,
        readmeUpdated: readmeResult.updated,
        readmeValidated,
        ...(readmeResult.warning ? { readmeWarning: readmeResult.warning } : {}),
        auditSummary,
      });
    }

    if (method === 'DELETE' && teamMatch) {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN']);
      const teamId = parsePositiveInt(teamMatch[0], 'teamId');
      const del = await client.execute({ sql: 'DELETE FROM olympiad_teams WHERE id = ?', args: [teamId] });
      if (Number(del.rowsAffected ?? 0) === 0) {
        throw new HttpError(404, 'Equipo no encontrado.');
      }
      return ok({ deleted: true });
    }

    // ------------------------------------------------------------------
    // EVALUATION & TEAM ADMINISTRATION
    // ------------------------------------------------------------------
    const teamScoresMatch = matchPath(route, /^\/teams\/(\d+)\/scores$/);
    if (method === 'GET' && teamScoresMatch) {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN', 'EVALUADOR']);
      const teamId = parsePositiveInt(teamScoresMatch[0], 'teamId');
      const teamRes = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ? LIMIT 1',
        args: [teamId],
      });
      if (!teamRes.rows[0]) throw new HttpError(404, 'Equipo no encontrado.');
      const team = mapTeamRow(teamRes.rows[0]);

      const [rubricsRes, scoresRes] = await Promise.all([
        client.execute({
          sql: 'SELECT * FROM olympiad_rubrics WHERE olympiad_id = ? ORDER BY sort_order ASC, id ASC',
          args: [team.olympiadId],
        }),
        client.execute({
          sql: 'SELECT rubric_id, score, updated_by, updated_at FROM olympiad_team_scores WHERE team_id = ?',
          args: [teamId],
        }),
      ]);

      return ok({
        team,
        rubrics: rubricsRes.rows.map(mapRubricRow),
        scores: scoresRes.rows.map((r) => ({
          rubricId: Number(r.rubric_id),
          score: Number(r.score),
          updatedBy: r.updated_by ? Number(r.updated_by) : null,
          updatedAt: String(r.updated_at),
        })),
      });
    }

    const rubricScoresMatch = matchPath(route, /^\/teams\/(\d+)\/rubric-scores$/);
    if (method === 'PUT' && rubricScoresMatch) {
      const user = await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const teamId = parsePositiveInt(rubricScoresMatch[0], 'teamId');
      const teamRes = await client.execute({
        sql: 'SELECT id, olympiad_id FROM olympiad_teams WHERE id = ? LIMIT 1',
        args: [teamId],
      });
      const teamRow = teamRes.rows[0];
      if (!teamRow) throw new HttpError(404, 'Equipo no encontrado.');

      const body = parseBody(req.rawBody);
      if (!Array.isArray(body.scores)) {
        throw new HttpError(400, 'Se esperaba un arreglo "scores" con { rubricId, score }.');
      }

      const rubricsRes = await client.execute({
        sql: 'SELECT id, max_points FROM olympiad_rubrics WHERE olympiad_id = ?',
        args: [Number(teamRow.olympiad_id)],
      });
      const maxMap = new Map<number, number>();
      for (const r of rubricsRes.rows) {
        maxMap.set(Number(r.id), Number(r.max_points));
      }

      for (const item of body.scores) {
        if (!item || typeof item !== 'object') continue;
        const entry = item as Record<string, unknown>;
        const rubricId = parsePositiveInt(entry.rubricId, 'rubricId');
        const maxPoints = maxMap.get(rubricId);
        if (maxPoints === undefined) {
          throw new HttpError(400, `El criterio ${rubricId} no pertenece a esta olimpiada.`);
        }
        const score = requireFiniteNumber(entry.score, 'puntaje', 0, maxPoints);

        await client.execute({
          sql: `INSERT INTO olympiad_team_scores (team_id, rubric_id, score, updated_by, updated_at)
                VALUES (?, ?, ?, ?, datetime('now'))
                ON CONFLICT(team_id, rubric_id) DO UPDATE SET
                  score = excluded.score,
                  updated_by = excluded.updated_by,
                  updated_at = datetime('now')`,
          args: [teamId, rubricId, score, user.id],
        });
      }

      const rubricScore = await recalculateTeamRubricScore(client, teamId);
      const updatedRes = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ?',
        args: [teamId],
      });
      return ok({ team: mapTeamRow(updatedRes.rows[0]!), rubricScore });
    }

    const autoEvalMatch = matchPath(route, /^\/olympiads\/(\d+)\/auto-evaluate$/);
    if (method === 'POST' && autoEvalMatch) {
      const user = await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const olympiadId = parsePositiveInt(autoEvalMatch[0], 'olympiadId');
      await getOlympiadOrThrow(client, olympiadId);

      const [rubricsRes, teamsRes] = await Promise.all([
        client.execute({
          sql: 'SELECT * FROM olympiad_rubrics WHERE olympiad_id = ? ORDER BY sort_order ASC, id ASC',
          args: [olympiadId],
        }),
        client.execute({
          sql: 'SELECT * FROM olympiad_teams WHERE olympiad_id = ? ORDER BY id ASC',
          args: [olympiadId],
        }),
      ]);

      const rubrics = rubricsRes.rows.map(mapRubricRow);
      if (rubrics.length === 0) {
        throw new HttpError(400, 'Esta olimpiada no tiene criterios de rúbrica configurados.');
      }

      const cfg = getServerConfig();
      const teams = teamsRes.rows.map(mapTeamRow);
      const results: Array<{ teamId: number; projectName: string; teamName: string; rubricScore: number }> = [];
      const warnings: string[] = [];

      const evaluateSingleTeam = async (
        team: ReturnType<typeof mapTeamRow>
      ): Promise<{ teamId: number; projectName: string; teamName: string; rubricScore: number }> => {
        try {
          await syncSingleTeam(client, team, cfg.olympiadsGithubTokens);
        } catch (syncErr) {
          const msg = syncErr instanceof Error ? syncErr.message : 'No se pudo sincronizar actividad GitHub';
          warnings.push(`${team.githubRepo}: Sync GitHub omitido (${msg})`);
        }

        const [repoSignals, actRes] = await Promise.all([
          inspectRepositoryForDeterministicEval(team.githubRepo, cfg.olympiadsGithubTokens).catch((err) => {
            const msg = err instanceof Error ? err.message : 'Error de red inspeccionando repositorio';
            return {
              hasLicense: false,
              readmeLength: 0,
              readmeIsUntouchedTemplate: false,
              totalFiles: 0,
              codeFiles: 0,
              testFiles: 0,
              hasPackageOrManifest: false,
              modularDirsCount: 0,
              hasDbOrSchema: false,
              hasDockerOrCi: false,
              hasGitignoreOrEnvExample: false,
              inspectionOk: false,
              inspectionWarning: msg,
            };
          }),
          client.execute({
            sql: `SELECT
                    SUM(CASE WHEN activity_type = 'COMMIT' THEN 1 ELSE 0 END) AS commits,
                    COUNT(DISTINCT CASE WHEN activity_type = 'BRANCH' AND event_subtype != 'MEMBER_CHANGE' THEN ref_name END) AS branches,
                    SUM(CASE WHEN activity_type = 'MERGE' THEN 1 ELSE 0 END) AS merges,
                    COUNT(DISTINCT CASE WHEN activity_type IN ('COMMIT', 'MERGE') AND github_username != '' THEN LOWER(github_username) END) AS authors,
                    MAX(CASE WHEN activity_type = 'BRANCH' AND event_subtype != 'DELETED' AND LOWER(ref_name) = 'produccion' THEN 1 ELSE 0 END) AS has_prod_branch
                  FROM olympiad_activity_logs
                  WHERE team_id = ?`,
            args: [team.id],
          }),
        ]);

        if (!repoSignals.inspectionOk && repoSignals.inspectionWarning) {
          warnings.push(`${team.githubRepo}: ${repoSignals.inspectionWarning}`);
        }

        const actRow = actRes.rows[0];
        const activitySignals = {
          commits: Number(actRow?.commits ?? 0),
          branches: Number(actRow?.branches ?? 0),
          merges: Number(actRow?.merges ?? 0),
          uniqueAuthors: Number(actRow?.authors ?? 0),
          hasProduccionBranch: Number(actRow?.has_prod_branch ?? 0) === 1,
        };

        const scoreStatements = rubrics.map((rubric) => {
          const score = scoreRubricDeterministically(rubric, repoSignals, activitySignals);
          return {
            sql: `INSERT INTO olympiad_team_scores (team_id, rubric_id, score, updated_by, updated_at)
                  VALUES (?, ?, ?, ?, datetime('now'))
                  ON CONFLICT(team_id, rubric_id) DO UPDATE SET
                    score = excluded.score,
                    updated_by = excluded.updated_by,
                    updated_at = datetime('now')`,
            args: [team.id, rubric.id, score, user.id],
          };
        });

        if (scoreStatements.length > 0) {
          await client.batch(scoreStatements, 'write');
        }

        const rubricScore = await recalculateTeamRubricScore(client, team.id);
        const inspectionTag = repoSignals.inspectionOk
          ? ''
          : ` [Inspección GitHub incompleta: ${repoSignals.inspectionWarning || 'error'}]`;
        const autoSummary = `[Auto-Eval] Archivos:${repoSignals.totalFiles} (código:${repoSignals.codeFiles}, tests:${repoSignals.testFiles}), README:${repoSignals.readmeLength}c, Licencia:${repoSignals.hasLicense ? 'Sí' : 'No'}, Commits:${activitySignals.commits}, Ramas:${activitySignals.branches}, Merges:${activitySignals.merges}.${inspectionTag}`;
        const { humanNotes } = splitEvaluatorNotes(team.evaluatorNotes);
        const nextNotes = humanNotes ? `${humanNotes}\n${autoSummary}` : autoSummary;

        await client.execute({
          sql: 'UPDATE olympiad_teams SET evaluator_notes = ? WHERE id = ?',
          args: [nextNotes.slice(0, 2000), team.id],
        });

        return {
          teamId: team.id,
          projectName: team.projectName,
          teamName: team.teamName,
          rubricScore,
        };
      };

      const CONCURRENCY = 4;
      for (let i = 0; i < teams.length; i += CONCURRENCY) {
        const chunk = teams.slice(i, i + CONCURRENCY);
        const chunkResults = await Promise.all(chunk.map((team) => evaluateSingleTeam(team)));
        results.push(...chunkResults);
      }

      return ok({
        olympiadId,
        teamsEvaluated: results.length,
        rubricsCount: rubrics.length,
        results,
        warnings,
      });
    }

    const bonusMatch = matchPath(route, /^\/teams\/(\d+)\/bonus$/);
    if (method === 'PATCH' && bonusMatch) {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN', 'EVALUADOR']);
      const teamId = parsePositiveInt(bonusMatch[0], 'teamId');
      const teamRes = await client.execute({
        sql: 'SELECT id, evaluator_notes FROM olympiad_teams WHERE id = ? LIMIT 1',
        args: [teamId],
      });
      const existingRow = teamRes.rows[0];
      if (!existingRow) throw new HttpError(404, 'Equipo no encontrado.');

      const body = parseBody(req.rawBody);
      const manualBonusScore = requireFiniteNumber(body.manualBonusScore, 'puntaje manual adicional', -500, 1000);
      const rawInputNotes = optionalString(body.evaluatorNotes, 2000);
      const { humanNotes } = splitEvaluatorNotes(rawInputNotes);
      const { autoEvalSummary } = splitEvaluatorNotes(String(existingRow.evaluator_notes ?? ''));
      const combinedNotes = [humanNotes, autoEvalSummary].filter(Boolean).join('\n').slice(0, 2000);

      await client.execute({
        sql: 'UPDATE olympiad_teams SET manual_bonus_score = ?, evaluator_notes = ? WHERE id = ?',
        args: [manualBonusScore, combinedNotes, teamId],
      });

      const updated = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ?',
        args: [teamId],
      });
      return ok({ team: mapTeamRow(updated.rows[0]!) });
    }

    const freezeMatch = matchPath(route, /^\/teams\/(\d+)\/freeze$/);
    if (method === 'PATCH' && freezeMatch) {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const teamId = parsePositiveInt(freezeMatch[0], 'teamId');
      const teamRes = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ? LIMIT 1',
        args: [teamId],
      });
      const teamRow = teamRes.rows[0];
      if (!teamRow) throw new HttpError(404, 'Equipo no encontrado.');

      const body = parseBody(req.rawBody);
      const freeze = Boolean(body.freeze);

      await client.execute({
        sql: 'UPDATE olympiad_teams SET main_frozen = ? WHERE id = ?',
        args: [freeze ? 1 : 0, teamId],
      });

      const cfg = getServerConfig();
      const ghFreeze = await applyGitHubMainFreeze(
        String(teamRow.github_repo),
        freeze,
        cfg.olympiadsGithubTokens
      );

      const updated = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ?',
        args: [teamId],
      });
      return ok({
        team: mapTeamRow(updated.rows[0]!),
        githubBranchProtection: ghFreeze,
      });
    }

    const teamPagesMatch = matchPath(route, /^\/teams\/(\d+)\/pages$/);
    if (method === 'GET' && teamPagesMatch) {
      const teamId = parsePositiveInt(teamPagesMatch[0], 'teamId');
      const { githubRepo } = await resolveTeamForDeployAccess(client, cookieHeader, teamId, false);
      const cfg = getServerConfig();
      const pages = await getGitHubPagesStatus(githubRepo, cfg.olympiadsGithubTokens);
      await persistTeamGithubPagesUrl(client, teamId, pages);
      return ok({ teamId, githubRepo, pages });
    }

    if (method === 'POST' && teamPagesMatch) {
      const teamId = parsePositiveInt(teamPagesMatch[0], 'teamId');
      const { githubRepo } = await resolveTeamForDeployAccess(client, cookieHeader, teamId, true);
      const body = parseBody(req.rawBody);

      const rawBranch = body.branch !== undefined ? String(body.branch).trim() : 'produccion';
      if (rawBranch !== 'produccion' && rawBranch !== 'main') {
        throw new HttpError(
          400,
          "Rama inválida para GitHub Pages. Selecciona 'produccion' o 'main'."
        );
      }

      const rawPath = body.path !== undefined ? String(body.path).trim() : '/';
      if (rawPath !== '/' && rawPath !== '/docs') {
        throw new HttpError(400, "Carpeta inválida para GitHub Pages. Usa '/' o '/docs'.");
      }

      const rawBuildType = body.buildType !== undefined ? String(body.buildType).trim() : 'auto';
      if (rawBuildType !== 'auto' && rawBuildType !== 'legacy' && rawBuildType !== 'workflow') {
        throw new HttpError(
          400,
          "Modo de despliegue inválido. Usa 'auto', 'workflow' o 'legacy'."
        );
      }

      const cfg = getServerConfig();
      const pages = await configureGitHubPages({
        repoName: githubRepo,
        branch: rawBranch,
        path: rawPath,
        buildType: rawBuildType as GitHubPagesBuildMode,
        token: cfg.olympiadsGithubTokens,
      });
      await persistTeamGithubPagesUrl(client, teamId, pages);
      return ok({ teamId, githubRepo, pages });
    }

    const teamDeployUrlMatch = matchPath(route, /^\/teams\/(\d+)\/deploy-url$/);
    if (method === 'PATCH' && teamDeployUrlMatch) {
      const teamId = parsePositiveInt(teamDeployUrlMatch[0], 'teamId');
      const { olympiadId } = await resolveTeamForDeployAccess(client, cookieHeader, teamId, true);
      const body = parseBody(req.rawBody);
      const normalized = normalizeDeployHttpUrl(body.vercelUrl);
      if (!normalized.ok) {
        throw new HttpError(400, normalized.error);
      }

      if (normalized.url !== null) {
        const targetComparable = normalized.url.replace(/\/+$/, '').toLowerCase();
        const existingTeams = await client.execute({
          sql: `SELECT id, team_name, github_repo, vercel_url
                FROM olympiad_teams
                WHERE olympiad_id = ? AND id != ? AND vercel_url IS NOT NULL`,
          args: [olympiadId, teamId],
        });
        const conflict = existingTeams.rows.find(
          (r) => String(r.vercel_url ?? '').trim().replace(/\/+$/, '').toLowerCase() === targetComparable
        );
        if (conflict) {
          throw new HttpError(
            409,
            `Esta URL de despliegue ya está registrada por el equipo "${String(conflict.team_name)}" (UPTPC/${String(conflict.github_repo)}). Cada equipo debe usar su propio enlace.`
          );
        }
      }

      await client.execute({
        sql: 'UPDATE olympiad_teams SET vercel_url = ? WHERE id = ?',
        args: [normalized.url, teamId],
      });
      const updated = await client.execute({
        sql: 'SELECT * FROM olympiad_teams WHERE id = ?',
        args: [teamId],
      });
      return ok({ team: mapTeamRow(updated.rows[0]!) });
    }

    // ------------------------------------------------------------------
    // PROGRESS TRACKING & GITHUB SYNC
    // ------------------------------------------------------------------
    if (method === 'GET' && route === '/progress') {
      const olympiadId = parsePositiveInt(req.query.olympiadId, 'olympiadId');
      const teamId = req.query.teamId ? parsePositiveInt(req.query.teamId, 'teamId') : undefined;
      const usernameFilter = req.query.githubUsername?.trim();

      const staffUser = await resolveSessionUser(client, cookieHeader);
      const participantSession = resolveParticipantSession(cookieHeader);
      const isParticipantOnly = !staffUser && Boolean(participantSession);

      const summaryWhere: string[] = ['t.olympiad_id = ?'];
      const summaryArgs: Array<string | number> = [olympiadId];
      if (teamId) {
        summaryWhere.push('t.id = ?');
        summaryArgs.push(teamId);
      }
      if (usernameFilter) {
        summaryWhere.push('LOWER(l.github_username) LIKE LOWER(?)');
        summaryArgs.push(`%${usernameFilter}%`);
      }

      const summarySql = `
        SELECT l.github_username,
               t.id AS team_id,
               t.team_name,
               t.project_name,
               t.github_repo,
               SUM(CASE WHEN l.activity_type = 'COMMIT' THEN 1 ELSE 0 END) AS commits,
               SUM(CASE WHEN l.activity_type = 'BRANCH' THEN 1 ELSE 0 END) AS branches,
               SUM(CASE WHEN l.activity_type = 'MERGE' THEN 1 ELSE 0 END) AS merges,
               MAX(l.recorded_at) AS last_activity_at
        FROM olympiad_activity_logs l
        INNER JOIN olympiad_teams t ON t.id = l.team_id
        WHERE ${summaryWhere.join(' AND ')}
        GROUP BY l.github_username, t.id
        ORDER BY commits DESC, merges DESC, branches DESC`;

      const logsSql = `
        SELECT l.*, t.team_name, t.project_name, t.github_repo
        FROM olympiad_activity_logs l
        INNER JOIN olympiad_teams t ON t.id = l.team_id
        WHERE ${summaryWhere.join(' AND ')}
        ORDER BY l.recorded_at DESC, l.id DESC
        LIMIT 150`;

      const allOlyLogsSql = `
        SELECT l.team_id,
               l.ref_name,
               l.activity_type,
               l.event_subtype,
               l.github_username,
               l.recorded_at
        FROM olympiad_activity_logs l
        INNER JOIN olympiad_teams t ON t.id = l.team_id
        WHERE t.olympiad_id = ?
        ORDER BY l.recorded_at ASC, l.id ASC`;

      const allOlyTeamsSql = `
        SELECT id, team_name, project_name, github_repo, github_url, members_json
        FROM olympiad_teams
        WHERE olympiad_id = ?
        ORDER BY created_at ASC`;

      const [summaryRes, logsRes, allOlyLogsRes, allOlyTeamsRes] = await Promise.all([
        client.execute({ sql: summarySql, args: summaryArgs }),
        client.execute({ sql: logsSql, args: summaryArgs }),
        client.execute({ sql: allOlyLogsSql, args: [olympiadId] }),
        client.execute({ sql: allOlyTeamsSql, args: [olympiadId] }),
      ]);

      // Participants without staff privileges can only inspect detailed branches/timeline of their own team
      if (isParticipantOnly && participantSession && teamId) {
        const targetRow = allOlyTeamsRes.rows.find((r) => Number(r.id) === teamId);
        const memberLogins = targetRow
          ? parseMembersJson(String(targetRow.members_json ?? '[]')).map((m) => m.github.toLowerCase())
          : [];
        if (!memberLogins.includes(participantSession.githubUsername.toLowerCase())) {
          throw new HttpError(
            403,
            'Solo puedes consultar las ramas y línea de tiempo detalladas de tu propio equipo.'
          );
        }
      }

      const totalCommitsForShare = summaryRes.rows.reduce(
        (acc, r) => acc + Number(r.commits ?? 0) + Number(r.merges ?? 0),
        0
      );

      const userSummaries: UserActivitySummary[] = summaryRes.rows.map((r) => {
        const commits = Number(r.commits ?? 0);
        const merges = Number(r.merges ?? 0);
        const contrib = commits + merges;
        return {
          githubUsername: String(r.github_username),
          teamId: Number(r.team_id),
          teamName: String(r.team_name),
          projectName: String(r.project_name),
          githubRepo: String(r.github_repo),
          commits,
          branches: Number(r.branches ?? 0),
          merges,
          sharePercent: totalCommitsForShare > 0 ? Math.round((contrib / totalCommitsForShare) * 100) : 0,
          lastActivityAt: r.last_activity_at ? String(r.last_activity_at) : null,
        };
      });

      // If filtering by a specific team, ensure every registered team member appears (even with 0 commits)
      if (teamId) {
        const targetTeamRow = allOlyTeamsRes.rows.find((r) => Number(r.id) === teamId);
        if (targetTeamRow) {
          const registeredMembers = parseMembersJson(String(targetTeamRow.members_json ?? '[]'));
          for (const member of registeredMembers) {
            const exists = userSummaries.some(
              (u) => u.githubUsername.toLowerCase() === member.github.toLowerCase()
            );
            if (!exists && (!usernameFilter || member.github.toLowerCase().includes(usernameFilter.toLowerCase()))) {
              userSummaries.push({
                githubUsername: member.github,
                teamId,
                teamName: String(targetTeamRow.team_name),
                projectName: String(targetTeamRow.project_name),
                githubRepo: String(targetTeamRow.github_repo),
                commits: 0,
                branches: 0,
                merges: 0,
                sharePercent: 0,
                lastActivityAt: null,
              });
            }
          }
        }
      }

      // Group all logs in this olympiad by team_id using the single shared summarizer
      const logsByTeam = new Map<number, RawActivityStatRow[]>();
      const scopedLogs: RawActivityStatRow[] = [];
      for (const row of allOlyLogsRes.rows) {
        const tId = Number(row.team_id);
        const item: RawActivityStatRow = {
          refName: String(row.ref_name),
          activityType: String(row.activity_type),
          eventSubtype: String(row.event_subtype || ''),
          githubUsername: String(row.github_username),
          recordedAt: String(row.recorded_at),
        };
        const list = logsByTeam.get(tId) ?? [];
        list.push(item);
        logsByTeam.set(tId, list);
        if (!teamId || tId === teamId) {
          scopedLogs.push(item);
        }
      }

      const { branchInsights, totals } = summarizeBranchActivity(scopedLogs);

      const teamSummaries: TeamProgressSummaryRow[] = allOlyTeamsRes.rows
        .map((tRow) => {
          const tId = Number(tRow.id);
          const teamStats = summarizeBranchActivity(logsByTeam.get(tId) ?? []).totals;
          return {
            teamId: tId,
            teamName: String(tRow.team_name),
            projectName: String(tRow.project_name),
            githubRepo: String(tRow.github_repo),
            githubUrl: String(tRow.github_url),
            totalCommits: teamStats.totalCommits,
            totalMerges: teamStats.totalMerges,
            activeBranches: teamStats.activeBranches,
            deletedBranches: teamStats.deletedBranches,
            mostActiveBranch: teamStats.mostActiveBranch,
          };
        })
        .sort((a, b) => b.totalCommits + b.totalMerges - (a.totalCommits + a.totalMerges));

      if (isParticipantOnly && !teamId) {
        return ok({
          userSummaries: [],
          branchInsights: [],
          totals: {
            totalCommits: 0,
            totalMerges: 0,
            activeBranches: 0,
            updatedBranches: 0,
            deletedBranches: 0,
            mostActiveBranch: null,
          },
          teamSummaries,
          logs: [],
        });
      }

      return ok({
        userSummaries,
        branchInsights,
        totals,
        teamSummaries,
        logs: logsRes.rows.map(mapActivityLogRow),
      });
    }

    if (method === 'POST' && route === '/sync') {
      const body = parseBody(req.rawBody);
      const olympiadId = parsePositiveInt(body.olympiadId ?? req.query.olympiadId, 'olympiadId');
      const teamId =
        body.teamId !== undefined ? parsePositiveInt(body.teamId, 'teamId') : undefined;
      const cfg = getServerConfig();
      const report = await syncTeamsForOlympiad(
        client,
        olympiadId,
        teamId,
        cfg.olympiadsGithubTokens
      );
      return ok(report);
    }

    if (method === 'POST' && route === '/github-webhook') {
      const cfg = getServerConfig();
      if (cfg.githubWebhookSecret) {
        const sig = req.headers['x-hub-signature-256'];
        if (!verifyGitHubWebhookSignature(req.rawBody, sig, cfg.githubWebhookSecret)) {
          throw new HttpError(401, 'Firma de webhook GitHub inválida.');
        }
      }
      const eventName = req.headers['x-github-event'] || '';
      const body = parseBody(req.rawBody);
      const result = await handleGitHubWebhookEvent(client, eventName, body);
      return ok(result);
    }

    // ------------------------------------------------------------------
    // INSTITUTIONAL REPOSITORIES (Index `/` direct flow + Turso audit)
    // ------------------------------------------------------------------
    if (method === 'GET' && route === '/institutional/repos') {
      if (req.query.scope === 'public') {
        const publicRes = await client.execute(
          `SELECT repo_name, repo_url, rol, programa, tipo_titulo, areas_json, authors_json,
                  tutor_metodologico, tutor_empresarial, project_name, project_description, created_at
           FROM institutional_repositories
           ORDER BY id DESC
           LIMIT 500`
        );
        return ok({ repositories: publicRes.rows.map(mapPublicInstitutionalSearchItem) });
      }
      const staff = await resolveSessionUser(client, cookieHeader);
      if (req.query.scope === 'all' && staff) {
        const allRes = await client.execute(
          'SELECT * FROM institutional_repositories ORDER BY id DESC LIMIT 100'
        );
        return ok({ repositories: allRes.rows.map(mapInstitutionalRepoRow) });
      }
      const participant = resolveParticipantSession(cookieHeader);
      if (!participant) {
        throw new HttpError(401, 'Inicia sesión con GitHub para ver tus repositorios institucionales.');
      }
      const mineRes = await client.execute({
        sql: 'SELECT * FROM institutional_repositories WHERE LOWER(github_username) = LOWER(?) ORDER BY id DESC LIMIT 50',
        args: [participant.githubUsername],
      });
      return ok({ repositories: mineRes.rows.map(mapInstitutionalRepoRow) });
    }

    if (method === 'POST' && route === '/institutional/repos/create') {
      const participant = resolveParticipantSession(cookieHeader);
      if (!participant) {
        throw new HttpError(401, 'Debes iniciar sesión con GitHub primero.');
      }
      const oauthToken = resolveParticipantOAuthToken(cookieHeader);
      if (!oauthToken || !participant.hasRepoWriteScope) {
        throw new HttpError(
          403,
          'Tu sesión actual no tiene permiso public_repo de GitHub. Vuelve a iniciar sesión para autorizar la creación y subida directa.'
        );
      }

      const cfg = getServerConfig();
      if (cfg.githubTokens.length === 0) {
        throw new HttpError(503, 'El servidor no tiene configurado GITHUB_TOKEN para crear repositorios en UPTPC.');
      }

      const body = parseBody(req.rawBody);
      const rol = requireNonEmptyString(body.rol, 'rol del solicitante', 80);
      const programa = requireNonEmptyString(body.programa, 'programa de formación', 120);
      const tipoTitulo = optionalString(body.tipoTitulo, 120);
      if (rol === 'Estudiante' && !tipoTitulo) {
        throw new HttpError(400, 'Selecciona el tipo de título o producción intelectual.');
      }

      if (!Array.isArray(body.areas) || body.areas.length === 0) {
        throw new HttpError(400, 'Selecciona al menos una línea de investigación o área temática.');
      }
      const areas = body.areas
        .map((a) => (typeof a === 'string' ? a.trim().slice(0, 100) : ''))
        .filter(Boolean)
        .slice(0, 20);
      if (areas.length === 0) {
        throw new HttpError(400, 'Selecciona al menos una línea de investigación válida.');
      }

      if (!Array.isArray(body.authors) || body.authors.length === 0) {
        throw new HttpError(400, 'Agrega al menos un autor con nombre completo y cédula.');
      }
      const authors: InstitutionalAuthor[] = [];
      for (const rawAuthor of body.authors.slice(0, 20)) {
        if (!rawAuthor || typeof rawAuthor !== 'object') continue;
        const a = rawAuthor as Record<string, unknown>;
        const name = requireNonEmptyString(a.name, 'nombre del autor', 80);
        const ciType = a.ciType === 'E' ? 'E' : 'V';
        const cedula = requireNonEmptyString(a.cedula, 'cédula', 12).replace(/\D/g, '');
        if (!/^\d{5,10}$/.test(cedula)) {
          throw new HttpError(400, `Cédula inválida para "${name}". Usa entre 5 y 10 dígitos.`);
        }
        authors.push({ name, ciType, cedula, formatted: `${name} (${ciType}-${cedula})` });
      }
      if (authors.length === 0) {
        throw new HttpError(400, 'Agrega al menos un autor válido.');
      }

      const tutorMetodologico = optionalString(body.tutorMetodologico, 120) || 'NO APLICA';
      const tutorEmpresarial = optionalString(body.tutorEmpresarial, 120) || 'NO APLICA';
      const projectName = requireNonEmptyString(body.projectName, 'nombre del repositorio', 70);
      const projectDescription = requireNonEmptyString(body.projectDescription, 'descripción del proyecto', 3000);
      if (projectDescription.length < 10) {
        throw new HttpError(400, 'La descripción del proyecto debe tener al menos 10 caracteres.');
      }
      const hasInitialFiles = body.hasInitialFiles === true;

      const repoName = buildInstitutionalRepoName(participant.githubUsername, projectName);
      const dupRes = await client.execute({
        sql: 'SELECT id FROM institutional_repositories WHERE LOWER(repo_name) = LOWER(?) LIMIT 1',
        args: [repoName],
      });
      if (dupRes.rows.length > 0) {
        throw new HttpError(
          409,
          `Ya existe un repositorio institucional registrado con el nombre "UPTPC/${repoName}".`
        );
      }

      const repoUrl = `https://github.com/UPTPC/${repoName}`;
      const readmeContent = renderInstitutionalReadme({
        projectName,
        projectDescription,
        repoName,
        repoUrl,
        githubUsername: participant.githubUsername,
        rol,
        programa,
        tipoTitulo,
        areas,
        authorsFormatted: authors.map((a) => a.formatted),
        tutorMetodologico: rol === 'Estudiante' ? tutorMetodologico : undefined,
        tutorEmpresarial: rol === 'Estudiante' ? tutorEmpresarial : undefined,
      });

      const aboutDescription = buildInstitutionalAboutDescription({
        projectName,
        authors,
        tutorMetodologico: rol === 'Estudiante' ? tutorMetodologico : 'NO APLICA',
        tutorEmpresarial: rol === 'Estudiante' ? tutorEmpresarial : 'NO APLICA',
        projectDescription,
      });
      const topics = buildInstitutionalSearchTopics({
        programa,
        rol,
        tipoTitulo: rol === 'Estudiante' ? tipoTitulo : undefined,
        areas,
        projectName,
        authors,
        tutorMetodologico: rol === 'Estudiante' ? tutorMetodologico : 'NO APLICA',
        tutorEmpresarial: rol === 'Estudiante' ? tutorEmpresarial : 'NO APLICA',
      });

      const createdRepo = await createOlympiadRepository({
        repoName,
        description: aboutDescription,
        topics,
        readmeContent,
        members: [{ name: participant.displayName, github: participant.githubUsername }],
        token: cfg.githubTokens,
        commitMessage: 'docs: inicializar README oficial del repositorio institucional UPTPC',
      });

      const inviteAcceptance = await acceptRepositoryInvitationAsUser(
        createdRepo.repoName,
        oauthToken
      );

      // Activate Option A protection (`edicion` branch + `main` PR Ruleset) immediately when
      // no browser file batch follows; otherwise defer until initial files land on `main`.
      const protection = hasInitialFiles
        ? { editionBranchCreated: false, rulesetApplied: false, warning: undefined }
        : await setupInstitutionalEditionAndMainRuleset(createdRepo.repoName, cfg.githubTokens);

      const ins = await client.execute({
        sql: `INSERT INTO institutional_repositories
              (repo_name, repo_url, github_username, rol, programa, tipo_titulo, areas_json, authors_json,
               tutor_metodologico, tutor_empresarial, project_name, project_description, license_key,
               files_count, readme_committed, invitation_accepted, edition_branch, main_protected)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'gpl-3.0', 0, ?, ?, 'edicion', ?)`,
        args: [
          createdRepo.repoName,
          createdRepo.htmlUrl,
          participant.githubUsername,
          rol,
          programa,
          tipoTitulo,
          JSON.stringify(areas),
          JSON.stringify(authors),
          tutorMetodologico,
          tutorEmpresarial,
          projectName,
          projectDescription,
          createdRepo.readmeCommitted ? 1 : 0,
          inviteAcceptance.accepted ? 1 : 0,
          protection.rulesetApplied ? 1 : 0,
        ],
      });

      const savedRes = await client.execute({
        sql: 'SELECT * FROM institutional_repositories WHERE id = ? LIMIT 1',
        args: [Number(ins.lastInsertRowid)],
      });

      return ok(
        {
          repository: mapInstitutionalRepoRow(savedRes.rows[0]!),
          aboutDescription,
          invitationsUrl: createdRepo.invitationsUrl,
          owner: 'UPTPC',
          repo: createdRepo.repoName,
          branch: 'main',
          uploadToken: oauthToken,
          invitationAccepted: inviteAcceptance.accepted,
          ...(inviteAcceptance.warning ? { invitationWarning: inviteAcceptance.warning } : {}),
          editionBranchCreated: protection.editionBranchCreated,
          rulesetApplied: protection.rulesetApplied,
          ...(protection.warning ? { protectionWarning: protection.warning } : {}),
        },
        201
      );
    }

    const instFilesMatch = matchPath(route, /^\/institutional\/repos\/(\d+)\/files$/);
    if (method === 'PATCH' && instFilesMatch) {
      const repoId = parsePositiveInt(instFilesMatch[0], 'repoId');
      const [staff, participant] = await Promise.all([
        resolveSessionUser(client, cookieHeader),
        Promise.resolve(resolveParticipantSession(cookieHeader)),
      ]);
      if (!staff && !participant) {
        throw new HttpError(401, 'Sesión no autenticada.');
      }

      const existingRes = await client.execute({
        sql: 'SELECT * FROM institutional_repositories WHERE id = ? LIMIT 1',
        args: [repoId],
      });
      const existingRow = existingRes.rows[0];
      if (!existingRow) {
        throw new HttpError(404, 'Repositorio institucional no encontrado.');
      }
      const isOwner =
        Boolean(participant) &&
        String(existingRow.github_username).toLowerCase() === participant!.githubUsername.toLowerCase();
      if (!staff && !isOwner) {
        throw new HttpError(403, 'Solo el creador del repositorio puede actualizar este contador.');
      }

      const body = parseBody(req.rawBody);
      const filesCount = Math.trunc(requireFiniteNumber(body.filesCount, 'cantidad de archivos', 0, 10000));
      const finalizeProtection = body.finalizeProtection !== false;
      const alreadyProtected = Number(existingRow.main_protected ?? 0) === 1;
      const cfg = getServerConfig();

      const protection =
        finalizeProtection && !alreadyProtected
          ? await setupInstitutionalEditionAndMainRuleset(String(existingRow.repo_name), cfg.githubTokens)
          : { editionBranchCreated: alreadyProtected, rulesetApplied: alreadyProtected, warning: undefined };

      await client.execute({
        sql: `UPDATE institutional_repositories
              SET files_count = ?,
                  invitation_accepted = 1,
                  main_protected = CASE WHEN ? = 1 THEN 1 ELSE main_protected END
              WHERE id = ?`,
        args: [filesCount, protection.rulesetApplied ? 1 : 0, repoId],
      });
      const updatedRes = await client.execute({
        sql: 'SELECT * FROM institutional_repositories WHERE id = ? LIMIT 1',
        args: [repoId],
      });
      return ok({
        repository: mapInstitutionalRepoRow(updatedRes.rows[0]!),
        editionBranchCreated: protection.editionBranchCreated,
        rulesetApplied: protection.rulesetApplied,
        ...(protection.warning ? { protectionWarning: protection.warning } : {}),
      });
    }

    throw new HttpError(404, `Ruta no encontrada: ${method} ${route}`);
  } catch (err) {
    if (err instanceof HttpError) {
      return {
        status: err.status,
        headers: {},
        body: { ok: false, error: err.message, ...(err.code ? { code: err.code } : {}) },
      };
    }
    const message = err instanceof Error ? err.message : 'Error interno del servidor';
    console.error('[olimpiadas-api]', err);
    return {
      status: 500,
      headers: {},
      body: { ok: false, error: message },
    };
  }
}
