import type { TeamMember, UserRole } from './types.js';

export const GITHUB_ORG = 'UPTPC';
export const MAX_TEAM_MEMBERS = 4;

export const OLYMPIAD_CATEGORIES = [
  'Desarrollo de Software',
  'Desarrollo de Juegos',
  'Desarrollo de APK',
  'Desarrollo de APP Productivas',
  'Hackatón de Desarrollo',
  'Entrenamiento de Inteligencia Artificial',
  'IoT y Automatización',
  'Ciberseguridad',
] as const;

export const DEFAULT_OLYMPIAD_CATEGORY = OLYMPIAD_CATEGORIES[0];

/**
 * Suggests next edition metadata when duplicating an olympiad (e.g., 2026 -> 2027).
 */
export function suggestNextEdition(source: {
  name: string;
  slug: string;
  githubTopic: string;
}): { name: string; slug: string; githubTopic: string } {
  const bumpYear = (text: string): { next: string; bumped: boolean } => {
    let bumped = false;
    const next = text.replace(/\b(20\d{2})\b/g, (match) => {
      bumped = true;
      return String(Number(match) + 1);
    });
    return { next, bumped };
  };

  const bumpedName = bumpYear(source.name);
  const bumpedSlug = bumpYear(source.slug);
  const bumpedTopic = bumpYear(source.githubTopic);

  return {
    name: bumpedName.bumped ? bumpedName.next : `${source.name} (Nueva Edición)`.slice(0, 120),
    slug: bumpedSlug.bumped ? slugify(bumpedSlug.next, 40) : slugify(`${source.slug}-edicion`, 40),
    githubTopic: bumpedTopic.bumped
      ? slugify(bumpedTopic.next, 35)
      : slugify(`${source.githubTopic}-nueva`, 35),
  };
}

/**
 * Normalizes arbitrary text into a lowercase URL/GitHub-safe slug.
 */
export function slugify(input: string, maxLength = 48): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, maxLength)
    .replace(/-+$/g, '');
}

/**
 * Validates standard GitHub username rules (1-39 chars, alphanumeric or single hyphens, no leading/trailing hyphen).
 */
export function isValidGitHubUsername(username: string): boolean {
  return /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(username.trim());
}

/**
 * Cleans and deduplicates team members up to `maxMembers`.
 */
export function sanitizeMembers(raw: unknown, maxMembers = MAX_TEAM_MEMBERS): TeamMember[] {
  if (!Array.isArray(raw)) return [];
  const limit = Math.max(1, Math.min(20, Math.trunc(maxMembers) || MAX_TEAM_MEMBERS));
  const seen = new Set<string>();
  const cleaned: TeamMember[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    const githubRaw = typeof record.github === 'string' ? record.github.trim().replace(/^@+/, '') : '';
    if (!name || !githubRaw) continue;
    const key = githubRaw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push({ name: name.slice(0, 80), github: githubRaw.slice(0, 39) });
    if (cleaned.length >= limit) break;
  }

  return cleaned;
}

/**
 * Safely parses members_json stored in Turso.
 */
export function parseMembersJson(jsonText: string): TeamMember[] {
  try {
    return sanitizeMembers(JSON.parse(jsonText));
  } catch {
    return [];
  }
}

/**
 * Computes final score consistently across client and server:
 * Total = Rubric Score + Evaluator Manual Bonus Score.
 */
export function computeTotalScore(rubricScore: number, manualBonusScore: number): number {
  const total = (Number(rubricScore) || 0) + (Number(manualBonusScore) || 0);
  return Math.round(total * 100) / 100;
}

/**
 * Builds deterministic repository name inside UPTPC org while respecting GitHub's 100-char limit.
 */
export function buildGitHubRepoName(olympiadSlug: string, teamSlug: string): string {
  const cleanOly = slugify(olympiadSlug, 32) || 'olimpiada';
  const cleanTeam = slugify(teamSlug, 48) || 'equipo';
  return `${cleanOly}-${cleanTeam}`.slice(0, 85);
}

/**
 * Role capability helpers (single source of truth).
 */
export function canManageUsers(role: UserRole): boolean {
  return role === 'SUPER_ADMIN';
}

export function canManageOlympiads(role: UserRole): boolean {
  return role === 'SUPER_ADMIN';
}

export function canEditTemplateAndRubrics(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'ADMIN';
}

export function canFreezeMain(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'ADMIN';
}

export function canScoreBonus(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'EVALUADOR';
}

/**
 * Formats ISO/SQLite UTC timestamps into readable local Venezuela/Spanish format.
 */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return 'Sin registro';
  const normalized = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-VE', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

/**
 * Updates the `# Integrantes` bullet placeholders (`- {{INTEGRANTE_1}} ... - {{INTEGRANTE_N}}`)
 * in a README template so it matches the configured `maxMembers` (1..20).
 */
export function syncReadmeTemplateMembers(template: string, maxMembers: number): string {
  const count = Math.max(1, Math.min(20, Math.trunc(maxMembers) || MAX_TEAM_MEMBERS));
  const normalized = template.replace(/\r\n/g, '\n');
  const memberLines = Array.from({ length: count }, (_, i) => `- {{INTEGRANTE_${i + 1}}}`).join('\n');

  const blockPattern = '(?:^[ \\t]*[-*][ \\t]*\\{\\{\\s*INTEGRANTE_\\d+\\s*\\}\\}[ \\t]*(?:\\n|$))+';
  if (new RegExp(blockPattern, 'm').test(normalized)) {
    return normalized.replace(new RegExp(blockPattern, 'gm'), `${memberLines}\n`);
  }

  const headingRegex = /^(#[ \t]*Integrantes[^\n]*\n)/im;
  if (headingRegex.test(normalized)) {
    return normalized.replace(headingRegex, `$1${memberLines}\n`);
  }

  return normalized;
}
