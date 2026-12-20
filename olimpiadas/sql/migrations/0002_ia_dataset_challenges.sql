-- Migración 0002: Soporte de ejercicios IA con validación de CSV esperado y respuestas cortas
ALTER TABLE ctf_desafios ADD COLUMN modo_validacion TEXT NOT NULL DEFAULT 'flag';
ALTER TABLE ctf_desafios ADD COLUMN validation_rules_json TEXT NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS ctf_desafio_datasets (
  desafio_id INTEGER PRIMARY KEY REFERENCES ctf_desafios(id) ON DELETE CASCADE,
  input_filename TEXT NOT NULL DEFAULT 'datos_entrada.csv',
  input_csv TEXT NOT NULL DEFAULT '',
  expected_filename TEXT NOT NULL DEFAULT 'datos_esperados.csv',
  expected_csv TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
