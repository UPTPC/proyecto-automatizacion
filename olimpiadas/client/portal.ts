import type {
  ActivityLog,
  ActivityType,
  BranchInsight,
  LeaderboardEntry,
  Olympiad,
  ParticipantSession,
  ParticipantTeamOverview,
  ProgressTotals,
  SyncReport,
  TeamProgressSummaryRow,
  TeamRegistrationResponse,
  UserActivitySummary,
} from '../shared/types.js';
import { formatDateTime, MAX_TEAM_MEMBERS } from '../shared/utils.js';
import { apiRequest } from './shared/api.js';
import { renderLeaderboardRows } from './shared/components.js';
import {
  activityBadge,
  byId,
  esc,
  olympiadStatusBadge,
  showAlert,
  showFeedbackModal,
  showImageModal,
  showPdfModal,
} from './shared/dom.js';
import { mountInstitutionalChrome } from './shared/layout.js';

interface ProgressPayload {
  userSummaries: UserActivitySummary[];
  branchInsights: BranchInsight[];
  totals: ProgressTotals;
  teamSummaries: TeamProgressSummaryRow[];
  logs: ActivityLog[];
}

interface PortalState {
  olympiads: Olympiad[];
  selectedOlympiadId: number | null;
  teams: LeaderboardEntry[];
  oauthEnabled: boolean;
  participant: ParticipantSession | null;
  myTeams: ParticipantTeamOverview[];
  activeMyTeamId: number | null;
  lastProgress: ProgressPayload | null;
  timelineTypeFilter: 'ALL' | ActivityType;
  timelineUserFilter: string;
}

const state: PortalState = {
  olympiads: [],
  selectedOlympiadId: null,
  teams: [],
  oauthEnabled: false,
  participant: null,
  myTeams: [],
  activeMyTeamId: null,
  lastProgress: null,
  timelineTypeFilter: 'ALL',
  timelineUserFilter: '',
};

function getSelectedOlympiad(): Olympiad | undefined {
  return state.olympiads.find((o) => o.id === state.selectedOlympiadId);
}

function getMyTeamsInSelectedOlympiad(): ParticipantTeamOverview[] {
  return state.myTeams.filter((t) => t.olympiadId === state.selectedOlympiadId);
}

function getCurrentMaxMembers(): number {
  return getSelectedOlympiad()?.maxMembers ?? MAX_TEAM_MEMBERS;
}

function updateGateVisibility(): void {
  const loggedIn = state.participant !== null;
  byId('participant-login-gate').classList.toggle('d-none', loggedIn);
  byId('portal-workspace').classList.toggle('d-none', !loggedIn);
  byId('hero-olympiad-selector').classList.toggle('d-none', !loggedIn);
  byId('oauth-unconfigured-hint').classList.toggle('d-none', loggedIn || state.oauthEnabled);
}

function prefillLeaderMemberIfEmpty(): void {
  if (!state.participant) return;
  const firstRow = document.querySelector('.member-row');
  if (!firstRow) return;
  const nameInput = firstRow.querySelector('.member-name') as HTMLInputElement | null;
  const ghInput = firstRow.querySelector('.member-github') as HTMLInputElement | null;
  if (nameInput && !nameInput.value.trim()) {
    nameInput.value = state.participant.displayName || state.participant.githubUsername;
  }
  if (ghInput && !ghInput.value.trim()) {
    ghInput.value = state.participant.githubUsername;
  }
}

