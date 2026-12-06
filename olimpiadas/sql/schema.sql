-- Esquema SQL oficial para Turso (libSQL) - Subsistema de Olimpiadas UPTPC
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS olympiad_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'EVALUADOR')),
  display_name TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS olympiads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  github_topic TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Desarrollo de Software',
  max_members INTEGER NOT NULL DEFAULT 4,
  max_repos_per_captain INTEGER NOT NULL DEFAULT 1,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  readme_template TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'ACTIVE', 'CLOSED')),
  created_by INTEGER REFERENCES olympiad_users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS olympiad_rubrics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  olympiad_id INTEGER NOT NULL REFERENCES olympiads(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  max_points REAL NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS olympiad_teams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  olympiad_id INTEGER NOT NULL REFERENCES olympiads(id) ON DELETE CASCADE,
  project_name TEXT NOT NULL,
  team_name TEXT NOT NULL,
  team_slug TEXT NOT NULL,
  github_repo TEXT NOT NULL UNIQUE,
  github_url TEXT NOT NULL,
  members_json TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  rubric_score REAL NOT NULL DEFAULT 0,
  manual_bonus_score REAL NOT NULL DEFAULT 0,
  evaluator_notes TEXT NOT NULL DEFAULT '',
  main_frozen INTEGER NOT NULL DEFAULT 0,
  github_pages_url TEXT,
  vercel_url TEXT,
  last_synced_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(olympiad_id, team_slug)
);

CREATE TABLE IF NOT EXISTS olympiad_team_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL REFERENCES olympiad_teams(id) ON DELETE CASCADE,
  rubric_id INTEGER NOT NULL REFERENCES olympiad_rubrics(id) ON DELETE CASCADE,
  score REAL NOT NULL DEFAULT 0,
  updated_by INTEGER REFERENCES olympiad_users(id),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(team_id, rubric_id)
);

CREATE TABLE IF NOT EXISTS olympiad_activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL REFERENCES olympiad_teams(id) ON DELETE CASCADE,
  github_username TEXT NOT NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('COMMIT', 'BRANCH', 'MERGE')),
  event_subtype TEXT NOT NULL DEFAULT '',
  ref_name TEXT NOT NULL,
  summary TEXT NOT NULL,
  external_id TEXT,
  recorded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_teams_olympiad ON olympiad_teams(olympiad_id);
CREATE INDEX IF NOT EXISTS idx_logs_team ON olympiad_activity_logs(team_id, recorded_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_logs_dedup
  ON olympiad_activity_logs(team_id, activity_type, external_id)
  WHERE external_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS institutional_repositories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  repo_name TEXT NOT NULL UNIQUE,
  repo_url TEXT NOT NULL,
  github_username TEXT NOT NULL,
  rol TEXT NOT NULL,
  programa TEXT NOT NULL,
  tipo_titulo TEXT NOT NULL DEFAULT '',
  areas_json TEXT NOT NULL,
  authors_json TEXT NOT NULL,
  tutor_metodologico TEXT NOT NULL DEFAULT 'NO APLICA',
  tutor_empresarial TEXT NOT NULL DEFAULT 'NO APLICA',
  project_name TEXT NOT NULL,
  project_description TEXT NOT NULL,
  license_key TEXT NOT NULL DEFAULT 'gpl-3.0',
  files_count INTEGER NOT NULL DEFAULT 0,
  readme_committed INTEGER NOT NULL DEFAULT 1,
  invitation_accepted INTEGER NOT NULL DEFAULT 0,
  edition_branch TEXT NOT NULL DEFAULT 'edicion',
  main_protected INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_inst_repos_user ON institutional_repositories(github_username, created_at DESC);
