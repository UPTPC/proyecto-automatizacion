import type {
  ActivityLog,
  LeaderboardEntry,
  Olympiad,
  ParticipantSession,
  ParticipantTeamOverview,
  SyncReport,
  TeamRegistrationResponse,
  UserActivitySummary,
} from '../shared/types.js';
import { formatDateTime, MAX_TEAM_MEMBERS } from '../shared/utils.js';
import { apiRequest } from './shared/api.js';
import { renderLeaderboardRows } from './shared/components.js';
import { activityBadge, byId, esc, olympiadStatusBadge, showAlert } from './shared/dom.js';
import { mountInstitutionalChrome } from './shared/layout.js';

interface PortalState {
  olympiads: Olympiad[];
  selectedOlympiadId: number | null;
  teams: LeaderboardEntry[];
  oauthEnabled: boolean;
  participant: ParticipantSession | null;
  myTeams: ParticipantTeamOverview[];
}

const state: PortalState = {
  olympiads: [],
  selectedOlympiadId: null,
  teams: [],
  oauthEnabled: false,
  participant: null,
  myTeams: [],
};

function getSelectedOlympiad(): Olympiad | undefined {
  return state.olympiads.find((o) => o.id === state.selectedOlympiadId);
}

function getCurrentMaxMembers(): number {
  return getSelectedOlympiad()?.maxMembers ?? MAX_TEAM_MEMBERS;
}

function syncMemberRowsToLimit(): void {
  const maxMembers = getCurrentMaxMembers();
  const container = byId<HTMLDivElement>('members-container');
  byId('members-heading').textContent = `Integrantes del Equipo (máximo ${maxMembers})`;

  let rows = Array.from(container.querySelectorAll('.member-row'));
  while (rows.length > maxMembers) {
    const last = rows.pop();
    last?.remove();
  }
  if (rows.length === 0) {
    addMemberRow();
  }
  updateAddMemberButton();
}

function addMemberRow(nameVal = '', githubVal = ''): void {
  const maxMembers = getCurrentMaxMembers();
  const container = byId<HTMLDivElement>('members-container');
  const currentRows = container.querySelectorAll('.member-row').length;
  if (currentRows >= maxMembers) return;

  const idx = currentRows + 1;
  const row = document.createElement('div');
  row.className = 'row g-2 align-items-center member-row';
  row.innerHTML = `
    <div class="col-md-5">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${idx}" value="${esc(nameVal)}" maxlength="80">
    </div>
    <div class="col-md-5">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${esc(githubVal)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-2 text-end">
      ${idx > 1 ? '<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>' : '<span class="small text-muted">Líder</span>'}
    </div>
  `;

  row.querySelector('.btn-remove-member')?.addEventListener('click', () => {
    row.remove();
    updateAddMemberButton();
  });

  container.appendChild(row);
  updateAddMemberButton();
}

function updateAddMemberButton(): void {
  const maxMembers = getCurrentMaxMembers();
  const container = byId<HTMLDivElement>('members-container');
  const count = container.querySelectorAll('.member-row').length;
  const btn = byId<HTMLButtonElement>('btn-add-member');
  btn.disabled = count >= maxMembers;
}

