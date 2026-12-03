import type {
  ActivityType,
  LeaderboardEntry,
  Olympiad,
  OlympiadRubric,
  ParticipantSession,
  ParticipantTeamOverview,
  SyncReport,
  TeamProgressSummaryRow,
  TeamRegistrationResponse,
} from '../shared/types.js';
import { isTeamCaptain, MAX_TEAM_MEMBERS, TEAM_MEMBER_ROLES } from '../shared/utils.js';
import { apiRequest } from './shared/api.js';
import {
  bindLeaderboardInspectClicks,
  getRubricsMaxTotal,
  renderLeaderboardRows,
  renderRubricCriteriaCompactHtml,
  renderRubricCriteriaTableHtml,
} from './shared/components.js';
import { mountTeamMembersEditor, openTeamMembersModal } from './shared/teamMembersModal.js';
import {
  byId,
  esc,
  olympiadStatusBadge,
  showAlert,
  showFeedbackModal,
  showImageModal,
  showPdfModal,
} from './shared/dom.js';
import { mountInstitutionalChrome } from './shared/layout.js';
import {
  openTeamProgressModal,
  type ProgressPayload,
  renderBranchInsightsHtml,
  renderMemberContribCardsHtml,
  renderProgressKpisHtml,
  renderTimelineItemsHtml,
} from './shared/progressModal.js';

interface PortalState {
  olympiads: Olympiad[];
  selectedOlympiadId: number | null;
  teams: LeaderboardEntry[];
  rubrics: OlympiadRubric[];
  rubricsOlympiadId: number | null;
  oauthEnabled: boolean;
  participant: ParticipantSession | null;
  myTeams: ParticipantTeamOverview[];
  activeMyTeamId: number | null;
  lastProgress: ProgressPayload | null;
  timelineTypeFilter: 'ALL' | ActivityType;
  timelineUserFilter: string;
  timelineBranchFilter: string;
}

const state: PortalState = {
  olympiads: [],
  selectedOlympiadId: null,
  teams: [],
  rubrics: [],
  rubricsOlympiadId: null,
  oauthEnabled: false,
  participant: null,
  myTeams: [],
  activeMyTeamId: null,
  lastProgress: null,
  timelineTypeFilter: 'ALL',
  timelineUserFilter: '',
  timelineBranchFilter: '',
};

function getSelectedOlympiad(): Olympiad | undefined {
  return state.olympiads.find((o) => Number(o.id) === Number(state.selectedOlympiadId));
}