function syncMemberRowsToLimit(): void {
  const maxMembers = getCurrentMaxMembers();
  const container = byId<HTMLDivElement>('members-container');
  byId('members-heading').textContent = `Integrantes del Equipo (máximo ${maxMembers})`;

  const rows = Array.from(container.querySelectorAll('.member-row'));
  while (rows.length > maxMembers) {
    const last = rows.pop();
    last?.remove();
  }
  if (rows.length === 0) {
    addMemberRow();
  }
  prefillLeaderMemberIfEmpty();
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
  const showcaseCard = byId<HTMLDivElement>('olympiad-event-showcase');

  const hasActive = state.olympiads.some((o) => o.status === 'ACTIVE');
  noActiveBanner.classList.toggle('d-none', hasActive);
  noActiveBanner.classList.toggle('d-flex', !hasActive);
  registerLi.classList.toggle('d-none', !hasActive);

  if (state.olympiads.length === 0) {
    select.innerHTML = '<option value="">No hay olimpiadas registradas aún</option>';
    badgeEl.innerHTML = '';
    metaEl.textContent = 'Aún no existen ediciones activas ni resultados de olimpiadas anteriores.';
    showcaseCard.classList.add('d-none');
    submitBtn.disabled = true;
    byId<HTMLButtonElement>('tab-btn-leaderboard').click();
    return;
  }

  select.innerHTML = state.olympiads
    .map((o) => `<option value="${o.id}">${esc(o.name)} • ${esc(o.category)} (${esc(o.status)})</option>`)
    .join('');

  if (!state.selectedOlympiadId || !state.olympiads.some((o) => o.id === state.selectedOlympiadId)) {
    const myActiveTeam = state.myTeams.find((t) =>
      state.olympiads.some((o) => o.id === t.olympiadId && o.status === 'ACTIVE')
    );
    const active =
      (myActiveTeam ? state.olympiads.find((o) => o.id === myActiveTeam.olympiadId) : undefined) ??
      state.olympiads.find((o) => o.status === 'ACTIVE') ??
      state.olympiads[0];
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

    const hasDesc = Boolean(current.description && current.description.trim());
    const hasImg = Boolean(current.imageUrl && current.imageUrl.trim());
    showcaseCard.classList.toggle('d-none', !hasDesc && !hasImg);
    if (hasDesc || hasImg) {
      const imgCol = byId<HTMLDivElement>('olympiad-event-image-col');
      const infoCol = byId<HTMLDivElement>('olympiad-event-info-col');
      const imgEl = byId<HTMLImageElement>('olympiad-event-image');
      const triggerBtn = byId<HTMLButtonElement>('olympiad-event-image-trigger');
      const zoomBtn = byId<HTMLButtonElement>('olympiad-event-image-zoom-btn');
      const titleEl = byId<HTMLHeadingElement>('olympiad-event-title');
      const catBadge = byId<HTMLSpanElement>('olympiad-event-category-badge');
      const descEl = byId<HTMLParagraphElement>('olympiad-event-description');

      titleEl.textContent = current.name;
      catBadge.innerHTML = `<i class="bi bi-tag-fill me-1"></i>${esc(current.category)}`;
      descEl.textContent = hasDesc ? current.description : 'Sin descripción adicional registrada para este evento.';
      descEl.classList.toggle('fst-italic', !hasDesc);

      if (hasImg && current.imageUrl) {
        const imageUrl = current.imageUrl;
        imgEl.src = imageUrl;
        imgEl.alt = `Imagen oficial de ${current.name}`;
        imgCol.classList.remove('d-none');
        infoCol.className = 'col-md-8 col-lg-9';
        const openModal = (): void => {
          showImageModal({
            title: current.name,
            imageUrl,
            subtitle: current.category,
          });
        };
        triggerBtn.onclick = openModal;
        zoomBtn.onclick = openModal;
      } else {
        imgEl.removeAttribute('src');
        triggerBtn.onclick = null;
        zoomBtn.onclick = null;
        imgCol.classList.add('d-none');
        infoCol.className = 'col-12';
      }
    }

    submitBtn.disabled = current.status !== 'ACTIVE';
    syncMemberRowsToLimit();
  }

  if (!hasActive) {
    byId<HTMLButtonElement>('tab-btn-leaderboard').click();
  }
}

function renderMyTeamProgressSelector(): void {
  const myTeamsInOly = getMyTeamsInSelectedOlympiad();
  const select = byId<HTMLSelectElement>('progress-team-filter');
  const labelEl = byId('progress-my-team-label');
  const noTeamBanner = byId('progress-no-team-banner');
  const detailBox = byId('progress-my-team-detail');

  if (myTeamsInOly.length === 0) {
    state.activeMyTeamId = null;
    select.innerHTML = '';
    select.classList.add('d-none');
    labelEl.textContent = 'No perteneces a ningún equipo registrado en esta olimpiada.';
    noTeamBanner.classList.remove('d-none');
    detailBox.classList.add('d-none');
    return;
  }

  noTeamBanner.classList.add('d-none');
  detailBox.classList.remove('d-none');

  if (!state.activeMyTeamId || !myTeamsInOly.some((t) => t.id === state.activeMyTeamId)) {
    state.activeMyTeamId = myTeamsInOly[0]!.id;
  }

  select.innerHTML = myTeamsInOly
    .map((t) => `<option value="${t.id}">${esc(t.teamName)} — ${esc(t.projectName)}</option>`)
    .join('');
  select.value = String(state.activeMyTeamId);
  select.classList.toggle('d-none', myTeamsInOly.length <= 1);

  const activeTeam = myTeamsInOly.find((t) => t.id === state.activeMyTeamId) ?? myTeamsInOly[0]!;
  labelEl.innerHTML = `Equipo: <strong>${esc(activeTeam.teamName)}</strong> (${esc(activeTeam.projectName)}) • <a href="${esc(activeTeam.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">UPTPC/${esc(activeTeam.githubRepo)}</a>`;
}

