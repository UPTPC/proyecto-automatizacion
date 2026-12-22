-- Migración v4: Agregar flyer de evento para Competencias / Olimpiadas CTF
ALTER TABLE ctf_eventos ADD COLUMN flyer_url TEXT;
