/**
 * Pure URL route parsers and builders so every section across Admin Competencias,
 * Competencias CTF/IA, Admin Olimpiadas and Portal Olimpiadas can be visited
 * independently by direct path (and navigated via History pushState/popstate).
 */

export type AdminCompSection = 'ranking' | 'retos' | 'equipos' | 'intentos' | 'boveda';
export type PublicCompSection = 'retos' | 'ranking';
export type AdminOlySection = 'monitor' | 'olympiads' | 'eval' | 'users';
export type PortalOlySection = 'register' | 'rules' | 'progress' | 'leaderboard';

const ADMIN_COMP_SEGMENT_TO_TAB: Record<string, AdminCompSection> = {
  ranking: 'ranking',
  desafios: 'retos',
  retos: 'retos',
  ejercicios: 'retos',
  catalogo: 'retos',
  equipos: 'equipos',
  auditoria: 'intentos',
  intentos: 'intentos',
  boveda: 'boveda',
};

const ADMIN_COMP_TAB_TO_SEGMENT: Record<AdminCompSection, string> = {
  ranking: 'ranking',
  retos: 'desafios',
  equipos: 'equipos',
  intentos: 'auditoria',
  boveda: 'boveda',
};

const PUBLIC_COMP_SEGMENT_TO_TAB: Record<string, PublicCompSection> = {
  retos: 'retos',
  desafios: 'retos',
  ejercicios: 'retos',
  ranking: 'ranking',
};

const ADMIN_OLY_SEGMENT_TO_TAB: Record<string, AdminOlySection> = {
  monitoreo: 'monitor',
  monitor: 'monitor',
  olimpiadas: 'olympiads',
  'gestion-olimpiadas': 'olympiads',
  evaluacion: 'eval',
  rubricas: 'eval',
  usuarios: 'users',
  cuentas: 'users',
};

const ADMIN_OLY_TAB_TO_SEGMENT: Record<AdminOlySection, string> = {
  monitor: 'monitoreo',
  olympiads: 'olimpiadas',
  eval: 'evaluacion',
  users: 'usuarios',
};

const PORTAL_OLY_SEGMENT_TO_TAB: Record<string, PortalOlySection> = {
  registro: 'register',
  registrar: 'register',
  reglas: 'rules',
  rubrica: 'rules',
  guia: 'rules',
  avances: 'progress',
  progreso: 'progress',
  clasificacion: 'leaderboard',
  podio: 'leaderboard',
};

const PORTAL_OLY_TAB_TO_SEGMENT: Record<PortalOlySection, string> = {
  register: 'registro',
  rules: 'reglas',
  progress: 'avances',
  leaderboard: 'clasificacion',
};

function normalizeSeg(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function splitCleanPath(pathname: string): string[] {
  return pathname
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean)
    .map((p) => {
      try {
        return decodeURIComponent(p);
      } catch {
        return p;
      }
    })
    .filter((p) => p !== 'index.html');
}

export function parseAdminCompetenciasRoute(
  pathname: string,
  search = ''
): { slug: string | null; tab: AdminCompSection; isShortRoot: boolean } {
  const parts = splitCleanPath(pathname);
  const params = new URLSearchParams(search);
  const querySlug = params.get('evento')?.trim() || null;
  const queryTab = ADMIN_COMP_SEGMENT_TO_TAB[normalizeSeg(params.get('seccion') || params.get('tab') || '')] ?? null;

  const compIdx = parts.findIndex((p) => normalizeSeg(p) === 'competencias');
  if (compIdx >= 0) {
    const after = parts.slice(compIdx + 1);
    if (after.length === 0) {
      return { slug: querySlug, tab: queryTab ?? 'ranking', isShortRoot: false };
    }
    if (after.length === 1) {
      const maybeTab = ADMIN_COMP_SEGMENT_TO_TAB[normalizeSeg(after[0])];
      if (maybeTab) {
        return { slug: querySlug, tab: maybeTab, isShortRoot: false };
      }
      const rawSlug = after[0] === 'nuevo' ? null : after[0]!;
      return { slug: querySlug || rawSlug, tab: queryTab ?? 'ranking', isShortRoot: false };
    }
    const firstTab = ADMIN_COMP_SEGMENT_TO_TAB[normalizeSeg(after[0])];
    if (firstTab) {
      return { slug: querySlug || after[1] || null, tab: firstTab, isShortRoot: false };
    }
    const secondTab = ADMIN_COMP_SEGMENT_TO_TAB[normalizeSeg(after[1])];
    return {
      slug: querySlug || after[0] || null,
      tab: secondTab ?? queryTab ?? 'ranking',
      isShortRoot: false,
    };
  }

  const rootTab = ADMIN_COMP_SEGMENT_TO_TAB[normalizeSeg(parts[0])];
  if (rootTab) {
    return {
      slug: querySlug || parts[1] || null,
      tab: rootTab,
      isShortRoot: true,
    };
  }

  return { slug: querySlug, tab: queryTab ?? 'ranking', isShortRoot: false };
}