async function openTeamProgress(olympiadId: number, teamId: number, syncFirst = false): Promise<void> {
  if (state.selectedOlympiadId !== olympiadId && state.olympiads.some((o) => o.id === olympiadId)) {
    state.selectedOlympiadId = olympiadId;
    renderOlympiadSelector();
    await loadTeamsAndLeaderboard();
  }

  state.activeMyTeamId = teamId;
  state.timelineUserFilter = '';

  if (syncFirst) {
    await apiRequest<SyncReport>('/sync', {
      method: 'POST',
      body: { olympiadId, teamId },
    });
    await loadMyTeams();
    await loadTeamsAndLeaderboard();
  }

  renderMyTeamProgressSelector();
  byId<HTMLButtonElement>('tab-btn-progress').click();
  await loadProgress();
}

function renderParticipantSessionCard(): void {
  updateGateVisibility();
  if (!state.participant) return;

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
      ? 'Conectado con GitHub • Acceso habilitado a inscripción, línea de tiempo y clasificación'
      : 'Sesión verificada • Acceso habilitado a avances de tu repositorio';

  const listEl = byId('my-teams-list');
  if (state.myTeams.length === 0) {
    listEl.innerHTML = `
      <div class="col-12 small text-muted">
        Tu usuario <code>@${esc(state.participant.githubUsername)}</code> aún no pertenece a un equipo inscrito. Completa el formulario de <strong>Registrar Equipo</strong> abajo para crear tu repositorio en <code>UPTPC/</code>.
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
          <div class="mt-1 d-flex flex-wrap align-items-center gap-1">
            <a href="${esc(t.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold me-1">
              <i class="bi bi-github me-1"></i>UPTPC/${esc(t.githubRepo)}
            </a>
            <span class="badge bg-primary-subtle text-primary">${t.activity.commits} Commits</span>
            <span class="badge bg-info-subtle text-info-emphasis">${t.activity.branches} Ramas</span>
            <span class="badge bg-success-subtle text-success">${t.activity.merges} Merges</span>
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-uptpc btn-view-my-progress" data-olympiad-id="${t.olympiadId}" data-team-id="${t.id}">
          <i class="bi bi-clock-history me-1"></i>Línea de Tiempo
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
    return;
  }

  const data = await apiRequest<{ teams: LeaderboardEntry[] }>(
    `/teams?olympiadId=${state.selectedOlympiadId}`
  );
  state.teams = data.teams;
  byId('leaderboard-body').innerHTML = renderLeaderboardRows(state.teams);
}

function renderTimelineLogs(): void {
  const container = byId('progress-timeline-container');
  const payload = state.lastProgress;
  if (!payload) {
    container.innerHTML = '';
    return;
  }

  const filtered = payload.logs.filter((log) => {
    if (state.timelineTypeFilter !== 'ALL' && log.activityType !== state.timelineTypeFilter) {
      return false;
    }
    if (
      state.timelineUserFilter &&
      log.githubUsername.toLowerCase() !== state.timelineUserFilter.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits, merges y ramas de tu equipo.
      </div>`;
    return;
  }

  container.innerHTML = filtered
    .map((log) => {
      let dotCls = 'timeline-dot--commit';
      let iconCls = 'bi-git';
      if (log.activityType === 'MERGE') {
        dotCls = 'timeline-dot--merge';
        iconCls = 'bi-sign-merge-left-fill';
      } else if (log.activityType === 'BRANCH') {
        if (log.eventSubtype === 'DELETED') {
          dotCls = 'timeline-dot--deleted';
          iconCls = 'bi-trash-fill';
        } else if (log.eventSubtype === 'UPDATED') {
          dotCls = 'timeline-dot--updated';
          iconCls = 'bi-arrow-up-circle-fill';
        } else {
          dotCls = 'timeline-dot--created';
          iconCls = 'bi-diagram-2-fill';
        }
      }

      return `
        <div class="timeline-item">
          <div class="timeline-dot ${dotCls}">
            <i class="bi ${iconCls}"></i>
          </div>
          <div class="timeline-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-2">
                ${activityBadge(log.activityType, log.eventSubtype)}
                <span class="fw-bold small" style="color: var(--uptpc-blue);">@${esc(log.githubUsername)}</span>
                <code class="small">${esc(log.refName)}</code>
              </div>
              <span class="small text-muted">${esc(formatDateTime(log.recordedAt))}</span>
            </div>
            <div class="small text-dark fw-medium">${esc(log.summary)}</div>
          </div>
        </div>`;
    })
    .join('');
}

