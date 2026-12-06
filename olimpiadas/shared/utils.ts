import type { TeamMember, UserRole } from './types.js';

export const GITHUB_ORG = 'UPTPC';
export const MAX_TEAM_MEMBERS = 4;
export const MAX_ALLOWED_TEAM_MEMBERS = 20;

export const TEAM_MEMBER_ROLES = [
  'Capitán / Líder Técnico',
  'Programador Full-Stack',
  'Programador Backend',
  'Programador Frontend',
  'Diseñador UI/UX',
  'Fusionador (Integrador Git / Merges)',
  'Verificador / QA (Pruebas)',
  'Remaster / Refactorizador',
  'Arquitecto de Software',
  'Base de Datos / DevOps',
  'Documentador / Presentación',
  'Seguridad / Auditor',
] as const;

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

export interface RubricPresetCriterion {
  group: string;
  title: string;
  description: string;
}

export const RUBRIC_PRESET_CRITERIA: readonly RubricPresetCriterion[] = [
  // 1. Uso de Inteligencia Artificial y Prompts
  {
    group: 'Uso de IA para Desarrollo de Software',
    title: 'Uso estratégico de IA en el desarrollo',
    description:
      'Integra asistentes y herramientas de IA de manera efectiva para acelerar diseño, codificación, depuración y refactorización manteniendo criterio técnico humano.',
  },
  {
    group: 'Uso de IA para Desarrollo de Software',
    title: 'Ingeniería de Prompts y especificación',
    description:
      'Formula instrucciones y contexto claros, con restricciones verificables, logrando resultados coherentes con la arquitectura del proyecto.',
  },
  {
    group: 'Uso de IA para Desarrollo de Software',
    title: 'Auditoría y validación del código asistido por IA',
    description:
      'Revisa críticamente, prueba y adapta el código generado por IA para corregir alucinaciones, errores lógicos o patrones incompatibles.',
  },
  {
    group: 'Uso de IA para Desarrollo de Software',
    title: 'Integración funcional de modelos o APIs de IA',
    description:
      'Incorpora capacidades de IA (LLM, NLP, visión o automatización inteligente) dentro del sistema de forma estable y con valor real para el usuario.',
  },
  {
    group: 'Uso de IA para Desarrollo de Software',
    title: 'Uso ético de IA y protección de datos',
    description:
      'Evita exponer credenciales o datos sensibles en prompts/modelos y asegura respeto a licencias y propiedad intelectual en activos generados.',
  },

  // 2. Estructuras de Datos, Algoritmos y Arquitectura
  {
    group: 'Estructuras, Algoritmos y Arquitectura',
    title: 'Aplicación de estructuras de datos',
    description:
      'Selecciona e implementa adecuadamente listas, mapas/diccionarios, conjuntos, pilas, colas, árboles o grafos según las necesidades del problema.',
  },
  {
    group: 'Estructuras, Algoritmos y Arquitectura',
    title: 'Eficiencia algorítmica y lógica',
    description:
      'Diseña algoritmos claros y eficientes en tiempo y memoria, evitando ciclos redundantes, bloqueos o complejidad innecesaria.',
  },
  {
    group: 'Estructuras, Algoritmos y Arquitectura',
    title: 'Arquitectura modular y separación de capas',
    description:
      'Organiza el proyecto separando claramente interfaz, lógica de negocio, acceso a datos y utilidades compartidas con bajo acoplamiento.',
  },
  {
    group: 'Estructuras, Algoritmos y Arquitectura',
    title: 'Modelado de base de datos y persistencia',
    description:
      'Define esquemas normalizados o consistentes, relaciones, índices y consultas seguras garantizando integridad de la información.',
  },
  {
    group: 'Estructuras, Algoritmos y Arquitectura',
    title: 'Manejo de errores y casos borde',
    description:
      'Valida entradas, contempla valores límite o fallos de red/servicios y ofrece respuestas controladas sin caídas inesperadas.',
  },

  // 3. Buenas Prácticas, Seguridad y Pruebas
  {
    group: 'Buenas Prácticas, Seguridad y Pruebas',
    title: 'Buenas prácticas y Clean Code',
    description:
      'Aplica nomenclatura clara, funciones cohesivas, tipado estricto, estilo uniforme y evita duplicación de lógica (principio DRY).',
  },
  {
    group: 'Buenas Prácticas, Seguridad y Pruebas',
    title: 'Seguridad y manejo seguro de credenciales',
    description:
      'Protege rutas y roles, sanea entradas para evitar inyecciones/XSS y resguarda tokens o contraseñas fuera del repositorio público.',
  },
  {
    group: 'Buenas Prácticas, Seguridad y Pruebas',
    title: 'Pruebas automatizadas (unitarias e integración)',
    description:
      'Incluye pruebas reproducibles que verifican funciones clave, reglas de negocio, permisos y casos de error críticos.',
  },
  {
    group: 'Buenas Prácticas, Seguridad y Pruebas',
    title: 'Mantenibilidad y gestión de dependencias',
    description:
      'Mantiene dependencias limpias, scripts de compilación/ejecución claros y configuración ordenada mediante variables de entorno.',
  },
  {
    group: 'Buenas Prácticas, Seguridad y Pruebas',
    title: 'Rendimiento y optimización de recursos',
    description:
      'Optimiza consultas, cargas de archivos y renderizado en cliente para ofrecer tiempos de respuesta ágiles y estables.',
  },

  // 4. Documentación y Control de Versiones (Git / GitHub)
  {
    group: 'Documentación y Control de Versiones (Git)',
    title: 'Documentación técnica y README.md completo',
    description:
      'Presenta un README.md claro con problema sociotecnológico, integrantes, arquitectura, tecnologías, instalación y guía de uso.',
  },
  {
    group: 'Documentación y Control de Versiones (Git)',
    title: 'Comentarios y documentación del código/API',
    description:
      'Documenta contratos de API, módulos principales y decisiones técnicas no evidentes de forma concisa y actualizada.',
  },
  {
    group: 'Documentación y Control de Versiones (Git)',
    title: 'Calidad y frecuencia del historial de commits',
    description:
      'Registra commits incrementales, comprensibles y descriptivos que reflejan la evolución real del proyecto durante la competencia.',
  },
  {
    group: 'Documentación y Control de Versiones (Git)',
    title: 'Organización de ramas e integración (Git Flow)',
    description:
      'Utiliza correctamente las ramas de trabajo (avance, produccion) y mantiene la rama oficial main estable, limpia y evaluable.',
  },
  {
    group: 'Documentación y Control de Versiones (Git)',
    title: 'Colaboración y participación equilibrada',
    description:
      'Evidencia aportes verificables y trabajo colaborativo entre todos los integrantes registrados del equipo en GitHub.',
  },

  // 5. Funcionalidad, UX/UI e Impacto Sociotecnológico
  {
    group: 'Funcionalidad, UX/UI e Impacto',
    title: 'Cumplimiento funcional y solución del reto',
    description:
      'La aplicación resuelve de forma completa, funcional y verificable los requerimientos y problemática planteados en la olimpiada.',
  },
  {
    group: 'Funcionalidad, UX/UI e Impacto',
    title: 'Diseño de interfaz y experiencia de usuario (UI/UX)',
    description:
      'Interfaz intuitiva, visualmente coherente y adaptable a escritorio y móviles, con retroalimentación clara ante cada acción.',
  },
  {
    group: 'Funcionalidad, UX/UI e Impacto',
    title: 'Accesibilidad, validación y usabilidad',
    description:
      'Formularios comprensibles, etiquetas claras, contraste legible y mensajes de error orientados al usuario final.',
  },
  {
    group: 'Funcionalidad, UX/UI e Impacto',
    title: 'Despliegue en vivo e impacto sociotecnológico',
    description:
      'Producto desplegado y operativo en producción (rama produccion) con utilidad práctica, viabilidad e impacto en la comunidad o institución.',
  },
] as const;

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
 * Normalizes a GitHub username input, accepting `@user`, `user`, or profile URLs (`https://github.com/user`).
 */
