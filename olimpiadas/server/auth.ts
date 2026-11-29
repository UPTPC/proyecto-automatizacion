import type { Client } from '@libsql/client';
import type { AuthUser, UserRole } from '../shared/types.js';
import { getServerConfig } from './config.js';
import { signSessionToken, verifySessionToken } from './crypto.js';
import { mapUserRow } from './mappers.js';
import { HttpError } from './validation.js';

export const SESSION_COOKIE_NAME = 'uptpc_olimpiadas_session';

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

export function buildSessionCookie(user: AuthUser, isHttps: boolean): string {
  const cfg = getServerConfig();
  const token = signSessionToken(user, cfg.sessionSecret);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${60 * 60 * 12}`,
  ];
  if (isHttps || cfg.isProduction) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function buildClearSessionCookie(isHttps: boolean): string {
  const cfg = getServerConfig();
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isHttps || cfg.isProduction) {
    parts.push('Secure');
  }
  return parts.join('; ');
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