export function buildAdminCompetenciasUrl(
  tab: AdminCompSection,
  slug: string | null,
  isShortRoot = false
): string {
  const seg = ADMIN_COMP_TAB_TO_SEGMENT[tab];
  if (isShortRoot) {
    return slug ? `/${seg}/${encodeURIComponent(slug)}` : `/${seg}`;
  }
  return slug
    ? `/olimpiadas/admin/competencias/${encodeURIComponent(slug)}/${seg}`
    : `/olimpiadas/admin/competencias/${seg}`;
}

export function parsePublicCompetenciasRoute(
  pathname: string,
  search = ''
): { slug: string | null; tab: PublicCompSection; sectionOnly: boolean } {
  const parts = splitCleanPath(pathname);
  const params = new URLSearchParams(search);
  const querySlug = params.get('evento')?.trim() || null;
  const queryTab = PUBLIC_COMP_SEGMENT_TO_TAB[normalizeSeg(params.get('seccion') || params.get('tab') || '')] ?? null;

  const compIdx = parts.findIndex((p) => normalizeSeg(p) === 'competencias');
  if (compIdx >= 0) {
    const after = parts.slice(compIdx + 1);
    if (after.length === 0) {
      return { slug: querySlug, tab: queryTab ?? 'retos', sectionOnly: false };
    }
    if (after.length === 1) {
      const maybeTab = PUBLIC_COMP_SEGMENT_TO_TAB[normalizeSeg(after[0])];
      if (maybeTab) {
        return { slug: querySlug, tab: maybeTab, sectionOnly: true };
      }
      return { slug: querySlug || after[0] || null, tab: queryTab ?? 'retos', sectionOnly: false };
    }
    const firstTab = PUBLIC_COMP_SEGMENT_TO_TAB[normalizeSeg(after[0])];
    if (firstTab) {
      return { slug: querySlug || after[1] || null, tab: firstTab, sectionOnly: false };
    }
    const secondTab = PUBLIC_COMP_SEGMENT_TO_TAB[normalizeSeg(after[1])];
    return {
      slug: querySlug || after[0] || null,
      tab: secondTab ?? queryTab ?? 'retos',
      sectionOnly: false,
    };
  }

  return { slug: querySlug, tab: queryTab ?? 'retos', sectionOnly: false };
}

export function buildPublicCompetenciasUrl(slug: string | null, tab: PublicCompSection): string {
  if (!slug) {
    return '/olimpiadas/competencias/';
  }
  const seg = tab === 'ranking' ? 'ranking' : 'desafios';
  return `/olimpiadas/competencias/${encodeURIComponent(slug)}/${seg}`;
}

