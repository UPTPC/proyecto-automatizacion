import type {
  ActivityLog,
  LeaderboardEntry,
  Olympiad,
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
  memberCount: number;
}

const state: PortalState = {
  olympiads: [],
  selectedOlympiadId: null,
  teams: [],
  memberCount: 0,
};

function getSelectedOlympiad(): Olympiad | undefined {
  return state.olympiads.find((o) => o.id === state.selectedOlympiadId);
}

function addMemberRow(nameVal = '', githubVal = ''): void {
  const container = byId<HTMLDivElement>('members-container');
  const currentRows = container.querySelectorAll('.member-row').length;
  if (currentRows >= MAX_TEAM_MEMBERS) return;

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
  const container = byId<HTMLDivElement>('members-container');
  const count = container.querySelectorAll('.member-row').length;
  const btn = byId<HTMLButtonElement>('btn-add-member');
  btn.disabled = count >= MAX_TEAM_MEMBERS;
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
      Topic: <code>${esc(current.githubTopic)}</code> • Slug: <code>${esc(current.slug)}</code>
    `;
    submitBtn.disabled = current.status !== 'ACTIVE';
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
    await refreshOlympiadData();
    showAlert('portal-alert', `Equipo "${result.team.teamName}" inscrito correctamente.`, 'success');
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

  try {
    const data = await apiRequest<{ olympiads: Olympiad[] }>('/olympiads');
    state.olympiads = data.olympiads;
    renderOlympiadSelector();
    await refreshOlympiadData();
  } catch (err) {
    showAlert('portal-alert', err instanceof Error ? err.message : 'No se pudieron cargar las olimpiadas.', 'danger');
  }
}

void initPortal();