function getMyTeamsInSelectedOlympiad(): ParticipantTeamOverview[] {
  if (!state.selectedOlympiadId) return [];
  const targetOlyId = Number(state.selectedOlympiadId);
  const direct = state.myTeams.filter((t) => Number(t.olympiadId) === targetOlyId);
  if (direct.length > 0) return direct;

  // Fallback defensivo: si state.teams ya cargó y contiene al usuario logueado
  const userLower = state.participant?.githubUsername?.toLowerCase();
  if (!userLower) return [];
  const curOly = getSelectedOlympiad();
  return state.teams
    .filter(
      (t) =>
        Number(t.olympiadId) === targetOlyId &&
        t.members.some((m) => m.github.toLowerCase() === userLower)
    )
    .map((t) => ({
      ...t,
      olympiadName: curOly?.name ?? '',
      olympiadCategory: curOly?.category ?? '',
      olympiadStatus: curOly?.status ?? 'ACTIVE',
    }));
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
  const roleOptions = TEAM_MEMBER_ROLES.map(
    (r, rIdx) =>
      `<option value="${esc(r)}" ${(idx === 1 && rIdx === 0) || (idx > 1 && rIdx === 1) ? 'selected' : ''}>${esc(r)}</option>`
  ).join('');

  const row = document.createElement('div');
  row.className = 'row g-2 align-items-center member-row';
  row.innerHTML = `
    <div class="col-md-4">
      <input type="text" class="form-control form-control-sm member-name" placeholder="Nombre del integrante ${idx}" value="${esc(nameVal)}" maxlength="80">
    </div>
    <div class="col-md-3">
      <div class="input-group input-group-sm">
        <span class="input-group-text">@</span>
        <input type="text" class="form-control member-github" placeholder="usuario-github" value="${esc(githubVal)}" maxlength="39">
      </div>
    </div>
    <div class="col-md-3">
      <select class="form-select form-select-sm member-role" aria-label="Rol o tarea">${roleOptions}</select>
    </div>
    <div class="col-md-2 text-end">
      ${idx > 1 ? '<button type="button" class="btn btn-sm btn-outline-danger btn-remove-member"><i class="bi bi-trash"></i></button>' : '<span class="badge bg-warning text-dark">Capitán</span>'}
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
    renderAlreadyRegisteredPanel(current);
  }

  if (!hasActive) {
    byId<HTMLButtonElement>('tab-btn-leaderboard').click();
  }
}

function renderAlreadyRegisteredPanel(current: Olympiad): void {
  const panel = document.getElementById('already-registered-panel');
  const form = document.getElementById('team-register-form');
  const tabBtn = document.getElementById('tab-btn-register');
  const titleEl = document.getElementById('tab-register-title');
  const subtitleEl = document.getElementById('tab-register-subtitle');
  if (!panel || !form) return;

  const myTeamsInOly = getMyTeamsInSelectedOlympiad();
  if (myTeamsInOly.length === 0) {
    panel.classList.add('d-none');
    panel.innerHTML = '';
    delete panel.dataset.mountedKey;
    form.classList.remove('d-none');
    if (tabBtn) tabBtn.innerHTML = '<i class="bi bi-rocket-takeoff me-1"></i>Registrar Equipo';
    if (titleEl) titleEl.textContent = 'Inscripción Automática en GitHub (UPTPC)';
    if (subtitleEl) {
      subtitleEl.innerHTML =
        'Al registrar tu equipo, el sistema crea el repositorio en <code>github.com/UPTPC</code> con licencia <strong>GNU GPL v3.0</strong>, el <code>README.md</code> oficial de la olimpiada y envía las invitaciones con permisos de <code>push</code>.';
    }
    return;
  }

  const team = myTeamsInOly[0]!;
  const isCap = isTeamCaptain(team.members, state.participant?.githubUsername || '');

  if (tabBtn) {
    tabBtn.innerHTML = isCap
      ? '<i class="bi bi-pencil-square me-1"></i>Editar Equipo'
      : '<i class="bi bi-people-fill me-1"></i>Mi Equipo';
  }
  if (titleEl) {
    titleEl.textContent = isCap
      ? 'Editar Equipo, Integrantes, Roles y Repositorio'
      : 'Tu Equipo Inscrito en esta Olimpiada';
  }
  if (subtitleEl) {
    subtitleEl.textContent =
      'Solo se permite 1 equipo por integrante en cada olimpiada. Desde aquí puedes revisar el equipo y (si eres Capitán) editar usuarios, roles, nombre del equipo o repositorio.';
  }

  form.classList.add('d-none');
  panel.classList.remove('d-none');

  const mountKey = `${team.id}:${isCap ? 'cap' : 'mem'}:${team.teamName}:${team.githubRepo}:${team.projectName}:${team.members.map((m) => `${m.github}:${m.role || ''}:${m.isCaptain ? 1 : 0}`).join(',')}`;
  if (panel.dataset.mountedKey === mountKey) return;
  panel.dataset.mountedKey = mountKey;

  if (isCap) {
    panel.innerHTML = `
      <div class="alert alert-info small py-2 mb-3">
        <i class="bi bi-star-fill text-warning me-1"></i>
        <strong>Modo Capitán activo:</strong> Ya estás inscrito en esta olimpiada (1 equipo por participante). Edita abajo tu proyecto, nombre del equipo, repositorio (<code>UPTPC/${esc(team.githubRepo)}</code>) o integrantes con sus roles.
      </div>
      <div id="inline-team-editor-host"></div>`;
    const host = panel.querySelector<HTMLElement>('#inline-team-editor-host')!;
    mountTeamMembersEditor(host, {
      team,
      maxMembers: current.maxMembers,
      idPrefix: 'tm-inline',
      onSaved: async () => {
        await loadMyTeams();
        await refreshOlympiadData();
      },
    });
    return;
  }

  const membersHtml = team.members
    .map((m) => {
      const capTag = m.isCaptain ? ' <span class="badge bg-warning text-dark">Capitán</span>' : '';
      const roleTag = m.role ? ` <span class="text-muted">(${esc(m.role)})</span>` : '';
      return `<li><strong>${esc(m.name)}</strong> <code>@${esc(m.github)}</code>${capTag}${roleTag}</li>`;
    })
    .join('');

  panel.innerHTML = `
    <div class="alert alert-info mb-0">
      <div class="fw-bold mb-1">
        <i class="bi bi-check-circle-fill me-1"></i>Ya estás inscrito en esta olimpiada (máximo 1 equipo por participante)
      </div>
      <div class="small mb-2">
        <strong>Proyecto:</strong> ${esc(team.projectName)} &bull;
        <strong>Equipo:</strong> ${esc(team.teamName)} &bull;
        <strong>Repositorio:</strong> <a href="${esc(team.githubUrl)}" target="_blank" rel="noopener">UPTPC/${esc(team.githubRepo)}</a>
      </div>
      <ul class="small mb-1 ps-3">${membersHtml}</ul>
      <div class="small text-muted mt-2">Solo el Capitán del equipo o un <code>SUPER_ADMIN</code> puede editar integrantes, roles, nombre del equipo o repositorio.</div>
    </div>`;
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
    await Promise.all([loadTeamsAndLeaderboard(), loadOlympiadRubrics()]);
  }

  state.activeMyTeamId = teamId;
  state.timelineUserFilter = '';
  state.timelineBranchFilter = '';

  if (syncFirst) {
    await apiRequest<SyncReport>('/sync', {
      method: 'POST',
      body: { olympiadId, teamId },
    });
    await loadMyTeams();
    await Promise.all([loadTeamsAndLeaderboard(), loadOlympiadRubrics()]);
  } else if (state.rubricsOlympiadId !== state.selectedOlympiadId) {
    await loadOlympiadRubrics();
  }

  renderMyTeamProgressSelector();
  byId<HTMLButtonElement>('tab-btn-progress').click();
  await loadProgress();
}

function renderParticipantSessionCard(): void {
  updateGateVisibility();
  const curOly = getSelectedOlympiad();
  if (curOly) renderAlreadyRegisteredPanel(curOly);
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
    .map((t) => {
      const isCap = isTeamCaptain(t.members, state.participant?.githubUsername || '');
      const capBadge = isCap
        ? '<span class="badge bg-warning text-dark ms-1"><i class="bi bi-star-fill me-1"></i>Capitán</span>'
        : '';
      const manageBtn = isCap
        ? `<button type="button" class="btn btn-sm btn-outline-uptpc btn-manage-team-members" data-olympiad-id="${t.olympiadId}" data-team-id="${t.id}">
             <i class="bi bi-people-fill me-1"></i>Gestionar Equipo
           </button>`
        : '';
      return `
    <div class="col-md-6">
      <div class="p-2 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="small">
          <div class="fw-bold" style="color: var(--uptpc-blue);">${esc(t.projectName)} <span class="text-muted fw-normal">(${esc(t.teamName)})</span>${capBadge}</div>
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
        <div class="d-flex flex-wrap gap-1">
          ${manageBtn}
          <button type="button" class="btn btn-sm btn-uptpc btn-view-my-progress" data-olympiad-id="${t.olympiadId}" data-team-id="${t.id}">
            <i class="bi bi-clock-history me-1"></i>Línea de Tiempo
          </button>
        </div>
      </div>
    </div>`;
    })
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

  listEl.querySelectorAll('.btn-manage-team-members').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = btn as HTMLElement;
      const teamId = Number(el.dataset.teamId);
      const team = state.myTeams.find((t) => t.id === teamId);
      if (!team) return;
      const oly = state.olympiads.find((o) => o.id === team.olympiadId);
      openTeamMembersModal({
        team,
        maxMembers: oly?.maxMembers ?? MAX_TEAM_MEMBERS,
        onSaved: async () => {
          await loadMyTeams();
          await refreshOlympiadData();
        },
      });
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

function renderOlympiadRubrics(): void {
  const totalMax = getRubricsMaxTotal(state.rubrics);
  const count = state.rubrics.length;
  const fullBadgeText = `${count} ${count === 1 ? 'criterio' : 'criterios'} • Total: ${totalMax} pts`;

  const regBadge = document.getElementById('portal-register-rubrics-badge');
  const regList = document.getElementById('portal-register-rubrics-list');
  if (regBadge) regBadge.textContent = `Total: ${totalMax} pts`;
  if (regList) regList.innerHTML = renderRubricCriteriaCompactHtml(state.rubrics);

  const rulesBadge = document.getElementById('portal-rules-rubrics-badge');
  const rulesContainer = document.getElementById('portal-rules-rubrics-container');
  if (rulesBadge) rulesBadge.textContent = fullBadgeText;
  if (rulesContainer) rulesContainer.innerHTML = renderRubricCriteriaTableHtml(state.rubrics);

  const lbBadge = document.getElementById('portal-leaderboard-rubrics-badge');
  const lbContainer = document.getElementById('portal-leaderboard-rubrics-container');
  if (lbBadge) lbBadge.textContent = fullBadgeText;
  if (lbContainer) lbContainer.innerHTML = renderRubricCriteriaTableHtml(state.rubrics);
}

async function loadOlympiadRubrics(): Promise<void> {
  if (!state.selectedOlympiadId) {
    state.rubrics = [];
    state.rubricsOlympiadId = null;
    renderOlympiadRubrics();
    return;
  }
  const targetId = state.selectedOlympiadId;
  const data = await apiRequest<{ rubrics: OlympiadRubric[] }>(
    `/rubrics?olympiadId=${targetId}`
  );
  state.rubrics = data.rubrics;
  state.rubricsOlympiadId = targetId;
  renderOlympiadRubrics();
}

async function loadTeamsAndLeaderboard(): Promise<void> {
  const tbody = byId('leaderboard-body');
  if (!state.selectedOlympiadId) {
    state.teams = [];
    tbody.innerHTML = renderLeaderboardRows([]);
    return;
  }

  const data = await apiRequest<{ teams: LeaderboardEntry[] }>(
    `/teams?olympiadId=${state.selectedOlympiadId}`
  );
  state.teams = data.teams;

  const myTeamIds = new Set(state.myTeams.map((t) => t.id));
  tbody.innerHTML = renderLeaderboardRows(state.teams, {
    inspectableTeamIds: myTeamIds,
    highlightTeamIds: myTeamIds,
    olympiadStatus: getSelectedOlympiad()?.status,
  });
  bindLeaderboardInspectClicks(tbody, state.teams, (team) => {
    if (!state.selectedOlympiadId || !myTeamIds.has(team.id)) return;
    void openTeamProgressModal({
      olympiadId: state.selectedOlympiadId,
      teamId: team.id,
      projectName: team.projectName,
      teamName: team.teamName,
      githubRepo: team.githubRepo,
      githubUrl: team.githubUrl,
      canSync: true,
      onAfterSync: () => refreshOlympiadData(),
    });
  });
}

function renderTimelineLogs(): void {
  const container = byId('progress-timeline-container');
  const payload = state.lastProgress;
  if (!payload) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = renderTimelineItemsHtml(payload.logs, {
    typeFilter: state.timelineTypeFilter,
    userFilter: state.timelineUserFilter,
    branchFilter: state.timelineBranchFilter,
  });
}

function renderAllTeamsSummaryTable(teamSummaries: TeamProgressSummaryRow[]): void {
  const tbody = byId('progress-all-teams-summary-body');
  if (teamSummaries.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-3 small">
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
        ? '<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>'
        : '';
      const modalTrigger = isMine
        ? ` <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-summary-open-modal" data-team-id="${row.teamId}">
              <i class="bi bi-diagram-3 me-1"></i>Modal
            </button>`
        : '';

      return `
        <tr class="${isMine ? 'table-primary uptpc-my-team-row' : ''}">
          <td>
            <div class="fw-bold text-break" style="font-size: 0.86rem;">${esc(row.teamName)}${mineBadge}${modalTrigger}</div>
            <div class="text-muted text-break" style="font-size: 0.76rem;">
              ${esc(row.projectName)} •
              <a href="${esc(row.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none">
                UPTPC/${esc(row.githubRepo)}
              </a>
            </div>
          </td>
          <td class="text-center"><span class="badge bg-primary-subtle text-primary" style="font-size: 0.78rem;">${row.totalCommits}</span></td>
          <td class="text-center"><span class="badge bg-success-subtle text-success" style="font-size: 0.78rem;">${row.totalMerges}</span></td>
          <td class="text-center"><span class="badge bg-info-subtle text-info-emphasis" style="font-size: 0.78rem;">${row.activeBranches}</span></td>
          <td class="text-center"><span class="badge bg-danger-subtle text-danger" style="font-size: 0.78rem;">${row.deletedBranches}</span></td>
          <td class="text-break">${row.mostActiveBranch ? `<code style="font-size: 0.76rem;">⭐ ${esc(row.mostActiveBranch)}</code>` : '<span class="text-muted small">—</span>'}</td>
        </tr>`;
    })
    .join('');

  tbody.querySelectorAll<HTMLButtonElement>('.js-summary-open-modal').forEach((btn) => {
    btn.addEventListener('click', () => {
      const teamId = Number(btn.dataset.teamId);
      const row = teamSummaries.find((item) => item.teamId === teamId);
      if (!row || !state.selectedOlympiadId || !myIds.has(teamId)) return;
      void openTeamProgressModal({
        olympiadId: state.selectedOlympiadId,
        teamId: row.teamId,
        projectName: row.projectName,
        teamName: row.teamName,
        githubRepo: row.githubRepo,
        githubUrl: row.githubUrl,
        canSync: true,
        onAfterSync: () => refreshOlympiadData(),
      });
    });
  });
}

function renderProgressDashboard(data: ProgressPayload, hasMyTeam: boolean): void {
  state.lastProgress = data;
  renderAllTeamsSummaryTable(data.teamSummaries);
  if (!hasMyTeam) return;

  byId('progress-kpis').innerHTML = renderProgressKpisHtml(data.totals);

  const membersEl = byId('progress-members-cards');
  const clearUserBtn = byId('btn-clear-user-filter');
  clearUserBtn.classList.toggle('d-none', !state.timelineUserFilter);
  membersEl.innerHTML = renderMemberContribCardsHtml(data.userSummaries, state.timelineUserFilter);
  membersEl.querySelectorAll('.member-contrib-card').forEach((card) => {
    card.addEventListener('click', () => {
      const username = (card as HTMLElement).dataset.username || '';
      state.timelineUserFilter =
        state.timelineUserFilter.toLowerCase() === username.toLowerCase() ? '' : username;
      renderProgressDashboard(data, true);
    });
  });

  const branchesEl = byId('progress-branches-cards');
  const clearBranchBtn = byId('btn-clear-branch-filter');
  clearBranchBtn.classList.toggle('d-none', !state.timelineBranchFilter);
  branchesEl.innerHTML = renderBranchInsightsHtml(data.branchInsights, state.timelineBranchFilter);
  branchesEl.querySelectorAll('.branch-card-clickable').forEach((card) => {
    card.addEventListener('click', () => {
      const branch = (card as HTMLElement).dataset.branch || '';
      state.timelineBranchFilter = state.timelineBranchFilter === branch ? '' : branch;
      renderProgressDashboard(data, true);
    });
  });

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

  const members: Array<{ name: string; github: string; role?: string; isCaptain?: boolean }> = [];
  document.querySelectorAll('.member-row').forEach((row, idx) => {
    const name = (row.querySelector('.member-name') as HTMLInputElement).value.trim();
    const github = (row.querySelector('.member-github') as HTMLInputElement).value.trim().replace(/^@+/, '');
    const role = (row.querySelector('.member-role') as HTMLSelectElement | null)?.value.trim() || '';
    if (name && github) {
      members.push({
        name,
        github,
        ...(role ? { role } : {}),
        ...(idx === 0 ? { isCaptain: true } : {}),
      });
    }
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
  await Promise.all([loadTeamsAndLeaderboard(), loadOlympiadRubrics()]);
  const curOly = getSelectedOlympiad();
  if (curOly) renderAlreadyRegisteredPanel(curOly);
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
    state.timelineBranchFilter = '';
    renderOlympiadSelector();
    void refreshOlympiadData();
  });

  byId('progress-team-filter').addEventListener('change', (e) => {
    state.activeMyTeamId = Number((e.target as HTMLSelectElement).value) || null;
    state.timelineUserFilter = '';
    state.timelineBranchFilter = '';
    void loadProgress();
  });

  byId('btn-clear-user-filter').addEventListener('click', () => {
    state.timelineUserFilter = '';
    if (state.lastProgress) renderProgressDashboard(state.lastProgress, Boolean(state.activeMyTeamId));
  });

  byId('btn-clear-branch-filter').addEventListener('click', () => {
    state.timelineBranchFilter = '';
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
    state.rubrics = [];
    state.rubricsOlympiadId = null;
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

  byId('btn-refresh-leaderboard').addEventListener('click', () =>
    void Promise.all([loadTeamsAndLeaderboard(), loadOlympiadRubrics()])
  );

  document.querySelectorAll<HTMLButtonElement>('.js-goto-rules-rubrics').forEach((btn) => {
    btn.addEventListener('click', () => {
      byId<HTMLButtonElement>('tab-btn-rules').click();
      window.setTimeout(() => {
        document.getElementById('portal-rules-rubrics-card')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 150);
    });
  });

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
