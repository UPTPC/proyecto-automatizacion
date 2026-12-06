export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'EVALUADOR';

export type OlympiadStatus = 'DRAFT' | 'ACTIVE' | 'CLOSED';

export type ActivityType = 'COMMIT' | 'BRANCH' | 'MERGE';
export type ActivitySubtype = 'COMMIT' | 'MERGE' | 'CREATED' | 'UPDATED' | 'DELETED' | 'MEMBER_CHANGE' | '';

export interface AuthUser {
  id: number;
  username: string;
  role: UserRole;
  displayName: string;
  isActive: boolean;
  createdAt: string;
}

export interface TeamMember {
  name: string;
  github: string;
  role?: string;
  isCaptain?: boolean;
}

export interface Olympiad {
  id: number;
  name: string;
  slug: string;
  githubTopic: string;
  category: string;
  maxMembers: number;
  maxReposPerCaptain: number;
  description: string;
  imageUrl: string | null;
  readmeTemplate: string;
  status: OlympiadStatus;
  createdBy: number | null;
  createdAt: string;
}

export interface ParticipantSession {
  githubUsername: string;
  displayName: string;
  avatarUrl: string;
  authMode: 'github_oauth' | 'team_registration';
  teamId?: number;
  hasRepoWriteScope?: boolean;
}

export interface InstitutionalAuthor {
  name: string;
  ciType: 'V' | 'E';
  cedula: string;
  formatted: string;
}

export interface InstitutionalRepoRecord {
  id: number;
  repoName: string;
  repoUrl: string;
  githubUsername: string;
  rol: string;
  programa: string;
  tipoTitulo: string;
  areas: string[];
  authors: InstitutionalAuthor[];
  tutorMetodologico: string;
  tutorEmpresarial: string;
  projectName: string;
  projectDescription: string;
  licenseKey: string;
  filesCount: number;
  readmeCommitted: boolean;
  invitationAccepted: boolean;
  editionBranch: string;
  mainProtected: boolean;
  createdAt: string;
}

export interface PublicInstitutionalSearchItem {
  repoName: string;
  repoUrl: string;
  projectName: string;
  rol: string;
  programa: string;
  tipoTitulo: string;
  areas: string[];
  authorNames: string[];
  tutors: string[];
  projectDescription: string;
  createdAt: string;
}

export interface CreateInstitutionalRepoResponse {
  repository: InstitutionalRepoRecord;
  aboutDescription?: string;
  invitationsUrl: string;
  owner: string;
  repo: string;
  branch: string;
  uploadToken: string | null;
  invitationAccepted: boolean;
  invitationWarning?: string;
  editionBranchCreated: boolean;
  rulesetApplied: boolean;
  protectionWarning?: string;
}

export interface ParticipantTeamOverview extends LeaderboardEntry {
  olympiadName: string;
  olympiadCategory: string;
  olympiadStatus: OlympiadStatus;
  olympiadMaxMembers?: number;
  olympiadMaxReposPerCaptain?: number;
}

export interface OlympiadRubric {
  id: number;
  olympiadId: number;
  title: string;
  description: string;
  maxPoints: number;
  sortOrder: number;
}

export interface TeamRubricScore {
  rubricId: number;
  score: number;
  updatedBy: number | null;
  updatedAt: string;
}

export interface OlympiadTeam {
  id: number;
  olympiadId: number;
  projectName: string;
  teamName: string;
  teamSlug: string;
  githubRepo: string;
  githubUrl: string;
  members: TeamMember[];
  description: string;
  rubricScore: number;
  manualBonusScore: number;
  totalScore: number;
  evaluatorNotes: string;
  mainFrozen: boolean;
  githubPagesUrl: string | null;
  vercelUrl: string | null;
  lastSyncedAt: string | null;
  createdAt: string;
}

export interface TeamActivitySummary {
  commits: number;
  branches: number;
  merges: number;
}

export interface LeaderboardEntry extends OlympiadTeam {
  rank: number;
  activity: TeamActivitySummary;
}

export interface ActivityLog {
  id: number;
  teamId: number;
  teamName?: string;
  projectName?: string;
  githubRepo?: string;
  githubUsername: string;
  activityType: ActivityType;
  eventSubtype: ActivitySubtype;
  refName: string;
  summary: string;
  recordedAt: string;
}

export interface UserActivitySummary {
  githubUsername: string;
  teamId: number;
  teamName: string;
  projectName: string;
  githubRepo: string;
  commits: number;
  branches: number;
  merges: number;
  sharePercent: number;
  lastActivityAt: string | null;
}

export interface BranchInsight {
  refName: string;
  status: 'ACTIVE' | 'UPDATED' | 'DELETED';
  commits: number;
  merges: number;
  updates: number;
  isMostActive: boolean;
  lastAuthor: string;
  lastActivityAt: string;
}

export interface ProgressTotals {
  totalCommits: number;
  totalMerges: number;
  activeBranches: number;
  updatedBranches: number;
  deletedBranches: number;
  mostActiveBranch: string | null;
}

export interface TeamProgressSummaryRow {
  teamId: number;
  teamName: string;
  projectName: string;
  githubRepo: string;
  githubUrl: string;
  totalCommits: number;
  totalMerges: number;
  activeBranches: number;
  deletedBranches: number;
  mostActiveBranch: string | null;
}

export interface CollaboratorInviteResult {
  username: string;
  status: 'invited' | 'already_collaborator' | 'not_found' | 'error';
  detail?: string;
}

export interface TeamRegistrationResponse {
  team: OlympiadTeam;
  invitationsUrl: string;
  collaborators: CollaboratorInviteResult[];
  readmeGenerated: boolean;
}

export interface SyncReport {
  syncedTeams: number;
  newLogs: number;
  errors: Array<{ teamId: number; githubRepo: string; message: string }>;
}

export interface GitHubPagesInfo {
  enabled: boolean;
  htmlUrl: string | null;
  status: string | null;
  branch: string | null;
  path: string | null;
  httpsEnforced: boolean;
  buildType: string | null;
  branchCreated?: boolean;
  workflowDispatched?: boolean;
  warning?: string;
}

export interface ApiErrorPayload {
  ok: false;
  error: string;
  code?: string;
}

export interface ApiSuccessPayload<T> {
  ok: true;
  data: T;
}

export type ApiPayload<T> = ApiSuccessPayload<T> | ApiErrorPayload;
