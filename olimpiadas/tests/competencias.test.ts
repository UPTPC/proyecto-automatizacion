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
import type {
  CtfCsvValidationReport,
  CtfDesafioAdmin,
  CtfDesafioDatasetAdminPayload,
  CtfEquipo,
  CtfEvento,
} from '../shared/competenciasTypes.js';
import {
  evaluateShortAnswer,
  parseDelimitedCsv,
  validateSubmittedCsv,
} from '../shared/csvValidation.js';
import {
  buildAdminCompetenciasUrl,
  buildAdminOlyUrl,
  buildPortalOlyUrl,
  buildPublicCompetenciasUrl,
  parseAdminCompetenciasRoute,
  parseAdminOlyRoute,
  parsePortalOlyRoute,
  parsePublicCompetenciasRoute,
  resolveStaticHtmlRewrite,
} from '../shared/routeSections.js';
import { hashNormalizedFlagSha256, verifyFlagCandidate } from '../server/competencias/cryptoFlags.js';
import { buildAiMaintenanceExercises } from '../server/competencias/aiExercisesSeed.js';
import { seedCompetenciasIfEmpty } from '../server/competencias/seed.js';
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

  it('validates CSV parsing, header auto-detection, ordering diagnostics and short answers', () => {
    const expected = [
      'Cedula,Nombre Completo',
      'V-12345678,Perez Gomez Ana Maria',
      'E-87654321,Lopez Diaz Carlos',
    ].join('\n');

    // Accepts UTF-8 BOM, semicolon delimiter, accent omission, extra whitespace, and omitted header
    const validSemicolonNoHeader = '\uFEFFV-12345678;  perez  Gómez ana maría  \nE-87654321;Lopez Diaz Carlos';
    const rOk = validateSubmittedCsv({ expectedCsv: expected, submittedCsv: validSemicolonNoHeader });
    assert.equal(rOk.accepted, true);
    assert.equal(rOk.submittedRows, 2);

    // Rejects swapped order when strictOrder=true and detects multiset match
    const swapped = 'Cedula,Nombre Completo\nE-87654321,Lopez Diaz Carlos\nV-12345678,Perez Gomez Ana Maria';
    const rOrder = validateSubmittedCsv({
      expectedCsv: expected,
      submittedCsv: swapped,
      rules: { strictOrder: true },
    });
    assert.equal(rOrder.accepted, false);
    assert.ok(rOrder.message.toLowerCase().includes('orden'));

    // Accepts swapped order when strictOrder=false
    const rFree = validateSubmittedCsv({
      expectedCsv: expected,
      submittedCsv: swapped,
      rules: { strictOrder: false },
    });
    assert.equal(rFree.accepted, true);

    // Rejects wrong column count cleanly
    const badCols = 'Cedula,Nombre Completo,Extra\nV-12345678,Perez Gomez Ana Maria,X\nE-87654321,Lopez Diaz Carlos,Y';
    const rCols = validateSubmittedCsv({ expectedCsv: expected, submittedCsv: badCols });
    assert.equal(rCols.accepted, false);
    assert.ok(rCols.message.includes('columna'));

    // Short answer with accents & numeric decimal tolerance
    assert.equal(evaluateShortAnswer({ submitted: 'alt-0743', expected: 'ALT-0743' }), true);
    assert.equal(
      evaluateShortAnswer({
        submitted: '12,54',
        expected: '12.50',
        rules: { numericTolerance: 0.05 },
      }),
      true
    );
    assert.equal(
      evaluateShortAnswer({
        submitted: '13.10',
        expected: '12.50',
        rules: { numericTolerance: 0.05 },
      }),
      false
    );

    // Every one of the 20 seeded AI exercises validates cleanly and meets format invariants
    const exercises = buildAiMaintenanceExercises();
    assert.equal(exercises.length, 20);
    for (const ex of exercises) {
      if (ex.orden <= 10) {
        const inParsed = parseDelimitedCsv(ex.inputCsv);
        assert.equal(inParsed.rows.length, 1001, `${ex.slug} should have 1 header + 1000 rows`);
      } else {
        assert.ok(ex.inputCsv.trim().length > 50, `${ex.slug} inputCsv must be non-empty`);
      }
      if (ex.inputFilename.endsWith('.png')) {
        assert.ok(ex.inputCsv.startsWith('base64:image/png;'), `${ex.slug} should store base64:image/png`);
        const b64 = ex.inputCsv.slice('base64:image/png;'.length);
        const pngBuf = Buffer.from(b64, 'base64');
        assert.deepEqual(Array.from(pngBuf.subarray(0, 8)), [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
        assert.ok(pngBuf.length > 500, `${ex.slug} PNG buffer should be > 500 bytes`);
      }
      if (['ia_11_cruce_inventario', 'ia_17_cazador_alucinaciones', 'ia_20_integrador_multiformato'].includes(ex.slug)) {
        assert.ok(ex.input2Filename && ex.input2Csv && ex.input2Csv.trim().length > 20, `${ex.slug} needs input2`);
      }
      if (ex.modoValidacion === 'dataset_csv') {
        const expParsed = parseDelimitedCsv(ex.expectedCsv);
        assert.ok(expParsed.rows.length >= 2, `${ex.slug} expectedCsv must have >=2 rows`);
        const noHeaderSemicolon = expParsed.rows
          .slice(1)
          .map((row) => row.join(';'))
          .join('\n');
        const check = validateSubmittedCsv({
          expectedCsv: ex.expectedCsv,
          submittedCsv: noHeaderSemicolon,
          rules: ex.validationRules,
        });
        assert.equal(check.accepted, true, `${ex.slug} self-validation failed: ${check.message}`);
      } else {
        assert.equal(evaluateShortAnswer({ submitted: ex.flag, expected: ex.flag, rules: ex.validationRules }), true);
      }
    }

    // Verify Exercise 19 deductive workshop puzzle has a UNIQUE solution among all 120 permutations
    const techs = ['ANA', 'CARLOS', 'ELENA', 'LUIS', 'ROSA'];
    const permute = (arr: string[]): string[][] => {
      if (arr.length <= 1) return [arr];
      const out: string[][] = [];
      for (let i = 0; i < arr.length; i++) {
        const rest = arr.filter((_, idx) => idx !== i);
        for (const p of permute(rest)) out.push([arr[i]!, ...p]);
      }
      return out;
    };
    const validPerms = permute(techs).filter((p) => {
      const m = (name: string) => p.indexOf(name) + 1; // 1..5 for M1..M5
      const rule1 = m('ROSA') === m('ANA') + 1;
      const rule2 = (m('CARLOS') === 1 || m('CARLOS') === 3 || m('CARLOS') === 5) && m('CARLOS') !== 5;
      const rule3 = m('ELENA') > m('ROSA') && m('ELENA') !== 5;
      const rule4 = (m('ANA') === 2 || m('ANA') === 4) && m('ANA') !== 4;
      return rule1 && rule2 && rule3 && rule4;
    });
    assert.deepEqual(validPerms.map((p) => p.join('-')), ['CARLOS-ANA-ROSA-ELENA-LUIS']);
  });

  it('seeds 20-exercise olimpiada-ia-2026 event, validates multimodal/dual-file AI exercises, bulk toggle & CRUD', async () => {
    const allEvRes = await routeRequest({
      method: 'GET',
      route: '/competencias',
      query: { scope: 'all' },
      headers: { cookie: superCookie },
      rawBody: '',
      isHttps: false,
    });
    const allEvents = (allEvRes.body as { data: { eventos: CtfEvento[] } }).data.eventos;
    assert.ok(allEvents.some((e) => e.slug === 'olimpiada-ia-2026' && e.estado === 'borrador'));

    // Admin enables & starts olimpiada-ia-2026
    await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/habilitar',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ habilitado: true }),
      isHttps: false,
    });
    await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/iniciar',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({}),
      isHttps: false,
    });

    const pubRetosRes = await routeRequest({
      method: 'GET',
      route: '/competencias/olimpiada-ia-2026/retos',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(pubRetosRes.status, 200);
    const iaRetos = (
      pubRetosRes.body as {
        data: {
          retos: Array<{
            id: number;
            slug: string;
            modoValidacion: string;
            hasInputDataset: boolean;
            hasInput2Dataset: boolean;
            inputFilename: string;
            input2Filename: string;
          }>;
        };
      }
    ).data.retos;
    assert.equal(iaRetos.length, 20);

    const ex1 = iaRetos.find((r) => r.slug === 'ia_01_padron_cedulas')!;
    const ex9 = iaRetos.find((r) => r.slug === 'ia_09_auditoria_anomalia')!;
    const ex11 = iaRetos.find((r) => r.slug === 'ia_11_cruce_inventario')!;
    const ex12 = iaRetos.find((r) => r.slug === 'ia_12_json_anidado_csv')!;
    const ex13 = iaRetos.find((r) => r.slug === 'ia_13_vision_placa_motor')!;
    const ex15 = iaRetos.find((r) => r.slug === 'ia_15_bitacora_narrativa_txt')!;
    const ex19 = iaRetos.find((r) => r.slug === 'ia_19_planificacion_turnos_logica')!;
    const ex20 = iaRetos.find((r) => r.slug === 'ia_20_integrador_multiformato')!;

    assert.equal(ex1.modoValidacion, 'dataset_csv');
    assert.equal(ex1.hasInputDataset, true);
    assert.equal(ex9.modoValidacion, 'respuesta_corta');
    assert.equal(ex11.hasInput2Dataset, true);
    assert.equal(ex13.inputFilename, 'placa_motor_m204.png');
    assert.equal(ex20.hasInput2Dataset, true);

    // Public/non-staff cannot access expected dataset (401) nor input dataset before team login (401)
    const expDenied = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex1.id}/dataset/expected`,
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(expDenied.status, 401);

    const inDenied = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex1.id}/dataset/input`,
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(inDenied.status, 401);

    // Register Mechanical Maintenance student team (3 members)
    const iaTeamRes = await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/equipos',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        nombreEquipo: 'Mecánica IA UPTPC',
        participantes: [
          { nombre: 'Marcos Perez', cedula: '27100200' },
          { nombre: 'Elena Torres', cedula: '27100201' },
          { nombre: 'Rosa Diaz', cedula: '27100202' },
        ],
      }),
      isHttps: false,
    });
    assert.equal(iaTeamRes.status, 201);
    const iaTeamCookie = (iaTeamRes.headers['Set-Cookie'] || '').split(';')[0] || '';

    // Student downloads 1000-row input CSV of Exercise 1
    const dlRes = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex1.id}/dataset/input`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(dlRes.status, 200);
    const inputCsvStr = dlRes.rawBuffer!.toString('utf8');
    const parsedIn = parseDelimitedCsv(inputCsvStr);
    assert.equal(parsedIn.rows.length, 1001); // 1 header + 1000 records
    assert.equal(parsedIn.rows[0]!.length, 10);

    // Solve Exercise 1 independently directly from downloaded 1000-row CSV (verifies self-consistency!)
    const solvedRows = parsedIn.rows.slice(1).map((cols) => {
      const [ap1, ap2, nom1, nom2, letra, num] = cols;
      const toCap = (s: string | undefined) =>
        String(s ?? '')
          .trim()
          .replace(/\s+/g, ' ')
          .split(' ')
          .filter(Boolean)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(' ');
      const cedula = `${String(letra ?? '').trim().toUpperCase()}-${String(num ?? '').trim()}`;
      const fullName = [ap1, ap2, nom1, nom2].map(toCap).filter(Boolean).join(' ');
      return {
        cedula,
        fullName,
        nom1Key: String(nom1 ?? '').trim().toLowerCase(),
        ap1Key: String(ap1 ?? '').trim().toLowerCase(),
      };
    });
    solvedRows.sort(
      (a, b) =>
        a.nom1Key.localeCompare(b.nom1Key, 'en') ||
        a.ap1Key.localeCompare(b.ap1Key, 'en') ||
        a.cedula.localeCompare(b.cedula, 'en')
    );

    // 1) Wrong CSV (unsorted / wrong order) is rejected cleanly
    const badCsv = ['Cedula;Nombre Completo', `${solvedRows[1]!.cedula};${solvedRows[1]!.fullName}`].join('\n');
    const rejectEx1 = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${ex1.id}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ csvText: badCsv }),
      isHttps: false,
    });
    assert.equal(rejectEx1.status, 200);
    const rejData = (rejectEx1.body as { data: { correct: boolean; validationReport: CtfCsvValidationReport } }).data;
    assert.equal(rejData.correct, false);
    assert.equal(rejData.validationReport.accepted, false);

    // 2) Correct 1000-row solution exported with Excel semicolon separator is accepted!
    const goodSemicolonCsv =
      'Cedula;Nombre Completo\n' +
      solvedRows.map((r) => `${r.cedula};${r.fullName}`).join('\n');
    const acceptEx1 = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${ex1.id}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ csvText: goodSemicolonCsv }),
      isHttps: false,
    });
    assert.equal(acceptEx1.status, 200);
    const accData = (
      acceptEx1.body as {
        data: { correct: boolean; puntuacionTotal: number; validationReport: CtfCsvValidationReport };
      }
    ).data;
    assert.equal(accData.correct, true);
    assert.equal(accData.puntuacionTotal, 1);
    assert.equal(accData.validationReport.accepted, true);
    assert.equal(accData.validationReport.submittedRows, 1000);

    // Solve Exercise 9 (respuesta_corta)
    const dl9 = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex9.id}/dataset/input`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: '',
      isHttps: false,
    });
    const parsed9 = parseDelimitedCsv(dl9.rawBuffer!.toString('utf8'));
    const criticalRow = parsed9.rows.slice(1).find((r) => r[3] === 'CRITICO_SIN_ATENDER');
    assert.ok(criticalRow?.[0]);

    const sub9 = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${ex9.id}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ flag: criticalRow![0]!.toLowerCase() }),
      isHttps: false,
    });
    assert.equal((sub9.body as { data: { puntuacionTotal: number } }).data.puntuacionTotal, 2);

    // Download binary PNG nameplate for Exercise 13 (ia_13_vision_placa_motor) and solve
    const dl13 = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex13.id}/dataset/input`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(dl13.status, 200);
    assert.equal(dl13.headers['Content-Type'], 'image/png');
    assert.deepEqual(Array.from(dl13.rawBuffer!.subarray(0, 8)), [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const sub13 = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${ex13.id}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ flag: '25hp-1765-6309-2z' }),
      isHttps: false,
    });
    assert.equal((sub13.body as { data: { correct: boolean; puntuacionTotal: number } }).data.correct, true);

    // Solve Exercise 11 (2-file cross join: catalogo_stock_minimo.csv + movimientos_almacen_1000.csv)
    const dl11a = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex11.id}/dataset/input`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: '',
      isHttps: false,
    });
    const dl11b = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex11.id}/dataset/input2`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(dl11a.status, 200);
    assert.equal(dl11b.status, 200);
    const catRows11 = parseDelimitedCsv(dl11a.rawBuffer!.toString('utf8')).rows.slice(1);
    const movRows11 = parseDelimitedCsv(dl11b.rawBuffer!.toString('utf8')).rows.slice(1);
    const stock11 = new Map<string, { stock: number; min: number }>();
    for (const r of catRows11) stock11.set(r[0]!, { stock: Number(r[2]), min: Number(r[3]) });
    for (const m of movRows11) {
      const item = stock11.get(m[1]!)!;
      item.stock += m[2] === 'SALIDA' ? -Number(m[3]) : Number(m[3]);
    }
    const solved11 = Array.from(stock11.keys())
      .sort()
      .filter((k) => stock11.get(k)!.stock < stock11.get(k)!.min)
      .map((k) => `${k};${stock11.get(k)!.stock};${stock11.get(k)!.min - stock11.get(k)!.stock}`)
      .join('\n');
    const sub11 = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${ex11.id}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ csvText: `Codigo_Repuesto;Stock_Final;Faltante_Para_Minimo\n${solved11}` }),
      isHttps: false,
    });
    assert.equal((sub11.body as { data: { correct: boolean } }).data.correct, true);

    // Solve Exercise 12 (nested JSON -> flat CSV)
    const dl12 = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex12.id}/dataset/input`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.ok(String(dl12.headers['Content-Type']).startsWith('application/json'));
    const json12 = JSON.parse(dl12.rawBuffer!.toString('utf8')) as {
      areas: Array<{
        nombre_area: string;
        equipos: Array<{ tag: string; nombre: string; fabricante: string | null; critico: boolean }>;
      }>;
    };
    const flat12: Array<{ area: string; tag: string; nombre: string; fab: string }> = [];
    for (const ar of json12.areas) {
      for (const eq of ar.equipos) {
        if (eq.critico) {
          flat12.push({ area: ar.nombre_area, tag: eq.tag, nombre: eq.nombre, fab: eq.fabricante || 'SIN DATO' });
        }
      }
    }
    flat12.sort((a, b) => a.tag.localeCompare(b.tag, 'en'));
    const sub12 = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${ex12.id}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ csvText: flat12.map((r) => `${r.area},${r.tag},${r.nombre},${r.fab}`).join('\n') }),
      isHttps: false,
    });
    assert.equal((sub12.body as { data: { correct: boolean } }).data.correct, true);

    // Solve Exercise 15 (.txt narrative mining -> CSV)
    const dl15 = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex15.id}/dataset/input`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.ok(String(dl15.headers['Content-Type']).startsWith('text/plain'));
    const txt15 = dl15.rawBuffer!.toString('utf8');
    const re15 = /el equipo ([A-Z]+-\d+) presento una novedad clasificada como: ([^.]+)\. La atencion en sitio fue realizada por el tecnico ([^,]+), dejando el equipo con estado final: ([A-Z ]+)\./g;
    const rows15: Array<[string, string, string]> = [];
    for (const m of txt15.matchAll(re15)) {
      if (m[4]!.trim() === 'DETENIDO') rows15.push([m[1]!, m[2]!.trim(), m[3]!.trim()]);
    }
    rows15.sort((a, b) => a[0].localeCompare(b[0], 'en'));
    const sub15 = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${ex15.id}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ csvText: rows15.map((r) => r.join(',')).join('\n') }),
      isHttps: false,
    });
    assert.equal((sub15.body as { data: { correct: boolean } }).data.correct, true);

    // Solve Exercise 19 (logic puzzle) — reject wrong sequence first, accept unique sequence second
    const rej19 = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${ex19.id}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ flag: 'LUIS-ANA-ROSA-ELENA-CARLOS' }),
      isHttps: false,
    });
    assert.equal((rej19.body as { data: { correct: boolean } }).data.correct, false);
    const acc19 = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${ex19.id}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ flag: 'carlos-ana-rosa-elena-luis' }),
      isHttps: false,
    });
    assert.equal((acc19.body as { data: { correct: boolean } }).data.correct, true);

    // Solve Exercise 20 (integrated .csv + .txt directive)
    const dl20a = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex20.id}/dataset/input`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: '',
      isHttps: false,
    });
    const rows20 = parseDelimitedCsv(dl20a.rawBuffer!.toString('utf8')).rows.slice(1);
    const solved20 = rows20
      .filter((r) => r[4] !== 'Sur' && r[3] !== 'BLOQUEADO' && r[3] !== 'CANCELADO')
      .filter((r) => r[1]!.startsWith('CAL-') || r[1]!.startsWith('TUR-') || r[2] === 'CRITICA')
      .map((r) => [r[0]!, r[1]!, r[4]!])
      .sort((a, b) => a[0]!.localeCompare(b[0]!, 'en'))
      .map((r) => r.join(';'))
      .join('\n');
    const sub20 = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${ex20.id}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ csvText: `Orden_ID;Equipo;Zona\n${solved20}` }),
      isHttps: false,
    });
    assert.equal((sub20.body as { data: { correct: boolean } }).data.correct, true);

    // Bulk Activate / Deactivate endpoint (POST /retos/estado-masivo) + 1-by-1 PATCH toggle
    const bulkUnauth = await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/retos/estado-masivo',
      query: {},
      headers: { cookie: iaTeamCookie },
      rawBody: JSON.stringify({ ids: [ex1.id], activo: false }),
      isHttps: false,
    });
    assert.equal(bulkUnauth.status, 401);

    const bulkForbidden = await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/retos/estado-masivo',
      query: {},
      headers: { cookie: evalCookie },
      rawBody: JSON.stringify({ ids: [ex1.id], activo: false }),
      isHttps: false,
    });
    assert.equal(bulkForbidden.status, 403);

    const bulkEmpty = await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/retos/estado-masivo',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ ids: [], activo: false }),
      isHttps: false,
    });
    assert.equal(bulkEmpty.status, 400);

    const selected5Ids = iaRetos.slice(15, 20).map((r) => r.id);
    const bulkOff = await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/retos/estado-masivo',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ ids: selected5Ids, activo: false }),
      isHttps: false,
    });
    assert.equal(bulkOff.status, 200);
    assert.equal((bulkOff.body as { data: { updatedCount: number } }).data.updatedCount, 5);

    const pubAfterBulkOff = await routeRequest({
      method: 'GET',
      route: '/competencias/olimpiada-ia-2026/retos',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal((pubAfterBulkOff.body as { data: { retos: unknown[] } }).data.retos.length, 15);

    // Regression: when an exercise with PNG image (or dataset) is deactivated (activo = 0),
    // Admin/Staff can still download it in the CRUD modal, while students get 403.
    await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/retos/estado-masivo',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ ids: [ex13.id], activo: false }),
      isHttps: false,
    });
    const adminDlInactiveImg = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex13.id}/dataset/input`,
      query: { download: '1' },
      headers: { cookie: adminCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(adminDlInactiveImg.status, 200);
    assert.equal(adminDlInactiveImg.headers['Content-Type'], 'image/png');
    assert.deepEqual(
      Array.from(adminDlInactiveImg.rawBuffer!.subarray(0, 8)),
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
    );
    const studentDlInactiveImg = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${ex13.id}/dataset/input`,
      query: { download: '1' },
      headers: { cookie: iaTeamCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(studentDlInactiveImg.status, 403);
    await routeRequest({
      method: 'PATCH',
      route: `/competencias/olimpiada-ia-2026/retos/${ex13.id}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ activo: true }),
      isHttps: false,
    });

    // 1-by-1 PATCH restores the first deactivated item
    const singleOn = await routeRequest({
      method: 'PATCH',
      route: `/competencias/olimpiada-ia-2026/retos/${selected5Ids[0]}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ activo: true }),
      isHttps: false,
    });
    assert.equal(singleOn.status, 200);

    const pubAfterSingle = await routeRequest({
      method: 'GET',
      route: '/competencias/olimpiada-ia-2026/retos',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal((pubAfterSingle.body as { data: { retos: unknown[] } }).data.retos.length, 16);

    // Bulk reactivate remaining 4
    const bulkOn = await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/retos/estado-masivo',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ ids: selected5Ids.slice(1), activo: true }),
      isHttps: false,
    });
    assert.equal(bulkOn.status, 200);
    const pubRestored = await routeRequest({
      method: 'GET',
      route: '/competencias/olimpiada-ia-2026/retos',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal((pubRestored.body as { data: { retos: unknown[] } }).data.retos.length, 20);

    // Admin CRUD for a custom dual-file AI exercise: CREATE -> READ dataset & input2 -> PATCH -> DELETE
    const createCustom = await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/retos',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({
        nombre: '21. Ejercicio Extra CRUD Dual IA',
        tipo: 'limpieza_datos',
        modoValidacion: 'dataset_csv',
        puntaje: 2,
        orden: 21,
        descripcion: 'Limpiar inventario de prueba',
        pistas: ['Primera pista CRUD'],
        inputFilename: 'custom_in.csv',
        inputCsv: 'ID,Nombre\n1,  motor electrico  \n2,BOMBA CENTRIFUGA\n',
        input2Filename: 'notas_crud.txt',
        input2Csv: 'Regla extra: mantener los dos registros.',
        expectedFilename: 'custom_exp.csv',
        expectedCsv: 'ID,Nombre\n1,Motor Electrico\n2,Bomba Centrifuga\n',
        validationRules: { strictOrder: false, ignoreAccents: true, acceptSemicolon: true },
      }),
      isHttps: false,
    });
    assert.equal(createCustom.status, 201);
    const customId = (createCustom.body as { data: { reto: CtfDesafioAdmin } }).data.reto.id;

    // Admin inspects full datasets via /dataset endpoint
    const dsGet = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${customId}/dataset`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(dsGet.status, 200);
    const dsBody = (dsGet.body as { data: CtfDesafioDatasetAdminPayload }).data;
    assert.ok(dsBody.expectedCsv.includes('Motor Electrico'));
    assert.equal(dsBody.input2Filename, 'notas_crud.txt');
    assert.ok(dsBody.input2Csv.includes('mantener los dos registros'));

    // Register second Mechanical Maintenance team to avoid the 10/min anti-bruteforce cap on team #1
    const iaTeam2Res = await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/equipos',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        nombreEquipo: 'Mecánica IA Equipo 2',
        participantes: [
          { nombre: 'Carlos Mendez', cedula: '27100300' },
          { nombre: 'Ana Bravo', cedula: '27100301' },
          { nombre: 'Lucia Gomez', cedula: '27100302' },
        ],
      }),
      isHttps: false,
    });
    assert.equal(iaTeam2Res.status, 201);
    const iaTeamCookie2 = (iaTeam2Res.headers['Set-Cookie'] || '').split(';')[0] || '';

    const dlCustomIn2 = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${customId}/dataset/input2`,
      query: {},
      headers: { cookie: iaTeamCookie2 },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(dlCustomIn2.status, 200);
    assert.ok(dlCustomIn2.rawBuffer!.toString('utf8').includes('mantener los dos registros'));

    // Student submits reversed rows -> accepted while strictOrder=false
    const subCustom = await routeRequest({
      method: 'POST',
      route: `/competencias/olimpiada-ia-2026/retos/${customId}/flag`,
      query: {},
      headers: { cookie: iaTeamCookie2 },
      rawBody: JSON.stringify({ csvText: '2;bomba centrifuga\n1;motor eléctrico' }),
      isHttps: false,
    });
    assert.equal(subCustom.status, 200);
    assert.equal((subCustom.body as { data: { correct: boolean } }).data.correct, true);

    // Admin updates rules & title via PATCH
    const patchCustom = await routeRequest({
      method: 'PATCH',
      route: `/competencias/olimpiada-ia-2026/retos/${customId}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({
        nombre: '21. Ejercicio CRUD Editado',
        validationRules: { strictOrder: true },
      }),
      isHttps: false,
    });
    assert.equal(patchCustom.status, 200);
    assert.equal(
      (patchCustom.body as { data: { reto: CtfDesafioAdmin } }).data.reto.validationRules.strictOrder,
      true
    );

    // Admin deletes custom exercise
    const delCustom = await routeRequest({
      method: 'DELETE',
      route: `/competencias/olimpiada-ia-2026/retos/${customId}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(delCustom.status, 200);
    const getDeletedDs = await routeRequest({
      method: 'GET',
      route: `/competencias/olimpiada-ia-2026/retos/${customId}/dataset`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(getDeletedDs.status, 404);
  });

  it('automatically backfills v2 exercises ia_11..ia_20 on an existing v1-seeded DB', async () => {
    const evRow = await memClient.execute({
      sql: "SELECT id FROM ctf_eventos WHERE slug = 'olimpiada-ia-2026' LIMIT 1",
      args: [],
    });
    const iaEventId = Number(evRow.rows[0]!.id);
    // Simulate legacy v1 DB having only ia_01..ia_10
    await memClient.execute({
      sql: "DELETE FROM ctf_desafios WHERE evento_id = ? AND orden > 10",
      args: [iaEventId],
    });
    const beforeCount = await memClient.execute({
      sql: 'SELECT COUNT(*) as c FROM ctf_desafios WHERE evento_id = ?',
      args: [iaEventId],
    });
    assert.equal(Number(beforeCount.rows[0]!.c), 10);

    await seedCompetenciasIfEmpty(memClient);

    const afterCount = await memClient.execute({
      sql: 'SELECT COUNT(*) as c FROM ctf_desafios WHERE evento_id = ?',
      args: [iaEventId],
    });
    assert.equal(Number(afterCount.rows[0]!.c), 20);
  });

  it('resolves independent section URLs across Admin Competencias, Competencias, Admin Olimpiadas & Portal', async () => {
    // Root direct URLs for Admin Competencias 5 sections
    assert.deepEqual(parseAdminCompetenciasRoute('/ranking'), { slug: null, tab: 'ranking', isShortRoot: true });
    assert.deepEqual(parseAdminCompetenciasRoute('/desafios'), { slug: null, tab: 'retos', isShortRoot: true });
    assert.deepEqual(parseAdminCompetenciasRoute('/equipos'), { slug: null, tab: 'equipos', isShortRoot: true });
    assert.deepEqual(parseAdminCompetenciasRoute('/auditoria'), { slug: null, tab: 'intentos', isShortRoot: true });
    assert.deepEqual(parseAdminCompetenciasRoute('/boveda'), { slug: null, tab: 'boveda', isShortRoot: true });
    assert.deepEqual(parseAdminCompetenciasRoute('/desafios/olimpiada-ia-2026'), {
      slug: 'olimpiada-ia-2026',
      tab: 'retos',
      isShortRoot: true,
    });
    assert.equal(buildAdminCompetenciasUrl('retos', null, true), '/desafios');
    assert.equal(buildAdminCompetenciasUrl('intentos', 'olimpiada-ia-2026', false), '/olimpiadas/admin/competencias/olimpiada-ia-2026/auditoria');

    // Canonical /olimpiadas/admin/competencias/... URLs
    assert.deepEqual(parseAdminCompetenciasRoute('/olimpiadas/admin/competencias/auditor%C3%ADa'), {
      slug: null,
      tab: 'intentos',
      isShortRoot: false,
    });
    assert.deepEqual(parseAdminCompetenciasRoute('/olimpiadas/admin/competencias/olimpiada-ia-2026/boveda'), {
      slug: 'olimpiada-ia-2026',
      tab: 'boveda',
      isShortRoot: false,
    });

    // Public Competencias routes
    assert.deepEqual(parsePublicCompetenciasRoute('/olimpiadas/competencias/olimpiada-ia-2026/ranking'), {
      slug: 'olimpiada-ia-2026',
      tab: 'ranking',
      sectionOnly: false,
    });
    assert.deepEqual(parsePublicCompetenciasRoute('/olimpiadas/competencias/ranking'), {
      slug: null,
      tab: 'ranking',
      sectionOnly: true,
    });
    assert.equal(buildPublicCompetenciasUrl('olimpiada-ia-2026', 'retos'), '/olimpiadas/competencias/olimpiada-ia-2026/desafios');

    // Admin Olimpiadas & Portal Olimpiadas routes
    assert.deepEqual(parseAdminOlyRoute('/olimpiadas/admin/evaluacion'), {
      tab: 'eval',
      hasExplicitSection: true,
      isShortRoot: false,
    });
    assert.deepEqual(parseAdminOlyRoute('/usuarios'), {
      tab: 'users',
      hasExplicitSection: true,
      isShortRoot: true,
    });
    assert.equal(buildAdminOlyUrl('olympiads', false), '/olimpiadas/admin/olimpiadas');

    assert.deepEqual(parsePortalOlyRoute('/olimpiadas/clasificacion'), {
      tab: 'leaderboard',
      hasExplicitSection: true,
      isShortRoot: false,
    });
    assert.deepEqual(parsePortalOlyRoute('/avances'), {
      tab: 'progress',
      hasExplicitSection: true,
      isShortRoot: true,
    });
    assert.equal(buildPortalOlyUrl('rules', false), '/olimpiadas/reglas');

    // Static rewrite resolution matching dev-server & vercel.json
    assert.equal(resolveStaticHtmlRewrite('/ranking'), '/olimpiadas/admin/competencias/index.html');
    assert.equal(resolveStaticHtmlRewrite('/desafios/olimpiada-ia-2026'), '/olimpiadas/admin/competencias/index.html');
    assert.equal(resolveStaticHtmlRewrite('/olimpiadas/admin/competencias/boveda'), '/olimpiadas/admin/competencias/index.html');
    assert.equal(resolveStaticHtmlRewrite('/olimpiadas/admin/evaluacion'), '/olimpiadas/admin/index.html');
    assert.equal(resolveStaticHtmlRewrite('/usuarios'), '/olimpiadas/admin/index.html');
    assert.equal(resolveStaticHtmlRewrite('/olimpiadas/clasificacion'), '/olimpiadas/index.html');
    assert.equal(resolveStaticHtmlRewrite('/avances'), '/olimpiadas/index.html');
    assert.equal(resolveStaticHtmlRewrite('/olimpiadas/competencias/olimpiada-ia-2026/ranking'), '/olimpiadas/competencias/index.html');
    assert.equal(resolveStaticHtmlRewrite('/olimpiadas/assets/portal.js'), null);
    assert.equal(resolveStaticHtmlRewrite('/lista'), null);

    // OAuth ?next preserves portal section path cleanly
    const oauthLoginRes = await routeRequest({
      method: 'GET',
      route: '/auth/github/login',
      query: { next: '/olimpiadas/clasificacion' },
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(oauthLoginRes.status, 302);
    assert.ok(String(oauthLoginRes.redirectLocation || '').includes('/olimpiadas/clasificacion'));
  });

  it('supports event flyer upload/clearing (https & base64 fallback) and clean team deletion for live re-testing', async () => {
    const sampleFlyer = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    const badFlyer = await routeRequest({
      method: 'PATCH',
      route: '/competencias/olimpiada-ia-2026',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ flyerUrl: 'javascript:alert(1)' }),
      isHttps: false,
    });
    assert.equal(badFlyer.status, 400);

    const setFlyer = await routeRequest({
      method: 'PATCH',
      route: '/competencias/olimpiada-ia-2026',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ flyerUrl: sampleFlyer }),
      isHttps: false,
    });
    assert.equal(setFlyer.status, 200);
    assert.equal((setFlyer.body as { data: { evento: CtfEvento } }).data.evento.flyerUrl, sampleFlyer);

    const pubRoomWithFlyer = await routeRequest({
      method: 'GET',
      route: '/competencias/olimpiada-ia-2026',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal((pubRoomWithFlyer.body as { data: { evento: CtfEvento } }).data.evento.flyerUrl, sampleFlyer);

    const clearFlyer = await routeRequest({
      method: 'PATCH',
      route: '/competencias/olimpiada-ia-2026',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ flyerUrl: null }),
      isHttps: false,
    });
    assert.equal((clearFlyer.body as { data: { evento: CtfEvento } }).data.evento.flyerUrl, null);

    // Hot re-testing: create team without deploymentUrl -> delete team -> re-register with SAME cedula succeeds (201)
    const testTeamRes = await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/equipos',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        nombreEquipo: 'Equipo Prueba Caliente',
        participantes: [
          { nombre: 'Luis Ramos', cedula: '29111222' },
          { nombre: 'Sofia Vera', cedula: '29111223' },
          { nombre: 'Diego Ruiz', cedula: '29111224' },
        ],
      }),
      isHttps: false,
    });
    assert.equal(testTeamRes.status, 201);
    const createdTeam = (testTeamRes.body as { data: { equipo: CtfEquipo } }).data.equipo;
    assert.equal(createdTeam.deploymentUrl, null);

    const delTeamRes = await routeRequest({
      method: 'DELETE',
      route: `/competencias/olimpiada-ia-2026/equipos/${createdTeam.id}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(delTeamRes.status, 200);

    const recreateSameCedulas = await routeRequest({
      method: 'POST',
      route: '/competencias/olimpiada-ia-2026/equipos',
      query: {},
      headers: {},
      rawBody: JSON.stringify({
        nombreEquipo: 'Equipo Prueba Caliente',
        participantes: [
          { nombre: 'Luis Ramos', cedula: '29111222' },
          { nombre: 'Sofia Vera', cedula: '29111223' },
          { nombre: 'Diego Ruiz', cedula: '29111224' },
        ],
      }),
      isHttps: false,
    });
    assert.equal(recreateSameCedulas.status, 201);
    const recreatedTeamId = (recreateSameCedulas.body as { data: { equipo: CtfEquipo } }).data.equipo.id;
    await routeRequest({
      method: 'DELETE',
      route: `/competencias/olimpiada-ia-2026/equipos/${recreatedTeamId}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: '',
      isHttps: false,
    });

    // Vault (/admin/solutions-backup?evento=...) isolates entries strictly to the requested event
    const vaultIa = await routeRequest({
      method: 'GET',
      route: '/competencias/admin/solutions-backup',
      query: { evento: 'olimpiada-ia-2026' },
      headers: { cookie: superCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(vaultIa.status, 200);
    const vaultIaEntries = (
      vaultIa.body as { data: { backup: { entries: Array<{ eventoSlug: string }> } } }
    ).data.backup.entries;
    assert.equal(vaultIaEntries.length, 20);
    assert.ok(vaultIaEntries.every((e) => e.eventoSlug === 'olimpiada-ia-2026'));

    const vault2026 = await routeRequest({
      method: 'GET',
      route: '/competencias/admin/solutions-backup',
      query: { evento: 'hackathon-2026' },
      headers: { cookie: superCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(vault2026.status, 200);
    const vault2026Entries = (
      vault2026.body as { data: { backup: { entries: Array<{ eventoSlug: string }> } } }
    ).data.backup.entries;
    assert.equal(vault2026Entries.length, 10);
    assert.ok(vault2026Entries.every((e) => e.eventoSlug === 'hackathon-2026'));
  });
});