export function normalizeGitHubUsername(raw: string): string {
  let clean = raw.trim();
  if (!clean) return '';
  clean = clean.replace(/^https?:\/\/(?:www\.)?github\.com\//i, '');
  clean = clean.replace(/^(?:www\.)?github\.com\//i, '');
  clean = clean.split(/[/?#]/)[0] ?? '';
  return clean.trim().replace(/^@+/, '');
}

/**
 * Normalizes a UPTPC repository name input, stripping full GitHub URLs, `UPTPC/` prefix, and `.git` suffix.
 */
export function normalizeGitHubRepoInput(raw: string): string {
  let clean = raw.trim();
  if (!clean) return '';
  clean = clean.replace(/^https?:\/\/(?:www\.)?github\.com\//i, '');
  clean = clean.replace(/^(?:www\.)?github\.com\//i, '');
  clean = clean.replace(/^UPTPC\//i, '');
  clean = clean.replace(/\.git$/i, '');
  clean = clean.replace(/^\/+|\/+$/g, '');
  return clean.trim();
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
  const limit = Math.max(1, Math.min(MAX_ALLOWED_TEAM_MEMBERS, Math.trunc(maxMembers) || MAX_TEAM_MEMBERS));
  const seen = new Set<string>();
  const cleaned: TeamMember[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    const githubRaw = typeof record.github === 'string' ? normalizeGitHubUsername(record.github) : '';
    if (!name || !githubRaw) continue;
    const key = githubRaw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const roleRaw = typeof record.role === 'string' ? record.role.trim().slice(0, 60) : '';
    const isCaptain = Boolean(record.isCaptain);
    cleaned.push({
      name: name.slice(0, 80),
      github: githubRaw.slice(0, 39),
      ...(roleRaw ? { role: roleRaw } : {}),
      ...(isCaptain ? { isCaptain: true } : {}),
    });
    if (cleaned.length >= limit) break;
  }

  return cleaned;
}

/**
 * Returns the team's designated captain (or the first member for legacy teams).
 */
export function getTeamCaptain(members: TeamMember[]): TeamMember | null {
  if (!Array.isArray(members) || members.length === 0) return null;
  return members.find((m) => m.isCaptain) ?? members[0] ?? null;
}

/**
 * Checks whether the given GitHub username is the team's captain.
 */
export function isTeamCaptain(members: TeamMember[], githubUsername: string): boolean {
  const captain = getTeamCaptain(members);
  if (!captain || !githubUsername) return false;
  return captain.github.toLowerCase() === normalizeGitHubUsername(githubUsername).toLowerCase();
}

/**
 * Safely parses members_json stored in Turso without truncating teams above 4 members.
 */
export function parseMembersJson(jsonText: string, maxMembers = MAX_ALLOWED_TEAM_MEMBERS): TeamMember[] {
  try {
    return sanitizeMembers(JSON.parse(jsonText), maxMembers);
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
 * Separates human evaluator notes from the automated `[Auto-Eval] ...` telemetry line.
 */
export function splitEvaluatorNotes(rawNotes: string | null | undefined): {
  humanNotes: string;
  autoEvalSummary: string;
} {
  const text = String(rawNotes ?? '').replace(/\r\n/g, '\n');
  const autoMatches = text.match(/\[Auto-Eval\][^\n]*/g);
  const autoEvalSummary = autoMatches ? autoMatches[autoMatches.length - 1]!.trim() : '';
  const humanNotes = text
    .replace(/\[Auto-Eval\][^\n]*/g, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
  return { humanNotes, autoEvalSummary };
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
 * Builds institutional repository name matching UPTPC convention:
 * `<github-username-lowercase>-<sanitized-project-name>` (max 80 chars).
 */
export function buildInstitutionalRepoName(githubUsername: string, projectName: string): string {
  const cleanUser = githubUsername
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 30) || 'usuario';
  const projectSlug = slugify(projectName, 60) || 'proyecto';
  const maxProjectLen = Math.max(8, 80 - cleanUser.length - 1);
  return `${cleanUser}-${projectSlug.slice(0, maxProjectLen).replace(/-+$/g, '')}`;
}

export function renderInstitutionalReadme(input: {
  projectName: string;
  projectDescription: string;
  repoName: string;
  repoUrl: string;
  githubUsername: string;
  rol: string;
  programa: string;
  tipoTitulo?: string;
  areas: string[];
  authorsFormatted: string[];
  tutorMetodologico?: string;
  tutorEmpresarial?: string;
}): string {
  const lines: string[] = [
    `# ${input.projectName}`,
    '',
    `> Repositorio institucional generado en **UPTPC • Unidad de Ciencia y Tecnología**`,
    '',
    '## 📋 Descripción del Proyecto',
    input.projectDescription,
    '',
    '## 🏛️ Datos Académicos e Institucionales',
    `- **Repositorio Oficial:** ${input.repoUrl}`,
    `- **Usuario GitHub Registrante:** @${input.githubUsername}`,
    `- **Rol del Solicitante:** ${input.rol}`,
    `- **Programa de Formación:** ${input.programa}`,
  ];

  if (input.tipoTitulo) {
    lines.push(`- **Para optar al título / producción:** ${input.tipoTitulo}`);
  }

  lines.push('', '## 🔬 Línea(s) de Investigación / Área(s) Temática(s)');
  for (const area of input.areas) {
    lines.push(`- ${area}`);
  }

  lines.push('', '## 👥 Autores / Participantes');
  for (const author of input.authorsFormatted) {
    lines.push(`- ${author}`);
  }

  if (input.tutorMetodologico || input.tutorEmpresarial) {
    lines.push('', '## 🎓 Asesoría y Tutoría');
    if (input.tutorMetodologico) {
      lines.push(`- **Tutor Metodológico:** ${input.tutorMetodologico}`);
    }
    if (input.tutorEmpresarial) {
      lines.push(`- **Tutor Empresarial o de Contenido:** ${input.tutorEmpresarial}`);
    }
  }

  lines.push(
    '',
    '## ⚖️ Licencia',
    'Este proyecto se publica bajo la **Licencia Pública General de GNU v3.0 (GNU GPL v3.0)** — consulta el archivo [`LICENSE`](./LICENSE).',
    ''
  );

  return lines.join('\n');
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

export type GitProtocolMode = 'https' | 'ssh';

export interface PersonalizedGitGuide {
  hasRepo: boolean;
  repoSlug: string;
  repoUrl: string;
  invitationsUrl: string;
  cloneUrl: string;
  httpsUrl: string;
  sshUrl: string;
  gitUserName: string;
  gitUserEmailHint: string;
  firstTimeConfigCommands: string;
  cloneCommands: string;
  workBranchCommands: string;
  saveAndPushCommands: string;
  deliverMainCommands: string;
  fullScript: string;
}

/**
 * Generates beginner-friendly, personalized Git commands (HTTPS or SSH)
 * tailored to the signed-in participant and their active repository.
 */
export function buildPersonalizedGitGuide(input: {
  repoSlug?: string | null;
  repoUrl?: string | null;
  githubUsername?: string | null;
  displayName?: string | null;
  protocol?: GitProtocolMode;
}): PersonalizedGitGuide {
  const cleanRepo = (input.repoSlug ?? '').trim().replace(/^UPTPC\//i, '');
  const hasRepo = cleanRepo.length > 0;
  const repoSlug = hasRepo ? cleanRepo : '<tu-repo>';
  const repoUrl = hasRepo
    ? (input.repoUrl || `https://github.com/${GITHUB_ORG}/${repoSlug}`).replace(/\/+$/, '')
    : `https://github.com/${GITHUB_ORG}/<tu-repo>`;
  const invitationsUrl = `${repoUrl}/invitations`;
  const httpsUrl = `${repoUrl}.git`;
  const sshUrl = `git@github.com:${GITHUB_ORG}/${repoSlug}.git`;
  const protocol: GitProtocolMode = input.protocol === 'ssh' ? 'ssh' : 'https';
  const cloneUrl = protocol === 'ssh' ? sshUrl : httpsUrl;

  const cleanUser = (input.githubUsername ?? '').trim().replace(/^@+/, '');
  const rawName = (input.displayName ?? '').trim() || cleanUser || 'Tu Nombre';
  const gitUserName = rawName.replace(/["`$\\]/g, '').trim() || cleanUser || 'Tu Nombre';
  const gitUserEmailHint = cleanUser
    ? `${cleanUser}@users.noreply.github.com`
    : '<tu-usuario>@users.noreply.github.com';
  const commitTag = cleanUser ? ` (${cleanUser})` : '';

  const firstTimeConfigCommands = [
    `git config --global user.name "${gitUserName}"`,
    `git config --global user.email "${gitUserEmailHint}"`,
  ].join('\n');

  const cloneCommands = [`git clone ${cloneUrl}`, `cd ${repoSlug}`].join('\n');
  const workBranchCommands = ['git checkout -b avance', 'git push -u origin avance'].join('\n');
  const saveAndPushCommands = [
    'git pull origin main',
    'git add .',
    `git commit -m "feat: describir avance realizado${commitTag}"`,
    'git push',
  ].join('\n');
  const deliverMainCommands = [
    'git checkout main',
    'git pull origin main',
    'git merge avance',
    'git push origin main',
  ].join('\n');

  const fullScript = [
    `# 1. Aceptar invitación primero en: ${invitationsUrl}`,
    `# 2. Configurar Git (solo la primera vez en tu PC)`,
    firstTimeConfigCommands,
    '',
    `# 3. Descargar (clonar) el repositorio en tu PC (${protocol.toUpperCase()})`,
    cloneCommands,
    '',
    `# 4. Crear tu rama de trabajo opcional (avance o produccion)`,
    workBranchCommands,
    '',
    `# 5. Guardar tus cambios y subir avances`,
    saveAndPushCommands,
    '',
    `# 6. Consolidar entrega final en la rama oficial main (única evaluada)`,
    deliverMainCommands,
  ].join('\n');

  return {
    hasRepo,
    repoSlug,
    repoUrl,
    invitationsUrl,
    cloneUrl,
    httpsUrl,
    sshUrl,
    gitUserName,
    gitUserEmailHint,
    firstTimeConfigCommands,
    cloneCommands,
    workBranchCommands,
    saveAndPushCommands,
    deliverMainCommands,
    fullScript,
  };
}

/**
 * Validates and normalizes a public HTTPS deployment URL (Vercel, custom domain, or Pages).
 * Accepts empty/null to clear the URL, and automatically prefixes `https://` if omitted.
 */
export function normalizeDeployHttpUrl(
  raw: unknown
): { ok: true; url: string | null } | { ok: false; error: string } {
  if (raw === null || raw === undefined) {
    return { ok: true, url: null };
  }
  const trimmed = String(raw).trim();
  if (!trimmed) {
    return { ok: true, url: null };
  }
  if (trimmed.length > 300) {
    return { ok: false, error: 'La URL de despliegue no debe superar los 300 caracteres.' };
  }

  const candidate = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      ok: false,
      error: 'URL de despliegue inválida. Ejemplo válido: https://mi-proyecto.vercel.app',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      ok: false,
      error: 'La URL de despliegue debe usar HTTPS (por ejemplo https://mi-proyecto.vercel.app).',
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    !host.includes('.') ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    /^\d+\.\d+\.\d+\.\d+$/.test(host)
  ) {
    return {
      ok: false,
      error: 'Ingresa un dominio público válido (por ejemplo https://mi-proyecto.vercel.app).',
    };
  }

  return { ok: true, url: parsed.toString() };
}
