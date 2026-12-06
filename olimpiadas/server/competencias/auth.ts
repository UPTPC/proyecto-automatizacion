// MIGRADO DESDE: competencias/2026/conf/functions.php (sesión de equipo firmada sin $_SESSION PHP)
import type { CtfTeamSession } from '../../shared/competenciasTypes.js';
import { buildCookieString, parseCookieHeader } from '../auth.js';
import { getServerConfig } from '../config.js';
import { signSignedPayload, verifySignedPayload } from '../crypto.js';

export const CTF_SESSION_COOKIE_NAME = 'uptpc_ctf_session';
const CTF_SESSION_TTL_SECONDS = 60 * 60 * 12;

export function buildCtfSessionCookie(session: CtfTeamSession, isHttps: boolean): string {
  const cfg = getServerConfig();
  const token = signSignedPayload(
    {
      eventoId: session.eventoId,
      eventoSlug: session.eventoSlug,
      equipoId: session.equipoId,
      nombreEquipo: session.nombreEquipo,
      codigoEquipo: session.codigoEquipo,
      participanteNombre: session.participanteNombre,
      cedula: session.cedula,
    },
    cfg.sessionSecret,
    CTF_SESSION_TTL_SECONDS
  );
  return buildCookieString(CTF_SESSION_COOKIE_NAME, token, CTF_SESSION_TTL_SECONDS, isHttps);
}

export function buildClearCtfSessionCookie(isHttps: boolean): string {
  return buildCookieString(CTF_SESSION_COOKIE_NAME, '', 0, isHttps);
}

export function resolveCtfSession(cookieHeader: string | undefined): CtfTeamSession | null {
  const cookies = parseCookieHeader(cookieHeader);
  const raw = cookies[CTF_SESSION_COOKIE_NAME];
  if (!raw) return null;

  const cfg = getServerConfig();
  const parsed = verifySignedPayload<CtfTeamSession & Record<string, unknown>>(raw, cfg.sessionSecret);
  if (
    !parsed ||
    typeof parsed.eventoId !== 'number' ||
    typeof parsed.equipoId !== 'number' ||
    typeof parsed.eventoSlug !== 'string'
  ) {
    return null;
  }

  return {
    eventoId: parsed.eventoId,
    eventoSlug: parsed.eventoSlug,
    equipoId: parsed.equipoId,
    nombreEquipo: String(parsed.nombreEquipo ?? ''),
    codigoEquipo: String(parsed.codigoEquipo ?? ''),
    participanteNombre: String(parsed.participanteNombre ?? ''),
    cedula: String(parsed.cedula ?? ''),
  };
}
