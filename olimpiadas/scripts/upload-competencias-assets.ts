import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { getServerConfig } from '../server/config.js';
import { ensureDatabaseReady } from '../server/db.js';
import { uploadObjectToR2 } from '../server/r2.js';
import {
  buildDefaultAudiosManifest,
  buildSeedEvents,
  readSolutionsBackupFromR2,
  syncSolutionsBackupToR2,
} from '../server/competencias/seed.js';

interface StaticAssetUpload {
  localPath: string;
  objectKey: string;
  contentType: string;
}

async function main(): Promise<void> {
  const cfg = getServerConfig();
  if (!cfg.r2) {
    throw new Error(
      'Falta configuración R2 (R2_ENDPOINT, R2_BUCKET_NAME, R2_PUBLIC_URL, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY).'
    );
  }
  const r2 = cfg.r2;
  const repoRoot = resolve(process.cwd());
  const legacyRoot = join(repoRoot, 'competencias');

  if (!existsSync(legacyRoot)) {
    throw new Error(`No existe la carpeta fuente legacy "${legacyRoot}".`);
  }

  const uploads: StaticAssetUpload[] = [];

  for (const year of [2025, 2026] as const) {
    const audioDir = join(legacyRoot, String(year), 'audios');
    if (existsSync(audioDir)) {
      const files = readdirSync(audioDir)
        .filter((f) => f.toLowerCase().endsWith('.mp3'))
        .sort();
      for (const file of files) {
        uploads.push({
          localPath: join(audioDir, file),
          objectKey: `competencias/${year}/audios/${file}`,
          contentType: 'audio/mpeg',
        });
      }
    }
  }

  const staticCandidates: StaticAssetUpload[] = [
    {
      localPath: join(legacyRoot, '2026', 'hacker.png'),
      objectKey: 'competencias/2026/assets/hacker.png',
      contentType: 'image/png',
    },
    {
      localPath: join(legacyRoot, '2025', 'reverse_challenge.zip'),
      objectKey: 'competencias/2025/assets/reverse_challenge.zip',
      contentType: 'application/zip',
    },
    {
      localPath: join(legacyRoot, '2025', 'secret_files.zip'),
      objectKey: 'competencias/2025/assets/secret_files.zip',
      contentType: 'application/zip',
    },
    {
      localPath: join(legacyRoot, '2025', 'mystery_image.jpeg'),
      objectKey: 'competencias/2025/assets/mystery_image.jpeg',
      contentType: 'image/jpeg',
    },
    {
      localPath: join(legacyRoot, '2025', 'promocion_sospechosa.jpg'),
      objectKey: 'competencias/2025/assets/promocion_sospechosa.jpg',
      contentType: 'image/jpeg',
    },
    {
      localPath: join(legacyRoot, 'img', 'img.png'),
      objectKey: 'competencias/img/img.png',
      contentType: 'image/png',
    },
    {
      localPath: join(legacyRoot, 'img', 'cyt.png'),
      objectKey: 'competencias/img/cyt.png',
      contentType: 'image/png',
    },
    {
      localPath: join(legacyRoot, 'img', 'favicon.svg'),
      objectKey: 'competencias/img/favicon.svg',
      contentType: 'image/svg+xml',
    },
  ];

  for (const item of staticCandidates) {
    if (existsSync(item.localPath)) {
      uploads.push(item);
    }
  }

  console.log(`Subiendo ${uploads.length} archivos multimedia/entregables a R2 (${r2.bucketName})...`);
  let totalBytes = 0;
  for (const item of uploads) {
    const body = readFileSync(item.localPath);
    totalBytes += body.length;
    await uploadObjectToR2(r2, {
      objectKey: item.objectKey,
      body,
      contentType: item.contentType,
      cacheControl: 'public, max-age=31536000, immutable',
    });
  }
  console.log(`R2 multimedia listo: ${uploads.length} objetos (${(totalBytes / 1024).toFixed(1)} KB).`);

  console.log('Sincronizando esquema Turso y rutas R2 en ctf_eventos / ctf_desafios...');
  const client = await ensureDatabaseReady();

  const seedEvents = buildSeedEvents(r2.publicUrl);
  for (const ev of seedEvents) {
    const manifestJson = JSON.stringify(buildDefaultAudiosManifest(r2.publicUrl, ev.anio));
    await client.execute({
      sql: `UPDATE ctf_eventos
            SET audios_manifest_json = ?, updated_at = datetime('now')
            WHERE slug = ?`,
      args: [manifestJson, ev.slug],
    });

    const evRow = await client.execute({
      sql: 'SELECT id FROM ctf_eventos WHERE slug = ? LIMIT 1',
      args: [ev.slug],
    });
    const eventoId = Number(evRow.rows[0]?.id ?? 0);
    if (eventoId > 0) {
      for (const ch of ev.challenges) {
        if (ch.requiereArchivo) {
          await client.execute({
            sql: `UPDATE ctf_desafios
                  SET requiere_archivo = ?
                  WHERE evento_id = ? AND slug = ?`,
            args: [ch.requiereArchivo, eventoId, ch.slug],
          });
        }
      }
    }
  }

  const docPath = join(legacyRoot, '2026', 'documentacion_desafios.php');
  const skillsPath = join(legacyRoot, 'informe_habilidades.md');
  const legacyDocumentationHtml = existsSync(docPath) ? readFileSync(docPath, 'utf8') : undefined;
  const legacySkillsSummary = existsSync(skillsPath) ? readFileSync(skillsPath, 'utf8') : undefined;

  const vaultResult = await syncSolutionsBackupToR2(client, 'upload-competencias-assets', {
    legacyDocumentationHtml,
    legacySkillsSummary,
  });
  console.log(
    `Bóveda cifrada AES-256-GCM subida a R2: key=${vaultResult.key}, entries=${vaultResult.entriesCount}, bytes=${vaultResult.sizeBytes}`
  );

  const roundTrip = await readSolutionsBackupFromR2();
  if (!roundTrip || roundTrip.entries.length !== vaultResult.entriesCount) {
    throw new Error('Error verificando descifrado round-trip de la bóveda en R2.');
  }
  console.log(
    `Verificación round-trip R2 OK: ${roundTrip.entries.length} soluciones descifradas correctamente.`
  );
}

main().catch((error) => {
  console.error('Error en upload-competencias-assets:', error);
  process.exitCode = 1;
});
