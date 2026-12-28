import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createClient } from '@libsql/client';
import {
  buildInstitutionalAboutDescription,
  buildInstitutionalRepoName,
  buildInstitutionalSearchTopics,
  buildPersonalizedGitGuide,
  clampProgressPercent,
  computeNextLoadingProgress,
  computeTotalScore,
  isValidGitHubUsername,
  normalizeDeployHttpUrl,
  normalizeGitHubRepoInput,
  normalizeGitHubUsername,
  parseMembersJson,
  renderInstitutionalReadme,
  RUBRIC_PRESET_CRITERIA,
  sanitizeMembers,
  slugify,
  splitEvaluatorNotes,
  stripCedulaFromPersonName,
  suggestNextEdition,
  syncReadmeTemplateMembers,
} from '../shared/utils.js';
import {
  decryptSecretText,
  encryptSecretText,
  hashPassword,
  signSessionToken,
  verifyGitHubWebhookSignature,
  verifyPassword,
  verifySessionToken,
} from '../server/crypto.js';
import { setDbClientForTests } from '../server/db.js';
import {
  buildParticipantCookie,
  resolveParticipantOAuthToken,
  resolveParticipantSession,
} from '../server/auth.js';
import { scoreRubricDeterministically } from '../server/autoEvaluate.js';
import { getServerConfig } from '../server/config.js';
import { inspectRepositoryForDeterministicEval } from '../server/github.js';
import { DEFAULT_README_TEMPLATE, renderReadmeTemplate } from '../server/readme.js';
import { buildOlympiadImageKey, signS3PutRequest, validateImageUploadPayload } from '../server/r2.js';
import { routeRequest } from '../server/router.js';
import { insertActivityLogIdempotent, syncTeamsForOlympiad } from '../server/sync.js';

describe('Shared utilities & README generator', () => {
  it('slugifies accents and punctuation cleanly', () => {
    assert.equal(slugify('Olimpiada de Programación UPTPC 2026!'), 'olimpiada-de-programacion-uptpc-2026');
  });

  it('validates GitHub usernames and deduplicates members', () => {
    assert.equal(isValidGitHubUsername('octocat'), true);
    assert.equal(isValidGitHubUsername('user-name-1'), true);
    assert.equal(isValidGitHubUsername('-bad'), false);
    assert.equal(isValidGitHubUsername('bad--name'), false);

    const cleaned = sanitizeMembers([
      { name: 'Ana Pérez', github: '@AnaDev' },
      { name: 'Ana Repetida', github: 'anadev' },
      { name: 'Luis Gómez', github: 'https://github.com/luisg/' },
      { name: 'Sin GitHub', github: '' },
    ]);
    assert.equal(cleaned.length, 2);
    assert.equal(cleaned[0]?.github, 'AnaDev');
    assert.equal(cleaned[1]?.github, 'luisg');

    assert.equal(normalizeGitHubUsername('https://github.com/OctoCat?tab=repositories'), 'OctoCat');
    assert.equal(normalizeGitHubRepoInput('https://github.com/UPTPC/mi-repo.git'), 'mi-repo');
    assert.equal(normalizeGitHubRepoInput('UPTPC/otro-repo/'), 'otro-repo');

    // parseMembersJson must NOT truncate teams with > 4 members (up to 20 allowed)
    const sixMembers = Array.from({ length: 6 }, (_, idx) => ({
      name: `Integrante ${idx + 1}`,
      github: `member${idx + 1}`,
      ...(idx === 0 ? { isCaptain: true } : {}),
    }));
    const parsedSix = parseMembersJson(JSON.stringify(sixMembers));
    assert.equal(parsedSix.length, 6);
    assert.equal(parsedSix[5]?.github, 'member6');
  });

  it('renders official README template and omits empty member lines', () => {
    const rendered = renderReadmeTemplate(DEFAULT_README_TEMPLATE, {
      projectName: 'EcoRiego',
      teamName: 'AgroTech',
      description: 'Control automatizado de riego.',
      members: [
        { name: 'María', github: 'maria1' },
        { name: 'José', github: 'jose2' },
      ],
      repoUrl: 'https://github.com/UPTPC/olimpiada-2026-agrotech',
      repoSlug: 'olimpiada-2026-agrotech',
      olympiadName: 'Olimpiada 2026',
    });

    assert.ok(rendered.includes('# Nombre del Proyecto\nEcoRiego'));
    assert.ok(rendered.includes('# Nombre del Equipo\nAgroTech'));
    assert.ok(rendered.includes('- María (@maria1)'));
    assert.ok(rendered.includes('- José (@jose2)'));
    assert.ok(!rendered.includes('{{INTEGRANTE_3}}'));
    assert.ok(!rendered.includes('{{INTEGRANTE_4}}'));
    assert.ok(!rendered.includes('\n- \n'));
    assert.ok(rendered.includes('GNU GPL v3.0'));
  });

  it('renders extra members cleanly when maxMembers > 4', () => {
    const rendered = renderReadmeTemplate(DEFAULT_README_TEMPLATE, {
      projectName: 'MacroApp',
      teamName: 'HexaTeam',
      description: 'Equipo de 6 personas.',
      members: [
        { name: 'U1', github: 'u1' },
        { name: 'U2', github: 'u2' },
        { name: 'U3', github: 'u3' },
        { name: 'U4', github: 'u4' },
        { name: 'U5', github: 'u5' },
        { name: 'U6', github: 'u6' },
      ],
      repoUrl: 'https://github.com/UPTPC/olimpiada-2026-hexateam',
      repoSlug: 'olimpiada-2026-hexateam',
      olympiadName: 'Olimpiada 2026',
    });

    assert.ok(rendered.includes('- U4 (@u4)'));
    assert.ok(rendered.includes('- U5 (@u5)'));
    assert.ok(rendered.includes('- U6 (@u6)'));
  });

  it('syncs template placeholders to 10 members and omits unused 4..10 when group has 3', () => {
    const template10 = syncReadmeTemplateMembers(DEFAULT_README_TEMPLATE, 10);
    for (let i = 1; i <= 10; i++) {
      assert.ok(template10.includes(`- {{INTEGRANTE_${i}}}`), `Falta INTEGRANTE_${i}`);
    }
    assert.ok(!template10.includes('{{INTEGRANTE_11}}'));

    // Group with 3 members on a 10-slot template
    const rendered3 = renderReadmeTemplate(template10, {
      projectName: 'Proyecto Tres',
      teamName: 'TrioDev',
      description: 'Prueba con 3 de 10.',
      members: [
        { name: 'Ana', github: 'ana' },
        { name: 'Luis', github: 'luis' },
        { name: 'Sol', github: 'sol' },
      ],
      repoUrl: 'https://github.com/UPTPC/olimpiada-2026-triodev',
      repoSlug: 'olimpiada-2026-triodev',
      olympiadName: 'Olimpiada 2026',
    });

    assert.ok(rendered3.includes('# Nombre del Proyecto\nProyecto Tres'));
    assert.ok(rendered3.includes('# Nombre del Equipo\nTrioDev'));
    assert.ok(rendered3.includes('- Ana (@ana)'));
    assert.ok(rendered3.includes('- Luis (@luis)'));
    assert.ok(rendered3.includes('- Sol (@sol)'));
    assert.ok(!rendered3.includes('{{INTEGRANTE_'));

    // Group with all 10 members on a 10-slot template
    const members10 = Array.from({ length: 10 }, (_, idx) => ({
      name: `Persona ${idx + 1}`,
      github: `dev${idx + 1}`,
    }));
    const rendered10 = renderReadmeTemplate(template10, {
      projectName: 'Proyecto Diez',
      teamName: 'DecaTeam',
      description: 'Equipo completo de 10.',
      members: members10,
      repoUrl: 'https://github.com/UPTPC/olimpiada-2026-decateam',
      repoSlug: 'olimpiada-2026-decateam',
      olympiadName: 'Olimpiada 2026',
    });

    for (let i = 1; i <= 10; i++) {
      assert.ok(rendered10.includes(`- Persona ${i} (@dev${i})`));
    }
    assert.ok(!rendered10.includes('{{INTEGRANTE_'));

    // Shrinking back to 2 works cleanly too
    const template2 = syncReadmeTemplateMembers(template10, 2);
    assert.ok(template2.includes('- {{INTEGRANTE_2}}'));
    assert.ok(!template2.includes('{{INTEGRANTE_3}}'));
  });

  it('computes total score accurately', () => {
    assert.equal(computeTotalScore(75.5, 12.25), 87.75);
  });

  it('clamps and advances loading modal progress smoothly without exceeding cap', () => {
    assert.equal(clampProgressPercent(-15), 0);
    assert.equal(clampProgressPercent(42.6), 43);
    assert.equal(clampProgressPercent(150), 100);
    assert.equal(clampProgressPercent(Number.NaN), 0);

    let p = 12;
    for (let i = 0; i < 40; i++) {
      const next = computeNextLoadingProgress(p, 86);
      assert.ok(next >= p, 'progress must be monotonic');
      assert.ok(next <= 86, 'progress must never exceed soft cap');
      p = next;
    }
    assert.equal(p, 86);
    assert.equal(computeNextLoadingProgress(86, 86), 86);
    assert.equal(computeNextLoadingProgress(90, 80), 90);
  });

  it('builds personalized HTTPS and SSH Git commands for signed-in users and falls back cleanly without a repo', () => {
    const httpsGuide = buildPersonalizedGitGuide({
      repoSlug: 'olimpiadas-2026-alfa',
      repoUrl: 'https://github.com/UPTPC/olimpiadas-2026-alfa',
      githubUsername: '@anadev',
      displayName: 'Ana "Dev" Pérez',
      protocol: 'https',
    });
    assert.equal(httpsGuide.hasRepo, true);
    assert.equal(httpsGuide.cloneUrl, 'https://github.com/UPTPC/olimpiadas-2026-alfa.git');
    assert.equal(httpsGuide.invitationsUrl, 'https://github.com/UPTPC/olimpiadas-2026-alfa/invitations');
    assert.ok(httpsGuide.cloneCommands.includes('git clone https://github.com/UPTPC/olimpiadas-2026-alfa.git'));
    assert.ok(httpsGuide.cloneCommands.includes('cd olimpiadas-2026-alfa'));
    assert.ok(httpsGuide.firstTimeConfigCommands.includes('git config --global user.name "Ana Dev Pérez"'));
    assert.ok(httpsGuide.firstTimeConfigCommands.includes('anadev@users.noreply.github.com'));
    assert.ok(httpsGuide.saveAndPushCommands.includes('(anadev)'));

    const sshGuide = buildPersonalizedGitGuide({
      repoSlug: 'olimpiadas-2026-alfa',
      githubUsername: 'anadev',
      protocol: 'ssh',
    });
    assert.equal(sshGuide.cloneUrl, 'git@github.com:UPTPC/olimpiadas-2026-alfa.git');
    assert.ok(sshGuide.cloneCommands.includes('git clone git@github.com:UPTPC/olimpiadas-2026-alfa.git'));

    const fallbackGuide = buildPersonalizedGitGuide({
      githubUsername: 'nuevo-user',
      displayName: 'Usuario Nuevo',
    });
    assert.equal(fallbackGuide.hasRepo, false);
    assert.equal(fallbackGuide.repoSlug, '<tu-repo>');
    assert.ok(fallbackGuide.cloneCommands.includes('https://github.com/UPTPC/<tu-repo>.git'));
    assert.ok(fallbackGuide.firstTimeConfigCommands.includes('nuevo-user@users.noreply.github.com'));
  });

  it('suggests next year edition cleanly when duplicating (2026 -> 2027)', () => {
    const next = suggestNextEdition({
      name: 'Olimpiada de Software 2026',
      slug: 'olimpiada-software-2026',
      githubTopic: 'olimpiada-2026',
    });
    assert.equal(next.name, 'Olimpiada de Software 2027');
    assert.equal(next.slug, 'olimpiada-software-2027');
    assert.equal(next.githubTopic, 'olimpiada-2027');
  });

  it('provides at least 20 valid rubric preset criteria covering AI, good practices, docs & structures', () => {
    assert.ok(RUBRIC_PRESET_CRITERIA.length >= 20);
    const titles = new Set<string>();
    for (const item of RUBRIC_PRESET_CRITERIA) {
      assert.ok(item.group.trim().length > 0);
      assert.ok(item.title.trim().length > 0 && item.title.length <= 120);
      assert.ok(item.description.trim().length > 0 && item.description.length <= 500);
      assert.equal(titles.has(item.title), false, `Criterio duplicado: ${item.title}`);
      titles.add(item.title);
    }
    assert.ok(RUBRIC_PRESET_CRITERIA.some((c) => /IA/i.test(c.title)));
    assert.ok(RUBRIC_PRESET_CRITERIA.some((c) => /estructura/i.test(c.title)));
    assert.ok(RUBRIC_PRESET_CRITERIA.some((c) => /documentaci|readme/i.test(c.title)));
    assert.ok(RUBRIC_PRESET_CRITERIA.some((c) => /buenas prácticas/i.test(c.title)));
  });

  it('builds GitHub About (<= 350 chars) always containing production, members, and tutor without cédulas', () => {
    assert.equal(stripCedulaFromPersonName('MARIA GOMEZ C.I.: V-8765432'), 'MARIA GOMEZ');
    assert.equal(stripCedulaFromPersonName('JUAN PEREZ (V-12345678)'), 'JUAN PEREZ');

    const standardAbout = buildInstitutionalAboutDescription({
      projectName: 'Sistema de Control Inventario',
      authors: [{ name: 'JUAN PEREZ' }, { name: 'ANA LOPEZ C.I.: V-22334455' }],
      tutorMetodologico: 'MARIA GOMEZ C.I.: V-8765432',
      tutorEmpresarial: 'NO APLICA',
      projectDescription: 'Automatización de almacén para empresa portuaria con alertas en tiempo real.',
    });
    assert.ok(standardAbout.length <= 350);
    assert.ok(standardAbout.includes('Producción: Sistema de Control Inventario'));
    assert.ok(standardAbout.includes('Integrantes: JUAN PEREZ, ANA LOPEZ'));
    assert.ok(standardAbout.includes('Tutor: MARIA GOMEZ'));
    assert.ok(!standardAbout.includes('8765432'));
    assert.ok(!standardAbout.includes('22334455'));
    assert.ok(!standardAbout.includes('NO APLICA'));

    const longDescAbout = buildInstitutionalAboutDescription({
      projectName: 'Plataforma Sociotecnológica de Trazabilidad Agrícola',
      authors: [{ name: 'CARLOS MENDOZA' }],
      tutorMetodologico: 'PEDRO RUIZ C.I.: V-5555555',
      tutorEmpresarial: 'LAURA VERA C.I.: E-8888888',
      projectDescription: 'A'.repeat(1200),
    });
    assert.ok(longDescAbout.length <= 350);
    assert.ok(longDescAbout.includes('Plataforma Sociotecnológica'));
    assert.ok(longDescAbout.includes('Integrante: CARLOS MENDOZA'));
    assert.ok(longDescAbout.includes('Tutores: PEDRO RUIZ, LAURA VERA'));

    const extremeTeamAbout = buildInstitutionalAboutDescription({
      projectName: 'Sistema Automatizado Multiempresa de Gestión Portuaria y Aduanal UPTPC',
      authors: Array.from({ length: 8 }, (_, idx) => ({
        name: `NOMBRE LARGO ESTUDIANTE${idx + 1} SEGUNDO APELLIDO${idx + 1}`,
      })),
      tutorMetodologico: 'PROFESOR UNIVERSITARIO METODOLOGICO EXTENSO C.I.: V-9999999',
      tutorEmpresarial: 'INGENIERO SUPERVISOR EMPRESARIAL PRINCIPAL C.I.: V-7777777',
      projectDescription: 'Detalle extenso que no debe desplazar producción, integrantes ni tutores.',
    });
    assert.ok(extremeTeamAbout.length <= 350, `Expected <=350 got ${extremeTeamAbout.length}`);
    assert.ok(extremeTeamAbout.startsWith('Producción: '));
    assert.ok(extremeTeamAbout.includes(' | Integrantes: '));
    assert.ok(extremeTeamAbout.includes(' | Tutores: '));

    const searchTopics = buildInstitutionalSearchTopics({
      programa: 'PNF en Informática',
      rol: 'Estudiante',
      tipoTitulo: 'Ingeniería',
      areas: ['Sistemas y Software', 'Automatización y Control'],
      projectName: 'Control Inventario Portuario',
      authors: [{ name: 'JUAN PEREZ' }, { name: 'ANA LOPEZ' }],
      tutorMetodologico: 'MARIA GOMEZ C.I.: V-8765432',
      tutorEmpresarial: 'NO APLICA',
    });
    assert.ok(searchTopics.length <= 20);
    assert.ok(searchTopics.includes('institucional'));
    assert.ok(searchTopics.includes('control-inventario-portuario'));
    assert.ok(searchTopics.includes('juan-perez'));
    assert.ok(searchTopics.includes('ana-lopez'));
    assert.ok(searchTopics.includes('maria-gomez'));
  });
});