function renderAllTeamsSummaryTable(teamSummaries: TeamProgressSummaryRow[]): void {
  const tbody = byId('progress-all-teams-summary-body');
  if (teamSummaries.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-3">
          Aún no hay grupos registrados en esta olimpiada.
        </td>
      </tr>`;
    return;
  }

  const myIds = new Set(state.myTeams.map((t) => t.id));
  tbody.innerHTML = teamSummaries
    .map((row) => {
      const isMine = myIds.has(row.teamId);
      const mineBadge = isMine
        ? '<span class="badge bg-primary ms-1">Tu equipo</span>'
        : '';

      return `
        <tr class="${isMine ? 'table-primary bg-opacity-10' : ''}">
          <td>
            <div class="fw-bold">${esc(row.teamName)}${mineBadge}</div>
            <div class="small text-muted">
              ${esc(row.projectName)} •
              <a href="${esc(row.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">
                UPTPC/${esc(row.githubRepo)}
              </a>
            </div>
          </td>
          <td class="text-center"><span class="badge bg-primary-subtle text-primary fs-6">${row.totalCommits}</span></td>
          <td class="text-center"><span class="badge bg-success-subtle text-success fs-6">${row.totalMerges}</span></td>
          <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis fs-6">${row.activeBranches}</span></td>
          <td class="text-center"><span class="badge bg-danger-subtle text-danger fs-6">${row.deletedBranches}</span></td>
          <td>${row.mostActiveBranch ? `<code>⭐ ${esc(row.mostActiveBranch)}</code>` : '<span class="text-muted small">—</span>'}</td>
        </tr>`;
    })
    .join('');
}

function renderProgressDashboard(data: ProgressPayload, hasMyTeam: boolean): void {
  state.lastProgress = data;
  renderAllTeamsSummaryTable(data.teamSummaries);
  if (!hasMyTeam) return;

  const totals = data.totals;

  // 1. KPI strip of the selected team
  byId('progress-kpis').innerHTML = `
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${totals.totalCommits}</div>
        <div class="kpi-label">Total Commits</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value text-success">${totals.totalMerges}</div>
        <div class="kpi-label">Fusiones (Merges)</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value text-info">${totals.activeBranches}</div>
        <div class="kpi-label">Ramas Activas</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value text-danger">${totals.deletedBranches}</div>
        <div class="kpi-label">Ramas Eliminadas</div>
      </div>
    </div>
    <div class="col-12 col-md">
      <div class="kpi-card">
        <div class="kpi-value fs-5 text-truncate" title="${esc(totals.mostActiveBranch || '—')}">
          ${totals.mostActiveBranch ? `⭐ ${esc(totals.mostActiveBranch)}` : '—'}
        </div>
        <div class="kpi-label">Rama Más Activa</div>
      </div>
    </div>
  `;

  // 2. Per-user individual contribution cards (ONLY members of this team)
  const membersEl = byId('progress-members-cards');
  const clearUserBtn = byId('btn-clear-user-filter');
  clearUserBtn.classList.toggle('d-none', !state.timelineUserFilter);

  if (data.userSummaries.length === 0) {
    membersEl.innerHTML = `
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todavía. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits y ramas de tu equipo.
        </div>
      </div>`;
  } else {
    membersEl.innerHTML = data.userSummaries
      .map((u) => {
        const isSelected =
          state.timelineUserFilter.toLowerCase() === u.githubUsername.toLowerCase();
        return `
          <div class="col-md-6 col-lg-4">
            <div class="member-contrib-card ${isSelected ? 'active' : ''}" data-username="${esc(u.githubUsername)}" title="Haz clic para ver la línea de tiempo individual de @${esc(u.githubUsername)}">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div class="fw-bold" style="color: var(--uptpc-blue);">
                  <i class="bi bi-person-circle me-1"></i>@${esc(u.githubUsername)}
                </div>
                <span class="badge bg-primary rounded-pill">${u.commits} commits</span>
              </div>
              <div class="progress mb-2" style="height: 7px;">
                <div class="progress-bar" role="progressbar" style="width: ${u.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${u.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
              </div>
              <div class="d-flex justify-content-between small text-muted">
                <span>${u.sharePercent}% aporte • ${u.merges} merges • ${u.branches} ramas</span>
              </div>
              <div class="small text-secondary mt-1">Última: ${esc(formatDateTime(u.lastActivityAt))}</div>
            </div>
          </div>`;
      })
      .join('');

    membersEl.querySelectorAll('.member-contrib-card').forEach((card) => {
      card.addEventListener('click', () => {
        const username = (card as HTMLElement).dataset.username || '';
        state.timelineUserFilter =
          state.timelineUserFilter.toLowerCase() === username.toLowerCase() ? '' : username;
        renderProgressDashboard(data, true);
      });
    });
  }

  // 3. Branch lifecycle cards (ONLY branches of this team)
  const branchesEl = byId('progress-branches-cards');
  if (data.branchInsights.length === 0) {
    branchesEl.innerHTML = '<div class="col-12 small text-muted">Sin ramas sincronizadas todavía.</div>';
  } else {
    branchesEl.innerHTML = data.branchInsights
      .map((b) => {
        const cardCls =
          b.status === 'DELETED'
            ? 'branch-card branch-deleted'
            : b.isMostActive
              ? 'branch-card branch-top'
              : 'branch-card';
        const statusBadge =
          b.status === 'DELETED'
            ? '<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Eliminada</span>'
            : b.status === 'UPDATED'
              ? '<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Actualizada</span>'
              : '<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">Creada / Activa</span>';
        const topBadge = b.isMostActive
          ? '<span class="badge bg-warning text-dark ms-1">⭐ Más activa</span>'
          : '';

        return `
          <div class="col-md-6 col-lg-4">
            <div class="${cardCls}">
              <div class="d-flex justify-content-between align-items-center gap-1 mb-1">
                <code class="fw-bold text-dark">${esc(b.refName)}</code>
                <div>${statusBadge}${topBadge}</div>
              </div>
              <div class="small text-muted mb-1">
                <strong>${b.commits}</strong> commits • <strong>${b.merges}</strong> merges • <strong>${b.updates}</strong> actualizaciones
              </div>
              <div class="small text-secondary">
                Último por <strong>@${esc(b.lastAuthor)}</strong> • ${esc(formatDateTime(b.lastActivityAt))}
              </div>
            </div>
          </div>`;
      })
      .join('');
  }

  // 4. Visual Timeline (ONLY events of this team)
  renderTimelineLogs();
}

async function loadProgress(): Promise<void> {
  if (!state.selectedOlympiadId) return;

  renderMyTeamProgressSelector();
  const teamId = state.activeMyTeamId;
  const params = new URLSearchParams({ olympiadId: String(state.selectedOlympiadId) });
  if (teamId) {
    params.set('teamId', String(teamId));
  }

  const data = await apiRequest<ProgressPayload>(`/progress?${params.toString()}`);
  renderProgressDashboard(data, Boolean(teamId));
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
    state.activeMyTeamId = result.team.id;
    await loadParticipantSession();
    await refreshOlympiadData();
    showFeedbackModal(
      {
        title: '¡Equipo Registrado en UPTPC!',
        message: `Repositorio creado y vinculado a tu sesión de GitHub. Ya puedes ver la línea de tiempo y avances de "${result.team.teamName}".`,
        variant: 'success',
        details: [
          { label: 'Proyecto', value: result.team.projectName },
          { label: 'Equipo', value: result.team.teamName },
          { label: 'Repositorio', value: `UPTPC/${result.team.githubRepo}` },
        ],
      },
      'portal-alert'
    );
  } catch (err) {
    showFeedbackModal(
      {
        title: 'No se pudo registrar el equipo',
        message: err instanceof Error ? err.message : 'Error registrando equipo.',
        variant: 'danger',
      },
      'portal-alert'
    );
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
    state.activeMyTeamId = null;
    state.timelineUserFilter = '';
    renderOlympiadSelector();
    void refreshOlympiadData();
  });

  byId('progress-team-filter').addEventListener('change', (e) => {
    state.activeMyTeamId = Number((e.target as HTMLSelectElement).value) || null;
    state.timelineUserFilter = '';
    void loadProgress();
  });

  byId('btn-clear-user-filter').addEventListener('click', () => {
    state.timelineUserFilter = '';
    if (state.lastProgress) renderProgressDashboard(state.lastProgress, Boolean(state.activeMyTeamId));
  });

  document.querySelectorAll('.timeline-type-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.timeline-type-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.timelineTypeFilter = ((btn as HTMLElement).dataset.type || 'ALL') as 'ALL' | ActivityType;
      renderTimelineLogs();
    });
  });

  byId('btn-participant-logout').addEventListener('click', async () => {
    await apiRequest('/auth/github/logout', { method: 'POST' });
    state.participant = null;
    state.myTeams = [];
    state.activeMyTeamId = null;
    renderParticipantSessionCard();
  });

  byId('btn-sync-my-teams').addEventListener('click', async () => {
    const myTeamsInOly = getMyTeamsInSelectedOlympiad();
    const target = myTeamsInOly[0] ?? state.myTeams[0];
    if (!target) return;
    const btn = byId<HTMLButtonElement>('btn-sync-my-teams');
    btn.disabled = true;
    try {
      await openTeamProgress(target.olympiadId, target.id, true);
      showAlert('portal-alert', 'Commits, merges y ramas sincronizados desde GitHub hacia Turso.', 'success');
    } catch (err) {
      showAlert('portal-alert', err instanceof Error ? err.message : 'Error sincronizando avances.', 'danger');
    } finally {
      btn.disabled = false;
    }
  });

  byId('btn-refresh-leaderboard').addEventListener('click', () => void loadTeamsAndLeaderboard());

  document.querySelectorAll<HTMLButtonElement>('.js-open-git-pdf-modal').forEach((btn) => {
    btn.addEventListener('click', () => {
      showPdfModal({
        title: 'Hoja de Referencia para GitHub Git (v1.1.1)',
        subtitle: 'Guía rápida oficial de comandos Git • 2 páginas',
        viewUrl: '/olimpiadas/api/resources/git-cheatsheet#view=FitH',
        downloadUrl: '/olimpiadas/api/resources/git-cheatsheet?download=1',
        downloadFileName: 'Hoja-de-Referencia-GitHub-Git.pdf',
      });
    });
  });
  byId('btn-sync-progress').addEventListener('click', async () => {
    if (!state.selectedOlympiadId) return;
    const btn = byId<HTMLButtonElement>('btn-sync-progress');
    btn.disabled = true;
    try {
      const report = await apiRequest<SyncReport>('/sync', {
        method: 'POST',
        body: {
          olympiadId: state.selectedOlympiadId,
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
      'Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesión OAuth con GitHub.',
      'warning'
    );
  } else if (oauthStatus === 'error') {
    showAlert('portal-alert', 'No se pudo completar el inicio de sesión con GitHub. Intenta nuevamente.', 'danger');
  }

  try {
    await loadParticipantSession();
    if (!state.participant) {
      return;
    }

    const olyData = await apiRequest<{ olympiads: Olympiad[] }>('/olympiads');
    state.olympiads = olyData.olympiads;
    renderOlympiadSelector();

    if (oauthStatus === 'ok' && state.myTeams.length > 0) {
      const myInOly = getMyTeamsInSelectedOlympiad()[0] ?? state.myTeams[0]!;
      await openTeamProgress(myInOly.olympiadId, myInOly.id, true);
      showAlert(
        'portal-alert',
        `¡Bienvenido @${state.participant.githubUsername}! Mostrando la línea de tiempo y avances de "${myInOly.teamName}".`,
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
