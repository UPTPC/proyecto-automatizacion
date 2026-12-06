-- MIGRADO DESDE: competencias/hackathon.sql (esquema ampliado para multi-evento Turso / Vercel)
-- Migración 0001: Módulo Competencias CTF Hackatón UPTPC
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS ctf_eventos (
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
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ctf_desafios (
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
  UNIQUE(evento_id, slug)
);

CREATE TABLE IF NOT EXISTS ctf_equipos (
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
);

CREATE TABLE IF NOT EXISTS ctf_participantes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  evento_id INTEGER NOT NULL REFERENCES ctf_eventos(id) ON DELETE CASCADE,
  equipo_id INTEGER NOT NULL REFERENCES ctf_equipos(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  cedula TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(evento_id, cedula)
);

CREATE TABLE IF NOT EXISTS ctf_desafios_completados (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  equipo_id INTEGER NOT NULL REFERENCES ctf_equipos(id) ON DELETE CASCADE,
  desafio_id INTEGER NOT NULL REFERENCES ctf_desafios(id) ON DELETE CASCADE,
  completado_en TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(equipo_id, desafio_id)
);

CREATE TABLE IF NOT EXISTS ctf_intentos_flag (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  evento_id INTEGER NOT NULL REFERENCES ctf_eventos(id) ON DELETE CASCADE,
  equipo_id INTEGER NOT NULL REFERENCES ctf_equipos(id) ON DELETE CASCADE,
  desafio_id INTEGER NOT NULL REFERENCES ctf_desafios(id) ON DELETE CASCADE,
  flag_intentada TEXT NOT NULL,
  exitoso INTEGER NOT NULL DEFAULT 0,
  ip TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ctf_estado_retos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  equipo_id INTEGER NOT NULL REFERENCES ctf_equipos(id) ON DELETE CASCADE,
  desafio_slug TEXT NOT NULL,
  estado_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(equipo_id, desafio_slug)
);

CREATE TABLE IF NOT EXISTS ctf_desafios_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  evento_id INTEGER NOT NULL REFERENCES ctf_eventos(id) ON DELETE CASCADE,
  equipo_id INTEGER NOT NULL REFERENCES ctf_equipos(id) ON DELETE CASCADE,
  desafio_slug TEXT NOT NULL,
  detalle TEXT NOT NULL DEFAULT '',
  recorded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_ctf_equipos_evento ON ctf_equipos(evento_id);
CREATE INDEX IF NOT EXISTS idx_ctf_desafios_evento ON ctf_desafios(evento_id, orden);
CREATE INDEX IF NOT EXISTS idx_ctf_participantes_equipo ON ctf_participantes(equipo_id);
CREATE INDEX IF NOT EXISTS idx_ctf_completados_equipo ON ctf_desafios_completados(equipo_id);
CREATE INDEX IF NOT EXISTS idx_ctf_intentos_equipo ON ctf_intentos_flag(equipo_id, desafio_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ctf_intentos_rate ON ctf_intentos_flag(evento_id, equipo_id, ip, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ctf_log_evento ON ctf_desafios_log(evento_id, recorded_at DESC);