describe('Crypto & signed session tokens', () => {
  it('hashes and verifies passwords with scrypt', async () => {
    const hash = await hashPassword('CYT01012023');
    assert.ok(hash.startsWith('scrypt$'));
    assert.equal(await verifyPassword('CYT01012023', hash), true);
    assert.equal(await verifyPassword('wrongpass', hash), false);
  });

  it('signs and rejects tampered session tokens', () => {
    const secret = 'test-secret-123';
    const token = signSessionToken(
      { id: 1, username: 'CIENCIA_TECNOLOGIA', role: 'SUPER_ADMIN', displayName: 'CyT' },
      secret,
      60
    );
    const verified = verifySessionToken(token, secret);
    assert.ok(verified);
    assert.equal(verified.username, 'CIENCIA_TECNOLOGIA');

    const tampered = `${token.slice(0, -2)}xx`;
    assert.equal(verifySessionToken(tampered, secret), null);
  });

  it('verifies GitHub webhook HMAC signature', () => {
    const body = '{"zen":"test"}';
    const secret = 'wh-secret';
    assert.equal(verifyGitHubWebhookSignature(body, 'sha256=invalid', secret), false);
  });
});

describe('API router integration (in-memory libSQL)', () => {
  const memClient = createClient({ url: 'file::memory:' });
  let superCookie = '';
  let evalCookie = '';
  let olympiadId = 0;
  let rubricId = 0;
  let teamId = 0;

  before(() => {
    setDbClientForTests(memClient);
  });

  after(() => {
    setDbClientForTests(null);
  });

  it('seeds SUPER_ADMIN CIENCIA_TECNOLOGIA and logs in with HttpOnly cookie', async () => {
    const loginRes = await routeRequest({
      method: 'POST',
      route: '/auth/login',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ username: 'CIENCIA_TECNOLOGIA', password: 'CYT01012023' }),
      isHttps: false,
    });

    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers['Set-Cookie'];
    assert.ok(setCookie && setCookie.includes('HttpOnly'));
    superCookie = setCookie.split(';')[0] || '';
  });

  it('allows SUPER_ADMIN to create olympiad, rubric, and EVALUADOR account', async () => {
    const olyRes = await routeRequest({
      method: 'POST',
      route: '/olympiads',
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        name: 'Olimpiada Prueba 2026',
        slug: 'olimpiada-2026',
        githubTopic: 'olimpiada-2026',
        status: 'ACTIVE',
      }),
      isHttps: false,
    });
    assert.equal(olyRes.status, 201);
    olympiadId = (olyRes.body as { data: { olympiad: { id: number } } }).data.olympiad.id;

    const rubRes = await routeRequest({
      method: 'POST',
      route: '/rubrics',
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({ olympiadId, title: 'Arquitectura', maxPoints: 50, sortOrder: 1 }),
      isHttps: false,
    });
    assert.equal(rubRes.status, 201);
    rubricId = (rubRes.body as { data: { rubric: { id: number } } }).data.rubric.id;

    const evalCreate = await routeRequest({
      method: 'POST',
      route: '/users',
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        username: 'EVAL_01',
        displayName: 'Evaluador 01',
        role: 'EVALUADOR',
        password: 'password123',
      }),
      isHttps: false,
    });
    assert.equal(evalCreate.status, 201);

    const evalLogin = await routeRequest({
      method: 'POST',
      route: '/auth/login',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ username: 'EVAL_01', password: 'password123' }),
      isHttps: false,
    });
    assert.equal(evalLogin.status, 200);
    evalCookie = (evalLogin.headers['Set-Cookie'] || '').split(';')[0] || '';
  });

  it('prevents EVALUADOR from creating users or rubrics, allows bonus scoring, and computes leaderboard', async () => {
    const forbiddenUser = await routeRequest({
      method: 'POST',
      route: '/users',
      query: {},
      headers: { cookie: evalCookie },
      rawBody: JSON.stringify({ username: 'X', displayName: 'X', role: 'ADMIN', password: 'password123' }),
      isHttps: false,
    });
    assert.equal(forbiddenUser.status, 403);

    // Insert team directly for local DB test without live GitHub call (with 2 members: juandev active, inactivedev 0 commits)
    const ins = await memClient.execute({
      sql: `INSERT INTO olympiad_teams
              (olympiad_id, project_name, team_name, team_slug, github_repo, github_url, members_json, description)
            VALUES (?, 'Proyecto Alpha', 'Alpha', 'alpha', 'olimpiada-2026-alpha', 'https://github.com/UPTPC/olimpiada-2026-alpha', ?, 'Desc')`,
      args: [
        olympiadId,
        JSON.stringify([
          { name: 'Juan', github: 'juandev' },
          { name: 'Inactivo', github: 'inactivedev' },
        ]),
      ],
    });
    teamId = Number(ins.lastInsertRowid);

    // SUPER_ADMIN scores rubric (40/50)
    const rubScoreRes = await routeRequest({
      method: 'PUT',
      route: `/teams/${teamId}/rubric-scores`,
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({ scores: [{ rubricId, score: 40 }] }),
      isHttps: false,
    });
    assert.equal(rubScoreRes.status, 200);

    // EVALUADOR assigns manual bonus (+8.5)
    const bonusRes = await routeRequest({
      method: 'PATCH',
      route: `/teams/${teamId}/bonus`,
      query: {},
      headers: { cookie: evalCookie },
      rawBody: JSON.stringify({ manualBonusScore: 8.5, evaluatorNotes: 'Excelente documentación' }),
      isHttps: false,
    });
    assert.equal(bonusRes.status, 200);

    // Record idempotent activity & webhook push
    await insertActivityLogIdempotent(memClient, {
      teamId,
      githubUsername: 'juandev',
      activityType: 'COMMIT',
      refName: 'main',
      summary: 'feat: módulo principal',
      externalId: 'sha-1',
    });
    await insertActivityLogIdempotent(memClient, {
      teamId,
      githubUsername: 'juandev',
      activityType: 'COMMIT',
      refName: 'main',
      summary: 'feat: módulo principal',
      externalId: 'sha-1',
    });

    const webhookRes = await routeRequest({
      method: 'POST',
      route: '/github-webhook',
      query: {},
      headers: { 'x-github-event': 'push' },
      rawBody: JSON.stringify({
        ref: 'refs/heads/avance',
        created: true,
        repository: { name: 'olimpiada-2026-alpha' },
        sender: { login: 'juandev' },
        commits: [{ id: 'sha-2', message: 'Merge pull request #1', author: { username: 'juandev' } }],
      }),
      isHttps: false,
    });
    assert.equal(webhookRes.status, 200);

    // Simulate branch update and deleted branch event via webhook
    const updPushRes = await routeRequest({
      method: 'POST',
      route: '/github-webhook',
      query: {},
      headers: { 'x-github-event': 'push' },
      rawBody: JSON.stringify({
        ref: 'refs/heads/avance',
        after: 'sha-3',
        repository: { name: 'olimpiada-2026-alpha' },
        sender: { login: 'mariadev' },
        commits: [{ id: 'sha-3', message: 'feat: endpoint avances', author: { username: 'mariadev' } }],
      }),
      isHttps: false,
    });
    assert.equal(updPushRes.status, 200);

    const delBranchRes = await routeRequest({
      method: 'POST',
      route: '/github-webhook',
      query: {},
      headers: { 'x-github-event': 'delete' },
      rawBody: JSON.stringify({
        ref: 'rama-vieja',
        ref_type: 'branch',
        repository: { name: 'olimpiada-2026-alpha' },
        sender: { login: 'juandev' },
      }),
      isHttps: false,
    });
    assert.equal(delBranchRes.status, 200);

    const progressRes = await routeRequest({
      method: 'GET',
      route: '/progress',
      query: { olympiadId: String(olympiadId), teamId: String(teamId) },
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(progressRes.status, 200);
    const progressData = (
      progressRes.body as {
        data: {
          userSummaries: Array<{ githubUsername: string; commits: number; branches: number; merges: number; sharePercent: number }>;
          branchInsights: Array<{ refName: string; status: string; isMostActive: boolean }>;
          teamSummaries: Array<{ teamId: number; teamName: string; totalCommits: number; totalMerges: number; activeBranches: number; deletedBranches: number; mostActiveBranch: string | null }>;
          totals: { totalCommits: number; totalMerges: number; activeBranches: number; deletedBranches: number; mostActiveBranch: string | null };
        };
      }
    ).data;
    const juan = progressData.userSummaries.find((u) => u.githubUsername === 'juandev');
    const maria = progressData.userSummaries.find((u) => u.githubUsername === 'mariadev');
    const inactive = progressData.userSummaries.find((u) => u.githubUsername === 'inactivedev');
    assert.equal(juan?.commits, 1);
    assert.equal(juan?.branches, 2); // 1 CREATED (avance) + 1 DELETED (rama-vieja)
    assert.equal(juan?.merges, 1);
    assert.equal(maria?.commits, 1);
    assert.equal(inactive?.commits, 0);
    assert.equal(progressData.totals.mostActiveBranch, 'avance');
    assert.equal(progressData.totals.deletedBranches, 1);
    assert.equal(progressData.teamSummaries.length, 1);
    assert.equal(progressData.teamSummaries[0]?.teamName, 'Alpha');
    assert.equal(progressData.teamSummaries[0]?.mostActiveBranch, 'avance');
    assert.ok(progressData.branchInsights.some((b) => b.refName === 'rama-vieja' && b.status === 'DELETED'));

    // Second team in same olympiad to verify SUPER_ADMIN sees all repos while participant only sees their own team
    const betaIns = await memClient.execute({
      sql: `INSERT INTO olympiad_teams (olympiad_id, project_name, team_name, team_slug, github_repo, github_url, members_json)
            VALUES (?, 'Sistema Beta', 'Beta', 'beta', 'olimpiada-2026-beta', 'https://github.com/UPTPC/olimpiada-2026-beta', ?)`,
      args: [
        olympiadId,
        JSON.stringify([{ name: 'Carlos', github: 'carlosdev' }]),
      ],
    });
    const betaTeamId = Number(betaIns.lastInsertRowid);
    const participantCookie = buildParticipantCookie(
      {
        githubUsername: 'juandev',
        displayName: 'Juan',
        avatarUrl: '',
        authMode: 'github_oauth',
      },
      false
    ).split(';')[0]!;

    const ownTeamRes = await routeRequest({
      method: 'GET',
      route: '/progress',
      query: { olympiadId: String(olympiadId), teamId: String(teamId) },
      headers: { cookie: participantCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(ownTeamRes.status, 200);

    const otherTeamBlockedRes = await routeRequest({
      method: 'GET',
      route: '/progress',
      query: { olympiadId: String(olympiadId), teamId: String(betaTeamId) },
      headers: { cookie: participantCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(otherTeamBlockedRes.status, 403);

    const adminOtherTeamRes = await routeRequest({
      method: 'GET',
      route: '/progress',
      query: { olympiadId: String(olympiadId), teamId: String(betaTeamId) },
      headers: { cookie: superCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(adminOtherTeamRes.status, 200);
    await memClient.execute({ sql: 'DELETE FROM olympiad_teams WHERE id = ?', args: [betaTeamId] });

    const boardRes = await routeRequest({
      method: 'GET',
      route: '/teams',
      query: { olympiadId: String(olympiadId) },
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(boardRes.status, 200);
    const teams = (boardRes.body as { data: { teams: Array<{ totalScore: number; rubricScore: number; manualBonusScore: number }> } }).data.teams;
    assert.equal(teams[0]?.rubricScore, 40);
    assert.equal(teams[0]?.manualBonusScore, 8.5);
    assert.equal(teams[0]?.totalScore, 48.5);
  });

  it('enforces ADMIN boundaries, main freeze, and blocks deactivated users', async () => {
    // Create ADMIN
    const adminCreate = await routeRequest({
      method: 'POST',
      route: '/users',
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        username: 'ADMIN_01',
        displayName: 'Admin 01',
        role: 'ADMIN',
        password: 'adminpassword',
      }),
      isHttps: false,
    });
    assert.equal(adminCreate.status, 201);
    const adminId = (adminCreate.body as { data: { user: { id: number } } }).data.user.id;

    const adminLogin = await routeRequest({
      method: 'POST',
      route: '/auth/login',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ username: 'ADMIN_01', password: 'adminpassword' }),
      isHttps: false,
    });
    assert.equal(adminLogin.status, 200);
    const adminCookie = (adminLogin.headers['Set-Cookie'] || '').split(';')[0] || '';

    // ADMIN cannot create users or alter CIENCIA_TECNOLOGIA
    const adminUsersForbidden = await routeRequest({
      method: 'GET',
      route: '/users',
      query: {},
      headers: { cookie: adminCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(adminUsersForbidden.status, 403);

    // SUPER_ADMIN cannot alter root CIENCIA_TECNOLOGIA (id=1)
    const rootProtected = await routeRequest({
      method: 'PATCH',
      route: '/users/1',
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({ isActive: false }),
      isHttps: false,
    });
    assert.equal(rootProtected.status, 403);

    // ADMIN can update readmeTemplate, maxMembers and maxReposPerCaptain, while status stays ACTIVE even if sent
    const tplRes = await routeRequest({
      method: 'PATCH',
      route: `/olympiads/${olympiadId}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({
        readmeTemplate: '# Nombre del Proyecto\n{{NOMBRE_PROYECTO}}\n# Nombre del Equipo\n{{NOMBRE_EQUIPO}}\n# Integrantes\n- {{INTEGRANTE_1}}\n- {{INTEGRANTE_2}}',
        maxMembers: 6,
        maxReposPerCaptain: 2,
        status: 'CLOSED',
      }),
      isHttps: false,
    });
    assert.equal(tplRes.status, 200);
    const updatedOly = (
      tplRes.body as {
        data: { olympiad: { status: string; readmeTemplate: string; maxMembers: number; maxReposPerCaptain: number } };
      }
    ).data.olympiad;
    assert.equal(updatedOly.status, 'ACTIVE');
    assert.equal(updatedOly.maxMembers, 6);
    assert.equal(updatedOly.maxReposPerCaptain, 2);
    assert.ok(updatedOly.readmeTemplate.includes('{{NOMBRE_PROYECTO}}'));
    assert.ok(updatedOly.readmeTemplate.includes('- {{INTEGRANTE_6}}'));

    // Reject out-of-range maxMembers / maxReposPerCaptain and restore defaults
    const invalidMembersRes = await routeRequest({
      method: 'PATCH',
      route: `/olympiads/${olympiadId}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ maxMembers: 21 }),
      isHttps: false,
    });
    assert.equal(invalidMembersRes.status, 400);

    const invalidCapRes = await routeRequest({
      method: 'PATCH',
      route: `/olympiads/${olympiadId}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ maxReposPerCaptain: 0 }),
      isHttps: false,
    });
    assert.equal(invalidCapRes.status, 400);

    const restoreCapRes = await routeRequest({
      method: 'PATCH',
      route: `/olympiads/${olympiadId}`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ maxMembers: 4, maxReposPerCaptain: 1 }),
      isHttps: false,
    });
    assert.equal(restoreCapRes.status, 200);

    // ADMIN can freeze main
    const freezeRes = await routeRequest({
      method: 'PATCH',
      route: `/teams/${teamId}/freeze`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ freeze: true }),
      isHttps: false,
    });
    assert.equal(freezeRes.status, 200);
    assert.equal((freezeRes.body as { data: { team: { mainFrozen: boolean } } }).data.team.mainFrozen, true);

    // Deactivating ADMIN immediately invalidates session cookie
    const deactivateRes = await routeRequest({
      method: 'PATCH',
      route: `/users/${adminId}`,
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({ isActive: false }),
      isHttps: false,
    });
    assert.equal(deactivateRes.status, 200);

    const afterDeactivate = await routeRequest({
      method: 'PATCH',
      route: `/teams/${teamId}/freeze`,
      query: {},
      headers: { cookie: adminCookie },
      rawBody: JSON.stringify({ freeze: false }),
      isHttps: false,
    });
    assert.equal(afterDeactivate.status, 401);
  });

  it('supports olympiad categorization and intuitive duplication with rubrics (2026 -> 2027)', async () => {
    const dupRes = await routeRequest({
      method: 'POST',
      route: `/olympiads/${olympiadId}/duplicate`,
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        name: 'Olimpiada Prueba 2027',
        slug: 'olimpiada-2027',
        githubTopic: 'olimpiada-2027',
        category: 'Entrenamiento de Inteligencia Artificial',
        maxMembers: 6,
        status: 'DRAFT',
        copyRubrics: true,
      }),
      isHttps: false,
    });
    assert.equal(dupRes.status, 201);
    const dupData = dupRes.body as {
      data: {
        olympiad: { id: number; category: string; maxMembers: number; status: string };
        copiedRubricsCount: number;
      };
    };
    assert.equal(dupData.data.olympiad.category, 'Entrenamiento de Inteligencia Artificial');
    assert.equal(dupData.data.olympiad.maxMembers, 6);
    assert.equal(dupData.data.olympiad.status, 'DRAFT');
    assert.equal(dupData.data.copiedRubricsCount, 1);

    // Check participant cookie & /my-teams matching + /auth/github/status
    const ghStatusRes = await routeRequest({
      method: 'GET',
      route: '/auth/github/status',
      query: {},
      headers: {},
      rawBody: '',
      isHttps: false,
    });
    assert.equal(ghStatusRes.status, 200);

    const dupId = dupData.data.olympiad.id;

    // SUPER_ADMIN can edit & delete team, delete user, change own password, and delete olympiad
    const editTeamRes = await routeRequest({
      method: 'PATCH',
      route: `/teams/${teamId}`,
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({ projectName: 'Proyecto Alpha v2', teamName: 'Alpha v2' }),
      isHttps: false,
    });
    assert.equal(editTeamRes.status, 200);
    assert.equal(
      (editTeamRes.body as { data: { team: { projectName: string } } }).data.team.projectName,
      'Proyecto Alpha v2'
    );

    const changePwRes = await routeRequest({
      method: 'PATCH',
      route: '/auth/password',
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({ currentPassword: 'CYT01012023', newPassword: 'nuevaClave123' }),
      isHttps: false,
    });
    assert.equal(changePwRes.status, 200);

    const reLogin = await routeRequest({
      method: 'POST',
      route: '/auth/login',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ username: 'CIENCIA_TECNOLOGIA', password: 'nuevaClave123' }),
      isHttps: false,
    });
    assert.equal(reLogin.status, 200);

    const delTeamRes = await routeRequest({
      method: 'DELETE',
      route: `/teams/${teamId}`,
      query: {},
      headers: { cookie: superCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(delTeamRes.status, 200);

    const delDupOlyRes = await routeRequest({
      method: 'DELETE',
      route: `/olympiads/${dupId}`,
      query: {},
      headers: { cookie: superCookie },
      rawBody: '',
      isHttps: false,
    });
    assert.equal(delDupOlyRes.status, 200);

    // Updating olympiad maxMembers to 10 (with official template) automatically updates readmeTemplate to 10 member placeholders
    const patch10Res = await routeRequest({
      method: 'PATCH',
      route: `/olympiads/${olympiadId}`,
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        maxMembers: 10,
        readmeTemplate: DEFAULT_README_TEMPLATE,
      }),
      isHttps: false,
    });
    assert.equal(patch10Res.status, 200);
    const patchedOly = (
      patch10Res.body as { data: { olympiad: { maxMembers: number; readmeTemplate: string } } }
    ).data.olympiad;
    assert.equal(patchedOly.maxMembers, 10);
    assert.ok(patchedOly.readmeTemplate.includes('- {{INTEGRANTE_10}}'));

    // Creating a new olympiad directly with maxMembers: 8 generates 8 slots automatically
    const create8Res = await routeRequest({
      method: 'POST',
      route: '/olympiads',
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        name: 'Olimpiada Octo 2027',
        slug: 'olimpiada-octo-2027',
        githubTopic: 'octo-2027',
        maxMembers: 8,
        status: 'ACTIVE',
      }),
      isHttps: false,
    });
    assert.equal(create8Res.status, 201);
    const created8 = (
      create8Res.body as { data: { olympiad: { maxMembers: number; readmeTemplate: string } } }
    ).data.olympiad;
    assert.equal(created8.maxMembers, 8);
    assert.ok(created8.readmeTemplate.includes('- {{INTEGRANTE_8}}'));
    assert.ok(!created8.readmeTemplate.includes('{{INTEGRANTE_9}}'));

    // Event description and Cloudflare R2 imageUrl across create, duplicate, update & clear
    const bannerUrl = 'https://pub-test-r2.example.dev/events/expo-2027.png';
    const createRichRes = await routeRequest({
      method: 'POST',
      route: '/olympiads',
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        name: 'Expo Sociotecnológica 2027',
        slug: 'expo-2027',
        githubTopic: 'expo-2027',
        description: 'Competencia anual de prototipos sociotecnológicos UPTPC.',
        imageUrl: bannerUrl,
        maxMembers: 4,
        status: 'ACTIVE',
      }),
      isHttps: false,
    });
    assert.equal(createRichRes.status, 201);
    const richOly = (
      createRichRes.body as {
        data: { olympiad: { id: number; description: string; imageUrl: string | null } };
      }
    ).data.olympiad;
    assert.equal(richOly.description, 'Competencia anual de prototipos sociotecnológicos UPTPC.');
    assert.equal(richOly.imageUrl, bannerUrl);

    // Duplicating preserves description & imageUrl by default
    const dupRichRes = await routeRequest({
      method: 'POST',
      route: `/olympiads/${richOly.id}/duplicate`,
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        name: 'Expo Sociotecnológica 2028',
        slug: 'expo-2028',
        githubTopic: 'expo-2028',
      }),
      isHttps: false,
    });
    assert.equal(dupRichRes.status, 201);
    const dupRich = (
      dupRichRes.body as {
        data: { olympiad: { description: string; imageUrl: string | null } };
      }
    ).data.olympiad;
    assert.equal(dupRich.description, 'Competencia anual de prototipos sociotecnológicos UPTPC.');
    assert.equal(dupRich.imageUrl, bannerUrl);

    // Reject javascript: image URLs and allow clearing imageUrl to null
    const badImgPatch = await routeRequest({
      method: 'PATCH',
      route: `/olympiads/${richOly.id}`,
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({ imageUrl: 'javascript:alert(1)' }),
      isHttps: false,
    });
    assert.equal(badImgPatch.status, 400);

    const clearImgPatch = await routeRequest({
      method: 'PATCH',
      route: `/olympiads/${richOly.id}`,
      query: {},
      headers: { cookie: superCookie },
      rawBody: JSON.stringify({
        description: 'Descripción actualizada del evento',
        imageUrl: null,
      }),
      isHttps: false,
    });
    assert.equal(clearImgPatch.status, 200);
    const clearedOly = (
      clearImgPatch.body as {
        data: { olympiad: { description: string; imageUrl: string | null } };
      }
    ).data.olympiad;
    assert.equal(clearedOly.description, 'Descripción actualizada del evento');
    assert.equal(clearedOly.imageUrl, null);

    // Upload endpoint rejects unauthenticated requests
    const unauthUploadRes = await routeRequest({
      method: 'POST',
      route: '/uploads/olympiad-image',
      query: {},
      headers: {},
      rawBody: JSON.stringify({ base64Data: 'AAAA' }),
      isHttps: false,
    });
    assert.equal(unauthUploadRes.status, 401);
  });
});

describe('Cloudflare R2 image validation & AWS SigV4 signing', () => {
  it('validates PNG magic bytes and rejects non-image payloads', () => {
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    const validated = validateImageUploadPayload({
      base64Data: `data:image/png;base64,${validPng.toString('base64')}`,
    });
    assert.equal(validated.contentType, 'image/png');
    assert.equal(validated.extension, 'png');
    assert.equal(validated.buffer.length, validPng.length);

    assert.throws(
      () =>
        validateImageUploadPayload({
          base64Data: Buffer.from('NOT_A_REAL_PNG_FILE_CONTENT').toString('base64'),
          contentType: 'image/png',
        }),
      /PNG, JPG, WEBP o GIF/
    );

    assert.throws(
      () =>
        validateImageUploadPayload({
          base64Data: Buffer.from('svg-disallowed-payload').toString('base64'),
          contentType: 'image/svg+xml',
        }),
      /Formato de imagen no soportado/
    );
  });

  it('signs R2 S3 PutObject requests with AWS4-HMAC-SHA256', () => {
    const key = buildOlympiadImageKey('Olimpiada UPTPC 2026!', 'webp');
    assert.match(key, /^events\/olimpiada-uptpc-2026-\d+-[a-f0-9]{8}\.webp$/);

    const signed = signS3PutRequest({
      config: {
        accountId: '0123456789abcdef0123456789abcdef',
        endpoint: 'https://0123456789abcdef0123456789abcdef.r2.cloudflarestorage.com',
        bucketName: 'olimpiadas',
        publicUrl: 'https://pub-test-r2.example.dev',
        accessKeyId: 'test-r2-access-key',
        secretAccessKey: 'test-secret-key',
        token: undefined,
      },
      objectKey: 'events/banner.webp',
      body: Buffer.from('RIFF1234WEBP'),
      contentType: 'image/webp',
      now: new Date('2026-11-29T12:00:00.000Z'),
    });

    assert.equal(
      signed.url,
      'https://0123456789abcdef0123456789abcdef.r2.cloudflarestorage.com/olimpiadas/events/banner.webp'
    );
    assert.equal(signed.headers['x-amz-date'], '20261129T120000Z');
    assert.match(
      signed.headers.Authorization,
      /^AWS4-HMAC-SHA256 Credential=test-r2-access-key\/20261129\/auto\/s3\/aws4_request, SignedHeaders=cache-control;content-type;host;x-amz-content-sha256;x-amz-date, Signature=[a-f0-9]{64}$/
    );
  });

  it('serves Git cheatsheet PDF inline and as attachment from /resources/git-cheatsheet', async () => {
    const originalFetch = globalThis.fetch;
    const samplePdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
    let requestedUrl = '';
    globalThis.fetch = (async (input: string | URL | Request) => {
      requestedUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      return new Response(samplePdf, {
        status: 200,
        headers: { 'Content-Type': 'application/pdf' },
      });
    }) as typeof fetch;

    try {
      const inlineRes = await routeRequest({
        method: 'GET',
        route: '/resources/git-cheatsheet',
        query: {},
        headers: {},
        rawBody: '',
        isHttps: false,
      });
      assert.equal(inlineRes.status, 200);
      assert.equal(inlineRes.headers['Content-Type'], 'application/pdf');
      assert.match(inlineRes.headers['Content-Disposition'] ?? '', /^inline;/);
      assert.equal(inlineRes.rawBuffer?.toString('utf8'), samplePdf.toString('utf8'));
      assert.match(requestedUrl, /\/docs\/hoja-referencia-github-git\.pdf$/);

      const dlRes = await routeRequest({
        method: 'GET',
        route: '/resources/git-cheatsheet',
        query: { download: '1' },
        headers: {},
        rawBody: '',
        isHttps: false,
      });
      assert.equal(dlRes.status, 200);
      assert.match(dlRes.headers['Content-Disposition'] ?? '', /^attachment; filename="Hoja-de-Referencia-GitHub-Git\.pdf"/);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('builds institutional repo names, READMEs, encrypts OAuth tokens & handles /institutional/repos', async () => {
    const repoSlug = buildInstitutionalRepoName('Juan_Perez', 'Sistema de Control de Inventario UPTPC!');
    assert.equal(repoSlug, 'juan-perez-sistema-de-control-de-inventario-uptpc');
    assert.ok(repoSlug.length <= 80);

    const instReadme = renderInstitutionalReadme({
      projectName: 'Sistema Inventario',
      projectDescription: 'Automatización de inventario de materia prima.',
      repoName: repoSlug,
      repoUrl: `https://github.com/UPTPC/${repoSlug}`,
      githubUsername: 'Juan_Perez',
      rol: 'Estudiante',
      programa: 'PNF en Informática',
      tipoTitulo: 'Ingeniería',
      areas: ['Sistemas y Software', 'Inteligencia Artificial'],
      authorsFormatted: ['JUAN PEREZ (V-12345678)'],
      tutorMetodologico: 'MARIA LOPEZ (V-9876543)',
      tutorEmpresarial: 'NO APLICA',
    });
    assert.ok(instReadme.includes('GNU GPL v3.0'));
    assert.ok(instReadme.includes('PNF en Informática'));
    assert.ok(instReadme.includes('JUAN PEREZ (V-12345678)'));

    const cipher = encryptSecretText('gho_test_secret_token_123', 'my-secret-key');
    assert.ok(!cipher.includes('gho_test_secret_token_123'));
    assert.equal(decryptSecretText(cipher, 'my-secret-key'), 'gho_test_secret_token_123');
    assert.equal(decryptSecretText(cipher, 'wrong-key'), null);

    const cookieHeader = buildParticipantCookie(
      {
        githubUsername: 'jperez',
        displayName: 'Juan Perez',
        avatarUrl: '',
        authMode: 'github_oauth',
        hasRepoWriteScope: true,
        oauthToken: 'gho_demo_write_token',
      },
      false
    ).split(';')[0]!;

    const parsedSession = resolveParticipantSession(cookieHeader);
    assert.equal(parsedSession?.githubUsername, 'jperez');
    assert.equal(parsedSession?.hasRepoWriteScope, true);
    assert.equal(resolveParticipantOAuthToken(cookieHeader), 'gho_demo_write_token');

    // Test OAuth login preserves ?next=/ and public_repo scope cleanly
    const prevId = process.env.GITHUB_CLIENT_ID;
    const prevSec = process.env.GITHUB_CLIENT_SECRET;
    const prevGhToken = process.env.GITHUB_TOKEN;
    process.env.GITHUB_CLIENT_ID = 'client-id-demo';
    process.env.GITHUB_CLIENT_SECRET = 'client-sec-demo';
    process.env.GITHUB_TOKEN = 'ghp_org_pat_demo';

    const memClient = createClient({ url: 'file::memory:' });
    setDbClientForTests(memClient);
    const originalFetch = globalThis.fetch;

    try {
      const loginRedirect = await routeRequest({
        method: 'GET',
        route: '/auth/github/login',
        query: { next: '/', scope: 'public_repo' },
        headers: {},
        rawBody: '',
        isHttps: false,
        origin: 'https://repositorio.uptpc.edu.ve',
      });
      assert.equal(loginRedirect.status, 302);
      assert.ok(loginRedirect.redirectLocation?.includes('public_repo'));

      // Block 403 when session lacks public_repo
      const readOnlyCookie = buildParticipantCookie(
        {
          githubUsername: 'jperez',
          displayName: 'Juan Perez',
          avatarUrl: '',
          authMode: 'github_oauth',
          hasRepoWriteScope: false,
        },
        false
      ).split(';')[0]!;

      const forbiddenRes = await routeRequest({
        method: 'POST',
        route: '/institutional/repos/create',
        query: {},
        headers: { cookie: readOnlyCookie },
        rawBody: JSON.stringify({}),
        isHttps: false,
      });
      assert.equal(forbiddenRes.status, 403);

      // Mock GitHub REST API calls for institutional repo creation, edicion branch & Ruleset protection
      let seenLicense = '';
      const seenDescriptions: string[] = [];
      const seenTopics: string[][] = [];
      const createdBranches: string[] = [];
      const createdRulesets: Array<{ repo: string; name?: string; rules: string[]; includes: string[] }> = [];

      globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        const method = init?.method || 'GET';

        if (url === 'https://github.com/login/oauth/access_token' && method === 'POST') {
          return new Response(
            JSON.stringify({ access_token: 'gho_lista_oauth_token', scope: 'read:user public_repo' }),
            { status: 200 }
          );
        }
        if (url === 'https://api.github.com/user' && method === 'GET') {
          return new Response(
            JSON.stringify({ login: 'listadev', name: 'Lista Dev', avatar_url: '' }),
            { status: 200, headers: { 'x-oauth-scopes': 'read:user, public_repo' } }
          );
        }
        if (/\/repos\/UPTPC\/[^/]+$/.test(url) && method === 'GET') {
          return new Response('', { status: 404 });
        }
        if (url.endsWith('/orgs/UPTPC/repos') && method === 'POST') {
          const bodyObj = JSON.parse(String(init?.body || '{}')) as {
            name?: string;
            description?: string;
            license_template?: string;
          };
          seenLicense = bodyObj.license_template || '';
          seenDescriptions.push(bodyObj.description || '');
          const repo = bodyObj.name || 'repo-demo';
          return new Response(
            JSON.stringify({
              name: repo,
              html_url: `https://github.com/UPTPC/${repo}`,
            }),
            { status: 201 }
          );
        }
        if (url.includes('/topics') && method === 'PUT') {
          const bodyObj = JSON.parse(String(init?.body || '{}')) as { names?: string[] };
          seenTopics.push(Array.isArray(bodyObj.names) ? bodyObj.names : []);
          return new Response(JSON.stringify({ names: bodyObj.names || [] }), { status: 200 });
        }
        if (url.includes('/contents/README.md') && method === 'GET') {
          return new Response(JSON.stringify({ sha: 'sha-init-readme' }), { status: 200 });
        }
        if (url.includes('/contents/README.md') && method === 'PUT') {
          return new Response(JSON.stringify({ content: {} }), { status: 200 });
        }
        if (url.includes('/collaborators/') && method === 'PUT') {
          return new Response('', { status: 201 });
        }
        if (url.includes('/user/repository_invitations') && method === 'GET') {
          return new Response(
            JSON.stringify([
              { id: 777, repository: { full_name: 'UPTPC/jperez-control-inventario' } },
              { id: 778, repository: { full_name: 'UPTPC/jperez-guia-docente' } },
            ]),
            { status: 200 }
          );
        }
        if (/\/user\/repository_invitations\/\d+$/.test(url) && method === 'PATCH') {
          return new Response(null, { status: 204 });
        }
        if (url.endsWith('/git/ref/heads/main') && method === 'GET') {
          return new Response(JSON.stringify({ object: { sha: 'sha-main-head-123' } }), { status: 200 });
        }
        if (url.endsWith('/git/refs') && method === 'POST') {
          const bodyObj = JSON.parse(String(init?.body || '{}')) as { ref?: string; sha?: string };
          if (bodyObj.ref) createdBranches.push(`${url}:${bodyObj.ref}:${bodyObj.sha}`);
          return new Response(JSON.stringify({ ref: bodyObj.ref }), { status: 201 });
        }
        if (url.includes('/rulesets') && method === 'GET') {
          return new Response(JSON.stringify([]), { status: 200 });
        }
        if (url.endsWith('/rulesets') && method === 'POST') {
          const repoMatch = url.match(/\/repos\/UPTPC\/([^/]+)\/rulesets$/);
          const bodyObj = JSON.parse(String(init?.body || '{}')) as {
            name?: string;
            conditions?: { ref_name?: { include?: string[] } };
            rules?: Array<{ type: string }>;
          };
          createdRulesets.push({
            repo: repoMatch?.[1] || '',
            name: bodyObj.name,
            rules: (bodyObj.rules || []).map((r) => r.type),
            includes: bodyObj.conditions?.ref_name?.include || [],
          });
          return new Response(JSON.stringify({ id: 99, name: bodyObj.name }), { status: 201 });
        }
        return new Response('Unhandled mock URL: ' + url, { status: 500 });
      }) as typeof fetch;

      // Verify OAuth login + callback from /lista modal returns to /lista?oauth=ok with public_repo
      const listaLogin = await routeRequest({
        method: 'GET',
        route: '/auth/github/login',
        query: { next: '/lista', scope: 'public_repo' },
        headers: {},
        rawBody: '',
        isHttps: false,
        origin: 'https://repositorio.uptpc.edu.ve',
      });
      assert.equal(listaLogin.status, 302);
      const oauthState = new URL(listaLogin.redirectLocation!).searchParams.get('state') || '';
      assert.ok(oauthState.length > 10);

      const listaCallback = await routeRequest({
        method: 'GET',
        route: '/auth/github/callback',
        query: { code: 'demo-code-lista', state: oauthState },
        headers: {},
        rawBody: '',
        isHttps: false,
        origin: 'https://repositorio.uptpc.edu.ve',
      });
      assert.equal(listaCallback.status, 302);
      assert.equal(listaCallback.redirectLocation, '/lista?oauth=ok');
      const listaSessionCookie = (listaCallback.headers['Set-Cookie'] || '').split(';')[0]!;
      assert.equal(resolveParticipantSession(listaSessionCookie)?.hasRepoWriteScope, true);
      assert.equal(resolveParticipantOAuthToken(listaSessionCookie), 'gho_lista_oauth_token');

      // Case 1: hasInitialFiles = true defers edicion + main Ruleset until PATCH /files completes
      const createInstRes = await routeRequest({
        method: 'POST',
        route: '/institutional/repos/create',
        query: {},
        headers: { cookie: cookieHeader },
        rawBody: JSON.stringify({
          rol: 'Estudiante',
          programa: 'PNF en Informática',
          tipoTitulo: 'Ingeniería',
          areas: ['Sistemas y Software', 'Inteligencia Artificial'],
          authors: [{ name: 'JUAN PEREZ', ciType: 'V', cedula: '12345678' }],
          tutorMetodologico: 'MARIA GOMEZ C.I.: V-8765432',
          tutorEmpresarial: 'NO APLICA',
          projectName: 'Control Inventario',
          projectDescription: 'Sistema institucional de control de inventario para la UPTPC.',
          hasInitialFiles: true,
        }),
        isHttps: false,
      });

      assert.equal(createInstRes.status, 201);
      assert.equal(seenLicense, 'gpl-3.0');
      const createdPayload = (
        createInstRes.body as {
          data: {
            repository: {
              id: number;
              repoName: string;
              licenseKey: string;
              invitationAccepted: boolean;
              mainProtected: boolean;
              editionBranch: string;
            };
            uploadToken: string;
            invitationAccepted: boolean;
            editionBranchCreated: boolean;
            rulesetApplied: boolean;
          };
        }
      ).data;
      assert.equal(createdPayload.repository.repoName, 'jperez-control-inventario');
      assert.equal(createdPayload.repository.licenseKey, 'gpl-3.0');
      assert.equal(createdPayload.invitationAccepted, true);
      assert.equal(createdPayload.uploadToken, 'gho_demo_write_token');
      assert.equal(createdPayload.editionBranchCreated, false);
      assert.equal(createdPayload.rulesetApplied, false);
      assert.equal(createdPayload.repository.mainProtected, false);
      assert.equal(createdRulesets.length, 0);

      // Finalize direct upload -> creates `edicion` branch and protects `main` via Ruleset
      const patchFilesRes = await routeRequest({
        method: 'PATCH',
        route: `/institutional/repos/${createdPayload.repository.id}/files`,
        query: {},
        headers: { cookie: cookieHeader },
        rawBody: JSON.stringify({ filesCount: 6, finalizeProtection: true }),
        isHttps: false,
      });
      assert.equal(patchFilesRes.status, 200);
      const patchData = (
        patchFilesRes.body as {
          data: {
            repository: { mainProtected: boolean; filesCount: number };
            editionBranchCreated: boolean;
            rulesetApplied: boolean;
          };
        }
      ).data;
      assert.equal(patchData.editionBranchCreated, true);
      assert.equal(patchData.rulesetApplied, true);
      assert.equal(patchData.repository.mainProtected, true);
      assert.equal(patchData.repository.filesCount, 6);

      // Case 2: hasInitialFiles = false (any role, e.g. Profesor) applies edicion + Ruleset immediately
      const createNoFilesRes = await routeRequest({
        method: 'POST',
        route: '/institutional/repos/create',
        query: {},
        headers: { cookie: cookieHeader },
        rawBody: JSON.stringify({
          rol: 'Profesor',
          programa: 'PNF en Mecánica',
          areas: ['Automatización y Control'],
          authors: [{ name: 'JUAN PEREZ', ciType: 'V', cedula: '12345678' }],
          projectName: 'Guia Docente',
          projectDescription: 'Material institucional docente sobre automatización de procesos.',
          hasInitialFiles: false,
        }),
        isHttps: false,
      });
      assert.equal(createNoFilesRes.status, 201);
      const noFilesData = (
        createNoFilesRes.body as {
          data: {
            repository: { repoName: string; mainProtected: boolean; rol: string };
            editionBranchCreated: boolean;
            rulesetApplied: boolean;
          };
        }
      ).data;
      assert.equal(noFilesData.repository.repoName, 'jperez-guia-docente');
      assert.equal(noFilesData.repository.rol, 'Profesor');
      assert.equal(noFilesData.editionBranchCreated, true);
      assert.equal(noFilesData.rulesetApplied, true);
      assert.equal(noFilesData.repository.mainProtected, true);

      assert.equal(createdBranches.length, 2);
      assert.ok(createdBranches[0]?.includes('/jperez-control-inventario/git/refs:refs/heads/edicion:'));
      assert.ok(createdBranches[1]?.includes('/jperez-guia-docente/git/refs:refs/heads/edicion:'));
      assert.equal(createdRulesets.length, 2);
      for (const rs of createdRulesets) {
        assert.deepEqual(rs.includes, ['refs/heads/main']);
        assert.deepEqual(rs.rules, ['deletion', 'non_fast_forward', 'pull_request']);
      }

      // Case 3: Olympiad team registration MUST keep `main` open (no rulesets or `edicion` branch)
      await memClient.execute({
        sql: `INSERT INTO olympiads (name, slug, github_topic, category, max_members, readme_template, status)
              VALUES ('Olimpiada Prueba 2026', 'olimpiada-prueba-2026', 'olimpiada-2026', 'Software', 4, '# {{PROJECT_NAME}}', 'ACTIVE')`,
        args: [],
      });
      const regTeamRes = await routeRequest({
        method: 'POST',
        route: '/teams/register',
        query: {},
        headers: {},
        rawBody: JSON.stringify({
          olympiadId: 1,
          projectName: 'Proyecto Olimpiada Libre',
          teamName: 'Equipo Alfa',
          description: 'Participante de olimpiada con rama main abierta.',
          members: [{ name: 'Juan Perez', github: 'jperez' }],
        }),
        isHttps: false,
      });
      assert.equal(regTeamRes.status, 201);
      assert.equal(createdRulesets.length, 2);
      assert.equal(createdBranches.length, 2);

      const listInstRes = await routeRequest({
        method: 'GET',
        route: '/institutional/repos',
        query: {},
        headers: { cookie: cookieHeader },
        rawBody: '',
        isHttps: false,
      });
      assert.equal(listInstRes.status, 200);
      const listData = (
        listInstRes.body as { data: { repositories: Array<{ filesCount: number; mainProtected: boolean }> } }
      ).data;
      assert.equal(listData.repositories.length, 2);
      assert.ok(listData.repositories.every((r) => r.mainProtected));

      // Verify GitHub About + search topics sent to GitHub API always include production, authors & tutor
      assert.ok(seenDescriptions[0] && seenDescriptions[0].length <= 350);
      assert.ok(seenDescriptions[0]?.includes('Producción: Control Inventario'));
      assert.ok(seenDescriptions[0]?.includes('Integrante: JUAN PEREZ'));
      assert.ok(seenDescriptions[0]?.includes('Tutor: MARIA GOMEZ'));
      assert.ok(!seenDescriptions[0]?.includes('12345678'));
      assert.ok(!seenDescriptions[0]?.includes('8765432'));

      assert.ok(seenTopics[0]?.includes('control-inventario'));
      assert.ok(seenTopics[0]?.includes('juan-perez'));
      assert.ok(seenTopics[0]?.includes('maria-gomez'));

      // Public catalog search endpoint for `/lista` must return searchable names without leaking cédulas
      const publicListRes = await routeRequest({
        method: 'GET',
        route: '/institutional/repos',
        query: { scope: 'public' },
        headers: {},
        rawBody: '',
        isHttps: false,
      });
      assert.equal(publicListRes.status, 200);
      const publicPayloadStr = JSON.stringify(publicListRes.body);
      assert.ok(publicPayloadStr.includes('Control Inventario'));
      assert.ok(publicPayloadStr.includes('JUAN PEREZ'));
      assert.ok(publicPayloadStr.includes('MARIA GOMEZ'));
      assert.ok(!publicPayloadStr.includes('12345678'));
      assert.ok(!publicPayloadStr.includes('8765432'));
    } finally {
      globalThis.fetch = originalFetch;
      setDbClientForTests(null);
      if (prevId === undefined) delete process.env.GITHUB_CLIENT_ID;
      else process.env.GITHUB_CLIENT_ID = prevId;
      if (prevSec === undefined) delete process.env.GITHUB_CLIENT_SECRET;
      else process.env.GITHUB_CLIENT_SECRET = prevSec;
      if (prevGhToken === undefined) delete process.env.GITHUB_TOKEN;
      else process.env.GITHUB_TOKEN = prevGhToken;
    }
  });
});

describe('Deterministic rubric auto-evaluation & public rubric visibility', () => {
  it('scores complete repositories higher than untouched starter repositories', () => {
    const docRubric = {
      id: 1,
      olympiadId: 1,
      title: 'Documentación técnica y README.md completo',
      description: 'README claro con arquitectura e instalación',
      maxPoints: 10,
      sortOrder: 1,
    };
    const gitRubric = {
      id: 2,
      olympiadId: 1,
      title: 'Organización de ramas e integración (Git Flow)',
      description: 'Commits, ramas avance y produccion y merges en main',
      maxPoints: 10,
      sortOrder: 2,
    };
    const testRubric = {
      id: 3,
      olympiadId: 1,
      title: 'Pruebas automatizadas (unitarias e integración)',
      description: 'Incluye pruebas reproducibles',
      maxPoints: 10,
      sortOrder: 3,
    };

    const starterScoreDoc = scoreRubricDeterministically(
      docRubric,
      {
        hasLicense: true,
        readmeLength: 2200,
        readmeIsUntouchedTemplate: true,
        totalFiles: 2,
        codeFiles: 0,
        testFiles: 0,
        hasPackageOrManifest: false,
        modularDirsCount: 0,
        hasDbOrSchema: false,
        hasDockerOrCi: false,
        hasGitignoreOrEnvExample: false,
      },
      { commits: 1, branches: 1, merges: 0, uniqueAuthors: 1 }
    );
    const fullScoreDoc = scoreRubricDeterministically(
      docRubric,
      {
        hasLicense: true,
        readmeLength: 1500,
        readmeIsUntouchedTemplate: false,
        totalFiles: 20,
        codeFiles: 12,
        testFiles: 3,
        hasPackageOrManifest: true,
        modularDirsCount: 3,
        hasDbOrSchema: true,
        hasDockerOrCi: true,
        hasGitignoreOrEnvExample: true,
      },
      { commits: 18, branches: 3, merges: 2, uniqueAuthors: 3, hasProduccionBranch: true }
    );
    const fullScoreGit = scoreRubricDeterministically(
      gitRubric,
      {
        hasLicense: true,
        readmeLength: 1500,
        readmeIsUntouchedTemplate: false,
        totalFiles: 20,
        codeFiles: 12,
        testFiles: 3,
        hasPackageOrManifest: true,
        modularDirsCount: 3,
        hasDbOrSchema: true,
        hasDockerOrCi: true,
        hasGitignoreOrEnvExample: true,
      },
      { commits: 18, branches: 3, merges: 2, uniqueAuthors: 3, hasProduccionBranch: true }
    );
    const fullScoreTests = scoreRubricDeterministically(
      testRubric,
      {
        hasLicense: true,
        readmeLength: 1500,
        readmeIsUntouchedTemplate: false,
        totalFiles: 20,
        codeFiles: 12,
        testFiles: 3,
        hasPackageOrManifest: true,
        modularDirsCount: 3,
        hasDbOrSchema: true,
        hasDockerOrCi: true,
        hasGitignoreOrEnvExample: true,
      },
      { commits: 18, branches: 3, merges: 2, uniqueAuthors: 3, hasProduccionBranch: true }
    );

    assert.equal(starterScoreDoc, 2.5);
    assert.equal(fullScoreDoc, 10);
    assert.equal(fullScoreGit, 10);
    assert.equal(fullScoreTests, 10);
  });

  it('syncs GitHub activity, evaluates rubrics deterministically, handles inspection warnings, and serves public rubrics', async () => {
    const prevGhToken = process.env.GITHUB_TOKEN;
    process.env.GITHUB_TOKEN = 'ghp_auto_eval_mock';

    const memClient = createClient({ url: 'file::memory:' });
    setDbClientForTests(memClient);
    const originalFetch = globalThis.fetch;

    try {
      const loginRes = await routeRequest({
        method: 'POST',
        route: '/auth/login',
        query: {},
        headers: {},
        rawBody: JSON.stringify({ username: 'CIENCIA_TECNOLOGIA', password: 'CYT01012023' }),
        isHttps: false,
      });
      assert.equal(loginRes.status, 200);
      const superCookie = (loginRes.headers['Set-Cookie'] || '').split(';')[0] || '';

      // Create EVALUADOR account to assert role restriction on auto-evaluate
      await routeRequest({
        method: 'POST',
        route: '/users',
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          username: 'EVAL_AUTO',
          password: 'evalpass123',
          role: 'EVALUADOR',
          displayName: 'Evaluador Auto',
        }),
        isHttps: false,
      });
      const evalLogin = await routeRequest({
        method: 'POST',
        route: '/auth/login',
        query: {},
        headers: {},
        rawBody: JSON.stringify({ username: 'EVAL_AUTO', password: 'evalpass123' }),
        isHttps: false,
      });
      const evalCookie = (evalLogin.headers['Set-Cookie'] || '').split(';')[0] || '';

      // Create active olympiad
      const olyRes = await routeRequest({
        method: 'POST',
        route: '/olympiads',
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          name: 'Olimpiada AutoEval 2026',
          slug: 'olimpiada-autoeval-2026',
          githubTopic: 'autoeval-2026',
          category: 'Desarrollo de Software',
          status: 'ACTIVE',
        }),
        isHttps: false,
      });
      assert.equal(olyRes.status, 201);
      const olympiadId = (olyRes.body as { data: { olympiad: { id: number } } }).data.olympiad.id;

      // Trying auto-evaluate with no rubrics returns 400
      const noRubricsRes = await routeRequest({
        method: 'POST',
        route: `/olympiads/${olympiadId}/auto-evaluate`,
        query: {},
        headers: { cookie: superCookie },
        rawBody: '',
        isHttps: false,
      });
      assert.equal(noRubricsRes.status, 400);

      // Configure 3 rubric criteria in admin
      const rubricInputs = [
        {
          title: 'Documentación técnica y README.md completo',
          description: 'README completo con arquitectura',
          maxPoints: 10,
          sortOrder: 1,
        },
        {
          title: 'Calidad y frecuencia del historial de commits',
          description: 'Commits, ramas y merges en Git',
          maxPoints: 10,
          sortOrder: 2,
        },
        {
          title: 'Pruebas automatizadas (unitarias e integración)',
          description: 'Tests automatizados',
          maxPoints: 10,
          sortOrder: 3,
        },
      ];
      for (const r of rubricInputs) {
        const cr = await routeRequest({
          method: 'POST',
          route: '/rubrics',
          query: {},
          headers: { cookie: superCookie },
          rawBody: JSON.stringify({ olympiadId, ...r }),
          isHttps: false,
        });
        assert.equal(cr.status, 201);
      }

      // Public GET /rubrics returns configured criteria for /olimpiadas/ portal users (no auth needed)
      const publicRubricsRes = await routeRequest({
        method: 'GET',
        route: '/rubrics',
        query: { olympiadId: String(olympiadId) },
        headers: {},
        rawBody: '',
        isHttps: false,
      });
      assert.equal(publicRubricsRes.status, 200);
      const publicRubrics = (
        publicRubricsRes.body as { data: { rubrics: Array<{ title: string; maxPoints: number }> } }
      ).data.rubrics;
      assert.equal(publicRubrics.length, 3);
      assert.equal(publicRubrics[0]?.title, 'Documentación técnica y README.md completo');
      assert.equal(publicRubrics[0]?.maxPoints, 10);

      // Insert two teams: one healthy repo and one missing repo (404)
      await memClient.execute({
        sql: `INSERT INTO olympiad_teams (olympiad_id, project_name, team_name, team_slug, github_repo, github_url, members_json)
              VALUES
                (?, 'Sistema Completo', 'Equipo Top', 'equipo-top', 'olimpiada-autoeval-equipo-top', 'https://github.com/UPTPC/olimpiada-autoeval-equipo-top', '[{"name":"Ana","github":"anadev","isCaptain":true},{"name":"Luis","github":"luisdev"}]'),
                (?, 'Repo Faltante', 'Equipo Missing', 'equipo-missing', 'olimpiada-autoeval-missing', 'https://github.com/UPTPC/olimpiada-autoeval-missing', '[{"name":"Pedro","github":"pedrodev","isCaptain":true}]')`,
        args: [olympiadId, olympiadId],
      });

      // Mock GitHub REST endpoints for sync + repository tree/readme inspection
      globalThis.fetch = (async (input: string | URL | Request) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

        if (url.includes('/olimpiada-autoeval-equipo-top/branches')) {
          return new Response(
            JSON.stringify([
              { name: 'main', commit: { sha: 'sha-main-1' } },
              { name: 'avance', commit: { sha: 'sha-avance-1' } },
              { name: 'produccion', commit: { sha: 'sha-prod-1' } },
            ]),
            { status: 200 }
          );
        }
        if (url.includes('/olimpiada-autoeval-equipo-top/commits')) {
          return new Response(
            JSON.stringify([
              {
                sha: 'c1',
                parents: [{ sha: 'p0' }],
                author: { login: 'anadev' },
                commit: { message: 'feat: core api', author: { date: '2026-12-01T10:00:00Z' } },
              },
              {
                sha: 'c2',
                parents: [{ sha: 'p0' }],
                author: { login: 'luisdev' },
                commit: { message: 'test: add unit tests', author: { date: '2026-12-01T11:00:00Z' } },
              },
              {
                sha: 'c3',
                parents: [{ sha: 'p0' }, { sha: 'p1' }],
                author: { login: 'anadev' },
                commit: { message: 'Merge pull request #1 from UPTPC/avance', author: { date: '2026-12-01T12:00:00Z' } },
              },
            ]),
            { status: 200 }
          );
        }
        if (url.includes('/olimpiada-autoeval-equipo-top/git/trees/HEAD')) {
          return new Response(
            JSON.stringify({
              tree: [
                { type: 'blob', path: 'LICENSE' },
                { type: 'blob', path: 'README.md' },
                { type: 'blob', path: 'package.json' },
                { type: 'blob', path: '.gitignore' },
                { type: 'blob', path: 'src/index.ts' },
                { type: 'blob', path: 'src/routes/api.ts' },
                { type: 'blob', path: 'sql/schema.sql' },
                { type: 'blob', path: 'tests/app.test.ts' },
                { type: 'blob', path: 'tests/router.spec.ts' },
                { type: 'blob', path: 'tests/e2e.test.ts' },
              ],
            }),
            { status: 200 }
          );
        }
        if (url.includes('/olimpiada-autoeval-equipo-top/readme')) {
          const customReadme = '# Sistema Completo\n' + 'Documentación técnica detallada de arquitectura y pruebas. '.repeat(25);
          return new Response(
            JSON.stringify({ content: Buffer.from(customReadme, 'utf8').toString('base64') }),
            { status: 200 }
          );
        }
        if (url.includes('/olimpiada-autoeval-missing/')) {
          return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
        }
        return new Response('Unhandled mock URL: ' + url, { status: 500 });
      }) as typeof fetch;

      // EVALUADOR cannot trigger auto-evaluate
      const forbiddenAutoRes = await routeRequest({
        method: 'POST',
        route: `/olympiads/${olympiadId}/auto-evaluate`,
        query: {},
        headers: { cookie: evalCookie },
        rawBody: '',
        isHttps: false,
      });
      assert.equal(forbiddenAutoRes.status, 403);

      // SUPER_ADMIN triggers auto-evaluate
      const autoEvalRes = await routeRequest({
        method: 'POST',
        route: `/olympiads/${olympiadId}/auto-evaluate`,
        query: {},
        headers: { cookie: superCookie },
        rawBody: '',
        isHttps: false,
      });
      assert.equal(autoEvalRes.status, 200);
      const autoData = (
        autoEvalRes.body as {
          data: {
            teamsEvaluated: number;
            rubricsCount: number;
            results: Array<{ teamId: number; projectName: string; rubricScore: number }>;
            warnings: string[];
          };
        }
      ).data;

      assert.equal(autoData.teamsEvaluated, 2);
      assert.equal(autoData.rubricsCount, 3);
      assert.ok(autoData.warnings.length >= 1, 'Debe reportar advertencia cuando un repo devuelve 404 en GitHub');

      const topResult = autoData.results.find((r) => r.projectName === 'Sistema Completo');
      const missingResult = autoData.results.find((r) => r.projectName === 'Repo Faltante');
      assert.ok(topResult && missingResult);
      assert.ok(topResult.rubricScore > missingResult.rubricScore);

      // Verify per-rubric scores were persisted in olympiad_team_scores & evaluator_notes updated
      const scoresRes = await routeRequest({
        method: 'GET',
        route: `/teams/${topResult.teamId}/scores`,
        query: {},
        headers: { cookie: superCookie },
        rawBody: '',
        isHttps: false,
      });
      assert.equal(scoresRes.status, 200);
      const scorePayload = (
        scoresRes.body as {
          data: {
            team: { rubricScore: number; evaluatorNotes: string };
            scores: Array<{ rubricId: number; score: number }>;
          };
        }
      ).data;
      assert.equal(scorePayload.scores.length, 3);
      assert.equal(scorePayload.team.rubricScore, topResult.rubricScore);
      assert.ok(scorePayload.team.evaluatorNotes.includes('[Auto-Eval]'));
      assert.ok(scorePayload.team.evaluatorNotes.includes('Commits:6'));
      assert.ok(scorePayload.team.evaluatorNotes.includes('Ramas:3'));
      assert.ok(scorePayload.team.evaluatorNotes.includes('tests:3'));

      // Saving manual bonus & human notes preserves existing [Auto-Eval] line without duplicating it
      const saveBonusRes = await routeRequest({
        method: 'PATCH',
        route: `/teams/${topResult.teamId}/bonus`,
        query: {},
        headers: { cookie: evalCookie },
        rawBody: JSON.stringify({
          manualBonusScore: 5,
          evaluatorNotes: 'Excelente arquitectura y demo en vivo.',
        }),
        isHttps: false,
      });
      assert.equal(saveBonusRes.status, 200);
      const updatedNotes = (
        saveBonusRes.body as { data: { team: { evaluatorNotes: string } } }
      ).data.team.evaluatorNotes;
      const splitNotes = splitEvaluatorNotes(updatedNotes);
      assert.equal(splitNotes.humanNotes, 'Excelente arquitectura y demo en vivo.');
      assert.ok(splitNotes.autoEvalSummary.startsWith('[Auto-Eval]'));
    } finally {
      globalThis.fetch = originalFetch;
      setDbClientForTests(null);
      if (prevGhToken === undefined) delete process.env.GITHUB_TOKEN;
      else process.env.GITHUB_TOKEN = prevGhToken;
    }
  });

  it('recognizes Godot (.gd/.gdshader/project.godot) and excludes .uid/.import sidecars from test counts', async () => {
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = (async (input: string | URL | Request) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        if (url.includes('/git/trees/HEAD')) {
          return new Response(
            JSON.stringify({
              tree: [
                { type: 'blob', path: 'LICENSE' },
                { type: 'blob', path: 'README.md' },
                { type: 'blob', path: '.gitignore' },
                { type: 'blob', path: 'project.godot' },
                { type: 'blob', path: 'assets/textures/bg.jpg' },
                { type: 'blob', path: 'assets/textures/bg.jpg.import' },
                { type: 'blob', path: 'shaders/crt.gdshader' },
                { type: 'blob', path: 'scripts/player.gd' },
                { type: 'blob', path: 'scripts/player.gd.uid' },
                { type: 'blob', path: 'scenes/tests/test_runner.tscn' },
                { type: 'blob', path: 'scripts/tests/run_tests.gd' },
                { type: 'blob', path: 'scripts/tests/run_tests.gd.uid' },
              ],
            }),
            { status: 200 }
          );
        }
        if (url.includes('/readme')) {
          return new Response(
            JSON.stringify({ content: Buffer.from('# Juego Godot\nDetalles completos del juego.', 'utf8').toString('base64') }),
            { status: 200 }
          );
        }
        return new Response('', { status: 404 });
      }) as typeof fetch;

      const signals = await inspectRepositoryForDeterministicEval('godot-demo-repo', 'ghp_test');
      assert.equal(signals.inspectionOk, true);
      assert.equal(signals.totalFiles, 12);
      assert.equal(signals.codeFiles, 3); // crt.gdshader + player.gd + run_tests.gd
      assert.equal(signals.testFiles, 2); // test_runner.tscn + run_tests.gd (ignores .uid)
      assert.equal(signals.hasPackageOrManifest, true); // project.godot
      assert.equal(signals.hasLicense, true);
      assert.equal(signals.hasGitignoreOrEnvExample, true);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('enforces maxReposPerCaptain per selected olympiad configured from admin', async () => {
    const prevGhToken = process.env.GITHUB_TOKEN;
    process.env.GITHUB_TOKEN = 'ghp_captain_limit_mock';

    const memClient = createClient({ url: 'file::memory:' });
    setDbClientForTests(memClient);
    const originalFetch = globalThis.fetch;

    try {
      const loginRes = await routeRequest({
        method: 'POST',
        route: '/auth/login',
        query: {},
        headers: {},
        rawBody: JSON.stringify({ username: 'CIENCIA_TECNOLOGIA', password: 'CYT01012023' }),
        isHttps: false,
      });
      const superCookie = (loginRes.headers['Set-Cookie'] || '').split(';')[0] || '';

      // Create an ADMIN user to test controlling maxReposPerCaptain from ADMIN role
      await routeRequest({
        method: 'POST',
        route: '/users',
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          username: 'ADMIN_CAP',
          displayName: 'Admin Cap',
          role: 'ADMIN',
          password: 'adminpass123',
        }),
        isHttps: false,
      });
      const adminLogin = await routeRequest({
        method: 'POST',
        route: '/auth/login',
        query: {},
        headers: {},
        rawBody: JSON.stringify({ username: 'ADMIN_CAP', password: 'adminpass123' }),
        isHttps: false,
      });
      const adminCookie = (adminLogin.headers['Set-Cookie'] || '').split(';')[0] || '';

      const olyRes = await routeRequest({
        method: 'POST',
        route: '/olympiads',
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          name: 'Olimpiada MultiRepo 2026',
          slug: 'olimpiada-multirepo-2026',
          githubTopic: 'multirepo-2026',
          maxReposPerCaptain: 1,
          status: 'ACTIVE',
        }),
        isHttps: false,
      });
      assert.equal(olyRes.status, 201);
      const olympiadId = (olyRes.body as { data: { olympiad: { id: number; maxReposPerCaptain: number } } }).data.olympiad.id;

      globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        const method = init?.method || 'GET';
        if (/\/repos\/UPTPC\/[^/]+$/.test(url) && method === 'GET') {
          return new Response('', { status: 404 });
        }
        if (url.endsWith('/orgs/UPTPC/repos') && method === 'POST') {
          const bodyObj = JSON.parse(String(init?.body || '{}')) as { name?: string };
          const repo = bodyObj.name || 'repo-demo';
          return new Response(
            JSON.stringify({ name: repo, html_url: `https://github.com/UPTPC/${repo}` }),
            { status: 201 }
          );
        }
        if (url.includes('/topics') && method === 'PUT') {
          return new Response(JSON.stringify({ names: [] }), { status: 200 });
        }
        if (url.includes('/contents/.github/workflows')) {
          return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
        }
        if (url.includes('/contents/README.md')) {
          return new Response(JSON.stringify({ sha: 'sha-readme', content: {} }), { status: 200 });
        }
        if (url.includes('/collaborators/') && method === 'PUT') {
          return new Response('', { status: 201 });
        }
        return new Response('Unhandled mock URL: ' + url, { status: 500 });
      }) as typeof fetch;

      // 1st repo registration as captain @capuser succeeds
      const reg1 = await routeRequest({
        method: 'POST',
        route: '/teams/register',
        query: {},
        headers: {},
        rawBody: JSON.stringify({
          olympiadId,
          projectName: 'Proyecto Uno',
          teamName: 'Equipo Cap Uno',
          members: [
            { name: 'Cap User', github: 'capuser', isCaptain: true },
            { name: 'Mate Uno', github: 'mateone' },
          ],
        }),
        isHttps: false,
      });
      assert.equal(reg1.status, 201);

      // 2nd repo while maxReposPerCaptain === 1 is rejected with 409
      const reg2Blocked = await routeRequest({
        method: 'POST',
        route: '/teams/register',
        query: {},
        headers: {},
        rawBody: JSON.stringify({
          olympiadId,
          projectName: 'Proyecto Dos',
          teamName: 'Equipo Cap Dos',
          members: [{ name: 'Cap User', github: 'capuser', isCaptain: true }],
        }),
        isHttps: false,
      });
      assert.equal(reg2Blocked.status, 409);

      // ADMIN raises maxReposPerCaptain to 2 for the selected olympiad
      const raiseRes = await routeRequest({
        method: 'PATCH',
        route: `/olympiads/${olympiadId}`,
        query: {},
        headers: { cookie: adminCookie },
        rawBody: JSON.stringify({ maxReposPerCaptain: 2 }),
        isHttps: false,
      });
      assert.equal(raiseRes.status, 200);
      assert.equal(
        (raiseRes.body as { data: { olympiad: { maxReposPerCaptain: number } } }).data.olympiad.maxReposPerCaptain,
        2
      );

      // 2nd repo now succeeds for the same captain (even sharing teammate @mateone)
      const reg2Allowed = await routeRequest({
        method: 'POST',
        route: '/teams/register',
        query: {},
        headers: {},
        rawBody: JSON.stringify({
          olympiadId,
          projectName: 'Proyecto Dos',
          teamName: 'Equipo Cap Dos',
          members: [
            { name: 'Cap User', github: 'capuser', isCaptain: true },
            { name: 'Mate Uno', github: 'mateone' },
          ],
        }),
        isHttps: false,
      });
      assert.equal(reg2Allowed.status, 201);

      // 3rd repo exceeds maxReposPerCaptain === 2 -> blocked with 409
      const reg3Blocked = await routeRequest({
        method: 'POST',
        route: '/teams/register',
        query: {},
        headers: {},
        rawBody: JSON.stringify({
          olympiadId,
          projectName: 'Proyecto Tres',
          teamName: 'Equipo Cap Tres',
          members: [{ name: 'Cap User', github: 'capuser', isCaptain: true }],
        }),
        isHttps: false,
      });
      assert.equal(reg3Blocked.status, 409);
    } finally {
      globalThis.fetch = originalFetch;
      setDbClientForTests(null);
      if (prevGhToken === undefined) delete process.env.GITHUB_TOKEN;
      else process.env.GITHUB_TOKEN = prevGhToken;
    }
  });

  it('prioritizes GITHUB_TOKEN_OLIMPIADAS for olympiadsGithubToken with fallback to GITHUB_TOKEN', () => {
    const prevGh = process.env.GITHUB_TOKEN;
    const prevOlimp = process.env.GITHUB_TOKEN_OLIMPIADAS;
    const prevCreator = process.env.REPO_CREATOR_TOKEN;
    const prevGhCli = process.env.GH_TOKEN;

    try {
      process.env.GITHUB_TOKEN = 'ghp_general_repo_token';
      process.env.GITHUB_TOKEN_OLIMPIADAS = 'github_pat_olimpiadas_pages';
      const bothCfg = getServerConfig();
      assert.equal(bothCfg.githubToken, 'ghp_general_repo_token');
      assert.equal(bothCfg.olympiadsGithubToken, 'github_pat_olimpiadas_pages');

      delete process.env.GITHUB_TOKEN;
      delete process.env.REPO_CREATOR_TOKEN;
      delete process.env.GH_TOKEN;
      const onlyOlimpCfg = getServerConfig();
      assert.equal(onlyOlimpCfg.olympiadsGithubToken, 'github_pat_olimpiadas_pages');
      assert.equal(onlyOlimpCfg.githubToken, 'github_pat_olimpiadas_pages');

      delete process.env.GITHUB_TOKEN_OLIMPIADAS;
      process.env.GITHUB_TOKEN = 'ghp_fallback_only';
      const onlyGeneralCfg = getServerConfig();
      assert.equal(onlyGeneralCfg.githubToken, 'ghp_fallback_only');
      assert.equal(onlyGeneralCfg.olympiadsGithubToken, 'ghp_fallback_only');
    } finally {
      if (prevGh === undefined) delete process.env.GITHUB_TOKEN;
      else process.env.GITHUB_TOKEN = prevGh;
      if (prevOlimp === undefined) delete process.env.GITHUB_TOKEN_OLIMPIADAS;
      else process.env.GITHUB_TOKEN_OLIMPIADAS = prevOlimp;
      if (prevCreator === undefined) delete process.env.REPO_CREATOR_TOKEN;
      else process.env.REPO_CREATOR_TOKEN = prevCreator;
      if (prevGhCli === undefined) delete process.env.GH_TOKEN;
      else process.env.GH_TOKEN = prevGhCli;
    }
  });

  it('checks and configures GitHub Pages via GITHUB_TOKEN_OLIMPIADAS for team members only', async () => {
    const prevGh = process.env.GITHUB_TOKEN;
    const prevOlimp = process.env.GITHUB_TOKEN_OLIMPIADAS;
    process.env.GITHUB_TOKEN = 'ghp_general_should_not_override';
    process.env.GITHUB_TOKEN_OLIMPIADAS = 'github_pat_olimp_pages_mock';

    const memClient = createClient({ url: 'file::memory:' });
    setDbClientForTests(memClient);
    const originalFetch = globalThis.fetch;

    let prodBranchCreated = false;
    let pagesEnabled = false;
    let activeBranch: 'produccion' | 'main' = 'produccion';
    let activePath: '/' | '/docs' = '/';
    const observedAuthHeaders: string[] = [];

    try {
      const loginRes = await routeRequest({
        method: 'POST',
        route: '/auth/login',
        query: {},
        headers: {},
        rawBody: JSON.stringify({ username: 'CIENCIA_TECNOLOGIA', password: 'CYT01012023' }),
        isHttps: false,
      });
      const superCookie = (loginRes.headers['Set-Cookie'] || '').split(';')[0] || '';

      const olyRes = await routeRequest({
        method: 'POST',
        route: '/olympiads',
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          name: 'Olimpiada Pages 2026',
          slug: 'olimpiada-pages-2026',
          githubTopic: 'pages-2026',
          status: 'ACTIVE',
        }),
        isHttps: false,
      });
      assert.equal(olyRes.status, 201);
      const olympiadId = (olyRes.body as { data: { olympiad: { id: number } } }).data.olympiad.id;

      globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        const method = init?.method || 'GET';
        const authHeader =
          init?.headers instanceof Headers
            ? init.headers.get('Authorization')
            : (init?.headers as Record<string, string> | undefined)?.Authorization;
        if (authHeader) observedAuthHeaders.push(authHeader);

        if (/\/repos\/UPTPC\/[^/]+$/.test(url) && method === 'GET') {
          return new Response('', { status: 404 });
        }
        if (url.endsWith('/orgs/UPTPC/repos') && method === 'POST') {
          const bodyObj = JSON.parse(String(init?.body || '{}')) as { name?: string };
          const repo = bodyObj.name || 'repo-pages-demo';
          return new Response(
            JSON.stringify({ name: repo, html_url: `https://github.com/UPTPC/${repo}` }),
            { status: 201 }
          );
        }
        if (url.includes('/topics') && method === 'PUT') {
          return new Response(JSON.stringify({ names: [] }), { status: 200 });
        }
        if (url.includes('/contents/.github/workflows')) {
          return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
        }
        if (url.includes('/contents/README.md')) {
          return new Response(JSON.stringify({ sha: 'sha-readme', content: {} }), { status: 200 });
        }
        if (url.includes('/collaborators/') && method === 'PUT') {
          return new Response('', { status: 201 });
        }
        if (url.endsWith('/git/ref/heads/main') && method === 'GET') {
          return new Response(JSON.stringify({ object: { sha: 'abc123mainsha' } }), { status: 200 });
        }
        if (url.endsWith('/git/refs') && method === 'POST') {
          const bodyObj = JSON.parse(String(init?.body || '{}')) as { ref?: string };
          if (bodyObj.ref === 'refs/heads/produccion') {
            if (prodBranchCreated) {
              return new Response(JSON.stringify({ message: 'Reference already exists' }), { status: 422 });
            }
            prodBranchCreated = true;
            return new Response(JSON.stringify({ ref: 'refs/heads/produccion' }), { status: 201 });
          }
        }
        if (url.endsWith('/pages') && method === 'GET') {
          if (!pagesEnabled) {
            return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
          }
          return new Response(
            JSON.stringify({
              html_url: 'https://uptpc.github.io/web-deploy-demo-eqpages/',
              status: 'built',
              build_type: 'legacy',
              https_enforced: true,
              source: { branch: activeBranch, path: activePath },
            }),
            { status: 200 }
          );
        }
        if (url.endsWith('/pages') && method === 'POST') {
          if (pagesEnabled) {
            return new Response(JSON.stringify({ message: 'GitHub Pages is already enabled' }), {
              status: 409,
            });
          }
          const bodyObj = JSON.parse(String(init?.body || '{}')) as {
            source?: { branch?: 'produccion' | 'main'; path?: '/' | '/docs' };
          };
          pagesEnabled = true;
          activeBranch = bodyObj.source?.branch ?? 'produccion';
          activePath = bodyObj.source?.path ?? '/';
          return new Response(
            JSON.stringify({
              html_url: 'https://uptpc.github.io/web-deploy-demo-eqpages/',
              status: 'queued',
            }),
            { status: 201 }
          );
        }
        if (url.endsWith('/pages') && method === 'PUT') {
          const bodyObj = JSON.parse(String(init?.body || '{}')) as {
            source?: { branch?: 'produccion' | 'main'; path?: '/' | '/docs' };
          };
          activeBranch = bodyObj.source?.branch ?? activeBranch;
          activePath = bodyObj.source?.path ?? activePath;
          return new Response(null, { status: 204 });
        }
        return new Response(`Unhandled mock URL: ${method} ${url}`, { status: 500 });
      }) as typeof fetch;

      const regRes = await routeRequest({
        method: 'POST',
        route: '/teams/register',
        query: {},
        headers: {},
        rawBody: JSON.stringify({
          olympiadId,
          projectName: 'Web Deploy Demo',
          teamName: 'EqPages',
          members: [
            { name: 'Cap Pages', github: 'cappages', isCaptain: true },
            { name: 'Dev Pages', github: 'devpages' },
          ],
        }),
        isHttps: false,
      });
      assert.equal(regRes.status, 201);
      const teamId = (regRes.body as { data: { team: { id: number } } }).data.team.id;

      const memberCookie = buildParticipantCookie(
        {
          githubUsername: 'devpages',
          displayName: 'Dev Pages',
          avatarUrl: '',
          authMode: 'github_oauth',
        },
        false
      ).split(';')[0]!;
      const outsiderCookie = buildParticipantCookie(
        {
          githubUsername: 'outsider99',
          displayName: 'Outsider',
          avatarUrl: '',
          authMode: 'github_oauth',
        },
        false
      ).split(';')[0]!;

      // Unauthenticated -> 401; outsider -> 403
      const anonGet = await routeRequest({
        method: 'GET',
        route: `/teams/${teamId}/pages`,
        query: {},
        headers: {},
        rawBody: '',
        isHttps: false,
      });
      assert.equal(anonGet.status, 401);

      const outsiderGet = await routeRequest({
        method: 'GET',
        route: `/teams/${teamId}/pages`,
        query: {},
        headers: { cookie: outsiderCookie },
        rawBody: '',
        isHttps: false,
      });
      assert.equal(outsiderGet.status, 403);

      // Member checks initial status -> disabled
      const initialGet = await routeRequest({
        method: 'GET',
        route: `/teams/${teamId}/pages`,
        query: {},
        headers: { cookie: memberCookie },
        rawBody: '',
        isHttps: false,
      });
      assert.equal(initialGet.status, 200);
      assert.equal(
        (initialGet.body as { data: { pages: { enabled: boolean } } }).data.pages.enabled,
        false
      );

      // Member activates Pages on produccion -> creates produccion branch + POST /pages
      const activateRes = await routeRequest({
        method: 'POST',
        route: `/teams/${teamId}/pages`,
        query: {},
        headers: { cookie: memberCookie },
        rawBody: JSON.stringify({ branch: 'produccion', path: '/' }),
        isHttps: false,
      });
      assert.equal(activateRes.status, 200);
      const activatedPages = (
        activateRes.body as {
          data: { pages: { enabled: boolean; branchCreated?: boolean; branch: string; htmlUrl: string } };
        }
      ).data.pages;
      assert.equal(activatedPages.enabled, true);
      assert.equal(activatedPages.branchCreated, true);
      assert.equal(activatedPages.branch, 'produccion');
      assert.equal(activatedPages.htmlUrl, 'https://uptpc.github.io/web-deploy-demo-eqpages/');

      // Updating Pages to main:/docs handles 409 -> PUT cleanly
      const updateRes = await routeRequest({
        method: 'POST',
        route: `/teams/${teamId}/pages`,
        query: {},
        headers: { cookie: memberCookie },
        rawBody: JSON.stringify({ branch: 'main', path: '/docs' }),
        isHttps: false,
      });
      assert.equal(updateRes.status, 200);
      const updatedPages = (
        updateRes.body as {
          data: { pages: { branchCreated?: boolean; branch: string; path: string } };
        }
      ).data.pages;
      assert.equal(updatedPages.branchCreated, false);
      assert.equal(updatedPages.branch, 'main');
      assert.equal(updatedPages.path, '/docs');

      // Every GitHub API call in Olimpiadas used GITHUB_TOKEN_OLIMPIADAS
      assert.ok(observedAuthHeaders.length > 0);
      assert.ok(
        observedAuthHeaders.every((hdr) => hdr === 'Bearer github_pat_olimp_pages_mock'),
        'Olimpiadas must use GITHUB_TOKEN_OLIMPIADAS when configured'
      );

      // Closing olympiad blocks participant writes (409) while SUPER_ADMIN still works
      await routeRequest({
        method: 'PATCH',
        route: `/olympiads/${olympiadId}`,
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({ status: 'CLOSED' }),
        isHttps: false,
      });
      const blockedAfterClose = await routeRequest({
        method: 'POST',
        route: `/teams/${teamId}/pages`,
        query: {},
        headers: { cookie: memberCookie },
        rawBody: JSON.stringify({ branch: 'produccion', path: '/' }),
        isHttps: false,
      });
      assert.equal(blockedAfterClose.status, 409);
    } finally {
      globalThis.fetch = originalFetch;
      setDbClientForTests(null);
      if (prevGh === undefined) delete process.env.GITHUB_TOKEN;
      else process.env.GITHUB_TOKEN = prevGh;
      if (prevOlimp === undefined) delete process.env.GITHUB_TOKEN_OLIMPIADAS;
      else process.env.GITHUB_TOKEN_OLIMPIADAS = prevOlimp;
    }
  });
});