function renderOlympiadSelector(): void {
  const select = byId<HTMLSelectElement>('olympiad-select');
  const badgeEl = byId<HTMLSpanElement>('olympiad-status-badge');
  const metaEl = byId<HTMLDivElement>('olympiad-meta');
  const submitBtn = byId<HTMLButtonElement>('btn-register-submit');
  const noActiveBanner = byId<HTMLDivElement>('no-active-banner');
  const registerLi = byId<HTMLLIElement>('tab-btn-register-li');

  const hasActive = state.olympiads.some((o) => o.status === 'ACTIVE');
  noActiveBanner.classList.toggle('d-none', hasActive);
  noActiveBanner.classList.toggle('d-flex', !hasActive);
  registerLi.classList.toggle('d-none', !hasActive);

  if (state.olympiads.length === 0) {
    select.innerHTML = '<option value="">No hay olimpiadas registradas aún</option>';
    badgeEl.innerHTML = '';
    metaEl.textContent = 'Aún no existen ediciones activas ni resultados de olimpiadas anteriores.';
    submitBtn.disabled = true;
    byId<HTMLButtonElement>('tab-btn-leaderboard').click();
    return;
  }

  select.innerHTML = state.olympiads
    .map((o) => `<option value="${o.id}">${esc(o.name)} • ${esc(o.category)} (${esc(o.status)})</option>`)
    .join('');

  if (!state.selectedOlympiadId || !state.olympiads.some((o) => o.id === state.selectedOlympiadId)) {
    const active = state.olympiads.find((o) => o.status === 'ACTIVE') ?? state.olympiads[0];
    state.selectedOlympiadId = active?.id ?? null;
  }

  if (state.selectedOlympiadId) {
    select.value = String(state.selectedOlympiadId);
  }

  const current = getSelectedOlympiad();
  if (current) {
    badgeEl.innerHTML = olympiadStatusBadge(current.status);
    metaEl.innerHTML = `
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">
        <i class="bi bi-tag-fill me-1"></i>${esc(current.category)}
      </span>
      <span class="badge bg-light text-dark border me-1">Máx. ${current.maxMembers} integrantes</span>
      Topic: <code>${esc(current.githubTopic)}</code>
    `;
    submitBtn.disabled = current.status !== 'ACTIVE';
    syncMemberRowsToLimit();
  }

  if (!hasActive) {
    byId<HTMLButtonElement>('tab-btn-leaderboard').click();
  }
}

function renderTeamFilterOptions(): void {
  const select = byId<HTMLSelectElement>('progress-team-filter');
  const prev = select.value;
  select.innerHTML = '<option value="">Todos los equipos participantes</option>';
  for (const team of state.teams) {
    const opt = document.createElement('option');
    opt.value = String(team.id);
    opt.textContent = `${team.teamName} — ${team.projectName}`;
    select.appendChild(opt);
  }
  if (prev && state.teams.some((t) => String(t.id) === prev)) {
    select.value = prev;
  }
}

async function openTeamProgress(olympiadId: number, teamId: number, syncFirst = false): Promise<void> {
  if (state.selectedOlympiadId !== olympiadId && state.olympiads.some((o) => o.id === olympiadId)) {
    state.selectedOlympiadId = olympiadId;
    renderOlympiadSelector();
    await loadTeamsAndLeaderboard();
  }

  if (syncFirst) {
    await apiRequest<SyncReport>('/sync', {
      method: 'POST',
      body: { olympiadId, teamId },
    });
    await loadMyTeams();
    await loadTeamsAndLeaderboard();
  }

  const filterSelect = byId<HTMLSelectElement>('progress-team-filter');
  filterSelect.value = String(teamId);
  byId<HTMLInputElement>('progress-user-filter').value = '';
  byId<HTMLButtonElement>('tab-btn-progress').click();
  await loadProgress();
}

function renderParticipantSessionCard(): void {
  const loggedOutBox = byId('participant-logged-out');
  const loggedInBox = byId('participant-logged-in');
  const oauthBtn = byId<HTMLAnchorElement>('btn-github-oauth-login');

  if (!state.oauthEnabled) {
    oauthBtn.title = 'Configura GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET para habilitar OAuth';
  }

  if (!state.participant) {
    loggedOutBox.classList.remove('d-none');
    loggedOutBox.classList.add('d-flex');
    loggedInBox.classList.add('d-none');
    return;
  }

  loggedOutBox.classList.add('d-none');
  loggedOutBox.classList.remove('d-flex');
  loggedInBox.classList.remove('d-none');

  const avatar = byId<HTMLImageElement>('participant-avatar');
  if (state.participant.avatarUrl) {
    avatar.src = state.participant.avatarUrl;
    avatar.classList.remove('d-none');
  } else {
    avatar.classList.add('d-none');
  }

  byId('participant-identity').textContent = `${state.participant.displayName} (@${state.participant.githubUsername})`;
  byId('participant-auth-mode').textContent =
    state.participant.authMode === 'github_oauth'
      ? 'Conectado con GitHub OAuth • Mostrando tus retos y repositorios inscritos'
      : 'Sesión automática de inscripción • Conecta GitHub OAuth cuando quieras desde otro equipo';

  const listEl = byId('my-teams-list');
  if (state.myTeams.length === 0) {
    listEl.innerHTML = `
      <div class="col-12 small text-muted">
        Tu usuario <code>@${esc(state.participant.githubUsername)}</code> aún no aparece en ningún equipo registrado en estas olimpiadas. Registra tu equipo abajo para iniciar tu repositorio.
      </div>`;
    return;
  }

  listEl.innerHTML = state.myTeams
    .map(
      (t) => `
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${esc(t.projectName)} <span class="text-muted fw-normal">(${esc(t.teamName)})</span></div>
          <div class="text-muted">${esc(t.olympiadName)} • ${esc(t.olympiadCategory)}</div>
          <div class="mt-1">
            <a href="${esc(t.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold me-2">
              <i class="bi bi-github me-1"></i>UPTPC/${esc(t.githubRepo)}
            </a>
            <span class="badge bg-primary-subtle text-primary">${t.activity.commits} Commits</span>
            <span class="badge bg-info-subtle text-info-emphasis">${t.activity.branches} Ramas</span>
            <span class="badge bg-success-subtle text-success">${t.activity.merges} Merges</span>
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-uptpc btn-view-my-progress" data-olympiad-id="${t.olympiadId}" data-team-id="${t.id}">
          <i class="bi bi-activity me-1"></i>Ver Avances
        </button>
      </div>
    </div>`
    )
    .join('');

  listEl.querySelectorAll('.btn-view-my-progress').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = btn as HTMLElement;
      const olympiadId = Number(el.dataset.olympiadId);
      const teamId = Number(el.dataset.teamId);
      if (olympiadId && teamId) {
        void openTeamProgress(olympiadId, teamId, false);
      }
    });
  });
}

