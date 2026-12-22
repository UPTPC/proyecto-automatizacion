-- Migración 0003: Soporte de segundo archivo de entrada (cruces / auditorías multiformato)
ALTER TABLE ctf_desafio_datasets ADD COLUMN input2_filename TEXT NOT NULL DEFAULT '';
ALTER TABLE ctf_desafio_datasets ADD COLUMN input2_csv TEXT NOT NULL DEFAULT '';