export function parseAdminOlyRoute(pathname: string, search = ''): {
  tab: AdminOlySection;
  hasExplicitSection: boolean;
  isShortRoot: boolean;
} {
  const parts = splitCleanPath(pathname);
  const params = new URLSearchParams(search);
  const queryTab = ADMIN_OLY_SEGMENT_TO_TAB[normalizeSeg(params.get('seccion') || params.get('tab') || '')] ?? null;

  const adminIdx = parts.findIndex((p) => normalizeSeg(p) === 'admin');
  if (adminIdx >= 0) {
    const after = parts[adminIdx + 1];
    const mapped = ADMIN_OLY_SEGMENT_TO_TAB[normalizeSeg(after)];
    if (mapped) return { tab: mapped, hasExplicitSection: true, isShortRoot: false };
    if (queryTab) return { tab: queryTab, hasExplicitSection: true, isShortRoot: false };
    return { tab: 'monitor', hasExplicitSection: false, isShortRoot: false };
  }

  const rootTab = ADMIN_OLY_SEGMENT_TO_TAB[normalizeSeg(parts[0])];
  if (rootTab) {
    return { tab: rootTab, hasExplicitSection: true, isShortRoot: true };
  }
  return { tab: queryTab ?? 'monitor', hasExplicitSection: Boolean(queryTab), isShortRoot: false };
}

export function buildAdminOlyUrl(tab: AdminOlySection, isShortRoot = false): string {
  const seg = ADMIN_OLY_TAB_TO_SEGMENT[tab];
  if (isShortRoot && tab !== 'olympiads') {
    return `/${seg}`;
  }
  return `/olimpiadas/admin/${seg}`;
}

export function parsePortalOlyRoute(pathname: string, search = ''): {
  tab: PortalOlySection;
  hasExplicitSection: boolean;
  isShortRoot: boolean;
} {
  const parts = splitCleanPath(pathname);
  const params = new URLSearchParams(search);
  const queryTab = PORTAL_OLY_SEGMENT_TO_TAB[normalizeSeg(params.get('seccion') || params.get('tab') || '')] ?? null;

  const olyIdx = parts.findIndex((p) => normalizeSeg(p) === 'olimpiadas');
  if (olyIdx >= 0) {
    const after = parts[olyIdx + 1];
    const mapped = PORTAL_OLY_SEGMENT_TO_TAB[normalizeSeg(after)];
    if (mapped) return { tab: mapped, hasExplicitSection: true, isShortRoot: false };
    if (queryTab) return { tab: queryTab, hasExplicitSection: true, isShortRoot: false };
    return { tab: 'register', hasExplicitSection: false, isShortRoot: false };
  }

  const rootTab = PORTAL_OLY_SEGMENT_TO_TAB[normalizeSeg(parts[0])];
  if (rootTab) {
    return { tab: rootTab, hasExplicitSection: true, isShortRoot: true };
  }
  return { tab: queryTab ?? 'register', hasExplicitSection: Boolean(queryTab), isShortRoot: false };
}

export function buildPortalOlyUrl(tab: PortalOlySection, isShortRoot = false): string {
  const seg = PORTAL_OLY_TAB_TO_SEGMENT[tab];
  return isShortRoot ? `/${seg}` : `/olimpiadas/${seg}`;
}

/**
 * Resolves any section subpath (or root section shortcut) to its static HTML shell.
 * Used by both local dev-server and tested against vercel.json rewrites.
 */
export function resolveStaticHtmlRewrite(pathname: string): string | null {
  const parts = splitCleanPath(pathname);
  if (parts.length === 0) return null;
  const first = normalizeSeg(parts[0]);
  const second = normalizeSeg(parts[1]);
  const third = normalizeSeg(parts[2]);

  if (first === 'olimpiadas') {
    if (second === 'admin') {
      if (third === 'competencias') {
        return '/olimpiadas/admin/competencias/index.html';
      }
      if (ADMIN_OLY_SEGMENT_TO_TAB[third]) {
        return '/olimpiadas/admin/index.html';
      }
      return null;
    }
    if (second === 'competencias') {
      return '/olimpiadas/competencias/index.html';
    }
    if (PORTAL_OLY_SEGMENT_TO_TAB[second]) {
      return '/olimpiadas/index.html';
    }
    return null;
  }

  if (first === 'competencias') {
    return '/olimpiadas/competencias/index.html';
  }
  if (ADMIN_COMP_SEGMENT_TO_TAB[first]) {
    return '/olimpiadas/admin/competencias/index.html';
  }
  if (ADMIN_OLY_SEGMENT_TO_TAB[first]) {
    return '/olimpiadas/admin/index.html';
  }
  if (PORTAL_OLY_SEGMENT_TO_TAB[first]) {
    return '/olimpiadas/index.html';
  }
  return null;
}
