import type { Row } from '@libsql/client';
import type {
  ActivityLog,
  ActivitySubtype,
  ActivityType,
  AuthUser,
  InstitutionalAuthor,
  InstitutionalRepoRecord,
  Olympiad,
  OlympiadRubric,
  OlympiadStatus,
  OlympiadTeam,
  PublicInstitutionalSearchItem,
  UserRole,
} from '../shared/types.js';
import {
  computeTotalScore,
  extractInstitutionalTutorNames,
  parseMembersJson,
  stripCedulaFromPersonName,
} from '../shared/utils.js';

export function mapUserRow(row: Row): AuthUser {
  return {
    id: Number(row.id),
    username: String(row.username),
    role: String(row.role) as UserRole,
    displayName: String(row.display_name),
    isActive: Number(row.is_active) === 1,
    createdAt: String(row.created_at),
  };
}

export function mapOlympiadRow(row: Row): Olympiad {
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    githubTopic: String(row.github_topic),
    category: String(row.category || 'Desarrollo de Software'),
    maxMembers: Math.max(1, Number(row.max_members ?? 4)),
    maxReposPerCaptain: Math.max(1, Number(row.max_repos_per_captain ?? 1)),
    description: row.description === null || row.description === undefined ? '' : String(row.description),
    imageUrl: row.image_url ? String(row.image_url) : null,
    readmeTemplate: String(row.readme_template),
    status: String(row.status) as OlympiadStatus,
    createdBy: row.created_by === null || row.created_by === undefined ? null : Number(row.created_by),
    createdAt: String(row.created_at),
  };
}

export function mapRubricRow(row: Row): OlympiadRubric {
  return {
    id: Number(row.id),
    olympiadId: Number(row.olympiad_id),
    title: String(row.title),
    description: String(row.description ?? ''),
    maxPoints: Number(row.max_points ?? 0),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export function mapTeamRow(row: Row): OlympiadTeam {
  const rubricScore = Number(row.rubric_score ?? 0);
  const manualBonusScore = Number(row.manual_bonus_score ?? 0);
  return {
    id: Number(row.id),
    olympiadId: Number(row.olympiad_id),
    projectName: String(row.project_name),
    teamName: String(row.team_name),
    teamSlug: String(row.team_slug),
    githubRepo: String(row.github_repo),
    githubUrl: String(row.github_url),
    members: parseMembersJson(String(row.members_json ?? '[]')),
    description: String(row.description ?? ''),
    rubricScore,
    manualBonusScore,
    totalScore: computeTotalScore(rubricScore, manualBonusScore),
    evaluatorNotes: String(row.evaluator_notes ?? ''),
    mainFrozen: Number(row.main_frozen ?? 0) === 1,
    githubPagesUrl: row.github_pages_url ? String(row.github_pages_url) : null,
    vercelUrl: row.vercel_url ? String(row.vercel_url) : null,
    lastSyncedAt: row.last_synced_at ? String(row.last_synced_at) : null,
    createdAt: String(row.created_at),
  };
}

export function mapActivityLogRow(row: Row): ActivityLog {
  const activityType = String(row.activity_type) as ActivityType;
  const rawSubtype = row.event_subtype ? String(row.event_subtype) : '';
  const eventSubtype = (rawSubtype || (activityType === 'BRANCH' ? 'CREATED' : activityType)) as ActivitySubtype;
  return {
    id: Number(row.id),
    teamId: Number(row.team_id),
    teamName: row.team_name !== undefined ? String(row.team_name) : undefined,
    projectName: row.project_name !== undefined ? String(row.project_name) : undefined,
    githubRepo: row.github_repo !== undefined ? String(row.github_repo) : undefined,
    githubUsername: String(row.github_username),
    activityType,
    eventSubtype,
    refName: String(row.ref_name),
    summary: String(row.summary),
    recordedAt: String(row.recorded_at),
  };
}

function safeParseJsonArray<T>(raw: string): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function mapInstitutionalRepoRow(row: Row): InstitutionalRepoRecord {
  return {
    id: Number(row.id),
    repoName: String(row.repo_name),
    repoUrl: String(row.repo_url),
    githubUsername: String(row.github_username),
    rol: String(row.rol),
    programa: String(row.programa),
    tipoTitulo: String(row.tipo_titulo ?? ''),
    areas: safeParseJsonArray<string>(String(row.areas_json ?? '[]')),
    authors: safeParseJsonArray<InstitutionalAuthor>(String(row.authors_json ?? '[]')),
    tutorMetodologico: String(row.tutor_metodologico ?? 'NO APLICA'),
    tutorEmpresarial: String(row.tutor_empresarial ?? 'NO APLICA'),
    projectName: String(row.project_name),
    projectDescription: String(row.project_description),
    licenseKey: String(row.license_key ?? 'gpl-3.0'),
    filesCount: Number(row.files_count ?? 0),
    readmeCommitted: Number(row.readme_committed ?? 1) === 1,
    invitationAccepted: Number(row.invitation_accepted ?? 0) === 1,
    editionBranch: String(row.edition_branch ?? 'edicion'),
    mainProtected: Number(row.main_protected ?? 0) === 1,
    createdAt: String(row.created_at),
  };
}

/**
 * Projects an `institutional_repositories` row into a public catalog search entry
 * with cédulas and account credentials stripped out.
 */
export function mapPublicInstitutionalSearchItem(row: Row): PublicInstitutionalSearchItem {
  const rawAuthors = safeParseJsonArray<InstitutionalAuthor>(String(row.authors_json ?? '[]'));
  const authorNames = Array.from(
    new Set(
      rawAuthors
        .map((a) => stripCedulaFromPersonName(a?.name || ''))
        .filter(Boolean)
    )
  );
  const tutors = extractInstitutionalTutorNames(
    String(row.tutor_metodologico ?? ''),
    String(row.tutor_empresarial ?? '')
  );

  return {
    repoName: String(row.repo_name),
    repoUrl: String(row.repo_url),
    projectName: String(row.project_name),
    rol: String(row.rol),
    programa: String(row.programa),
    tipoTitulo: String(row.tipo_titulo ?? ''),
    areas: safeParseJsonArray<string>(String(row.areas_json ?? '[]')),
    authorNames,
    tutors,
    projectDescription: String(row.project_description ?? ''),
    createdAt: String(row.created_at ?? ''),
  };
}