describe('Team repository editing, >4 members persistence, quota rules & GitHub token fallback', () => {
  it('supports adding 5th/6th members, renaming repos with GITHUB_TOKEN fallback, lowered quotas, reinviteAll and ADMIN access', async () => {
    const prevGh = process.env.GITHUB_TOKEN;
    const prevOlimp = process.env.GITHUB_TOKEN_OLIMPIADAS;
    process.env.GITHUB_TOKEN = 'ghp_admin_fallback_token';
    process.env.GITHUB_TOKEN_OLIMPIADAS = 'github_pat_pages_only_403';

    const memClient = createClient({ url: 'file::memory:' });
    setDbClientForTests(memClient);
    const originalFetch = globalThis.fetch;

    const invitedLog: Array<{ repo: string; user: string; token: string }> = [];
    const renamedLog: Array<{ from: string; to: string; token: string }> = [];
    let readmePutAttempts = 0;

    try {
      const loginRes = await routeRequest({
        method: 'POST',
        route: '/auth/login',
        query: {},
        headers: {},
        rawBody: JSON.stringify({ username: 'CIENCIA_TECNOLOGIA', password: 'CYT01012023' }),
        isHttps: false,
      });
      const superCookie = (loginRes.headers['Set-Cookie'] || '').split(';')[0] || '';

      // Create ADMIN and EVALUADOR accounts
      await routeRequest({
        method: 'POST',
        route: '/users',
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          username: 'ADMIN_TEAM',
          displayName: 'Admin Equipos',
          role: 'ADMIN',
          password: 'adminpassword',
        }),
        isHttps: false,
      });
      await routeRequest({
        method: 'POST',
        route: '/users',
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          username: 'EVAL_TEAM',
          displayName: 'Eval Equipos',
          role: 'EVALUADOR',
          password: 'evalpassword',
        }),
        isHttps: false,
      });
      const adminLogin = await routeRequest({
        method: 'POST',
        route: '/auth/login',
        query: {},
        headers: {},
        rawBody: JSON.stringify({ username: 'ADMIN_TEAM', password: 'adminpassword' }),
        isHttps: false,
      });
      const adminCookie = (adminLogin.headers['Set-Cookie'] || '').split(';')[0] || '';
      const evalLogin = await routeRequest({
        method: 'POST',
        route: '/auth/login',
        query: {},
        headers: {},
        rawBody: JSON.stringify({ username: 'EVAL_TEAM', password: 'evalpassword' }),
        isHttps: false,
      });
      const evalCookie = (evalLogin.headers['Set-Cookie'] || '').split(';')[0] || '';

      // Olympiad allows 6 members per team and initially 2 repos per captain
      const olyRes = await routeRequest({
        method: 'POST',
        route: '/olympiads',
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          name: 'Olimpiada Hexa 2026',
          slug: 'olimpiada-hexa-2026',
          githubTopic: 'hexa-2026',
          maxMembers: 6,
          maxReposPerCaptain: 2,
          status: 'ACTIVE',
        }),
        isHttps: false,
      });
      assert.equal(olyRes.status, 201);
      const olympiadId = (olyRes.body as { data: { olympiad: { id: number } } }).data.olympiad.id;

      globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        const method = init?.method || 'GET';
        const auth =
          init?.headers instanceof Headers
            ? init.headers.get('Authorization') || ''
            : ((init?.headers as Record<string, string> | undefined)?.Authorization ?? '');
        const isPrimaryPagesOnly = auth === 'Bearer github_pat_pages_only_403';

        // Simulate GITHUB_TOKEN_OLIMPIADAS lacking Administration: Read & Write (403),
        // while GITHUB_TOKEN has full org Administration + Contents permissions.
        if (url.endsWith('/orgs/UPTPC/repos') && method === 'POST') {
          if (isPrimaryPagesOnly) {
            return new Response(JSON.stringify({ message: 'Resource not accessible by personal access token' }), {
              status: 403,
            });
          }
          const bodyObj = JSON.parse(String(init?.body || '{}')) as { name?: string };
          const repo = bodyObj.name || 'repo-demo';
          return new Response(JSON.stringify({ name: repo, html_url: `https://github.com/UPTPC/${repo}` }), {
            status: 201,
          });
        }
        if (/\/repos\/UPTPC\/[^/]+$/.test(url) && method === 'GET') {
          return new Response('', { status: 404 });
        }
        if (/\/repos\/UPTPC\/([^/]+)$/.test(url) && method === 'PATCH') {
          if (isPrimaryPagesOnly) {
            return new Response(JSON.stringify({ message: 'Resource not accessible by personal access token' }), {
              status: 403,
            });
          }
          const from = url.match(/\/repos\/UPTPC\/([^/]+)$/)?.[1] || '';
          const bodyObj = JSON.parse(String(init?.body || '{}')) as { name?: string };
          const to = bodyObj.name || from;
          renamedLog.push({ from, to, token: auth });
          return new Response(JSON.stringify({ name: to, html_url: `https://github.com/UPTPC/${to}` }), {
            status: 200,
          });
        }
        if (url.includes('/topics') && method === 'PUT') {
          return new Response(JSON.stringify({ names: [] }), { status: 200 });
        }
        if (url.includes('/contents/README.md') && method === 'GET') {
          return new Response(JSON.stringify({ sha: readmePutAttempts > 0 ? 'sha-fresh-2' : 'sha-stale-1' }), {
            status: 200,
          });
        }
        if (url.includes('/contents/README.md') && method === 'PUT') {
          if (isPrimaryPagesOnly) {
            return new Response(JSON.stringify({ message: 'Resource not accessible by personal access token' }), {
              status: 403,
            });
          }
          readmePutAttempts += 1;
          const bodyObj = JSON.parse(String(init?.body || '{}')) as { sha?: string };
          if (readmePutAttempts === 1 && bodyObj.sha === 'sha-stale-1') {
            return new Response(JSON.stringify({ message: 'README.md does not match sha-stale-1' }), {
              status: 409,
            });
          }
          return new Response(JSON.stringify({ content: {} }), { status: 200 });
        }
        if (url.includes('/invitations') && method === 'GET') {
          return new Response(JSON.stringify([]), { status: 200 });
        }
        const collabMatch = url.match(/\/repos\/UPTPC\/([^/]+)\/collaborators\/([^/]+)$/);
        if (collabMatch && method === 'PUT') {
          if (isPrimaryPagesOnly) {
            return new Response(JSON.stringify({ message: 'Resource not accessible by personal access token' }), {
              status: 403,
            });
          }
          const repo = decodeURIComponent(collabMatch[1]!);
          const user = decodeURIComponent(collabMatch[2]!);
          if (user === 'ghost404user') {
            return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
          }
          if (user === 'scope404user') {
            return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
          }
          invitedLog.push({ repo, user, token: auth });
          return new Response(user === 'capalpha' ? null : '', { status: user === 'capalpha' ? 204 : 201 });
        }
        if (collabMatch && method === 'DELETE') {
          if (isPrimaryPagesOnly) {
            return new Response(JSON.stringify({ message: 'Resource not accessible by personal access token' }), {
              status: 403,
            });
          }
          return new Response(null, { status: 204 });
        }
        if (url.endsWith('/users/ghost404user') && method === 'GET') {
          return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
        }
        if (url.endsWith('/users/scope404user') && method === 'GET') {
          return new Response(JSON.stringify({ login: 'scope404user' }), { status: 200 });
        }
        if (url.endsWith('/pages') && method === 'GET') {
          return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
        }
        return new Response(`Unhandled mock URL: ${method} ${url}`, { status: 500 });
      }) as typeof fetch;

      // Register Team 1 (4 initial members) and Team 2 (same captain @capalpha while maxReposPerCaptain=2)
      const reg1 = await routeRequest({
        method: 'POST',
        route: '/teams/register',
        query: {},
        headers: {},
        rawBody: JSON.stringify({
          olympiadId,
          projectName: 'Proyecto Hexa Uno',
          teamName: 'Hexa Uno',
          description: 'Descripción inicial',
          members: [
            { name: 'Cap Alpha', github: 'capalpha', isCaptain: true },
            { name: 'Dev Dos', github: 'devdos' },
            { name: 'Dev Tres', github: 'devtres' },
            { name: 'Dev Cuatro', github: 'devcuatro' },
          ],
        }),
        isHttps: false,
      });
      assert.equal(reg1.status, 201);
      const team1Id = (reg1.body as { data: { team: { id: number } } }).data.team.id;

      const reg2 = await routeRequest({
        method: 'POST',
        route: '/teams/register',
        query: {},
        headers: {},
        rawBody: JSON.stringify({
          olympiadId,
          projectName: 'Proyecto Hexa Dos',
          teamName: 'Hexa Dos',
          members: [
            { name: 'Cap Alpha', github: 'capalpha', isCaptain: true },
            { name: 'Otro Dev', github: 'otrodev' },
          ],
        }),
        isHttps: false,
      });
      assert.equal(reg2.status, 201);

      // Now lower maxReposPerCaptain back to 1! Existing captain @capalpha must STILL be able
      // to edit Team 1's repository and add 5th & 6th members without getting trapped by 409.
      const lowerRes = await routeRequest({
        method: 'PATCH',
        route: `/olympiads/${olympiadId}`,
        query: {},
        headers: { cookie: adminCookie },
        rawBody: JSON.stringify({ maxReposPerCaptain: 1 }),
        isHttps: false,
      });
      assert.equal(lowerRes.status, 200);

      const capCookie = buildParticipantCookie(
        { githubUsername: 'capalpha', displayName: 'Cap Alpha', avatarUrl: '', authMode: 'github_oauth' },
        false
      ).split(';')[0]!;
      const nonCapCookie = buildParticipantCookie(
        { githubUsername: 'devdos', displayName: 'Dev Dos', avatarUrl: '', authMode: 'github_oauth' },
        false
      ).split(';')[0]!;

      // Non-captain gets 403 mentioning current captain @capalpha; EVALUADOR also gets 403
      const nonCapRes = await routeRequest({
        method: 'PUT',
        route: `/teams/${team1Id}/members`,
        query: {},
        headers: { cookie: nonCapCookie },
        rawBody: JSON.stringify({
          projectName: 'Proyecto Hexa Uno',
          teamName: 'Hexa Uno',
          members: [{ name: 'Cap Alpha', github: 'capalpha', isCaptain: true }],
          reason: 'Intento sin permisos de capitán',
        }),
        isHttps: false,
      });
      assert.equal(nonCapRes.status, 403);
      assert.ok((nonCapRes.body as { error: string }).error.includes('@capalpha'));

      const evalForbidden = await routeRequest({
        method: 'PUT',
        route: `/teams/${team1Id}/members`,
        query: {},
        headers: { cookie: evalCookie },
        rawBody: JSON.stringify({
          projectName: 'Proyecto Hexa Uno',
          teamName: 'Hexa Uno',
          members: [{ name: 'Cap Alpha', github: 'capalpha', isCaptain: true }],
          reason: 'Intento de evaluador',
        }),
        isHttps: false,
      });
      assert.equal(evalForbidden.status, 403);

      // Adding a NEW member who already belongs to Team 2 (@otrodev) while maxReposPerCaptain===1 IS still blocked (409)
      const dupNewMemberRes = await routeRequest({
        method: 'PUT',
        route: `/teams/${team1Id}/members`,
        query: {},
        headers: { cookie: capCookie },
        rawBody: JSON.stringify({
          projectName: 'Proyecto Hexa Uno',
          teamName: 'Hexa Uno',
          members: [
            { name: 'Cap Alpha', github: 'capalpha', isCaptain: true },
            { name: 'Dev Dos', github: 'devdos' },
            { name: 'Dev Tres', github: 'devtres' },
            { name: 'Dev Cuatro', github: 'devcuatro' },
            { name: 'Otro Dev', github: 'otrodev' },
          ],
          reason: 'Agregar integrante que ya está en otro equipo',
        }),
        isHttps: false,
      });
      assert.equal(dupNewMemberRes.status, 409);

      // Captain renames repo (even pasting full GitHub URL!), edits description, and adds 5th & 6th members!
      // Primary token GITHUB_TOKEN_OLIMPIADAS returns 403 -> must automatically fall back to GITHUB_TOKEN.
      readmePutAttempts = 0;
      const editRes = await routeRequest({
        method: 'PUT',
        route: `/teams/${team1Id}/members`,
        query: {},
        headers: { cookie: capCookie },
        rawBody: JSON.stringify({
          projectName: 'Proyecto Hexa Renombrado',
          teamName: 'Hexa Uno Pro',
          description: 'Descripción actualizada del equipo Hexa',
          githubRepo: 'https://github.com/UPTPC/olimpiada-hexa-pro.git',
          members: [
            { name: 'Cap Alpha', github: 'capalpha', role: 'Capitán / Líder Técnico', isCaptain: true },
            { name: 'Dev Dos', github: 'devdos', role: 'Programador Backend' },
            { name: 'Dev Tres', github: 'devtres', role: 'Programador Frontend' },
            { name: 'Dev Cuatro', github: 'devcuatro', role: 'Diseñador UI/UX' },
            { name: 'Dev Cinco', github: 'https://github.com/devcinco', role: 'Verificador / QA (Pruebas)' },
            { name: 'Dev Seis', github: '@devseis', role: 'Base de Datos / DevOps' },
          ],
          reason: 'Renombrar repositorio e incorporar 5to y 6to integrante',
        }),
        isHttps: false,
      });
      assert.equal(editRes.status, 200);
      const editData = (
        editRes.body as {
          data: {
            team: {
              projectName: string;
              teamName: string;
              description: string;
              githubRepo: string;
              members: Array<{ github: string }>;
            };
            invitationsUrl: string;
            readmeUpdated: boolean;
            collaborators: { added: Array<{ username: string; status: string }> };
          };
        }
      ).data;
      assert.equal(editData.team.githubRepo, 'olimpiada-hexa-pro');
      assert.equal(editData.team.description, 'Descripción actualizada del equipo Hexa');
      assert.equal(editData.team.members.length, 6, 'Debe devolver los 6 integrantes sin truncar a 4');
      assert.equal(editData.team.members[4]?.github, 'devcinco');
      assert.equal(editData.team.members[5]?.github, 'devseis');
      assert.equal(editData.invitationsUrl, 'https://github.com/UPTPC/olimpiada-hexa-pro/invitations');
      assert.equal(editData.readmeUpdated, true, 'Debe reintentar SHA stale y actualizar README vía fallback token');
      assert.equal(renamedLog.length, 1);
      assert.equal(renamedLog[0]?.to, 'olimpiada-hexa-pro');
      assert.equal(renamedLog[0]?.token, 'Bearer ghp_admin_fallback_token');
      assert.ok(editData.collaborators.added.some((a) => a.username === 'devcinco' && a.status === 'invited'));
      assert.ok(editData.collaborators.added.some((a) => a.username === 'devseis' && a.status === 'invited'));

      // 6th member logs in: GET /my-teams, GET /progress, and GET /teams/:id/pages must recognize them!
      const member6Cookie = buildParticipantCookie(
        { githubUsername: 'devseis', displayName: 'Dev Seis', avatarUrl: '', authMode: 'github_oauth' },
        false
      ).split(';')[0]!;
      const myTeams6Res = await routeRequest({
        method: 'GET',
        route: '/my-teams',
        query: {},
        headers: { cookie: member6Cookie },
        rawBody: '',
        isHttps: false,
      });
      assert.equal(myTeams6Res.status, 200);
      const myTeams6 = (
        myTeams6Res.body as {
          data: { teams: Array<{ id: number; members: unknown[]; olympiadMaxMembers?: number }> };
        }
      ).data.teams;
      assert.equal(myTeams6.length, 1);
      assert.equal(myTeams6[0]?.id, team1Id);
      assert.equal(myTeams6[0]?.members.length, 6);
      assert.equal(myTeams6[0]?.olympiadMaxMembers, 6);

      const prog6Res = await routeRequest({
        method: 'GET',
        route: '/progress',
        query: { olympiadId: String(olympiadId), teamId: String(team1Id) },
        headers: { cookie: member6Cookie },
        rawBody: '',
        isHttps: false,
      });
      assert.equal(prog6Res.status, 200);

      const pages6Res = await routeRequest({
        method: 'GET',
        route: `/teams/${team1Id}/pages`,
        query: {},
        headers: { cookie: member6Cookie },
        rawBody: '',
        isHttps: false,
      });
      assert.equal(pages6Res.status, 200);

      // ADMIN can use PUT /teams/:id/members with reinviteAll: true without changing fields
      invitedLog.length = 0;
      const reinviteRes = await routeRequest({
        method: 'PUT',
        route: `/teams/${team1Id}/members`,
        query: {},
        headers: { cookie: adminCookie },
        rawBody: JSON.stringify({
          projectName: 'Proyecto Hexa Renombrado',
          teamName: 'Hexa Uno Pro',
          description: 'Descripción actualizada del equipo Hexa',
          githubRepo: 'olimpiada-hexa-pro',
          members: [
            { name: 'Cap Alpha', github: 'capalpha', role: 'Capitán / Líder Técnico', isCaptain: true },
            { name: 'Dev Dos', github: 'devdos', role: 'Programador Backend' },
            { name: 'Dev Tres', github: 'devtres', role: 'Programador Frontend' },
            { name: 'Dev Cuatro', github: 'devcuatro', role: 'Diseñador UI/UX' },
            { name: 'Dev Cinco', github: 'devcinco', role: 'Verificador / QA (Pruebas)' },
            { name: 'Dev Seis', github: 'devseis', role: 'Base de Datos / DevOps' },
          ],
          reinviteAll: true,
          reason: 'Reenviar invitaciones expiradas al equipo',
        }),
        isHttps: false,
      });
      assert.equal(reinviteRes.status, 200);
      assert.equal(invitedLog.length, 6);

      // Distinguish 404 non-existent GitHub user vs 404 repo-scope token error
      const probeRes = await routeRequest({
        method: 'PUT',
        route: `/teams/${team1Id}/members`,
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          projectName: 'Proyecto Hexa Renombrado',
          teamName: 'Hexa Uno Pro',
          githubRepo: 'olimpiada-hexa-pro',
          members: [
            { name: 'Cap Alpha', github: 'capalpha', isCaptain: true },
            { name: 'Ghost', github: 'ghost404user' },
            { name: 'ScopeIssue', github: 'scope404user' },
          ],
          reason: 'Verificar diagnóstico 404 usuario vs token',
        }),
        isHttps: false,
      });
      assert.equal(probeRes.status, 200);
      const probeAdded = (
        probeRes.body as { data: { collaborators: { added: Array<{ username: string; status: string; detail?: string }> } } }
      ).data.collaborators.added;
      const ghostRes = probeAdded.find((a) => a.username === 'ghost404user');
      const scopeRes = probeAdded.find((a) => a.username === 'scope404user');
      assert.equal(ghostRes?.status, 'not_found');
      assert.equal(scopeRes?.status, 'error');
      assert.ok(scopeRes?.detail?.includes('Administration'));

      // SUPER_ADMIN PATCH /teams/:id preserves >4 members, preserves captaincy/roles & syncs collaborators
      const patchRes = await routeRequest({
        method: 'PATCH',
        route: `/teams/${team1Id}`,
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          members: [
            { name: 'Cap Alpha', github: 'capalpha' },
            { name: 'Dev Dos', github: 'devdos' },
            { name: 'Dev Tres', github: 'devtres' },
            { name: 'Dev Cuatro', github: 'devcuatro' },
            { name: 'Dev Cinco', github: 'devcinco' },
          ],
        }),
        isHttps: false,
      });
      assert.equal(patchRes.status, 200);
      const patchedTeam = (
        patchRes.body as { data: { team: { members: Array<{ github: string; isCaptain?: boolean }> } } }
      ).data.team;
      assert.equal(patchedTeam.members.length, 5);
      assert.equal(patchedTeam.members[0]?.isCaptain, true);
    } finally {
      globalThis.fetch = originalFetch;
      setDbClientForTests(null);
      if (prevGh === undefined) delete process.env.GITHUB_TOKEN;
      else process.env.GITHUB_TOKEN = prevGh;
      if (prevOlimp === undefined) delete process.env.GITHUB_TOKEN_OLIMPIADAS;
      else process.env.GITHUB_TOKEN_OLIMPIADAS = prevOlimp;
    }
  });

  it('validates Vercel URLs, auto-detects Pages workflow mode, and exposes deploy URLs on leaderboard', async () => {
    assert.deepEqual(normalizeDeployHttpUrl(''), { ok: true, url: null });
    assert.deepEqual(normalizeDeployHttpUrl('arcade-kit.vercel.app'), {
      ok: true,
      url: 'https://arcade-kit.vercel.app/',
    });
    assert.equal(normalizeDeployHttpUrl('http://insecure.vercel.app').ok, false);
    assert.equal(normalizeDeployHttpUrl('http://localhost:3000').ok, false);
    assert.equal(normalizeDeployHttpUrl('javascript:alert(1)').ok, false);

    const prevOlimp = process.env.GITHUB_TOKEN_OLIMPIADAS;
    process.env.GITHUB_TOKEN_OLIMPIADAS = 'github_pat_workflow_mock';

    const memClient = createClient({ url: 'file::memory:' });
    setDbClientForTests(memClient);
    const originalFetch = globalThis.fetch;

    let pagesBuildType: 'legacy' | 'workflow' = 'legacy';
    let workflowDispatched = false;

    try {
      const loginRes = await routeRequest({
        method: 'POST',
        route: '/auth/login',
        query: {},
        headers: {},
        rawBody: JSON.stringify({ username: 'CIENCIA_TECNOLOGIA', password: 'CYT01012023' }),
        isHttps: false,
      });
      const superCookie = (loginRes.headers['Set-Cookie'] || '').split(';')[0] || '';

      const olyRes = await routeRequest({
        method: 'POST',
        route: '/olympiads',
        query: {},
        headers: { cookie: superCookie },
        rawBody: JSON.stringify({
          name: 'Olimpiada Workflow & Vercel',
          slug: 'olimpiada-workflow-vercel',
          githubTopic: 'workflow-vercel',
          status: 'ACTIVE',
        }),
        isHttps: false,
      });
      assert.equal(olyRes.status, 201);
      const olympiadId = (olyRes.body as { data: { olympiad: { id: number } } }).data.olympiad.id;

      globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        const method = init?.method || 'GET';
        if (/\/repos\/UPTPC\/[^/]+$/.test(url) && method === 'GET') {
          return new Response('', { status: 404 });
        }
        if (url.endsWith('/orgs/UPTPC/repos') && method === 'POST') {
          const bodyObj = JSON.parse(String(init?.body || '{}')) as { name?: string };
          const repo = bodyObj.name || 'repo-wf';
          return new Response(
            JSON.stringify({ name: repo, html_url: `https://github.com/UPTPC/${repo}` }),
            { status: 201 }
          );
        }
        if (url.includes('/topics') && method === 'PUT') {
          return new Response(JSON.stringify({ names: [] }), { status: 200 });
        }
        if (url.includes('/contents/README.md')) {
          return new Response(JSON.stringify({ sha: 'sha-readme', content: {} }), { status: 200 });
        }
        if (url.includes('/collaborators/') && method === 'PUT') {
          return new Response('', { status: 201 });
        }
        if (url.includes('/contents/.github/workflows/deploy.yml') && method === 'GET') {
          return new Response(
            JSON.stringify({
              content: Buffer.from('steps:\n  - uses: actions/deploy-pages@v4\n', 'utf8').toString('base64'),
            }),
            { status: 200 }
          );
        }
        if (url.includes('/contents/.github/workflows') && method === 'GET') {
          return new Response(
            JSON.stringify([
              { name: 'deploy.yml', path: '.github/workflows/deploy.yml', type: 'file' },
            ]),
            { status: 200 }
          );
        }
        if (url.endsWith('/actions/workflows') && method === 'GET') {
          return new Response(
            JSON.stringify({
              workflows: [
                {
                  id: 555,
                  name: 'Deploy Pages',
                  path: '.github/workflows/deploy.yml',
                  state: 'active',
                },
              ],
            }),
            { status: 200 }
          );
        }
        if (url.includes('/actions/workflows/555/dispatches') && method === 'POST') {
          workflowDispatched = true;
          return new Response(null, { status: 204 });
        }
        if (url.endsWith('/pages') && method === 'GET') {
          return new Response(
            JSON.stringify({
              html_url: 'https://uptpc.github.io/arcade-demo-eqwf/',
              status: 'built',
              build_type: pagesBuildType,
              https_enforced: true,
              source: pagesBuildType === 'legacy' ? { branch: 'produccion', path: '/' } : null,
            }),
            { status: 200 }
          );
        }
        if (url.endsWith('/pages') && method === 'POST') {
          return new Response(JSON.stringify({ message: 'Already enabled' }), { status: 409 });
        }
        if (url.endsWith('/pages') && method === 'PUT') {
          const bodyObj = JSON.parse(String(init?.body || '{}')) as {
            build_type?: 'legacy' | 'workflow';
          };
          if (bodyObj.build_type) pagesBuildType = bodyObj.build_type;
          return new Response(null, { status: 204 });
        }
        return new Response(`Unhandled mock URL: ${method} ${url}`, { status: 500 });
      }) as typeof fetch;

      const regRes = await routeRequest({
        method: 'POST',
        route: '/teams/register',
        query: {},
        headers: {},
        rawBody: JSON.stringify({
          olympiadId,
          projectName: 'Arcade Demo',
          teamName: 'EqWF',
          members: [{ name: 'Wf Dev', github: 'wfdev', isCaptain: true }],
        }),
        isHttps: false,
      });
      assert.equal(regRes.status, 201);
      const teamId = (regRes.body as { data: { team: { id: number } } }).data.team.id;
      const memberCookie = (regRes.headers['Set-Cookie'] || '').split(';')[0]!;

      const pagesRes = await routeRequest({
        method: 'POST',
        route: `/teams/${teamId}/pages`,
        query: {},
        headers: { cookie: memberCookie },
        rawBody: JSON.stringify({ branch: 'produccion', path: '/', buildType: 'auto' }),
        isHttps: false,
      });
      assert.equal(pagesRes.status, 200);
      const pagesData = (
        pagesRes.body as {
          data: { pages: { buildType: string; workflowDispatched?: boolean; htmlUrl: string } };
        }
      ).data.pages;
      assert.equal(pagesData.buildType, 'workflow');
      assert.equal(pagesData.workflowDispatched, true);
      assert.equal(workflowDispatched, true);

      const vercelRes = await routeRequest({
        method: 'PATCH',
        route: `/teams/${teamId}/deploy-url`,
        query: {},
        headers: { cookie: memberCookie },
        rawBody: JSON.stringify({ vercelUrl: 'arcade-demo.vercel.app' }),
        isHttps: false,
      });
      assert.equal(vercelRes.status, 200);
      assert.equal(
        (vercelRes.body as { data: { team: { vercelUrl: string } } }).data.team.vercelUrl,
        'https://arcade-demo.vercel.app/'
      );

      const lbRes = await routeRequest({
        method: 'GET',
        route: '/teams',
        query: { olympiadId: String(olympiadId) },
        headers: {},
        rawBody: '',
        isHttps: false,
      });
      assert.equal(lbRes.status, 200);
      const lbTeam = (
        lbRes.body as {
          data: { teams: Array<{ githubPagesUrl: string | null; vercelUrl: string | null }> };
        }
      ).data.teams[0]!;
      assert.equal(lbTeam.githubPagesUrl, 'https://uptpc.github.io/arcade-demo-eqwf/');
      assert.equal(lbTeam.vercelUrl, 'https://arcade-demo.vercel.app/');

      const badVercel = await routeRequest({
        method: 'PATCH',
        route: `/teams/${teamId}/deploy-url`,
        query: {},
        headers: { cookie: memberCookie },
        rawBody: JSON.stringify({ vercelUrl: 'http://localhost:3000' }),
        isHttps: false,
      });
      assert.equal(badVercel.status, 400);
    } finally {
      globalThis.fetch = originalFetch;
      setDbClientForTests(null);
      if (prevOlimp === undefined) delete process.env.GITHUB_TOKEN_OLIMPIADAS;
      else process.env.GITHUB_TOKEN_OLIMPIADAS = prevOlimp;
    }
  });

  it('rejects duplicate Vercel URLs across teams, allows clearing, and clears dead Vercel URLs on sync', async () => {
    const client = createClient({ url: ':memory:' });
    setDbClientForTests(client);
    const originalFetch = globalThis.fetch;

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('/repos/UPTPC/') && url.includes('/branches')) {
        return new Response(JSON.stringify([{ name: 'main', commit: { sha: 'abc1234' } }]), { status: 200 });
      }
      if (url.includes('/repos/UPTPC/') && url.includes('/commits')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      if (url.includes('/repos/UPTPC/') && url.includes('/pages')) {
        return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
      }
      if (url.includes('/repos/UPTPC/olimpiadas-programacion-juegos-2-kernel-studios')) {
        return new Response(JSON.stringify({ homepage: 'https://kernel-from-about.vercel.app' }), {
          status: 200,
        });
      }
      if (url.includes('/repos/UPTPC/')) {
        return new Response(JSON.stringify({ homepage: '' }), { status: 200 });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    }) as typeof fetch;

    try {
      const login = await routeRequest({
        method: 'POST',
        route: '/auth/login',
        query: {},
        headers: {},
        rawBody: JSON.stringify({ username: 'CIENCIA_TECNOLOGIA', password: 'CYT01012023' }),
        isHttps: false,
      });
      assert.equal(login.status, 200);
      const adminCookie = String(login.headers['Set-Cookie'] ?? '').split(';')[0] ?? '';

      const createOly = await routeRequest({
        method: 'POST',
        route: '/olympiads',
        query: {},
        headers: { cookie: adminCookie },
        rawBody: JSON.stringify({
          name: 'Olimpiada Vercel Guard',
          slug: 'olimpiada-vercel-guard',
          githubTopic: 'vercel-guard',
          status: 'ACTIVE',
          maxMembers: 4,
          maxReposPerCaptain: 5,
        }),
        isHttps: false,
      });
      assert.equal(createOly.status, 201);
      const olympiadId = (createOly.body as { data: { olympiad: { id: number } } }).data.olympiad.id;

      await client.execute({
        sql: `INSERT INTO olympiad_teams
                (olympiad_id, team_name, team_slug, project_name, github_repo, github_url, members_json, vercel_url)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          olympiadId,
          'Luis Jimenez',
          'luis-jimenez',
          'Quimera',
          'olimpiadas-programacion-juegos-2-luis-jimenez',
          'https://github.com/UPTPC/olimpiadas-programacion-juegos-2-luis-jimenez',
          JSON.stringify([{ name: 'Luis', github: 'luisjimenez', isCaptain: true }]),
          'https://proyecto-quimera.vercel.app/',
        ],
      });
      const team2Insert = await client.execute({
        sql: `INSERT INTO olympiad_teams
                (olympiad_id, team_name, team_slug, project_name, github_repo, github_url, members_json, vercel_url)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          olympiadId,
          'Kernel Studios',
          'kernel-studios',
          'Kernel Game',
          'olimpiadas-programacion-juegos-2-kernel-studios',
          'https://github.com/UPTPC/olimpiadas-programacion-juegos-2-kernel-studios',
          JSON.stringify([{ name: 'Kernel', github: 'kerneldev', isCaptain: true }]),
          null,
        ],
      });
      const team2Id = Number(team2Insert.lastInsertRowid);

      // Duplicate URL registered by another team in the same olympiad must be rejected with 409
      const dupRes = await routeRequest({
        method: 'PATCH',
        route: `/teams/${team2Id}/deploy-url`,
        query: {},
        headers: { cookie: adminCookie },
        rawBody: JSON.stringify({ vercelUrl: 'https://proyecto-quimera.vercel.app' }),
        isHttps: false,
      });
      assert.equal(dupRes.status, 409);

      // Distinct URL succeeds, and clearing (null) succeeds even if another team has something else
      const okRes = await routeRequest({
        method: 'PATCH',
        route: `/teams/${team2Id}/deploy-url`,
        query: {},
        headers: { cookie: adminCookie },
        rawBody: JSON.stringify({ vercelUrl: 'https://kernel-game.vercel.app/' }),
        isHttps: false,
      });
      assert.equal(okRes.status, 200);
      assert.equal(
        (okRes.body as { data: { team: { vercelUrl: string | null } } }).data.team.vercelUrl,
        'https://kernel-game.vercel.app/'
      );

      // Sync with dead deployment checker automatically clears stale vercel_url on team 2 while keeping live team 1
      const syncReport = await syncTeamsForOlympiad(client, olympiadId, undefined, undefined, {
        checkDeployUrl: async (url) => !url.includes('kernel-game.vercel.app'),
      });
      assert.deepEqual(syncReport.errors, []);

      const lbAfterSync = await routeRequest({
        method: 'GET',
        route: '/teams',
        query: { olympiadId: String(olympiadId) },
        headers: {},
        rawBody: '',
        isHttps: false,
      });
      const teamsAfter = (
        lbAfterSync.body as { data: { teams: Array<{ id: number; vercelUrl: string | null }> } }
      ).data.teams;
      const t1After = teamsAfter.find((t) => t.id !== team2Id)!;
      const t2After = teamsAfter.find((t) => t.id === team2Id)!;
      assert.equal(t1After.vercelUrl, 'https://proyecto-quimera.vercel.app/');
      assert.equal(t2After.vercelUrl, null);

      // Explicit clearing via PATCH /deploy-url with null also works
      const clearRes = await routeRequest({
        method: 'PATCH',
        route: `/teams/${t1After.id}/deploy-url`,
        query: {},
        headers: { cookie: adminCookie },
        rawBody: JSON.stringify({ vercelUrl: null }),
        isHttps: false,
      });
      assert.equal(clearRes.status, 200);
      assert.equal(
        (clearRes.body as { data: { team: { vercelUrl: string | null } } }).data.team.vercelUrl,
        null
      );

      // Sync with GitHub token reads About -> Website (homepage) and sets vercelUrl when alive
      const homepageSyncReport = await syncTeamsForOlympiad(
        client,
        olympiadId,
        team2Id,
        'ghp_test_token',
        { checkDeployUrl: async () => true }
      );
      assert.deepEqual(homepageSyncReport.errors, []);

      const lbAfterHomepage = await routeRequest({
        method: 'GET',
        route: '/teams',
        query: { olympiadId: String(olympiadId) },
        headers: {},
        rawBody: '',
        isHttps: false,
      });
      const t2Homepage = (
        lbAfterHomepage.body as { data: { teams: Array<{ id: number; vercelUrl: string | null }> } }
      ).data.teams.find((t) => t.id === team2Id)!;
      assert.equal(t2Homepage.vercelUrl, 'https://kernel-from-about.vercel.app/');
    } finally {
      globalThis.fetch = originalFetch;
      setDbClientForTests(null);
    }
  });
});
