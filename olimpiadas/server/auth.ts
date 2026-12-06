import type { Client } from '@libsql/client';
import type { AuthUser, ParticipantSession, UserRole } from '../shared/types.js';
import { getServerConfig } from './config.js';
import {
  decryptSecretText,
  encryptSecretText,
  signSessionToken,
  signSignedPayload,
  verifySessionToken,
  verifySignedPayload,
} from './crypto.js';
import { mapUserRow } from './mappers.js';
import { HttpError } from './validation.js';

export const SESSION_COOKIE_NAME = 'uptpc_olimpiadas_session';
export const PARTICIPANT_COOKIE_NAME = 'uptpc_participant_session';

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function buildCookieString(name: string, value: string, maxAge: number, isHttps: boolean): string {
  const cfg = getServerConfig();
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (isHttps || cfg.isProduction) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function buildSessionCookie(user: AuthUser, isHttps: boolean): string {
  const cfg = getServerConfig();
  const token = signSessionToken(user, cfg.sessionSecret);
  return buildCookieString(SESSION_COOKIE_NAME, token, 60 * 60 * 12, isHttps);
}

export function buildClearSessionCookie(isHttps: boolean): string {
  return buildCookieString(SESSION_COOKIE_NAME, '', 0, isHttps);
}

export function buildParticipantCookie(
  session: ParticipantSession & { oauthToken?: string },
  isHttps: boolean
): string {
  const cfg = getServerConfig();
  const sealedToken = session.oauthToken
    ? encryptSecretText(session.oauthToken, cfg.sessionSecret)
    : undefined;
  const token = signSignedPayload(
    {
      githubUsername: session.githubUsername,
      displayName: session.displayName,
      avatarUrl: session.avatarUrl,
      authMode: session.authMode,
      ...(session.teamId ? { teamId: session.teamId } : {}),
      ...(session.hasRepoWriteScope ? { hasRepoWriteScope: true } : {}),
      ...(sealedToken ? { sealedToken } : {}),
    },
    cfg.sessionSecret,
    60 * 60 * 24 * 7 // 7 days
  );
  return buildCookieString(PARTICIPANT_COOKIE_NAME, token, 60 * 60 * 24 * 7, isHttps);
}

export function buildClearParticipantCookie(isHttps: boolean): string {
  return buildCookieString(PARTICIPANT_COOKIE_NAME, '', 0, isHttps);
}

export function resolveParticipantSession(cookieHeader: string | undefined): ParticipantSession | null {
  const cookies = parseCookieHeader(cookieHeader);
  const rawToken = cookies[PARTICIPANT_COOKIE_NAME];
  if (!rawToken) return null;

  const cfg = getServerConfig();
  const parsed = verifySignedPayload<ParticipantSession & { sealedToken?: string } & Record<string, unknown>>(
    rawToken,
    cfg.sessionSecret
  );
  if (!parsed || typeof parsed.githubUsername !== 'string') return null;

  return {
    githubUsername: parsed.githubUsername,
    displayName: typeof parsed.displayName === 'string' ? parsed.displayName : parsed.githubUsername,
    avatarUrl: typeof parsed.avatarUrl === 'string' ? parsed.avatarUrl : '',
    authMode: parsed.authMode === 'github_oauth' ? 'github_oauth' : 'team_registration',
    ...(typeof parsed.teamId === 'number' ? { teamId: parsed.teamId } : {}),
    ...(parsed.hasRepoWriteScope === true ? { hasRepoWriteScope: true } : {}),
  };
}

export function resolveParticipantOAuthToken(cookieHeader: string | undefined): string | null {
  const cookies = parseCookieHeader(cookieHeader);
  const rawToken = cookies[PARTICIPANT_COOKIE_NAME];
  if (!rawToken) return null;

  const cfg = getServerConfig();
  const parsed = verifySignedPayload<{ sealedToken?: string } & Record<string, unknown>>(
    rawToken,
    cfg.sessionSecret
  );
  if (!parsed || typeof parsed.sealedToken !== 'string') return null;
  return decryptSecretText(parsed.sealedToken, cfg.sessionSecret);
}

export async function resolveSessionUser(
  client: Client,
  cookieHeader: string | undefined
): Promise<AuthUser | null> {
  const cookies = parseCookieHeader(cookieHeader);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return null;

  const cfg = getServerConfig();
  const payload = verifySessionToken(rawToken, cfg.sessionSecret);
  if (!payload) return null;

  const result = await client.execute({
    sql: 'SELECT id, username, role, display_name, is_active, created_at FROM olympiad_users WHERE id = ? LIMIT 1',
    args: [payload.uid],
  });
  const row = result.rows[0];
  if (!row) return null;

  const user = mapUserRow(row);
  if (!user.isActive) return null;
  return user;
}

export async function requireRole(
  client: Client,
  cookieHeader: string | undefined,
  allowedRoles?: UserRole[]
): Promise<AuthUser> {
  const user = await resolveSessionUser(client, cookieHeader);
  if (!user) {
    throw new HttpError(401, 'Sesión no iniciada o expirada. Inicia sesión nuevamente.');
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new HttpError(403, 'No tienes permisos suficientes para realizar esta acción.');
  }
  return user;
}
