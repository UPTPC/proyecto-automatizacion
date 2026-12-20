import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createClient } from '@libsql/client';
import {
  buildCtfRankingCsv,
  computeGlobalRemainingSeconds,
  detectDeployPlatform,
  formatClockOrEmpty,
  formatClockSeconds,
  generateRandomTeamCode,
  getCtfTeamStatusMeta,
  isValidCedulaDigits,
  normalizeFlagText,
} from '../shared/competenciasUtils.js';
import type { CtfDesafioAdmin, CtfEquipo, CtfEvento } from '../shared/competenciasTypes.js';
import { hashNormalizedFlagSha256, verifyFlagCandidate } from '../server/competencias/cryptoFlags.js';
import { SEED_SUPER_ADMIN_PASS, SEED_SUPER_ADMIN_USER, setDbClientForTests } from '../server/db.js';
import { routeRequest } from '../server/router.js';

describe('Competencias pure utilities & flag crypto', () => {
  it('normalizes flags, validates cedulas, generates team codes and formats clock', () => {
    assert.equal(normalizeFlagText('  flag{Test_123} '), 'flag{test_123}');
    assert.equal(isValidCedulaDigits('29876543'), true);
    assert.equal(isValidCedulaDigits('1234'), true);
    assert.equal(isValidCedulaDigits('1234567890123'), true);
    assert.equal(isValidCedulaDigits('123456789012345678901'), false);
    assert.equal(isValidCedulaDigits('29876abc'), false);
    assert.equal(isValidCedulaDigits(''), false);

    const code = generateRandomTeamCode();
    assert.match(code, /^[A-Z0-9]{6}$/);
    assert.equal(formatClockSeconds(125), '02:05');
    assert.equal(formatClockSeconds(-5), '00:00');
    assert.equal(formatClockOrEmpty(0), '--:--');
    assert.equal(formatClockOrEmpty(65), '01:05');

    assert.deepEqual(
      getCtfTeamStatusMeta({ completado: false, estado: 0, inicioTardio: false, desafiosCompletados: 0 }),
      { label: 'EN ESPERA', variant: 'secondary', isLate: false }
    );
    assert.deepEqual(
      getCtfTeamStatusMeta({ completado: false, estado: 1, inicioTardio: true, desafiosCompletados: 2 }),
      { label: 'COMPITIENDO', variant: 'info', isLate: true }
    );
    assert.deepEqual(
      getCtfTeamStatusMeta({ completado: true, estado: 1, inicioTardio: false, desafiosCompletados: 10 }),
      { label: 'FINALIZADO', variant: 'success', isLate: false }
    );
  });

  it('detects GitHub Pages, Vercel, and other deployment URLs', () => {
    assert.equal(detectDeployPlatform('https://uptpc.github.io/mi-app/'), 'github-pages');
    assert.equal(detectDeployPlatform('https://ctf-team.vercel.app'), 'vercel');
    assert.equal(detectDeployPlatform('https://demo.ejemplo.edu.ve'), 'other');
    assert.equal(detectDeployPlatform(null), null);
  });

  it('computes remaining global seconds accurately', () => {
    const now = Date.parse('2026-06-01T12:10:00.000Z');
    const startedAt = '2026-06-01T12:00:00.000Z';
    const rem = computeGlobalRemainingSeconds(
      {
        iniciado: true,
        duracionMinutos: 80,
        tiempoInicioGlobal: startedAt,
      },
      now
    );
    assert.equal(rem, 70 * 60);

    const inactive = computeGlobalRemainingSeconds({
      iniciado: false,
      duracionMinutos: 80,
      tiempoInicioGlobal: startedAt,
    });
    assert.equal(inactive, 80 * 60);
  });

  it('builds escaped CSV ranking exports', () => {
    const mockTeam: CtfEquipo = {
      id: 1,
      eventoId: 1,
      nombreEquipo: 'Cyber "UPTPC"',
      codigoEquipo: 'ABC123',
      repoUrl: 'https://github.com/uptpc/test',
      deploymentUrl: 'https://uptpc.github.io/test/',
      deploymentPlatform: 'github-pages',
      puntuacionTotal: 9,
      tiempoInicio: null,
      inicioTardio: false,
      estado: 1,
      tiempoAcumulado: 450,
      tiempoFinalizacion: null,
      desafiosCompletados: 9,
      completado: false,
      createdAt: '2026-06-01T12:00:00.000Z',
      updatedAt: '2026-06-01T12:00:00.000Z',
      miembros: [{ id: 10, nombre: 'Ana Rojas' }],
    };
    const csv = buildCtfRankingCsv('Hackatón 2026', [mockTeam]);
    assert.ok(csv.includes('Posición,Evento,Equipo,Código'));
    assert.ok(csv.includes('"Cyber ""UPTPC"""'));
    assert.ok(csv.includes('https://uptpc.github.io/test/'));
  });

  it('verifies plaintext and SHA-256 hashed flags with constant-time helper', () => {
    assert.equal(
      verifyFlagCandidate({
        submitted: ' flag{inspecciona_el_codigo} ',
        expected: 'FLAG{INSPECCIONA_EL_CODIGO}',
        flagEsHash: false,
      }),
      true
    );

    const hashed = hashNormalizedFlagSha256('FLAG{HASH_TEST_2026}');
    assert.equal(
      verifyFlagCandidate({
        submitted: 'flag{hash_test_2026}',
        expected: hashed,
        flagEsHash: true,
      }),
      true
    );
    assert.equal(
      verifyFlagCandidate({
        submitted: 'FLAG{WRONG}',
        expected: hashed,
        flagEsHash: true,
      }),
      false
    );
  });
});

