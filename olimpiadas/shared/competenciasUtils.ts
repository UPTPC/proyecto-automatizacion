// MIGRADO DESDE: competencias/2026/conf/functions.php (utilidades puras compartidas servidor/cliente)
import type { CtfDeployPlatform, CtfEquipo } from './competenciasTypes.js';
import { normalizeDeployHttpUrl } from './utils.js';

/**
 * Normalizes a submitted flag exactly like legacy PHP `normalizarTexto()`:
 * trims, lowercases, and removes all whitespace.
 */
export function normalizeFlagText(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

/**
 * Validates that a cédula contains only digits (1..20 digits, matching legacy PHP `validarCedula` + varchar(20)).
 */
export function isValidCedulaDigits(raw: string): boolean {
  return /^\d{1,20}$/.test(String(raw || '').trim());
}

/**
 * Generates a 6-character uppercase alphanumeric team join code.
 */
export function generateRandomTeamCode(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
  }
  return out;
}

/**
 * Parses SQLite UTC `YYYY-MM-DD HH:MM:SS` or ISO timestamps cleanly into epoch ms.
 */
export function parseUtcTimestampMs(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  const normalized =
    !/[zZ]|[+-]\d{2}:?\d{2}$/.test(trimmed) && /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(trimmed)
      ? `${trimmed.replace(/\s+/, 'T')}Z`
      : trimmed;
  const ms = Date.parse(normalized);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Computes global remaining seconds deterministically on both client and server
 * from `tiempoInicioGlobal` + `duracionMinutos`.
 */
export function computeGlobalRemainingSeconds(
  params: {
    iniciado?: boolean;
    tiempoInicioGlobal: string | null | undefined;
    duracionMinutos: number;
  },
  nowMs = Date.now()
): number {
  const totalSec = Math.max(0, Math.round((params.duracionMinutos || 80) * 60));
  if (!params.iniciado || !params.tiempoInicioGlobal) {
    return totalSec;
  }
  const startMs = parseUtcTimestampMs(params.tiempoInicioGlobal);
  if (startMs === null) {
    return totalSec;
  }
  const elapsedSec = Math.max(0, Math.floor((nowMs - startMs) / 1000));
  return Math.max(0, totalSec - elapsedSec);
}

/**
 * Formats seconds as `MM:SS` (matches legacy CTF timer readout, e.g. `80:00`).
 */
export function formatClockSeconds(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Formats elapsed ranking seconds or `--:--` when no time has been recorded yet (matches `equipos.php`).
 */
export function formatClockOrEmpty(seconds: number | null | undefined): string {
  const val = Number(seconds ?? 0);
  if (!Number.isFinite(val) || val <= 0) return '--:--';
  return formatClockSeconds(val);
}

/**
 * Computes normalized team competition status label for ranking tables.
 */
export function getCtfTeamStatusMeta(team: Pick<CtfEquipo, 'completado' | 'estado' | 'inicioTardio' | 'desafiosCompletados'>): {
  label: 'FINALIZADO' | 'COMPITIENDO' | 'EN ESPERA';
  variant: 'success' | 'info' | 'secondary';
  isLate: boolean;
} {
  if (team.completado) {
    return { label: 'FINALIZADO', variant: 'success', isLate: Boolean(team.inicioTardio) };
  }
  if (team.estado === 1) {
    return { label: 'COMPITIENDO', variant: 'info', isLate: Boolean(team.inicioTardio) };
  }
  return { label: 'EN ESPERA', variant: 'secondary', isLate: Boolean(team.inicioTardio) };
}

/**
 * Detects deployment hosting platform from a validated public HTTPS URL.
 */
export function detectDeployPlatform(url: string | null | undefined): CtfDeployPlatform | null {
  if (!url) return null;
  const check = normalizeDeployHttpUrl(url);
  if (!check.ok || !check.url) return null;
  try {
    const host = new URL(check.url).hostname.toLowerCase();
    if (host.endsWith('.github.io')) return 'github-pages';
    if (host.endsWith('.vercel.app')) return 'vercel';
    return 'other';
  } catch {
    return null;
  }
}

export function getDeployPlatformLabel(platform: CtfDeployPlatform | null): string {
  switch (platform) {
    case 'github-pages':
      return 'GitHub Pages';
    case 'vercel':
      return 'Vercel';
    case 'other':
      return 'Web Pública';
    default:
      return 'Sin despliegue';
  }
}

function escapeCsvCell(raw: unknown): string {
  const text = String(raw ?? '');
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/**
 * Generates UTF-8 BOM CSV export for CTF rankings including deployment links.
 */
export function buildCtfRankingCsv(eventoNombre: string, ranking: CtfEquipo[]): string {
  const headers = [
    'Posición',
    'Evento',
    'Equipo',
    'Código',
    'Repositorio GitHub',
    'URL Despliegue',
    'Plataforma',
    'Puntuación',
    'Desafíos Completados',
    'Tiempo Acumulado (s)',
    'Estado',
  ];

  const rows = ranking.map((team, idx) => {
    const statusLabel = team.completado
      ? 'FINALIZADO'
      : team.estado === 1
        ? 'COMPITIENDO'
        : 'EN ESPERA';
    return [
      idx + 1,
      eventoNombre,
      team.nombreEquipo,
      team.codigoEquipo,
      team.repoUrl || '',
      team.deploymentUrl || '',
      getDeployPlatformLabel(team.deploymentPlatform),
      team.puntuacionTotal,
      team.desafiosCompletados,
      team.tiempoAcumulado,
      statusLabel,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}\r\n`;
}