async function loadMyTeams(): Promise<void> {
  const data = await apiRequest<{
    participant: ParticipantSession | null;
    teams: ParticipantTeamOverview[];
  }>('/my-teams');
  state.participant = data.participant;
  state.myTeams = data.teams;
  renderParticipantSessionCard();
}

async function loadParticipantSession(): Promise<void> {
  const status = await apiRequest<{
    oauthEnabled: boolean;
    participant: ParticipantSession | null;
  }>('/auth/github/status');
  state.oauthEnabled = status.oauthEnabled;
  state.participant = status.participant;
  if (state.participant) {
    await loadMyTeams();
  } else {
    renderParticipantSessionCard();
  }
}

async function loadTeamsAndLeaderboard(): Promise<void> {
  if (!state.selectedOlympiadId) {
    state.teams = [];
    byId('leaderboard-body').innerHTML = renderLeaderboardRows([]);
    renderTeamFilterOptions();
    return;
  }

  const data = await apiRequest<{ teams: LeaderboardEntry[] }>(
    `/teams?olympiadId=${state.selectedOlympiadId}`
  );
  state.teams = data.teams;
  byId('leaderboard-body').innerHTML = renderLeaderboardRows(state.teams);
  renderTeamFilterOptions();
}

async function loadProgress(): Promise<void> {
  const summaryBody = byId('progress-summary-body');
  const logsBody = byId('progress-logs-body');

  if (!state.selectedOlympiadId) {
    summaryBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">Selecciona una olimpiada.</td></tr>';
    logsBody.innerHTML = '';
    return;
  }

  const teamId = byId<HTMLSelectElement>('progress-team-filter').value;
  const username = byId<HTMLInputElement>('progress-user-filter').value.trim();

  const params = new URLSearchParams({ olympiadId: String(state.selectedOlympiadId) });
  if (teamId) params.set('teamId', teamId);
  if (username) params.set('githubUsername', username);

  const data = await apiRequest<{
    userSummaries: UserActivitySummary[];
    logs: ActivityLog[];
  }>(`/progress?${params.toString()}`);

  if (data.userSummaries.length === 0) {
    summaryBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-4">
          Aún no hay actividad registrada para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar desde los repositorios.
        </td>
      </tr>`;
  } else {
    summaryBody.innerHTML = data.userSummaries
      .map(
        (u) => `
      <tr>
        <td class="fw-bold"><i class="bi bi-person-badge me-1 text-primary"></i>@${esc(u.githubUsername)}</td>
        <td>
          <div class="fw-semibold">${esc(u.teamName)}</div>
          <div class="small text-muted">${esc(u.projectName)}</div>
        </td>
        <td class="text-center"><span class="badge bg-primary-subtle text-primary fs-6">${u.commits}</span></td>
        <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis fs-6">${u.branches}</span></td>
        <td class="text-center"><span class="badge bg-success-subtle text-success fs-6">${u.merges}</span></td>
        <td class="small text-muted">${esc(formatDateTime(u.lastActivityAt))}</td>
      </tr>`
      )
      .join('');
  }

  if (data.logs.length === 0) {
    logsBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">Sin eventos registrados.</td></tr>';
  } else {
    logsBody.innerHTML = data.logs
      .map(
        (log) => `
      <tr>
        <td>${activityBadge(log.activityType)}</td>
        <td class="fw-semibold">@${esc(log.githubUsername)}</td>
        <td class="small">${esc(log.teamName || '')} <span class="text-muted">(${esc(log.githubRepo || '')})</span></td>
        <td><code>${esc(log.refName)}</code></td>
        <td class="small">${esc(log.summary)}</td>
        <td class="small text-muted">${esc(formatDateTime(log.recordedAt))}</td>
      </tr>`
      )
      .join('');
  }
}

async function handleRegisterSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  if (!state.selectedOlympiadId) {
    showAlert('portal-alert', 'Debes seleccionar una olimpiada activa.', 'warning');
    return;
  }

  const projectName = byId<HTMLInputElement>('reg-project-name').value.trim();
  const teamName = byId<HTMLInputElement>('reg-team-name').value.trim();
  const description = byId<HTMLTextAreaElement>('reg-description').value.trim();

  const members: Array<{ name: string; github: string }> = [];
  document.querySelectorAll('.member-row').forEach((row) => {
    const name = (row.querySelector('.member-name') as HTMLInputElement).value.trim();
    const github = (row.querySelector('.member-github') as HTMLInputElement).value.trim().replace(/^@+/, '');
    if (name && github) members.push({ name, github });
  });

  const submitBtn = byId<HTMLButtonElement>('btn-register-submit');
  const loading = byId<HTMLSpanElement>('register-loading');
  submitBtn.disabled = true;
  loading.classList.remove('d-none');

  try {
    const result = await apiRequest<TeamRegistrationResponse>('/teams/register', {
      method: 'POST',
      body: {
        olympiadId: state.selectedOlympiadId,
        projectName,
        teamName,
        description,
        members,
      },
    });

    const inviteBadges = result.collaborators
      .map((c) => {
        const cls =
          c.status === 'invited' || c.status === 'already_collaborator' ? 'bg-success' : 'bg-warning text-dark';
        const label =
          c.status === 'invited'
            ? 'Invitación enviada'
            : c.status === 'already_collaborator'
              ? 'Colaborador activo'
              : c.detail || c.status;
        return `<li><code>@${esc(c.username)}</code> — <span class="badge ${cls}">${esc(label)}</span></li>`;
      })
      .join('');

    const resultBox = byId<HTMLDivElement>('register-result');
    resultBox.classList.remove('d-none');
    resultBox.innerHTML = `
      <div class="alert alert-success border-success-subtle">
        <h3 class="h6 fw-bold mb-2"><i class="bi bi-check-circle-fill me-1"></i>¡Equipo registrado y repositorio creado en UPTPC!</h3>
        <p class="small mb-2">
          Repositorio oficial:
          <a href="${esc(result.team.githubUrl)}" target="_blank" rel="noopener" class="fw-bold">${esc(result.team.githubUrl)}</a>
        </p>
        <p class="small mb-2">
          <strong>Paso obligatorio para cada integrante:</strong> aceptar la invitación en
          <a href="${esc(result.invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold">${esc(result.invitationsUrl)}</a>
        </p>
        <ul class="small mb-3">${inviteBadges}</ul>
        <div class="code-snippet mb-0">git clone ${esc(result.team.githubUrl)}.git
cd ${esc(result.team.githubRepo)}
git checkout -b avance
git push -u origin avance</div>
      </div>
    `;

    byId<HTMLFormElement>('team-register-form').reset();
    await loadParticipantSession();
    await refreshOlympiadData();
    showAlert(
      'portal-alert',
      `Equipo "${result.team.teamName}" inscrito correctamente y sesión automática activada para ver tus avances.`,
      'success'
    );
  } catch (err) {
    showAlert('portal-alert', err instanceof Error ? err.message : 'Error registrando equipo.', 'danger');
  } finally {
    submitBtn.disabled = getSelectedOlympiad()?.status !== 'ACTIVE';
    loading.classList.add('d-none');
  }
}

async function refreshOlympiadData(): Promise<void> {
  await loadTeamsAndLeaderboard();
  await loadProgress();
}

async function initPortal(): Promise<void> {
  mountInstitutionalChrome('portal');
  addMemberRow();
  addMemberRow();

  byId('btn-add-member').addEventListener('click', () => addMemberRow());
  byId('team-register-form').addEventListener('submit', (e) => void handleRegisterSubmit(e));

  byId('olympiad-select').addEventListener('change', (e) => {
    const val = Number((e.target as HTMLSelectElement).value);
    state.selectedOlympiadId = val || null;
    renderOlympiadSelector();
    void refreshOlympiadData();
  });

  byId('progress-team-filter').addEventListener('change', () => void loadProgress());
  byId('progress-user-filter').addEventListener('input', () => void loadProgress());

  byId('btn-participant-logout').addEventListener('click', async () => {
    await apiRequest('/auth/github/logout', { method: 'POST' });
    state.participant = null;
    state.myTeams = [];
    renderParticipantSessionCard();
  });

  byId('btn-sync-my-teams').addEventListener('click', async () => {
    if (state.myTeams.length === 0) return;
    const btn = byId<HTMLButtonElement>('btn-sync-my-teams');
    btn.disabled = true;
    try {
      const first = state.myTeams[0]!;
      await openTeamProgress(first.olympiadId, first.id, true);
      showAlert('portal-alert', 'Commits y ramas sincronizados desde GitHub hacia Turso.', 'success');
    } catch (err) {
      showAlert('portal-alert', err instanceof Error ? err.message : 'Error sincronizando avances.', 'danger');
    } finally {
      btn.disabled = false;
    }
  });

  byId('btn-refresh-leaderboard').addEventListener('click', () => void loadTeamsAndLeaderboard());
  byId('btn-sync-progress').addEventListener('click', async () => {
    if (!state.selectedOlympiadId) return;
    const btn = byId<HTMLButtonElement>('btn-sync-progress');
    btn.disabled = true;
    try {
      const teamVal = byId<HTMLSelectElement>('progress-team-filter').value;
      const report = await apiRequest<SyncReport>('/sync', {
        method: 'POST',
        body: {
          olympiadId: state.selectedOlympiadId,
          ...(teamVal ? { teamId: Number(teamVal) } : {}),
        },
      });
      await refreshOlympiadData();
      if (state.participant) await loadMyTeams();
      showAlert(
        'portal-alert',
        `Sincronización completada: ${report.syncedTeams} equipo(s), ${report.newLogs} nuevo(s) evento(s) guardados en Turso.`,
        report.errors.length > 0 ? 'warning' : 'success'
      );
    } catch (err) {
      showAlert('portal-alert', err instanceof Error ? err.message : 'Error sincronizando GitHub.', 'danger');
    } finally {
      btn.disabled = false;
    }
  });

  const urlParams = new URLSearchParams(window.location.search);
  const oauthStatus = urlParams.get('oauth');
  if (oauthStatus === 'unconfigured') {
    showAlert(
      'portal-alert',
      'Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesión OAuth con GitHub. Si acabas de registrar tu equipo, tu sesión automática sigue activa.',
      'warning'
    );
  } else if (oauthStatus === 'error') {
    showAlert('portal-alert', 'No se pudo completar el inicio de sesión con GitHub. Intenta nuevamente.', 'danger');
  }

  try {
    const [olyData] = await Promise.all([
      apiRequest<{ olympiads: Olympiad[] }>('/olympiads'),
      loadParticipantSession(),
    ]);
    state.olympiads = olyData.olympiads;
    renderOlympiadSelector();

    if (oauthStatus === 'ok' && state.myTeams.length > 0) {
      const target = state.myTeams[0]!;
      await openTeamProgress(target.olympiadId, target.id, true);
      showAlert(
        'portal-alert',
        `¡Bienvenido @${state.participant?.githubUsername}! Mostrando los avances de tu equipo "${target.teamName}".`,
        'success'
      );
    } else {
      await refreshOlympiadData();
    }
  } catch (err) {
    showAlert('portal-alert', err instanceof Error ? err.message : 'No se pudieron cargar las olimpiadas.', 'danger');
  }
}

void initPortal();
