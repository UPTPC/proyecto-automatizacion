import { createClient, type Client } from '@libsql/client';
import { getServerConfig } from './config.js';
import { seedCompetenciasIfEmpty } from './competencias/seed.js';
import { hashPassword } from './crypto.js';

export const SEED_SUPER_ADMIN_USER = 'CIENCIA_TECNOLOGIA';
export const SEED_SUPER_ADMIN_PASS = 'CYT01012023';

let cachedClient: Client | null = null;
let schemaReadyPromise: Promise<void> | null = null;

export function getDbClient(): Client {
  if (cachedClient) return cachedClient;
  const cfg = getServerConfig();

  if (!cfg.tursoUrl.startsWith('file:') && !cfg.tursoAuthToken) {
    throw new Error('Falta la variable de entorno KEY_TURSO para conectar con la base de datos Turso.');
  }

  cachedClient = createClient({
    url: cfg.tursoUrl,
    authToken: cfg.tursoAuthToken,
  });
  return cachedClient;
}

/**
 * Allows unit/integration tests to inject an isolated in-memory libSQL client.
 */
export function setDbClientForTests(client: Client | null): void {
  cachedClient = client;
  schemaReadyPromise = null;
}

async function ensureColumn(
  client: Client,
  table: string,
  column: string,
  definition: string
): Promise<void> {
  const info = await client.execute(`PRAGMA table_info(${table})`);
  const exists = info.rows.some((row) => String(row.name) === column);
  if (!exists) {
    await client.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

async function runSchemaAndSeed(): Promise<void> {
  const client = getDbClient();

  const statements = [
    `PRAGMA foreign_keys = ON`,
    `CREATE TABLE IF NOT EXISTS olympiad_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'EVALUADOR')),
      display_name TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS olympiads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      github_topic TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Desarrollo de Software',
      max_members INTEGER NOT NULL DEFAULT 4,
      max_repos_per_captain INTEGER NOT NULL DEFAULT 1,
      readme_template TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'ACTIVE', 'CLOSED')),
      created_by INTEGER REFERENCES olympiad_users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS olympiad_rubrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      olympiad_id INTEGER NOT NULL REFERENCES olympiads(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      max_points REAL NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS olympiad_teams (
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
    )`,
    `CREATE TABLE IF NOT EXISTS olympiad_team_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id INTEGER NOT NULL REFERENCES olympiad_teams(id) ON DELETE CASCADE,
      rubric_id INTEGER NOT NULL REFERENCES olympiad_rubrics(id) ON DELETE CASCADE,
      score REAL NOT NULL DEFAULT 0,
      updated_by INTEGER REFERENCES olympiad_users(id),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(team_id, rubric_id)
    )`,
    `CREATE TABLE IF NOT EXISTS olympiad_activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id INTEGER NOT NULL REFERENCES olympiad_teams(id) ON DELETE CASCADE,
      github_username TEXT NOT NULL,
      activity_type TEXT NOT NULL CHECK (activity_type IN ('COMMIT', 'BRANCH', 'MERGE')),
      event_subtype TEXT NOT NULL DEFAULT '',
      ref_name TEXT NOT NULL,
      summary TEXT NOT NULL,
      external_id TEXT,
      recorded_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_teams_olympiad ON olympiad_teams(olympiad_id)`,
    `CREATE INDEX IF NOT EXISTS idx_logs_team ON olympiad_activity_logs(team_id, recorded_at DESC)`,
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_logs_dedup ON olympiad_activity_logs(team_id, activity_type, external_id) WHERE external_id IS NOT NULL`,
    `CREATE TABLE IF NOT EXISTS institutional_repositories (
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
    )`,
    `CREATE INDEX IF NOT EXISTS idx_inst_repos_user ON institutional_repositories(github_username, created_at DESC)`,
    `CREATE TABLE IF NOT EXISTS ctf_eventos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      nombre TEXT NOT NULL,
      anio INTEGER NOT NULL,
      descripcion TEXT NOT NULL DEFAULT '',
      duracion_minutos INTEGER NOT NULL DEFAULT 80,
      habilitado INTEGER NOT NULL DEFAULT 0,
      iniciado INTEGER NOT NULL DEFAULT 0,
      tiempo_inicio_global TEXT,
      estado TEXT NOT NULL DEFAULT 'borrador' CHECK (estado IN ('archivado', 'borrador', 'activo', 'finalizado')),
      audios_manifest_json TEXT NOT NULL DEFAULT '{}',
      flyer_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS ctf_desafios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      evento_id INTEGER NOT NULL REFERENCES ctf_eventos(id) ON DELETE CASCADE,
      slug TEXT NOT NULL,
      nombre TEXT NOT NULL,
      descripcion TEXT NOT NULL DEFAULT '',
      tipo TEXT NOT NULL,
      flag TEXT NOT NULL,
      flag_alternativa TEXT NOT NULL DEFAULT '',
      flag_es_hash INTEGER NOT NULL DEFAULT 0,
      solucion_admin TEXT NOT NULL DEFAULT '',
      pistas_json TEXT NOT NULL DEFAULT '[]',
      puntaje INTEGER NOT NULL DEFAULT 1,
      orden INTEGER NOT NULL DEFAULT 0,
      activo INTEGER NOT NULL DEFAULT 0,
      requiere_archivo TEXT NOT NULL DEFAULT '',
      modo_validacion TEXT NOT NULL DEFAULT 'flag',
      validation_rules_json TEXT NOT NULL DEFAULT '{}',
      UNIQUE(evento_id, slug)
    )`,
    `CREATE TABLE IF NOT EXISTS ctf_desafio_datasets (
      desafio_id INTEGER PRIMARY KEY REFERENCES ctf_desafios(id) ON DELETE CASCADE,
      input_filename TEXT NOT NULL DEFAULT 'datos_entrada.csv',
      input_csv TEXT NOT NULL DEFAULT '',
      input2_filename TEXT NOT NULL DEFAULT '',
      input2_csv TEXT NOT NULL DEFAULT '',
      expected_filename TEXT NOT NULL DEFAULT 'datos_esperados.csv',
      expected_csv TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS ctf_equipos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      evento_id INTEGER NOT NULL REFERENCES ctf_eventos(id) ON DELETE CASCADE,
      nombre_equipo TEXT NOT NULL,
      codigo_equipo TEXT NOT NULL UNIQUE,
      repo_url TEXT,
      deployment_url TEXT,
      tiempo_inicio TEXT,
      tiempo_acumulado INTEGER NOT NULL DEFAULT 0,
      tiempo_finalizacion TEXT,
      puntuacion_total INTEGER NOT NULL DEFAULT 0,
      desafios_completados INTEGER NOT NULL DEFAULT 0,
      inicio_tardio INTEGER NOT NULL DEFAULT 0,
      completado INTEGER NOT NULL DEFAULT 0,
      estado INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(evento_id, nombre_equipo)
    )`,
    `CREATE TABLE IF NOT EXISTS ctf_participantes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      evento_id INTEGER NOT NULL REFERENCES ctf_eventos(id) ON DELETE CASCADE,
      equipo_id INTEGER NOT NULL REFERENCES ctf_equipos(id) ON DELETE CASCADE,
      nombre TEXT NOT NULL,
      cedula TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(evento_id, cedula)
    )`,
    `CREATE TABLE IF NOT EXISTS ctf_desafios_completados (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      equipo_id INTEGER NOT NULL REFERENCES ctf_equipos(id) ON DELETE CASCADE,
      desafio_id INTEGER NOT NULL REFERENCES ctf_desafios(id) ON DELETE CASCADE,
      completado_en TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(equipo_id, desafio_id)
    )`,
    `CREATE TABLE IF NOT EXISTS ctf_intentos_flag (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      evento_id INTEGER NOT NULL REFERENCES ctf_eventos(id) ON DELETE CASCADE,
      equipo_id INTEGER NOT NULL REFERENCES ctf_equipos(id) ON DELETE CASCADE,
      desafio_id INTEGER NOT NULL REFERENCES ctf_desafios(id) ON DELETE CASCADE,
      flag_intentada TEXT NOT NULL,
      exitoso INTEGER NOT NULL DEFAULT 0,
      ip TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS ctf_estado_retos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      equipo_id INTEGER NOT NULL REFERENCES ctf_equipos(id) ON DELETE CASCADE,
      desafio_slug TEXT NOT NULL,
      estado_json TEXT NOT NULL DEFAULT '{}',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(equipo_id, desafio_slug)
    )`,
    `CREATE TABLE IF NOT EXISTS ctf_desafios_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      evento_id INTEGER NOT NULL REFERENCES ctf_eventos(id) ON DELETE CASCADE,
      equipo_id INTEGER NOT NULL REFERENCES ctf_equipos(id) ON DELETE CASCADE,
      desafio_slug TEXT NOT NULL,
      detalle TEXT NOT NULL DEFAULT '',
      recorded_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_ctf_equipos_evento ON ctf_equipos(evento_id)`,
    `CREATE INDEX IF NOT EXISTS idx_ctf_desafios_evento ON ctf_desafios(evento_id, orden)`,
    `CREATE INDEX IF NOT EXISTS idx_ctf_participantes_equipo ON ctf_participantes(equipo_id)`,
    `CREATE INDEX IF NOT EXISTS idx_ctf_completados_equipo ON ctf_desafios_completados(equipo_id)`,
    `CREATE INDEX IF NOT EXISTS idx_ctf_intentos_equipo ON ctf_intentos_flag(equipo_id, desafio_id, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_ctf_intentos_rate ON ctf_intentos_flag(evento_id, equipo_id, ip, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_ctf_log_evento ON ctf_desafios_log(evento_id, recorded_at DESC)`,
  ];

  for (const sql of statements) {
    await client.execute(sql);
  }

  // Forward-safe migrations if tables already existed without optional helper columns
  await ensureColumn(client, 'olympiads', 'category', "TEXT NOT NULL DEFAULT 'Desarrollo de Software'");
  await ensureColumn(client, 'olympiads', 'max_members', 'INTEGER NOT NULL DEFAULT 4');
  await ensureColumn(client, 'olympiads', 'max_repos_per_captain', 'INTEGER NOT NULL DEFAULT 1');
  await ensureColumn(client, 'olympiads', 'description', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, 'olympiads', 'image_url', 'TEXT');
  await ensureColumn(client, 'olympiad_teams', 'description', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, 'olympiad_teams', 'github_pages_url', 'TEXT');
  await ensureColumn(client, 'olympiad_teams', 'vercel_url', 'TEXT');
  await ensureColumn(client, 'olympiad_teams', 'last_synced_at', 'TEXT');
  await ensureColumn(client, 'olympiad_activity_logs', 'external_id', 'TEXT');
  await ensureColumn(client, 'olympiad_activity_logs', 'event_subtype', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, 'institutional_repositories', 'edition_branch', "TEXT NOT NULL DEFAULT 'edicion'");
  await ensureColumn(client, 'institutional_repositories', 'main_protected', 'INTEGER NOT NULL DEFAULT 0');
  await ensureColumn(client, 'ctf_desafios', 'modo_validacion', "TEXT NOT NULL DEFAULT 'flag'");
  await ensureColumn(client, 'ctf_desafios', 'validation_rules_json', "TEXT NOT NULL DEFAULT '{}'");
  await ensureColumn(client, 'ctf_desafio_datasets', 'input2_filename', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, 'ctf_desafio_datasets', 'input2_csv', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, 'ctf_eventos', 'flyer_url', 'TEXT');

  // Seed mandatory SUPER_ADMIN if not yet present
  const existing = await client.execute({
    sql: 'SELECT id FROM olympiad_users WHERE UPPER(username) = UPPER(?) LIMIT 1',
    args: [SEED_SUPER_ADMIN_USER],
  });

  if (existing.rows.length === 0) {
    const passwordHash = await hashPassword(SEED_SUPER_ADMIN_PASS);
    await client.execute({
      sql: `INSERT INTO olympiad_users (username, password_hash, role, display_name, is_active)
            VALUES (?, ?, 'SUPER_ADMIN', 'Ciencia y Tecnología UPTPC', 1)`,
      args: [SEED_SUPER_ADMIN_USER, passwordHash],
    });
  }

  await seedCompetenciasIfEmpty(client);
}

/**
 * Ensures Turso schema and initial SUPER_ADMIN seed exist (idempotent).
 */
export async function ensureDatabaseReady(): Promise<Client> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = runSchemaAndSeed().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
  return getDbClient();
}
