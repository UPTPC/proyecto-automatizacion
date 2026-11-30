import { ensureDatabaseReady, SEED_SUPER_ADMIN_USER } from './db.js';
import { getServerConfig } from './config.js';

async function main(): Promise<void> {
  const cfg = getServerConfig();
  console.log(`Conectando a Turso: ${cfg.tursoUrl}`);
  const client = await ensureDatabaseReady();

  const tablesRes = await client.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND (name LIKE 'olympiad%' OR name = 'institutional_repositories') ORDER BY name"
  );
  const tableNames = tablesRes.rows.map((r) => String(r.name));
  console.log('Tablas verificadas:', tableNames.join(', '));

  const adminRes = await client.execute({
    sql: 'SELECT id, username, role, is_active FROM olympiad_users WHERE username = ? LIMIT 1',
    args: [SEED_SUPER_ADMIN_USER],
  });
  console.log('Semilla SUPER_ADMIN:', adminRes.rows[0] ?? 'NO ENCONTRADA');

  const olyRes = await client.execute('SELECT COUNT(*) AS total FROM olympiads');
  console.log('Olimpiadas registradas:', Number(olyRes.rows[0]?.total ?? 0));
}

main().catch((err) => {
  console.error('Error inicializando Turso:', err);
  process.exit(1);
});
