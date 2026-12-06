import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { getServerConfig } from '../server/config.js';
import { ensureDatabaseReady, SEED_SUPER_ADMIN_PASS, SEED_SUPER_ADMIN_USER } from '../server/db.js';
import { readSolutionsBackupFromR2 } from '../server/competencias/seed.js';
import { routeRequest } from '../server/router.js';

async function main(): Promise<void> {
  console.log('=== 1. Verificando esquema y semilla en Turso ===');
  const client = await ensureDatabaseReady();
  const tablesRes = await client.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'olympiad%' ORDER BY name"
  );
  const tables = tablesRes.rows.map((r) => String(r.name));
  console.log('Tablas en Turso:', tables);
  for (const expected of [
    'olympiad_activity_logs',
    'olympiad_rubrics',
    'olympiad_team_scores',
    'olympiad_teams',
    'olympiad_users',
    'olympiads',
  ]) {
    assert.ok(tables.includes(expected), `Falta tabla ${expected} en Turso`);
  }

  const ctfTablesRes = await client.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'ctf_%' ORDER BY name"
  );
  const ctfTables = ctfTablesRes.rows.map((r) => String(r.name));
  console.log('Tablas CTF en Turso:', ctfTables);
  for (const expected of [
    'ctf_desafios',
    'ctf_desafios_completados',
    'ctf_desafios_log',
    'ctf_equipos',
    'ctf_estado_retos',
    'ctf_eventos',
    'ctf_intentos_flag',
    'ctf_participantes',
  ]) {
    assert.ok(ctfTables.includes(expected), `Falta tabla ${expected} en Turso`);
  }
  const ctfEventsRes = await client.execute('SELECT slug FROM ctf_eventos');
  const ctfSlugs = ctfEventsRes.rows.map((r) => String(r.slug));
  assert.ok(ctfSlugs.includes('hackathon-2025') && ctfSlugs.includes('hackathon-2026'), 'Faltan eventos semilla CTF en Turso');

  console.log('=== 2. Verificando semilla SUPER_ADMIN y endpoints públicos en Turso real ===');
  const superRow = await client.execute({
    sql: 'SELECT id, username, role, is_active FROM olympiad_users WHERE username = ? LIMIT 1',
    args: [SEED_SUPER_ADMIN_USER],
  });
  assert.equal(superRow.rows.length, 1, 'Falta usuario semilla CIENCIA_TECNOLOGIA');
  assert.equal(String(superRow.rows[0]?.role), 'SUPER_ADMIN');
  assert.equal(Number(superRow.rows[0]?.is_active), 1);

  const olyCols = await client.execute('PRAGMA table_info(olympiads)');
  const colNames = olyCols.rows.map((r) => String(r.name));
  assert.ok(colNames.includes('category'), 'Falta columna category en olympiads');
  assert.ok(colNames.includes('max_members'), 'Falta columna max_members en olympiads');

  if (process.env.TEST_SUPER_ADMIN_PASS) {
    const loginRes = await routeRequest({
      method: 'POST',
      route: '/auth/login',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        username: SEED_SUPER_ADMIN_USER,
        password: process.env.TEST_SUPER_ADMIN_PASS,
      }),
      isHttps: false,
    });
    assert.equal(loginRes.status, 200, 'Login SUPER_ADMIN falló contra Turso');
  } else {
    // Also verify default seed still hashes/verifies cleanly if untouched
    const seedRes = await routeRequest({
      method: 'POST',
      route: '/auth/login',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ username: SEED_SUPER_ADMIN_USER, password: SEED_SUPER_ADMIN_PASS }),
      isHttps: false,
    });
    console.log(
      seedRes.status === 200
        ? 'Semilla con clave inicial verificada.'
        : 'Cuenta SUPER_ADMIN ya tiene contraseña personalizada en Turso (OK).'
    );
  }

  const [olyRes, ghStatusRes] = await Promise.all([
    routeRequest({
      method: 'GET',
      route: '/olympiads',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    }),
    routeRequest({
      method: 'GET',
      route: '/auth/github/status',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    }),
  ]);
  assert.equal(olyRes.status, 200);
  assert.equal(ghStatusRes.status, 200);
  const olys = (olyRes.body as { data: { olympiads: unknown[] } }).data.olympiads;
  console.log('Olimpiadas públicas en Turso:', olys.length);

  console.log('=== 3. Verificando tokens GitHub (GITHUB_TOKEN / GITHUB_TOKEN_OLIMPIADAS) y organización UPTPC ===');
  const cfg = getServerConfig();
  assert.ok(
    cfg.githubToken || cfg.olympiadsGithubToken,
    'Falta GITHUB_TOKEN o GITHUB_TOKEN_OLIMPIADAS en .env'
  );

  async function verifyGitHubTokenLive(label: string, token: string): Promise<boolean> {
    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'UPTPC-Verify/1.0',
    };
    const [userRes, orgRes, pagesRes, collabRes] = await Promise.all([
      fetch('https://api.github.com/user', { headers }),
      fetch('https://api.github.com/orgs/UPTPC', { headers }),
      fetch('https://api.github.com/repos/UPTPC/proyecto-automatizacion/pages', { headers }),
      fetch('https://api.github.com/repos/UPTPC/proyecto-automatizacion/invitations?per_page=1', { headers }),
    ]);
    if (userRes.status === 401) {
      console.warn(`⚠️ ${label} devolvió HTTP 401 (token revocado o expirado).`);
      return false;
    }
    assert.equal(userRes.status, 200, `${label} inválido o rechazado (HTTP ${userRes.status})`);
    assert.equal(orgRes.status, 200, `${label} sin acceso a organización UPTPC (HTTP ${orgRes.status})`);
    assert.ok(
      pagesRes.status === 200 || pagesRes.status === 404,
      `${label} sin permiso de lectura en GitHub Pages (HTTP ${pagesRes.status})`
    );
    const ghUser = (await userRes.json()) as { login: string };
    const ghOrg = (await orgRes.json()) as { login: string; public_repos: number };
    const adminHint =
      collabRes.status === 200
        ? 'Administration OK'
        : `⚠️ Administration/Invitations HTTP ${collabRes.status} (verifica permiso Administration: Read and write en UPTPC)`;
    console.log(
      `${label} OK -> @${ghUser.login} • Org ${ghOrg.login} (${ghOrg.public_repos} repos públicos) • Pages HTTP ${pagesRes.status} • ${adminHint}`
    );
    return true;
  }

  let validTokensCount = 0;
  if (cfg.olympiadsGithubToken) {
    if (await verifyGitHubTokenLive('GITHUB_TOKEN_OLIMPIADAS', cfg.olympiadsGithubToken)) {
      validTokensCount++;
    }
  }
  if (cfg.githubToken && cfg.githubToken !== cfg.olympiadsGithubToken) {
    if (await verifyGitHubTokenLive('GITHUB_TOKEN', cfg.githubToken)) {
      validTokensCount++;
    }
  } else if (cfg.githubToken) {
    console.log('GITHUB_TOKEN y GITHUB_TOKEN_OLIMPIADAS resuelven al mismo token válido.');
  }
  assert.ok(validTokensCount > 0, 'Ningún token GitHub configurado en .env resultó válido (HTTP 200).');

  console.log('=== 4. Verificando archivos HTML, logos y assets compilados ===');
  for (const file of [
    'index.html',
    'lista.html',
    'lista/index.html',
    'olimpiadas/index.html',
    'olimpiadas/admin/index.html',
    'olimpiadas/competencias/index.html',
    'olimpiadas/admin/competencias/index.html',
    'olimpiadas/assets/portal.js',
    'olimpiadas/assets/admin.js',
    'olimpiadas/assets/competencias.js',
    'olimpiadas/assets/competenciasAdmin.js',
    'img/LOGO_UPTPC.png',
    'img/cyt.png',
    'img/educacion.png',
    'img/mincyt.png',
  ]) {
    assert.ok(existsSync(file), `Falta archivo requerido: ${file}`);
  }
  const indexHtml = readFileSync('index.html', 'utf8');
  assert.ok(indexHtml.includes('/olimpiadas/'), 'index.html debe incluir botón hacia /olimpiadas/');
  assert.ok(indexHtml.includes('/img/LOGO_UPTPC.png'), 'index.html debe usar /img/LOGO_UPTPC.png');
  assert.ok(indexHtml.includes('/img/cyt.png'), 'index.html debe usar /img/cyt.png');
  assert.ok(indexHtml.includes('/img/educacion.png'), 'index.html debe usar /img/educacion.png');
  assert.ok(indexHtml.includes('/img/mincyt.png'), 'index.html debe usar /img/mincyt.png');

  if (cfg.r2) {
    console.log('=== 5. Verificando bóveda cifrada CTF en Cloudflare R2 ===');
    const vault = await readSolutionsBackupFromR2();
    assert.ok(vault && vault.entries.length >= 16, 'Falta o falló la lectura cifrada de la bóveda CTF en R2');
    console.log(`Bóveda R2 descifrada correctamente (${vault.entries.length} soluciones).`);
  }

  console.log('VERIFICACIÓN EN VIVO COMPLETADA CON ÉXITO.');
}

main().catch((err) => {
  console.error('Error en verificación en vivo:', err);
  process.exit(1);
});