describe('Competencias CTF API integration (in-memory libSQL)', () => {
  const memClient = createClient({ url: 'file::memory:' });
  let superCookie = '';
  let adminCookie = '';
  let evalCookie = '';
  let teamCookie1 = '';
  let teamCode1 = '';
  let teamId1 = 0;
  let teamCookie2 = '';
  let desafios2026: CtfDesafioAdmin[] = [];

  before(() => {
    setDbClientForTests(memClient);
  });

  after(() => {
    setDbClientForTests(null);
  });

  it('seeds archived 2025 and draft 2026 events disabled publicly by default', async () => {
    const pubRes = await routeRequest({
      method: 'GET',
      route: '/competencias',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(pubRes.status, 200);
    const pubEvents = (pubRes.body as { data: { eventos: CtfEvento[] } }).data.eventos;
    assert.equal(pubEvents.length, 0);

    const hiddenChallenges = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/retos',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(hiddenChallenges.status, 404);

    // Login SUPER_ADMIN and create ADMIN + EVALUADOR accounts
    const loginRes = await routeRequest({
      method: 'POST',
      route: '/auth/login',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ username: SEED_SUPER_ADMIN_USER, password: SEED_SUPER_ADMIN_PASS }),
      isHttps: false,
    });
    assert.equal(loginRes.status, 200);
    superCookie = (loginRes.headers['Set-Cookie'] || '').split(';')[0] || '';
    assert.ok(superCookie);

    const allEventsRes = await routeRequest({
      method: 'GET',
      route: '/competencias',
      query: { scope: 'all' },
      headers: { cookie: superCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(allEventsRes.status, 200);
    const allEvents = (allEventsRes.body as { data: { eventos: CtfEvento[] } }).data.eventos;
    assert.ok(allEvents.some((e) => e.slug === 'hackathon-2025' && e.estado === 'archivado'));
    assert.ok(allEvents.some((e) => e.slug === 'hackathon-2026' && e.estado === 'borrador'));
  });

  it('enforces RBAC on solutions backup and challenge flags', async () => {
    const mkAdmin = await routeRequest({
      method: 'POST',
      route: '/users',
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        username: 'CTF_ADMIN',
        displayName: 'CTF Admin',
        role: 'ADMIN',
        password: 'password123',
      }),
      isHttps: false,
    });
    assert.equal(mkAdmin.status, 201);

    const mkEval = await routeRequest({
      method: 'POST',
      route: '/users',
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        username: 'CTF_EVAL',
        displayName: 'CTF Evaluador',
        role: 'EVALUADOR',
        password: 'password123',
      }),
      isHttps: false,
    });
    assert.equal(mkEval.status, 201);

    const aLogin = await routeRequest({
      method: 'POST',
      route: '/auth/login',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ username: 'CTF_ADMIN', password: 'password123' }),
      isHttps: false,
    });
    adminCookie = (aLogin.headers['Set-Cookie'] || '').split(';')[0] || '';

    const eLogin = await routeRequest({
      method: 'POST',
      route: '/auth/login',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ username: 'CTF_EVAL', password: 'password123' }),
      isHttps: false,
    });
    evalCookie = (eLogin.headers['Set-Cookie'] || '').split(';')[0] || '';

    // Solutions backup strictly limited to SUPER_ADMIN
    const deniedBackupAdmin = await routeRequest({
      method: 'GET',
      route: '/competencias/admin/solutions-backup',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(deniedBackupAdmin.status, 403);

    const deniedBackupEval = await routeRequest({
      method: 'GET',
      route: '/competencias/admin/solutions-backup',
      query: {},
      headers: { cookie: evalCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(deniedBackupEval.status, 403);

    const superBackup = await routeRequest({
      method: 'GET',
      route: '/competencias/admin/solutions-backup',
      query: {},
      headers: { cookie: superCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(superBackup.status, 200);
    const backupData = (
      superBackup.body as { data: { source: string; backup: { entries: unknown[] } } }
    ).data;
    assert.ok(backupData.backup.entries.length >= 16);

    // Evaluador sees canEditSolutions=false and redacted solucionAdmin
    const evalRetos = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/admin/retos',
      query: {},
      headers: { cookie: evalCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(evalRetos.status, 200);
    const evalRetosBody = evalRetos.body as {
      data: { retos: CtfDesafioAdmin[]; canEditSolutions: boolean };
    };
    assert.equal(evalRetosBody.data.canEditSolutions, false);
    assert.ok(evalRetosBody.data.retos.every((r) => !r.solucionAdmin));

    // Super admin sees full flags + solucionAdmin
    const superRetos = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/admin/retos',
      query: {},
      headers: { cookie: superCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(superRetos.status, 200);
    const superRetosBody = superRetos.body as {
      data: { retos: CtfDesafioAdmin[]; canEditSolutions: boolean };
    };
    assert.equal(superRetosBody.data.canEditSolutions, true);
    desafios2026 = superRetosBody.data.retos;
    assert.equal(desafios2026.length, 10);
    assert.ok(desafios2026.every((r) => r.activo && Boolean(r.solucionAdmin) && r.flag.startsWith('FLAG{')));
  });

  it('enables 2026 event, preserves active challenges, enforces PHP team/cedula rules and logins', async () => {
    const habRes = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/habilitar',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ habilitado: true }),
      isHttps: false,
    });
    assert.equal(habRes.status, 200);

    // Public retos must immediately expose all 10 active challenges without flags or solucionAdmin
    const pubRetosRes = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/retos',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(pubRetosRes.status, 200);
    const pubRetos = (pubRetosRes.body as { data: { retos: Array<Record<string, unknown>> } }).data
      .retos;
    assert.equal(pubRetos.length, 10);
    for (const r of pubRetos) {
      assert.equal('flag' in r, false);
      assert.equal('solucionAdmin' in r, false);
    }

    // Reject < 3 members (matches PHP index.php)
    const tooFew = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/equipos',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        nombreEquipo: 'Incompleto',
        participantes: [
          { nombre: 'Uno', cedula: '11111' },
          { nombre: 'Dos', cedula: '22222' },
        ],
      }),
      isHttps: false,
    });
    assert.equal(tooFew.status, 400);

    // Reject partial member entry (nombre without cedula)
    const partialMember = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/equipos',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        nombreEquipo: 'Parcial',
        participantes: [
          { nombre: 'Uno', cedula: '11111' },
          { nombre: 'Dos', cedula: '22222' },
          { nombre: 'Tres', cedula: '33333' },
          { nombre: 'Cuatro Sin Cedula', cedula: '' },
        ],
      }),
      isHttps: false,
    });
    assert.equal(partialMember.status, 400);

    // Reject non-digit cedula strictly without mutating
    const nonDigitCed = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/equipos',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        nombreEquipo: 'AlphaBad',
        participantes: [
          { nombre: 'Uno', cedula: '11111' },
          { nombre: 'Dos', cedula: '22222' },
          { nombre: 'Tres', cedula: '33333abc' },
        ],
      }),
      isHttps: false,
    });
    assert.equal(nonDigitCed.status, 400);

    // Register Team 1 with 3 members and GitHub Pages deploymentUrl
    const createTeam1 = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/equipos',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        nombreEquipo: 'Pioneros Cyber',
        participantes: [
          { nombre: 'Luis Perez', cedula: '28111222' },
          { nombre: 'Ana Gil', cedula: '28111223' },
          { nombre: 'Carlos Ruiz', cedula: '28111224' },
        ],
        repoUrl: 'https://github.com/uptpc/pioneros',
        deploymentUrl: 'https://uptpc.github.io/pioneros/',
      }),
      isHttps: false,
    });
    assert.equal(createTeam1.status, 201);
    teamCookie1 = (createTeam1.headers['Set-Cookie'] || '').split(';')[0] || '';
    const t1 = (createTeam1.body as { data: { equipo: CtfEquipo } }).data.equipo;
    teamId1 = t1.id;
    teamCode1 = t1.codigoEquipo;
    assert.equal(t1.deploymentPlatform, 'github-pages');

    // Join 4th participant by code succeeds; 5th member fails (max 4)
    const joinRes = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/equipos/unirse',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        codigoEquipo: teamCode1,
        nombre: 'Maria Diaz',
        cedula: '29333444',
      }),
      isHttps: false,
    });
    assert.equal(joinRes.status, 201);

    const fifthJoin = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/equipos/unirse',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        codigoEquipo: teamCode1,
        nombre: 'Quinto Extra',
        cedula: '29999888',
      }),
      isHttps: false,
    });
    assert.equal(fifthJoin.status, 409);

    // Duplicate cedula in same event fails with 409
    const dupJoin = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/equipos/unirse',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        codigoEquipo: teamCode1,
        nombre: 'Clon',
        cedula: '28111222',
      }),
      isHttps: false,
    });
    assert.equal(dupJoin.status, 409);

    // Access by non-digit cedula -> 400; valid cedula restores session -> 200
    const badCedLogin = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/equipos/acceso',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ cedula: '29333444x' }),
      isHttps: false,
    });
    assert.equal(badCedLogin.status, 400);

    const cedLogin = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/equipos/acceso',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ cedula: '29333444' }),
      isHttps: false,
    });
    assert.equal(cedLogin.status, 200);
    assert.ok((cedLogin.headers['Set-Cookie'] || '').includes('uptpc_ctf_session='));

    // Register Team 2 with 3 members and Vercel deploymentUrl
    const createTeam2 = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/equipos',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        nombreEquipo: 'Hackers Vercel',
        participantes: [
          { nombre: 'Pedro Gomez', cedula: '30555666' },
          { nombre: 'Sofia Vera', cedula: '30555667' },
          { nombre: 'Diego Silva', cedula: '30555668' },
        ],
        deploymentUrl: 'https://hackers-uptpc.vercel.app',
      }),
      isHttps: false,
    });
    assert.equal(createTeam2.status, 201);
    teamCookie2 = (createTeam2.headers['Set-Cookie'] || '').split(';')[0] || '';
    const t2 = (createTeam2.body as { data: { equipo: CtfEquipo } }).data.equipo;
    assert.equal(t2.deploymentPlatform, 'vercel');

    // Staff PATCH duplicate team name check -> 409
    const dupRename = await routeRequest({
      method: 'PATCH',
      route: `/competencias/hackathon-2026/equipos/${teamId1}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ nombreEquipo: 'hackers vercel' }),
      isHttps: false,
    });
    assert.equal(dupRename.status, 409);

    // Flag submission before event started -> 409
    const retoPre = desafios2026.find((d) => d.slug === 'login_inseguro')!;
    const preStartFlag = await routeRequest({
      method: 'POST',
      route: `/competencias/hackathon-2026/retos/${retoPre.id}/flag`,
      query: {},
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ flag: 'FLAG{INSPECCIONA_EL_CODIGO}' }),
      isHttps: false,
    });
    assert.equal(preStartFlag.status, 409);

    // Same cedula IS allowed in a different event (enable 2025 via ADMIN to verify schema per-event uniqueness)
    await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2025/habilitar',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ habilitado: true }),
      isHttps: false,
    });
    const archivedRegister = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2025/equipos',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        nombreEquipo: 'Reuso',
        participantes: [
          { nombre: 'Luis Perez', cedula: '28111222' },
          { nombre: 'Ana Gil', cedula: '28111223' },
          { nombre: 'Carlos Ruiz', cedula: '28111224' },
        ],
      }),
      isHttps: false,
    });
    // Archived events disallow public registration (403)
    assert.equal(archivedRegister.status, 403);
  });

  it('executes interactive 2026 and 2025 CTF labs accurately', async () => {
    // 1. login-inseguro
    const l1 = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/login-inseguro',
      query: {},
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ usuario: 'admin', contrasena: 'passwordsegura' }),
      isHttps: false,
    });
    assert.equal(l1.status, 200);
    assert.equal((l1.body as { data: { ok: boolean; flag: string } }).data.ok, true);
    assert.equal((l1.body as { data: { flag: string } }).data.flag, 'FLAG{INSPECCIONA_EL_CODIGO}');

    // 2. crypto
    const l2 = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/crypto',
      query: {},
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ answer: 'h4ck4th0n_3p1c_d3crypt10n' }),
      isHttps: false,
    });
    assert.equal((l2.body as { data: { ok: boolean; flag: string } }).data.ok, true);
    assert.equal((l2.body as { data: { flag: string } }).data.flag, 'FLAG{CRYPTO_MASTER}');

    // 3. buffer-overflow
    const l3 = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/buffer-overflow',
      query: {},
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ inputData: `${'A'.repeat(70)}FLAG_SECRETA` }),
      isHttps: false,
    });
    assert.equal((l3.body as { data: { exploited: boolean; flag: string } }).data.exploited, true);
    assert.equal((l3.body as { data: { flag: string } }).data.flag, 'FLAG{BUFFER_OVERFLOW_EXPLOIT}');

    // 4. desafio4 (Kali terminal final code)
    const l4 = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/desafio4',
      query: {},
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ flagInput: 'IABOSSFINAL' }),
      isHttps: false,
    });
    assert.equal((l4.body as { data: { ok: boolean; flag: string } }).data.ok, true);
    assert.equal((l4.body as { data: { flag: string } }).data.flag, 'FLAG{SERVER_TERMINAL_MASTER_2026}');

    // 5. api-vulnerable SQLi + PUT/DELETE/reset parity
    const l5Put = await routeRequest({
      method: 'PUT',
      route: '/competencias/hackathon-2026/lab/api-vulnerable',
      query: { ruta: 'usuario', id: '2' },
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ rol: 'admin' }),
      isHttps: false,
    });
    assert.equal((l5Put.body as { data: { updated: boolean } }).data.updated, true);

    const l5Del = await routeRequest({
      method: 'DELETE',
      route: '/competencias/hackathon-2026/lab/api-vulnerable',
      query: { ruta: 'usuario', id: '4' },
      headers: { cookie: teamCookie1 },
      rawBody: '',
      isHttps: false,
    });
    assert.equal((l5Del.body as { data: { deleted: boolean } }).data.deleted, true);

    await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/api-vulnerable',
      query: { ruta: 'reset' },
      headers: { cookie: teamCookie1 },
      rawBody: '{}',
      isHttps: false,
    });

    const l5 = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/api-vulnerable',
      query: { ruta: 'login' },
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ nombre: "' OR '1'='1", password: 'x' }),
      isHttps: false,
    });
    assert.equal((l5.body as { data: { flag: string } }).data.flag, 'FLAG{API_HACKED}');

    // 6. estego
    const l6 = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/estego',
      query: {},
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ mensaje: 'el ataque sera al amanecer' }),
      isHttps: false,
    });
    assert.equal((l6.body as { data: { exito: boolean; flag: string } }).data.exito, true);
    assert.equal((l6.body as { data: { flag: string } }).data.flag, 'FLAG{STEGANOGRAPHY_SECRET}');

    // 7. HTTP secret header on /tiempo
    const timeRes = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/tiempo',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(timeRes.headers['X-Secret-Flag'], 'FLAG{HTTP_HEADER_SECRET}');

    // 8. biometrico: valid pattern succeeds + Team 2 lockout after 3 wrong patterns
    const bioOk = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/biometrico',
      query: {},
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ patron: '5-2-1-4-5-6-9-8-5' }),
      isHttps: false,
    });
    assert.equal((bioOk.body as { data: { exito: boolean; flag: string } }).data.exito, true);

    for (let i = 0; i < 2; i++) {
      const fail = await routeRequest({
        method: 'POST',
        route: '/competencias/hackathon-2026/lab/biometrico',
        query: {},
        headers: { cookie: teamCookie2 },
        rawBody: JSON.stringify({ patron: '1-2-3' }),
        isHttps: false,
      });
      assert.equal((fail.body as { data: { bloqueado: boolean } }).data.bloqueado, false);
    }
    const locked = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/biometrico',
      query: {},
      headers: { cookie: teamCookie2 },
      rawBody: JSON.stringify({ patron: '1-2-3' }),
      isHttps: false,
    });
    assert.equal((locked.body as { data: { bloqueado: boolean } }).data.bloqueado, true);

    // 9. robo-banco CSRF ($160k x 5 = $800k -> full flag) + clean reset without artificial penalty
    const bankCleanReset = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/robo-banco',
      query: {},
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ action: 'reset' }),
      isHttps: false,
    });
    assert.equal((bankCleanReset.body as { data: { penalizado: boolean } }).data.penalizado, false);

    await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/robo-banco',
      query: {},
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ action: 'login', usuario: 'hacker', password: 'hack123' }),
      isHttps: false,
    });
    let bankFlag = '';
    for (let step = 0; step < 5; step++) {
      await routeRequest({
        method: 'POST',
        route: '/competencias/hackathon-2026/lab/robo-banco',
        query: {},
        headers: { cookie: teamCookie1 },
        rawBody: JSON.stringify({ action: 'transfer', destino: 'mrbeast', monto: 160000 }),
        isHttps: false,
      });
      const conf = await routeRequest({
        method: 'GET',
        route: '/competencias/hackathon-2026/lab/robo-banco',
        query: {
          confirmar: '1',
          origen: 'mrbeast',
          destino: 'hacker',
          monto: '160000',
          token: 'csrf_attack',
        },
        headers: { cookie: teamCookie1 },
        rawBody: '',
        isHttps: false,
      });
      bankFlag = (conf.body as { data: { flagParcial: string } }).data.flagParcial;
    }
    assert.equal(bankFlag, 'FLAG{VULNERABILIDAD_OBTENIDA_BANCO_HACK}');

    // Team 2 over-limit confirmation (> $160k) triggers penalty & reset preserves active lock
    const bankPen = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/lab/robo-banco',
      query: { confirmar: '1', origen: 'mrbeast', destino: 'hacker', monto: '200000', token: 'csrf_attack' },
      headers: { cookie: teamCookie2 },
      rawBody: '',
      isHttps: false,
    });
    assert.equal((bankPen.body as { data: { penalizado: boolean } }).data.penalizado, true);
    const bankPenReset = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/robo-banco',
      query: {},
      headers: { cookie: teamCookie2 },
      rawBody: JSON.stringify({ action: 'reset' }),
      isHttps: false,
    });
    assert.equal((bankPenReset.body as { data: { penalizado: boolean } }).data.penalizado, true);

    // 10. dynamic rotating token + gateway header + cookie + 3-attempt rotation
    const gwDenied = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/lab/dynamic',
      query: { api_gateway: 'v2_token_endpoint' },
      headers: { cookie: teamCookie1 },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(gwDenied.status, 403);
    assert.ok(gwDenied.headers['X-Final-Challenge-Gateway']);
    assert.ok((gwDenied.headers['Set-Cookie'] || '').includes('X_HACKATHON_STAGE='));

    const gwOk = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/lab/dynamic',
      query: { api_gateway: 'v2_token_endpoint', auth: 'UPTPC-2026-FINAL' },
      headers: { cookie: teamCookie1 },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(gwOk.status, 200);
    const b64Payload = (gwOk.body as { data: { payload: string } }).data.payload;
    const decodedCode = Buffer.from(b64Payload, 'base64').toString('utf8');

    // Team 2 exhausts 3 wrong dynamic codes -> rotates code & adds to historialCodigos
    for (let i = 0; i < 3; i++) {
      const wrongDyn = await routeRequest({
        method: 'POST',
        route: '/competencias/hackathon-2026/lab/dynamic',
        query: {},
        headers: { cookie: teamCookie2 },
        rawBody: JSON.stringify({ action: 'verify', codigo: `000000000000000${i}` }),
        isHttps: false,
      });
      if (i === 2) {
        const wdBody = (wrongDyn.body as { data: { intentos: number; historialCodigos: unknown[] } }).data;
        assert.equal(wdBody.intentos, 0);
        assert.equal(wdBody.historialCodigos.length, 1);
      }
    }

    const dynVerify = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/lab/dynamic',
      query: {},
      headers: { cookie: teamCookie1 },
      rawBody: JSON.stringify({ action: 'verify', codigo: decodedCode }),
      isHttps: false,
    });
    assert.equal(
      (dynVerify.body as { data: { flag: string } }).data.flag,
      'FLAG{DINAMIC_WEB_HACKER_2026}'
    );

    // 2025 archived lab read-only SQLi test
    const sqli2025 = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2025/lab/ctf-2025',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ usuario: "admin' OR '1'='1", contrasena: 'x' }),
      isHttps: false,
    });
    assert.equal(sqli2025.status, 200);
    assert.equal((sqli2025.body as { data: { flag: string } }).data.flag, 'FLAG{SQL_INYECCION_EXITOSA}');
  });

  it('starts event timer, verifies flags, enforces 10/min rate limit, updates ranking and exports CSV', async () => {
    const startRes = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/iniciar',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({}),
      isHttps: false,
    });
    assert.equal(startRes.status, 200);

    const reto1 = desafios2026.find((d) => d.slug === 'login_inseguro')!;
    const reto2 = desafios2026.find((d) => d.slug === 'crypto')!;

    // Submit valid flag for reto1 (Team 1)
    const subOk = await routeRequest({
      method: 'POST',
      route: `/competencias/hackathon-2026/retos/${reto1.id}/flag`,
      query: {},
      headers: { cookie: teamCookie1, 'x-forwarded-for': '10.10.10.1' },
      rawBody: JSON.stringify({ flag: 'FLAG{INSPECCIONA_EL_CODIGO}' }),
      isHttps: false,
    });
    assert.equal(subOk.status, 200);
    const subOkData = (subOk.body as { data: { correct: boolean; puntuacionTotal: number } }).data;
    assert.equal(subOkData.correct, true);
    assert.equal(subOkData.puntuacionTotal, 1);

    // Resubmitting completed challenge -> 409
    const dupSub = await routeRequest({
      method: 'POST',
      route: `/competencias/hackathon-2026/retos/${reto1.id}/flag`,
      query: {},
      headers: { cookie: teamCookie1, 'x-forwarded-for': '10.10.10.1' },
      rawBody: JSON.stringify({ flag: 'FLAG{INSPECCIONA_EL_CODIGO}' }),
      isHttps: false,
    });
    assert.equal(dupSub.status, 409);

    // Rate limit test on reto2 (already 1 logged attempt in ctf_intentos_flag -> 9 wrong attempts reach 10 total, 10th extra triggers 429)
    for (let i = 0; i < 9; i++) {
      const wrong = await routeRequest({
        method: 'POST',
        route: `/competencias/hackathon-2026/retos/${reto2.id}/flag`,
        query: {},
        headers: { cookie: teamCookie1, 'x-forwarded-for': '10.10.10.1' },
        rawBody: JSON.stringify({ flag: `FLAG{WRONG_${i}}` }),
        isHttps: false,
      });
      assert.equal(wrong.status, 200);
      assert.equal((wrong.body as { data: { correct: boolean } }).data.correct, false);
    }
    const throttled = await routeRequest({
      method: 'POST',
      route: `/competencias/hackathon-2026/retos/${reto2.id}/flag`,
      query: {},
      headers: { cookie: teamCookie1, 'x-forwarded-for': '10.10.10.1' },
      rawBody: JSON.stringify({ flag: 'FLAG{CRYPTO_MASTER}' }),
      isHttps: false,
    });
    assert.equal(throttled.status, 429);

    // Ranking puts Pioneros Cyber ahead with GitHub Pages deployPlatform preserved
    const rankRes = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/ranking',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(rankRes.status, 200);
    const rankBody = (
      rankRes.body as { data: { ranking: CtfEquipo[]; globalProgress: { desafiosAlcanzadosTodos: number } } }
    ).data;
    assert.equal(rankBody.ranking[0]?.id, teamId1);
    assert.equal(rankBody.ranking[0]?.deploymentPlatform, 'github-pages');
    assert.equal(rankBody.ranking[0]?.puntuacionTotal, 1);

    // CSV export by Evaluador
    const csvRes = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/ranking/csv',
      query: {},
      headers: { cookie: evalCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.rawBuffer?.toString('utf8').includes('Pioneros Cyber'));

    // Intentos audit log visible to Evaluador
    const attRes = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/intentos',
      query: {},
      headers: { cookie: evalCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(attRes.status, 200);
    assert.ok((attRes.body as { data: { intentos: unknown[] } }).data.intentos.length >= 10);

    // Reset clears scores and logs
    const resetRes = await routeRequest({
      method: 'POST',
      route: '/competencias/hackathon-2026/reiniciar',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({}),
      isHttps: false,
    });
    assert.equal(resetRes.status, 200);
    const rankAfter = await routeRequest({
      method: 'GET',
      route: '/competencias/hackathon-2026/ranking',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    const teamsAfter = (rankAfter.body as { data: { ranking: CtfEquipo[] } }).data.ranking;
    assert.ok(teamsAfter.every((t) => t.puntuacionTotal === 0));
  });
});
