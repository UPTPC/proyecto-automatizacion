import type {
  ActivityType,
  GitHubPagesInfo,
  LeaderboardEntry,
  Olympiad,
  OlympiadRubric,
  OlympiadTeam,
  ParticipantSession,
  ParticipantTeamOverview,
  SyncReport,
  TeamProgressSummaryRow,
  TeamRegistrationResponse,
} from '../shared/types.js';
import {
  buildPortalOlyUrl,
  parsePortalOlyRoute,
  type PortalOlySection,
} from '../shared/routeSections.js';
import {
  buildPersonalizedGitGuide,
  getTeamCaptain,
  type GitProtocolMode,
  isTeamCaptain,
  MAX_TEAM_MEMBERS,
  normalizeGitHubUsername,
  TEAM_MEMBER_ROLES,
} from '../shared/utils.js';
import { apiRequest } from './shared/api.js';
import {
  bindLeaderboardInspectClicks,
  getRubricsMaxTotal,
  renderLeaderboardRows,
  renderRubricCriteriaCompactHtml,
  renderRubricCriteriaTableHtml,
} from './shared/components.js';
import {
  buildTeamSyncResultHtml,
  mountTeamMembersEditor,
  openTeamMembersModal,
  type TeamMembersSyncResponse,
} from './shared/teamMembersModal.js';
import {
  byId,
  esc,
  type LoadingModalController,
  olympiadStatusBadge,
  runWithLoadingModal,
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
  gitProtocolMode: GitProtocolMode;
  deployBranch: 'produccion' | 'main';
  deployPath: '/' | '/docs';
  deployBuildType: 'auto' | 'legacy' | 'workflow';
  pagesByTeamId: Record<number, GitHubPagesInfo>;
  pagesErrorByTeamId: Record<number, string>;
  pagesLoadingTeamId: number | null;
  pagesSavingTeamId: number | null;
  vercelSavingTeamId: number | null;
  inlineEditorLastAlertHtml: string;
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
  gitProtocolMode: 'https',
  deployBranch: 'produccion',
  deployPath: '/',
  deployBuildType: 'auto',
  pagesByTeamId: {},
  pagesErrorByTeamId: {},
  pagesLoadingTeamId: null,
  pagesSavingTeamId: null,
  vercelSavingTeamId: null,
  inlineEditorLastAlertHtml: '',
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

function getPreferredTeamInSelectedOlympiad(): ParticipantTeamOverview | null {
  const myTeamsInOly = getMyTeamsInSelectedOlympiad();
  if (myTeamsInOly.length === 0) return null;
  const byActive = myTeamsInOly.find((t) => t.id === state.activeMyTeamId);
  if (byActive) return byActive;
  const username = state.participant?.githubUsername || '';
  const firstCaptainTeam = myTeamsInOly.find((t) => isTeamCaptain(t.members, username));
  return firstCaptainTeam ?? myTeamsInOly[0] ?? null;
}

function getTeamMaxMembers(team: ParticipantTeamOverview): number {
  const oly = state.olympiads.find((o) => Number(o.id) === Number(team.olympiadId));
  return oly?.maxMembers ?? team.olympiadMaxMembers ?? MAX_TEAM_MEMBERS;
}

function notifyTeamMembersSaved(syncRes: TeamMembersSyncResponse | undefined): void {
  if (!syncRes) return;
  const { html, hasWarnings } = buildTeamSyncResultHtml(syncRes);
  state.inlineEditorLastAlertHtml = html;
  const addedSummary = syncRes.collaborators.added
    .map((a) => `@${a.username}: ${a.status === 'invited' ? 'invitación enviada' : a.status === 'already_collaborator' ? 'colaborador activo' : a.detail || a.status}`)
    .join(' • ');
  const summaryText = hasWarnings
    ? `Cambios guardados en Turso con advertencias en GitHub.${addedSummary ? ` ${addedSummary}` : ''}${syncRes.readmeWarning ? ` ${syncRes.readmeWarning}` : ''}`
    : `Equipo "${syncRes.team.teamName}" (UPTPC/${syncRes.team.githubRepo}) actualizado y sincronizado con GitHub.${addedSummary ? ` ${addedSummary}` : ''}`;
  showAlert('portal-alert', summaryText, hasWarnings ? 'warning' : 'success');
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
      <span class="badge bg-light text-dark border me-1">Máx. ${current.maxReposPerCaptain} repo(s)/capitán</span>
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

  renderWorkspaceRepoAndGitGuide();

  const routeTarget = parsePortalOlyRoute(window.location.pathname, window.location.search);
  if (!hasActive && (!routeTarget.hasExplicitSection || routeTarget.tab === 'register')) {
    activatePortalSection('leaderboard', false);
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
  const maxReposPerCaptain = Math.max(1, current.maxReposPerCaptain || 1);
  const username = state.participant?.githubUsername || '';
  const captainTeamsInOly = myTeamsInOly.filter((t) => isTeamCaptain(t.members, username));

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

  const team = getPreferredTeamInSelectedOlympiad() ?? myTeamsInOly[0]!;
  const isCap = isTeamCaptain(team.members, username);
  const canCreateAnotherRepo =
    current.status === 'ACTIVE' && maxReposPerCaptain > 1 && captainTeamsInOly.length < maxReposPerCaptain;

  if (tabBtn) {
    tabBtn.innerHTML = canCreateAnotherRepo
      ? '<i class="bi bi-plus-circle me-1"></i>Equipos / Nuevo Repo'
      : isCap
        ? '<i class="bi bi-pencil-square me-1"></i>Editar Equipo'
        : '<i class="bi bi-people-fill me-1"></i>Mi Equipo';
  }
  if (titleEl) {
    titleEl.textContent = canCreateAnotherRepo
      ? `Gestionar Equipos o Crear Nuevo Repositorio (${captainTeamsInOly.length}/${maxReposPerCaptain})`
      : isCap
        ? 'Editar Equipo, Integrantes, Roles y Repositorio'
        : 'Tu Equipo Inscrito en esta Olimpiada';
  }
  if (subtitleEl) {
    subtitleEl.textContent =
      maxReposPerCaptain === 1
        ? 'Solo se permite 1 equipo/repositorio por integrante en cada olimpiada. Desde aquí puedes revisar el equipo y (si eres Capitán) editar usuarios, roles, nombre del equipo o repositorio.'
        : `Esta olimpiada permite hasta ${maxReposPerCaptain} repositorio(s) por Capitán. Puedes editar tus equipos actuales o crear un nuevo repositorio abajo mientras tengas cupo disponible.`;
  }

  form.classList.toggle('d-none', !canCreateAnotherRepo);
  panel.classList.remove('d-none');

  const multiTeamSelectorHtml =
    myTeamsInOly.length > 1
      ? `<div class="mb-3">
           <label for="inline-team-select" class="form-label small fw-semibold mb-1">Selecciona cuál de tus equipos/repositorios editar:</label>
           <select id="inline-team-select" class="form-select form-select-sm js-active-team-select">
             ${myTeamsInOly
               .map(
                 (t) =>
                   `<option value="${t.id}" ${t.id === team.id ? 'selected' : ''}>${esc(t.teamName)} — UPTPC/${esc(t.githubRepo)}</option>`
               )
               .join('')}
           </select>
         </div>`
      : '';

  const mountKey = `${team.id}:${isCap ? 'cap' : 'mem'}:${canCreateAnotherRepo ? 1 : 0}:${current.maxMembers}:${maxReposPerCaptain}:${captainTeamsInOly.length}:${myTeamsInOly.length}:${team.teamName}:${team.githubRepo}:${team.projectName}:${team.description}:${team.members.map((m) => `${m.name}|${m.github}:${m.role || ''}:${m.isCaptain ? 1 : 0}`).join(',')}:${state.inlineEditorLastAlertHtml ? 'alert' : 'clean'}`;
  if (panel.dataset.mountedKey === mountKey) return;
  panel.dataset.mountedKey = mountKey;

  const extraRepoHint = canCreateAnotherRepo
    ? `<div class="mt-2 small fw-semibold text-success">
         <i class="bi bi-plus-circle-fill me-1"></i>Cupo como Capitán: ${captainTeamsInOly.length} de ${maxReposPerCaptain} repositorio(s). Puedes registrar otro proyecto en el formulario de abajo.
       </div>`
    : '';

  if (isCap) {
    panel.innerHTML = `
      ${multiTeamSelectorHtml}
      <div class="alert alert-info small py-2 mb-3">
        <i class="bi bi-star-fill text-warning me-1"></i>
        <strong>Modo Capitán activo:</strong> Editando <code>UPTPC/${esc(team.githubRepo)}</code> (${captainTeamsInOly.length}/${maxReposPerCaptain} repositorio(s) como capitán).
        ${extraRepoHint}
      </div>
      <div id="inline-team-editor-host"></div>
      ${canCreateAnotherRepo ? '<hr class="my-4"><h3 class="h6 fw-bold mb-2" style="color: var(--uptpc-blue);"><i class="bi bi-git me-1"></i>Crear Nuevo Repositorio Adicional</h3>' : ''}`;
    const host = panel.querySelector<HTMLElement>('#inline-team-editor-host')!;
    mountTeamMembersEditor(host, {
      team,
      maxMembers: current.maxMembers,
      idPrefix: 'tm-inline',
      initialAlertHtml: state.inlineEditorLastAlertHtml,
      onSaved: async (_updatedTeam, syncRes) => {
        notifyTeamMembersSaved(syncRes);
        await loadMyTeams();
        await refreshOlympiadData();
      },
    });
    return;
  }

  const teamCaptain = getTeamCaptain(team.members);
  const captainLoginLower = teamCaptain?.github.toLowerCase() ?? '';
  const membersHtml = team.members
    .map((m) => {
      const isMemberCaptain = Boolean(m.isCaptain) || (captainLoginLower !== '' && m.github.toLowerCase() === captainLoginLower);
      const capTag = isMemberCaptain ? ' <span class="badge bg-warning text-dark">Capitán</span>' : '';
      const roleTag = m.role ? ` <span class="text-muted">(${esc(m.role)})</span>` : '';
      return `<li><strong>${esc(m.name)}</strong> <code>@${esc(m.github)}</code>${capTag}${roleTag}</li>`;
    })
    .join('');

  const captainHint = teamCaptain ? ` (<strong>@${esc(teamCaptain.github)}</strong>)` : '';
  panel.innerHTML = `
    ${multiTeamSelectorHtml}
    <div class="alert alert-info mb-0">
      <div class="fw-bold mb-1">
        <i class="bi bi-check-circle-fill me-1"></i>Ya estás inscrito en esta olimpiada (${myTeamsInOly.length}/${maxReposPerCaptain} permitido)
      </div>
      <div class="small mb-2">
        <strong>Proyecto:</strong> ${esc(team.projectName)} &bull;
        <strong>Equipo:</strong> ${esc(team.teamName)} &bull;
        <strong>Repositorio:</strong> <a href="${esc(team.githubUrl)}" target="_blank" rel="noopener">UPTPC/${esc(team.githubRepo)}</a>
      </div>
      <ul class="small mb-1 ps-3">${membersHtml}</ul>
      <div class="small text-muted mt-2">Solo el Capitán del equipo${captainHint} o un Administrador puede editar integrantes, roles, nombre del equipo o repositorio.</div>
      ${extraRepoHint}
    </div>
    ${canCreateAnotherRepo ? '<hr class="my-4"><h3 class="h6 fw-bold mb-2" style="color: var(--uptpc-blue);"><i class="bi bi-git me-1"></i>Crear Nuevo Repositorio como Capitán</h3>' : ''}`;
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

async function openTeamProgress(
  olympiadId: number,
  teamId: number,
  syncFirst = false,
  loader?: LoadingModalController
): Promise<SyncReport | null> {
  if (state.selectedOlympiadId !== olympiadId && state.olympiads.some((o) => o.id === olympiadId)) {
    state.selectedOlympiadId = olympiadId;
    renderOlympiadSelector();
    await Promise.all([loadTeamsAndLeaderboard(), loadOlympiadRubrics()]);
  }

  state.activeMyTeamId = teamId;
  state.timelineUserFilter = '';
  state.timelineBranchFilter = '';

  let syncReport: SyncReport | null = null;
  if (syncFirst) {
    loader?.setStep('Paso 1 de 3 • Consultando commits y ramas en GitHub');
    syncReport = await apiRequest<SyncReport>('/sync', {
      method: 'POST',
      body: { olympiadId, teamId },
    });
    loader?.setStep('Paso 2 de 3 • Actualizando equipos y clasificación en Turso');
    loader?.update(66, 'Guardando nuevos eventos y refrescando tus equipos y clasificación en Turso...', 84);
    await loadMyTeams();
    await Promise.all([loadTeamsAndLeaderboard(), loadOlympiadRubrics()]);
  } else if (state.rubricsOlympiadId !== state.selectedOlympiadId) {
    await loadOlympiadRubrics();
  }

  loader?.setStep('Paso 3 de 3 • Cargando línea de tiempo y estadísticas');
  loader?.update(88, 'Cargando conteo por integrante, ramas y línea de tiempo...', 97);
  renderMyTeamProgressSelector();
  byId<HTMLButtonElement>('tab-btn-progress').click();
  await loadProgress();
  return syncReport;
}

async function copyTextWithFeedback(btn: HTMLButtonElement, text: string): Promise<void> {
  const prevHtml = btn.innerHTML;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    btn.innerHTML = '<i class="bi bi-check2-circle me-1"></i>¡Copiado!';
    btn.disabled = true;
    window.setTimeout(() => {
      btn.innerHTML = prevHtml;
      btn.disabled = false;
    }, 1600);
  } catch {
    showAlert(
      'portal-alert',
      'No se pudo copiar automáticamente; selecciona el comando y copia con Ctrl+C.',
      'warning'
    );
  }
}

function renderGitStepBlockHtml(params: {
  stepNumber: number;
  title: string;
  hint: string;
  commands: string;
}): string {
  return `
    <div class="p-3 rounded border">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
        <div class="fw-bold small">
          <span class="badge bg-primary me-1">Paso ${params.stepNumber}</span>${esc(params.title)}
        </div>
        <button type="button" class="btn btn-xs btn-outline-uptpc js-copy-text" data-copy-text="${esc(params.commands)}">
          <i class="bi bi-clipboard me-1"></i>Copiar
        </button>
      </div>
      <div class="small text-muted mb-2">${params.hint}</div>
      <div class="code-snippet mb-0">${esc(params.commands)}</div>
    </div>`;
}

function getActiveMyTeam(): ParticipantTeamOverview | null {
  return getPreferredTeamInSelectedOlympiad();
}

function getPagesBuildStatusBadge(pages: GitHubPagesInfo | undefined): string {
  if (!pages || !pages.enabled) {
    return '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">Sin activar</span>';
  }
  const st = (pages.status ?? '').toLowerCase();
  if (st === 'built') {
    return '<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check-circle-fill me-1"></i>Publicado</span>';
  }
  if (st === 'errored') {
    return '<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-x-octagon-fill me-1"></i>Error al compilar</span>';
  }
  return `<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-hourglass-split me-1"></i>${esc(st ? `En proceso (${st})` : 'Activado (espera 1-3 min)')}</span>`;
}

function syncLocalTeamDeployUrls(
  teamId: number,
  patch: { githubPagesUrl?: string | null; vercelUrl?: string | null }
): void {
  const myTeam = state.myTeams.find((t) => t.id === teamId);
  if (myTeam) {
    if (patch.githubPagesUrl !== undefined) myTeam.githubPagesUrl = patch.githubPagesUrl;
    if (patch.vercelUrl !== undefined) myTeam.vercelUrl = patch.vercelUrl;
  }
  const lbTeam = state.teams.find((t) => t.id === teamId);
  if (lbTeam) {
    if (patch.githubPagesUrl !== undefined) lbTeam.githubPagesUrl = patch.githubPagesUrl;
    if (patch.vercelUrl !== undefined) lbTeam.vercelUrl = patch.vercelUrl;
  }
}

async function loadTeamPagesStatus(teamId: number, force = false): Promise<void> {
  if (!force && (state.pagesByTeamId[teamId] || state.pagesLoadingTeamId === teamId)) {
    return;
  }
  state.pagesLoadingTeamId = teamId;
  delete state.pagesErrorByTeamId[teamId];
  renderWorkspaceRepoAndGitGuide();

  try {
    const data = await apiRequest<{ teamId: number; githubRepo: string; pages: GitHubPagesInfo }>(
      `/teams/${teamId}/pages`
    );
    state.pagesByTeamId[teamId] = data.pages;
    if (data.pages.enabled && (data.pages.branch === 'produccion' || data.pages.branch === 'main')) {
      state.deployBranch = data.pages.branch;
    }
    if (data.pages.enabled && (data.pages.path === '/' || data.pages.path === '/docs')) {
      state.deployPath = data.pages.path;
    }
    if (!data.pages.warning) {
      const nextPagesUrl = data.pages.enabled && data.pages.htmlUrl ? data.pages.htmlUrl : null;
      const prevTeam = state.myTeams.find((t) => t.id === teamId) ?? state.teams.find((t) => t.id === teamId);
      const changed = (prevTeam?.githubPagesUrl ?? null) !== nextPagesUrl;
      syncLocalTeamDeployUrls(teamId, { githubPagesUrl: nextPagesUrl });
      if (changed) {
        void loadTeamsAndLeaderboard();
      }
    }
  } catch (err) {
    state.pagesErrorByTeamId[teamId] =
      err instanceof Error ? err.message : 'No se pudo consultar el estado de GitHub Pages.';
  } finally {
    if (state.pagesLoadingTeamId === teamId) {
      state.pagesLoadingTeamId = null;
    }
    renderWorkspaceRepoAndGitGuide();
  }
}

async function activateTeamGitHubPages(teamId: number): Promise<void> {
  state.pagesSavingTeamId = teamId;
  delete state.pagesErrorByTeamId[teamId];
  renderWorkspaceRepoAndGitGuide();

  try {
    const data = await apiRequest<{ teamId: number; githubRepo: string; pages: GitHubPagesInfo }>(
      `/teams/${teamId}/pages`,
      {
        method: 'POST',
        body: {
          branch: state.deployBranch,
          path: state.deployPath,
          buildType: state.deployBuildType,
        },
      }
    );
    state.pagesByTeamId[teamId] = data.pages;
    const liveUrl = data.pages.htmlUrl || `https://uptpc.github.io/${data.githubRepo}/`;
    syncLocalTeamDeployUrls(teamId, { githubPagesUrl: liveUrl });
    const modeNote =
      data.pages.buildType === 'workflow'
        ? data.pages.workflowDispatched
          ? 'Modo GitHub Actions activado y workflow de compilación ejecutado.'
          : 'Modo GitHub Actions activado (se compilará con tu workflow al hacer push).'
        : `Configurado desde rama ${state.deployBranch} (${state.deployPath}).`;
    const extraBranchNote = data.pages.branchCreated
      ? ` Creamos automáticamente la rama "${state.deployBranch}" desde main.`
      : '';
    showAlert(
      'portal-alert',
      `GitHub Pages actualizado. ${modeNote}${extraBranchNote} URL pública: ${liveUrl}`,
      'success'
    );
    void loadTeamsAndLeaderboard();
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'No se pudo activar GitHub Pages para este repositorio.';
    state.pagesErrorByTeamId[teamId] = msg;
    showAlert('portal-alert', msg, 'danger');
  } finally {
    if (state.pagesSavingTeamId === teamId) {
      state.pagesSavingTeamId = null;
    }
    renderWorkspaceRepoAndGitGuide();
  }
}

async function saveTeamVercelUrl(teamId: number, vercelUrl: string | null): Promise<void> {
  state.vercelSavingTeamId = teamId;
  renderWorkspaceRepoAndGitGuide();

  try {
    const data = await apiRequest<{ team: OlympiadTeam }>(`/teams/${teamId}/deploy-url`, {
      method: 'PATCH',
      body: { vercelUrl },
    });
    syncLocalTeamDeployUrls(teamId, { vercelUrl: data.team.vercelUrl });
    showAlert(
      'portal-alert',
      data.team.vercelUrl
        ? `Enlace de Vercel guardado (${data.team.vercelUrl}). Ya aparece su botón en la tabla de posiciones.`
        : 'Enlace de Vercel eliminado del equipo.',
      'success'
    );
    void loadTeamsAndLeaderboard();
  } catch (err) {
    showAlert(
      'portal-alert',
      err instanceof Error ? err.message : 'No se pudo guardar el enlace de Vercel.',
      'danger'
    );
  } finally {
    if (state.vercelSavingTeamId === teamId) {
      state.vercelSavingTeamId = null;
    }
    renderWorkspaceRepoAndGitGuide();
  }
}

function renderDeployGuidePanel(
  activeTeam: ParticipantTeamOverview | null,
  olympiadStatus: Olympiad['status'] | undefined
): void {
  const container = document.getElementById('portal-deploy-container');
  const topBadge = document.getElementById('deploy-pages-top-badge');
  if (!container) return;

  const repoSlug = activeTeam?.githubRepo || '<tu-repo>';
  const expectedPagesUrl = `https://uptpc.github.io/${repoSlug}/`;
  const pages = activeTeam ? state.pagesByTeamId[activeTeam.id] : undefined;
  const pagesError = activeTeam ? state.pagesErrorByTeamId[activeTeam.id] : undefined;
  const isLoading = activeTeam !== null && state.pagesLoadingTeamId === activeTeam.id;
  const isSaving = activeTeam !== null && state.pagesSavingTeamId === activeTeam.id;
  const isSavingVercel = activeTeam !== null && state.vercelSavingTeamId === activeTeam.id;
  const isClosed = olympiadStatus === 'CLOSED';
  const liveUrl = pages?.htmlUrl || activeTeam?.githubPagesUrl || expectedPagesUrl;
  const vercelUrl = activeTeam?.vercelUrl ?? '';
  const vercelCommands = `# Desde la carpeta de tu repositorio clonado:\ncd ${repoSlug}\n# Si usas Vite/React/Astro primero compila si es necesario\nnpx vercel login\nnpx vercel --prod`;

  if (topBadge) {
    topBadge.className = 'badge border';
    if (!activeTeam) {
      topBadge.classList.add('bg-secondary-subtle', 'text-secondary-emphasis', 'border-secondary-subtle');
      topBadge.textContent = 'Registra o selecciona un equipo';
    } else if (isSaving) {
      topBadge.classList.add('bg-info-subtle', 'text-info-emphasis', 'border-info-subtle');
      topBadge.textContent = 'Activando GitHub Pages...';
    } else if (isLoading && !pages) {
      topBadge.classList.add('bg-info-subtle', 'text-info-emphasis', 'border-info-subtle');
      topBadge.textContent = 'Consultando GitHub Pages...';
    } else if (pages?.enabled || activeTeam.githubPagesUrl) {
      topBadge.classList.add('bg-success-subtle', 'text-success', 'border-success-subtle');
      const modeText =
        pages?.buildType === 'workflow'
          ? 'GitHub Actions'
          : pages?.branch ?? state.deployBranch;
      topBadge.textContent = `GitHub Pages Activo (${modeText})`;
    } else {
      topBadge.classList.add('bg-warning-subtle', 'text-warning-emphasis', 'border-warning-subtle');
      topBadge.textContent = 'GitHub Pages sin activar';
    }
  }

  const controlsDisabled = !activeTeam || isSaving || isClosed;
  const isLegacyBranchDisabled = controlsDisabled || state.deployBuildType === 'workflow';
  const pagesEnabled = Boolean(pages?.enabled || activeTeam?.githubPagesUrl);
  const pagesStatusCard = activeTeam
    ? `
      <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
          <span class="fw-bold small">Estado actual en UPTPC/${esc(activeTeam.githubRepo)}</span>
          ${getPagesBuildStatusBadge(pages)}
        </div>
        ${
          pagesEnabled
            ? `<div class="small mt-1">
                 <div class="mb-1">
                   Enlace público:
                   <a href="${esc(liveUrl)}" target="_blank" rel="noopener" class="fw-bold text-break text-decoration-none">${esc(liveUrl)}</a>
                   <button type="button" class="btn btn-xs btn-outline-uptpc ms-1 js-copy-text" data-copy-text="${esc(liveUrl)}">
                     <i class="bi bi-clipboard me-1"></i>Copiar URL
                   </button>
                 </div>
                 <div class="text-muted">
                   ${
                     pages?.buildType === 'workflow'
                       ? 'Fuente activa: <code>GitHub Actions</code> (compila el proyecto con tu <code>.github/workflows/*.yml</code>).'
                       : `Fuente activa: rama <code>${esc(pages?.branch ?? state.deployBranch)}</code> &bull; carpeta <code>${esc(pages?.path ?? state.deployPath)}</code> &bull; modo <code>legacy</code>.`
                   }
                 </div>
               </div>`
            : `<div class="small text-muted mt-1">
                 Tu URL pública será: <code>${esc(expectedPagesUrl)}</code>. Selecciona el modo abajo y pulsa <strong>Activar GitHub Pages</strong>.
               </div>`
        }
        ${pages?.warning ? `<div class="small text-danger mt-2"><i class="bi bi-exclamation-triangle me-1"></i>${esc(pages.warning)}</div>` : ''}
        ${pagesError ? `<div class="small text-danger mt-2"><i class="bi bi-exclamation-octagon me-1"></i>${esc(pagesError)}</div>` : ''}
      </div>`
    : `
      <div class="alert alert-warning small mb-3">
        <i class="bi bi-info-circle me-1"></i>
        Cuando registres tu equipo o te unas con tu Capitán en esta olimpiada, aquí podrás activar GitHub Pages con un clic para <code>https://uptpc.github.io/&lt;tu-repo&gt;/</code>.
      </div>`;

  container.innerHTML = `
    <div class="row g-3 mt-1">
      <div class="col-md-6">
        <div class="p-3 rounded border h-100 d-flex flex-column justify-content-between">
          <div>
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <h3 class="h6 fw-bold mb-0" style="color: var(--uptpc-blue);">
                <i class="bi bi-github me-1"></i>Opción 1: GitHub Pages (1 Clic desde Aquí)
              </h3>
              <span class="badge bg-primary-subtle border border-primary-subtle">Gratis • Org UPTPC</span>
            </div>
            <p class="small text-muted mb-3">
              Como los repositorios pertenecen a la organización <strong>UPTPC</strong>, GitHub oculta <em>Settings &rarr; Pages</em> a los participantes. Actívalo directamente desde este botón usando el permiso del servidor.
            </p>
            ${pagesStatusCard}
            <div class="mb-2">
              <label class="form-label small fw-semibold mb-1" for="deploy-pages-mode">Modo de compilación / publicación</label>
              <select id="deploy-pages-mode" class="form-select form-select-sm" ${controlsDisabled ? 'disabled' : ''}>
                <option value="auto" ${state.deployBuildType === 'auto' ? 'selected' : ''}>Automático (Detecta GitHub Actions o Rama estática)</option>
                <option value="workflow" ${state.deployBuildType === 'workflow' ? 'selected' : ''}>GitHub Actions (Proyectos Vite / React / Phaser / Astro)</option>
                <option value="legacy" ${state.deployBuildType === 'legacy' ? 'selected' : ''}>Rama estática directa (HTML / CSS / JS ya compilado)</option>
              </select>
            </div>
            <div class="row g-2 mb-3">
              <div class="col-sm-7">
                <label class="form-label small fw-semibold mb-1" for="deploy-pages-branch">Rama origen</label>
                <select id="deploy-pages-branch" class="form-select form-select-sm" ${isLegacyBranchDisabled ? 'disabled' : ''}>
                  <option value="produccion" ${state.deployBranch === 'produccion' ? 'selected' : ''}>produccion (Recomendada: no ensucia main)</option>
                  <option value="main" ${state.deployBranch === 'main' ? 'selected' : ''}>main (Solo HTML/CSS/JS directo en raíz)</option>
                </select>
              </div>
              <div class="col-sm-5">
                <label class="form-label small fw-semibold mb-1" for="deploy-pages-path">Carpeta origen</label>
                <select id="deploy-pages-path" class="form-select form-select-sm" ${isLegacyBranchDisabled ? 'disabled' : ''}>
                  <option value="/" ${state.deployPath === '/' ? 'selected' : ''}>/ (raíz)</option>
                  <option value="/docs" ${state.deployPath === '/docs' ? 'selected' : ''}>/docs</option>
                </select>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-2 mb-3">
              <button type="button" id="btn-activate-pages" class="btn btn-sm btn-uptpc" ${controlsDisabled ? 'disabled' : ''}>
                <i class="bi bi-rocket-takeoff me-1"></i>${isSaving ? 'Activando...' : pagesEnabled ? 'Actualizar GitHub Pages' : 'Activar GitHub Pages'}
              </button>
              <button type="button" id="btn-refresh-pages" class="btn btn-sm btn-outline-uptpc" ${!activeTeam || isLoading || isSaving ? 'disabled' : ''}>
                <i class="bi bi-arrow-clockwise me-1"></i>${isLoading ? 'Consultando...' : 'Actualizar estado'}
              </button>
            </div>
            ${isClosed ? '<div class="small text-muted mb-2"><i class="bi bi-lock me-1"></i>Olimpiada cerrada: solo un administrador puede cambiar Pages.</div>' : ''}
          </div>
          <div class="alert alert-light border small mb-0">
            <strong><i class="bi bi-lightbulb me-1 text-warning"></i>Consejos clave para evitar errores 404:</strong>
            <ul class="mb-0 ps-3 mt-1">
              <li>Si tu proyecto usa <strong>Vite / React / Phaser</strong> con <code>.github/workflows/*.yml</code>, debe usar modo <strong>GitHub Actions</strong> (no <em>legacy</em>); de lo contrario servirá <code>/src/main.js</code> sin compilar y dará 404.</li>
              <li>Tu web cargará bajo <code>/${esc(repoSlug)}/</code>: usa rutas relativas (<code>./estilos.css</code>, <code>./favicon.ico</code>) y <code>base: './'</code> en <code>vite.config.*</code>.</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="col-md-6">
        <div class="p-3 rounded border h-100 d-flex flex-column justify-content-between">
          <div>
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <h3 class="h6 fw-bold mb-0" style="color: var(--uptpc-blue);">
                <i class="bi bi-triangle-fill me-1"></i>Opción 2: Vercel (Plan Hobby Gratuito)
              </h3>
              <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">Ideal para Node / React / Vite / Next</span>
            </div>
            <p class="small text-muted mb-3">
              El plan gratuito (<em>Hobby</em>) de Vercel <strong>bloquea importar repositorios de organizaciones de GitHub como <code>UPTPC</code></strong> desde su página web. Para publicar gratis en Vercel, hazlo en 2 minutos desde tu PC con <strong>Vercel CLI</strong>:
            </p>
            <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                <span class="fw-bold small">Comandos para publicar en Vercel</span>
                <button type="button" class="btn btn-xs btn-outline-uptpc js-copy-text" data-copy-text="${esc(vercelCommands)}">
                  <i class="bi bi-clipboard me-1"></i>Copiar comandos
                </button>
              </div>
              <div class="code-snippet mb-0">${esc(vercelCommands)}</div>
            </div>
            <div class="p-3 rounded border mb-3">
              <label class="form-label small fw-semibold mb-1" for="deploy-vercel-url-input">
                <i class="bi bi-link-45deg me-1"></i>¿Ya publicaste en Vercel? Pega tu enlace para mostrar el botón en la Clasificación
              </label>
              <div class="input-group input-group-sm">
                <input
                  type="url"
                  id="deploy-vercel-url-input"
                  class="form-control"
                  value="${esc(vercelUrl)}"
                  placeholder="https://mi-proyecto.vercel.app"
                  ${!activeTeam || isSavingVercel || isClosed ? 'disabled' : ''}
                >
                <button type="button" id="btn-save-vercel-url" class="btn btn-uptpc" ${!activeTeam || isSavingVercel || isClosed ? 'disabled' : ''}>
                  ${isSavingVercel ? 'Guardando...' : 'Guardar Vercel'}
                </button>
                ${
                  vercelUrl
                    ? `<button type="button" id="btn-clear-vercel-url" class="btn btn-outline-danger" ${!activeTeam || isSavingVercel || isClosed ? 'disabled' : ''} title="Quitar enlace Vercel">
                         <i class="bi bi-trash"></i>
                       </button>`
                    : ''
                }
              </div>
              ${
                vercelUrl
                  ? `<div class="small mt-2">
                       Botón activo en tabla de posiciones:
                       <a href="${esc(vercelUrl)}" target="_blank" rel="noopener" class="fw-bold text-decoration-none">${esc(vercelUrl)}</a>
                     </div>`
                  : `<div class="small text-muted mt-1">Al guardarlo aparecerá un botón <strong>Vercel</strong> en la tabla de posiciones (Portal y Admin).</div>`
              }
            </div>
          </div>
          <div class="alert alert-light border small mb-0">
            <strong><i class="bi bi-check2-all me-1 text-success"></i>¿Cómo funciona?</strong>
            <ul class="mb-0 ps-3 mt-1">
              <li><code>npx vercel login</code> abre tu navegador una sola vez para iniciar sesión en tu cuenta personal gratuita.</li>
              <li><code>npx vercel --prod</code> sube y compila tu proyecto al instante generando un enlace público <code>https://...vercel.app</code>, sin importar si el repo pertenece a la org <code>UPTPC</code>.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>`;
}

function renderWorkspaceRepoAndGitGuide(): void {
  const spotlightEl = document.getElementById('portal-repo-spotlight');
  const spotlightBody = document.getElementById('portal-repo-spotlight-body');
  const guideBox = document.getElementById('git-guide-personalized-box');
  const httpsBtn = document.getElementById('git-mode-https');
  const sshBtn = document.getElementById('git-mode-ssh');

  httpsBtn?.classList.toggle('active', state.gitProtocolMode === 'https');
  sshBtn?.classList.toggle('active', state.gitProtocolMode === 'ssh');

  if (!state.participant) {
    spotlightEl?.classList.add('d-none');
    if (spotlightBody) spotlightBody.innerHTML = '';
    if (guideBox) guideBox.innerHTML = '';
    renderDeployGuidePanel(null, undefined);
    return;
  }

  const curOly = getSelectedOlympiad();
  const myTeamsInOly = getMyTeamsInSelectedOlympiad();
  const activeTeam = getActiveMyTeam();
  const otherTeam = !activeTeam ? (state.myTeams[0] ?? null) : null;
  if (
    activeTeam &&
    !state.pagesByTeamId[activeTeam.id] &&
    state.pagesLoadingTeamId !== activeTeam.id &&
    !state.pagesErrorByTeamId[activeTeam.id]
  ) {
    void loadTeamPagesStatus(activeTeam.id);
  }
  const activePages = activeTeam ? state.pagesByTeamId[activeTeam.id] : undefined;
  const username = state.participant.githubUsername;
  const maxReposPerCaptain = Math.max(1, curOly?.maxReposPerCaptain ?? 1);
  const captainTeamsCount = myTeamsInOly.filter((t) => isTeamCaptain(t.members, username)).length;
  const canCreateAnotherRepo =
    Boolean(curOly && curOly.status === 'ACTIVE') &&
    maxReposPerCaptain > 1 &&
    captainTeamsCount < maxReposPerCaptain;
  const displayName = state.participant.displayName || username;
  const memberRecord = activeTeam?.members.find(
    (m) => m.github.toLowerCase() === username.toLowerCase()
  );
  const isActiveTeamCaptain = activeTeam ? isTeamCaptain(activeTeam.members, username) : false;
  const myRoleLabel = isActiveTeamCaptain
    ? 'Capitán del Equipo'
    : memberRecord?.role || 'Integrante';

  const guide = buildPersonalizedGitGuide({
    repoSlug: activeTeam?.githubRepo,
    repoUrl: activeTeam?.githubUrl,
    githubUsername: username,
    displayName,
    protocol: state.gitProtocolMode,
  });

  if (spotlightEl && spotlightBody) {
    spotlightEl.classList.remove('d-none');
    if (activeTeam) {
      spotlightBody.innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span class="badge bg-success-subtle text-success border border-success-subtle">
                <i class="bi bi-git me-1"></i>TU REPOSITORIO DE TRABAJO
              </span>
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle">
                <i class="bi bi-person-badge me-1"></i>@${esc(username)} &bull; ${esc(myRoleLabel)}
              </span>
              ${maxReposPerCaptain > 1 ? `<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">Repos capitán: ${captainTeamsCount}/${maxReposPerCaptain}</span>` : ''}
              ${
                activePages?.htmlUrl || activeTeam.githubPagesUrl
                  ? `<a href="${esc(activePages?.htmlUrl || activeTeam.githubPagesUrl || '')}" target="_blank" rel="noopener" class="badge bg-success-subtle text-success border border-success-subtle text-decoration-none">
                       <i class="bi bi-globe2 me-1"></i>GitHub Pages en vivo
                     </a>`
                  : ''
              }
              ${
                activeTeam.vercelUrl
                  ? `<a href="${esc(activeTeam.vercelUrl)}" target="_blank" rel="noopener" class="badge bg-info-subtle text-info-emphasis border border-info-subtle text-decoration-none">
                       <i class="bi bi-triangle-fill me-1"></i>Vercel en vivo
                     </a>`
                  : ''
              }
            </div>
            ${
              myTeamsInOly.length > 1
                ? `<div class="mb-2" style="max-width: 360px;">
                     <select class="form-select form-select-sm js-active-team-select" aria-label="Seleccionar repositorio activo">
                       ${myTeamsInOly
                         .map(
                           (t) =>
                             `<option value="${t.id}" ${t.id === activeTeam.id ? 'selected' : ''}>${esc(t.teamName)} — UPTPC/${esc(t.githubRepo)}</option>`
                         )
                         .join('')}
                     </select>
                   </div>`
                : ''
            }
            <h2 class="h4 fw-bold mb-1 text-break">
              <a href="${esc(guide.repoUrl)}" target="_blank" rel="noopener" class="text-decoration-none text-neon-cyan">
                <i class="bi bi-github me-2"></i>UPTPC/${esc(guide.repoSlug)}
              </a>
            </h2>
            <div class="small text-muted">
              Proyecto: <strong class="text-dark">${esc(activeTeam.projectName)}</strong> &bull;
              Equipo: <strong class="text-dark">${esc(activeTeam.teamName)}</strong>
              ${curOly ? ` &bull; ${esc(curOly.name)}` : ''}
            </div>
            <div class="small mt-2">
              <span class="text-muted">Dirección Git (${state.gitProtocolMode.toUpperCase()}):</span>
              <code class="ms-1 text-break">${esc(guide.cloneUrl)}</code>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2 align-items-center">
            <a href="${esc(guide.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-olimpiadas-cta">
              <i class="bi bi-envelope-check me-1"></i>1. Aceptar Invitación
            </a>
            <a href="${esc(guide.repoUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-uptpc">
              <i class="bi bi-box-arrow-up-right me-1"></i>Abrir Repositorio
            </a>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-copy-text" data-copy-text="${esc(guide.cloneUrl)}">
              <i class="bi bi-clipboard me-1"></i>Copiar URL ${state.gitProtocolMode.toUpperCase()}
            </button>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-git-guide">
              <i class="bi bi-terminal me-1"></i>Ver Comandos Git
            </button>
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-deploy-guide">
              <i class="bi bi-globe2 me-1"></i>Publicar Web (Pages/Vercel)
            </button>
            ${
              isActiveTeamCaptain
                ? `<button type="button" class="btn btn-sm btn-outline-uptpc js-edit-active-team" data-team-id="${activeTeam.id}">
                     <i class="bi bi-pencil-square me-1"></i>Editar Equipo / Integrantes
                   </button>`
                : ''
            }
            ${
              canCreateAnotherRepo
                ? `<button type="button" class="btn btn-sm btn-outline-uptpc js-goto-register-tab">
                     <i class="bi bi-plus-circle me-1"></i>Crear otro repo (${captainTeamsCount}/${maxReposPerCaptain})
                   </button>`
                : ''
            }
          </div>
        </div>`;
    } else if (otherTeam) {
      spotlightBody.innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle mb-2">
              <i class="bi bi-arrow-left-right me-1"></i>EQUIPO EN OTRA OLIMPIADA
            </span>
            <div class="fw-bold">
              @${esc(username)}, aún no tienes repositorio en ${curOly ? `"${esc(curOly.name)}"` : 'esta olimpiada'}.
            </div>
            <div class="small text-muted mt-1">
              Tu repositorio activo está en <strong>${esc(otherTeam.olympiadName)}</strong>:
              <a href="${esc(otherTeam.githubUrl)}" target="_blank" rel="noopener" class="fw-semibold text-decoration-none">
                UPTPC/${esc(otherTeam.githubRepo)}
              </a>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-sm btn-uptpc js-switch-olympiad" data-switch-olympiad="${otherTeam.olympiadId}">
              <i class="bi bi-award me-1"></i>Cambiar a ${esc(otherTeam.olympiadName)}
            </button>
            ${curOly?.status === 'ACTIVE' ? '<button type="button" class="btn btn-sm btn-outline-uptpc js-goto-register-tab"><i class="bi bi-rocket-takeoff me-1"></i>Registrar aquí</button>' : ''}
          </div>
        </div>`;
    } else {
      spotlightBody.innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-primary-subtle border border-primary-subtle mb-2">
              <i class="bi bi-compass me-1"></i>PRIMER PASO PARA PARTICIPAR
            </span>
            <div class="fw-bold">
              ¡Hola @${esc(username)}! Aún no tienes un repositorio asignado para trabajar.
            </div>
            <div class="small text-muted mt-1">
              Para crear tu repositorio oficial en <code>UPTPC/</code>, registra tu equipo o pídele al <strong>Capitán</strong> de tu grupo que agregue tu usuario <code>@${esc(username)}</code>.
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            ${curOly?.status === 'ACTIVE' ? '<button type="button" class="btn btn-sm btn-uptpc js-goto-register-tab"><i class="bi bi-rocket-takeoff me-1"></i>Registrar Mi Equipo</button>' : ''}
            <button type="button" class="btn btn-sm btn-outline-uptpc js-goto-git-guide">
              <i class="bi bi-terminal me-1"></i>Ver Guía Git
            </button>
          </div>
        </div>`;
    }
  }

  if (guideBox) {
    const targetBannerHtml = guide.hasRepo
      ? `
        <div class="p-3 rounded border mb-3" style="background-color: var(--uptpc-blue-light); border-color: var(--uptpc-blue-border) !important;">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div class="small">
              <div class="fw-bold text-neon-cyan">
                <i class="bi bi-person-check-fill me-1"></i>Comandos listos para @${esc(username)}
              </div>
              <div class="mt-1">
                Repositorio destino:
                <a href="${esc(guide.repoUrl)}" target="_blank" rel="noopener" class="fw-bold text-decoration-none">
                  UPTPC/${esc(guide.repoSlug)}
                </a>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-1">
              <button type="button" class="btn btn-xs btn-uptpc js-copy-text" data-copy-text="${esc(guide.fullScript)}">
                <i class="bi bi-clipboard-check me-1"></i>Copiar todos los pasos
              </button>
            </div>
          </div>
        </div>`
      : `
        <div class="alert alert-warning small mb-3">
          <div class="fw-bold mb-1">
            <i class="bi bi-exclamation-triangle-fill me-1"></i>Aún no tienes repositorio en esta olimpiada (@${esc(username)})
          </div>
          <div>
            Los ejemplos debajo usan <code>&lt;tu-repo&gt;</code>. Registra tu equipo (o únete con tu Capitán) y esta guía se actualizará automáticamente con el enlace real de tu proyecto.
          </div>
          ${otherTeam ? `<button type="button" class="btn btn-xs btn-uptpc mt-2 js-switch-olympiad" data-switch-olympiad="${otherTeam.olympiadId}"><i class="bi bi-award me-1"></i>Usar mi repo de ${esc(otherTeam.olympiadName)} (UPTPC/${esc(otherTeam.githubRepo)})</button>` : ''}
        </div>`;

    const inviteStepHtml = `
      <div class="p-3 rounded border" style="border-color: var(--uptpc-blue-border) !important;">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
          <div class="fw-bold small">
            <span class="badge bg-primary me-1">Paso 1</span>Acepta tu invitación en GitHub (Obligatorio)
          </div>
          <a href="${esc(guide.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-olimpiadas-cta">
            <i class="bi bi-envelope-check me-1"></i>Abrir Invitaciones
          </a>
        </div>
        <div class="small text-muted">
          Antes de hacer <code>git push</code>, entra a
          <a href="${esc(guide.invitationsUrl)}" target="_blank" rel="noopener" class="text-break">${esc(guide.invitationsUrl)}</a>
          y pulsa <strong>Accept invitation</strong>. Sin esto, GitHub bloqueará tus subidas.
        </div>
      </div>`;

    guideBox.innerHTML = `
      ${targetBannerHtml}
      <div class="d-flex flex-column gap-2 mb-3">
        ${inviteStepHtml}
        ${renderGitStepBlockHtml({
          stepNumber: 2,
          title: 'Configura tu usuario (solo la primera vez en esa PC)',
          hint: `Si usas el correo de tu cuenta GitHub (o <code>${esc(guide.gitUserEmailHint)}</code>), tus commits contarán para <strong>@${esc(username)}</strong> en la Tabla de Avances.`,
          commands: guide.firstTimeConfigCommands,
        })}
        ${renderGitStepBlockHtml({
          stepNumber: 3,
          title: `Descarga (clona) tu repositorio en tu PC (${state.gitProtocolMode.toUpperCase()})`,
          hint:
            state.gitProtocolMode === 'https'
              ? 'Si Git te pide contraseña por HTTPS, pega tu <strong>Personal Access Token (PAT)</strong> de GitHub o inicia sesión en VS Code.'
              : 'Usa este comando si ya agregaste tu llave pública SSH en tu cuenta de GitHub.',
          commands: guide.cloneCommands,
        })}
        ${renderGitStepBlockHtml({
          stepNumber: 4,
          title: 'Crea tu rama de trabajo (opcional: avance o produccion)',
          hint: 'Trabajar en <code>avance</code> evita dañar <code>main</code> mientras pruebas cambios.',
          commands: guide.workBranchCommands,
        })}
        ${renderGitStepBlockHtml({
          stepNumber: 5,
          title: 'Guarda tus cambios y súbelos a GitHub',
          hint: 'Ejecuta estos comandos cada vez que completes una mejora.',
          commands: guide.saveAndPushCommands,
        })}
        ${renderGitStepBlockHtml({
          stepNumber: 6,
          title: 'Entrega final en la rama oficial main (la única que se evalúa)',
          hint: 'Antes del cierre, fusiona tu trabajo en <code>main</code> y súbelo.',
          commands: guide.deliverMainCommands,
        })}
      </div>
      <div class="alert alert-light border small mb-0">
        <i class="bi bi-info-circle me-1 text-primary"></i>
        Después de hacer <code>git push</code>, entra a <strong>Tabla de Avances</strong> y presiona <strong>Sincronizar desde GitHub</strong> para ver tus commits en Turso.
      </div>`;
  }

  renderDeployGuidePanel(activeTeam, curOly?.status);
}

function renderParticipantSessionCard(): void {
  updateGateVisibility();
  const curOly = getSelectedOlympiad();
  if (curOly) renderAlreadyRegisteredPanel(curOly);
  renderWorkspaceRepoAndGitGuide();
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
      openTeamMembersModal({
        team,
        maxMembers: getTeamMaxMembers(team),
        onSaved: async (_updatedTeam, syncRes) => {
          notifyTeamMembersSaved(syncRes);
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
  const rowEls = Array.from(document.querySelectorAll('.member-row'));
  for (let idx = 0; idx < rowEls.length; idx++) {
    const row = rowEls[idx]!;
    const name = (row.querySelector('.member-name') as HTMLInputElement).value.trim();
    const rawGithub = (row.querySelector('.member-github') as HTMLInputElement).value.trim();
    const github = normalizeGitHubUsername(rawGithub);
    const role = (row.querySelector('.member-role') as HTMLSelectElement | null)?.value.trim() || '';
    if (!name && !rawGithub) continue;
    if (!name || !github) {
      showAlert(
        'portal-alert',
        `Completa tanto el nombre completo como el usuario de GitHub en la fila de integrante #${idx + 1}.`,
        'warning'
      );
      return;
    }
    members.push({
      name,
      github,
      ...(role ? { role } : {}),
      ...(idx === 0 ? { isCaptain: true } : {}),
    });
  }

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
    syncMemberRowsToLimit();
    state.activeMyTeamId = result.team.id;
    state.inlineEditorLastAlertHtml = '';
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
  renderWorkspaceRepoAndGitGuide();
  await loadProgress();
}

let suppressPortalTabHistory = false;
let portalOlyIsShortRoot = parsePortalOlyRoute(window.location.pathname, window.location.search).isShortRoot;

const PORTAL_TAB_BTN_TO_SECTION: Record<string, PortalOlySection> = {
  'tab-btn-register': 'register',
  'tab-btn-rules': 'rules',
  'tab-btn-progress': 'progress',
  'tab-btn-leaderboard': 'leaderboard',
};

const PORTAL_SECTION_TO_BTN_ID: Record<PortalOlySection, string> = {
  register: 'tab-btn-register',
  rules: 'tab-btn-rules',
  progress: 'tab-btn-progress',
  leaderboard: 'tab-btn-leaderboard',
};

function syncPortalOAuthLoginLink(): void {
  const loginLink = document.getElementById('btn-github-oauth-login') as HTMLAnchorElement | null;
  if (!loginLink) return;
  const routeTarget = parsePortalOlyRoute(window.location.pathname, window.location.search);
  if (routeTarget.hasExplicitSection) {
    const nextPath = buildPortalOlyUrl(routeTarget.tab, routeTarget.isShortRoot);
    loginLink.href = `/olimpiadas/api/auth/github/login?next=${encodeURIComponent(nextPath)}`;
  } else {
    loginLink.href = '/olimpiadas/api/auth/github/login';
  }
}

function activatePortalSection(section: PortalOlySection, updateHistory = false): void {
  const hasActive = state.olympiads.some((o) => o.status === 'ACTIVE');
  const resolved: PortalOlySection = section === 'register' && !hasActive ? 'leaderboard' : section;
  const btn = byId<HTMLButtonElement>(PORTAL_SECTION_TO_BTN_ID[resolved]);
  if (!updateHistory) {
    suppressPortalTabHistory = true;
    try {
      btn.click();
    } finally {
      suppressPortalTabHistory = false;
    }
  } else {
    btn.click();
  }
}

async function initPortal(): Promise<void> {
  mountInstitutionalChrome('portal');
  syncPortalOAuthLoginLink();

  document.querySelectorAll<HTMLButtonElement>('#portal-tabs button[data-bs-toggle="pill"]').forEach((btn) => {
    btn.addEventListener('shown.bs.tab', () => {
      if (suppressPortalTabHistory || !state.participant) return;
      const section = PORTAL_TAB_BTN_TO_SECTION[btn.id];
      if (!section) return;
      const nextUrl = buildPortalOlyUrl(section, portalOlyIsShortRoot);
      if (window.location.pathname !== nextUrl) {
        window.history.pushState({ section }, '', nextUrl);
      }
      syncPortalOAuthLoginLink();
    });
  });

  window.addEventListener('popstate', () => {
    syncPortalOAuthLoginLink();
    if (!state.participant) return;
    const next = parsePortalOlyRoute(window.location.pathname, window.location.search);
    portalOlyIsShortRoot = next.isShortRoot;
    activatePortalSection(next.tab, false);
  });

  addMemberRow();
  addMemberRow();

  byId('btn-add-member').addEventListener('click', () => addMemberRow());
  byId('team-register-form').addEventListener('submit', (e) => void handleRegisterSubmit(e));

  byId('olympiad-select').addEventListener('change', (e) => {
    const val = Number((e.target as HTMLSelectElement).value);
    state.selectedOlympiadId = val || null;
    state.activeMyTeamId = null;
    state.inlineEditorLastAlertHtml = '';
    state.timelineUserFilter = '';
    state.timelineBranchFilter = '';
    renderOlympiadSelector();
    void refreshOlympiadData();
  });

  byId('progress-team-filter').addEventListener('change', (e) => {
    state.activeMyTeamId = Number((e.target as HTMLSelectElement).value) || null;
    state.inlineEditorLastAlertHtml = '';
    state.timelineUserFilter = '';
    state.timelineBranchFilter = '';
    const curOly = getSelectedOlympiad();
    if (curOly) renderAlreadyRegisteredPanel(curOly);
    renderWorkspaceRepoAndGitGuide();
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
    state.pagesByTeamId = {};
    state.pagesErrorByTeamId = {};
    state.pagesLoadingTeamId = null;
    state.pagesSavingTeamId = null;
    state.vercelSavingTeamId = null;
    state.inlineEditorLastAlertHtml = '';
    renderParticipantSessionCard();
  });

  byId('btn-sync-my-teams').addEventListener('click', async () => {
    const myTeamsInOly = getMyTeamsInSelectedOlympiad();
    const target = getActiveMyTeam() ?? myTeamsInOly[0] ?? state.myTeams[0];
    if (!target) {
      showFeedbackModal(
        {
          title: 'Sin Equipo Registrado',
          message:
            'Tu usuario de GitHub aún no pertenece a un equipo inscrito. Registra tu equipo o pídele a tu capitán que te agregue para poder sincronizar commits.',
          variant: 'warning',
        },
        'portal-alert'
      );
      return;
    }
    const btn = byId<HTMLButtonElement>('btn-sync-my-teams');
    btn.disabled = true;
    try {
      const report = await runWithLoadingModal(
        {
          title: 'Sincronizando Mis Commits desde GitHub',
          message: `Consultando commits, ramas y fusiones (merges) de UPTPC/${target.githubRepo} en GitHub...`,
          stepLabel: 'Paso 1 de 3 • Consultando commits y ramas en GitHub',
          iconClass: 'bi-github',
          accent: 'success',
          initialPercent: 14,
          autoCap: 62,
          doneMessage: '¡Tus commits y avances fueron actualizados!',
        },
        (loader) => openTeamProgress(target.olympiadId, target.id, true, loader)
      );

      const errorsCount = report?.errors.length ?? 0;
      const details: Array<{ label: string; value: string }> = [
        { label: 'Equipo', value: target.teamName },
        { label: 'Repositorio', value: `UPTPC/${target.githubRepo}` },
        { label: 'Nuevos eventos', value: String(report?.newLogs ?? 0) },
      ];
      if (errorsCount > 0 && report) {
        details.push({ label: 'Advertencias', value: report.errors.slice(0, 2).join(' | ') });
      }
      showFeedbackModal(
        {
          title: errorsCount > 0 ? 'Sincronizado con Advertencias' : 'Commits Sincronizados desde GitHub',
          message:
            errorsCount > 0
              ? 'Se actualizaron los avances con algunas advertencias al consultar GitHub.'
              : 'Commits, merges y ramas sincronizados correctamente desde GitHub hacia Turso.',
          variant: errorsCount > 0 ? 'warning' : 'success',
          details,
        },
        'portal-alert'
      );
    } catch (err) {
      showFeedbackModal(
        {
          title: 'Error al Sincronizar Commits',
          message: err instanceof Error ? err.message : 'Error sincronizando avances.',
          variant: 'danger',
        },
        'portal-alert'
      );
    } finally {
      btn.disabled = false;
    }
  });

  byId('btn-refresh-leaderboard').addEventListener('click', async () => {
    const btn = byId<HTMLButtonElement>('btn-refresh-leaderboard');
    btn.disabled = true;
    try {
      await runWithLoadingModal(
        {
          title: 'Actualizando Clasificación desde Turso',
          message: 'Consultando puntajes, posiciones oficiales y criterios de rúbrica en Turso...',
          stepLabel: 'Consultando tabla de posiciones',
          iconClass: 'bi-bar-chart-line',
          accent: 'cyan',
          initialPercent: 20,
          autoCap: 88,
          doneMessage: '¡Clasificación actualizada!',
        },
        async () => {
          await Promise.all([loadTeamsAndLeaderboard(), loadOlympiadRubrics()]);
        }
      );
      showAlert('portal-alert', 'Clasificación y rúbricas actualizadas correctamente desde Turso.', 'success');
    } catch (err) {
      showFeedbackModal(
        {
          title: 'Error al Actualizar Clasificación',
          message: err instanceof Error ? err.message : 'No se pudo actualizar la clasificación desde Turso.',
          variant: 'danger',
        },
        'portal-alert'
      );
    } finally {
      btn.disabled = false;
    }
  });

  const scrollToRulesSection = (cardId: string): void => {
    byId<HTMLButtonElement>('tab-btn-rules').click();
    window.setTimeout(() => {
      document.getElementById(cardId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 150);
  };

  document.querySelectorAll<HTMLButtonElement>('.js-goto-rules-rubrics').forEach((btn) => {
    btn.addEventListener('click', () => scrollToRulesSection('portal-rules-rubrics-card'));
  });

  byId('git-mode-https').addEventListener('click', () => {
    state.gitProtocolMode = 'https';
    renderWorkspaceRepoAndGitGuide();
  });

  byId('git-mode-ssh').addEventListener('click', () => {
    state.gitProtocolMode = 'ssh';
    renderWorkspaceRepoAndGitGuide();
  });

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const copyBtn = target.closest<HTMLButtonElement>('.js-copy-text');
    if (copyBtn) {
      const text = copyBtn.dataset.copyText ?? '';
      if (text) void copyTextWithFeedback(copyBtn, text);
      return;
    }

    if (target.closest('#btn-activate-pages')) {
      const activeTeam = getActiveMyTeam();
      if (activeTeam) void activateTeamGitHubPages(activeTeam.id);
      return;
    }

    if (target.closest('#btn-refresh-pages')) {
      const activeTeam = getActiveMyTeam();
      if (activeTeam) void loadTeamPagesStatus(activeTeam.id, true);
      return;
    }

    if (target.closest('#btn-save-vercel-url')) {
      const activeTeam = getActiveMyTeam();
      const input = document.getElementById('deploy-vercel-url-input') as HTMLInputElement | null;
      if (activeTeam && input) {
        void saveTeamVercelUrl(activeTeam.id, input.value.trim() || null);
      }
      return;
    }

    if (target.closest('#btn-clear-vercel-url')) {
      const activeTeam = getActiveMyTeam();
      if (activeTeam) {
        void saveTeamVercelUrl(activeTeam.id, null);
      }
      return;
    }

    if (target.closest('.js-goto-deploy-guide')) {
      scrollToRulesSection('portal-deploy-card');
      return;
    }

    if (target.closest('.js-goto-git-guide')) {
      scrollToRulesSection('portal-git-guide-card');
      return;
    }

    const editActiveBtn = target.closest<HTMLElement>('.js-edit-active-team');
    if (editActiveBtn) {
      const teamId = Number(editActiveBtn.dataset.teamId);
      const team =
        state.myTeams.find((t) => t.id === teamId) ??
        getMyTeamsInSelectedOlympiad().find((t) => t.id === teamId) ??
        getActiveMyTeam();
      if (team) {
        openTeamMembersModal({
          team,
          maxMembers: getTeamMaxMembers(team),
          onSaved: async (_updatedTeam, syncRes) => {
            notifyTeamMembersSaved(syncRes);
            await loadMyTeams();
            await refreshOlympiadData();
          },
        });
      }
      return;
    }

    if (target.closest('.js-goto-register-tab')) {
      byId<HTMLButtonElement>('tab-btn-register').click();
      window.setTimeout(() => {
        document.getElementById('tab-register')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 150);
      return;
    }

    const switchBtn = target.closest<HTMLElement>('.js-switch-olympiad');
    if (switchBtn) {
      const nextOlyId = Number(switchBtn.dataset.switchOlympiad);
      if (nextOlyId && state.olympiads.some((o) => o.id === nextOlyId)) {
        state.selectedOlympiadId = nextOlyId;
        state.activeMyTeamId = null;
        state.inlineEditorLastAlertHtml = '';
        state.timelineUserFilter = '';
        state.timelineBranchFilter = '';
        renderOlympiadSelector();
        void refreshOlympiadData();
      }
    }
  });

  document.addEventListener('change', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    if (target.id === 'deploy-pages-mode') {
      const val = (target as HTMLSelectElement).value;
      state.deployBuildType = val === 'workflow' || val === 'legacy' ? val : 'auto';
      renderWorkspaceRepoAndGitGuide();
      return;
    }

    if (target.id === 'deploy-pages-branch') {
      const val = (target as HTMLSelectElement).value;
      state.deployBranch = val === 'main' ? 'main' : 'produccion';
      return;
    }

    if (target.id === 'deploy-pages-path') {
      const val = (target as HTMLSelectElement).value;
      state.deployPath = val === '/docs' ? '/docs' : '/';
      return;
    }

    const select = target.closest<HTMLSelectElement>('.js-active-team-select');
    if (!select) return;
    const nextTeamId = Number(select.value);
    if (!nextTeamId) return;
    state.activeMyTeamId = nextTeamId;
    state.inlineEditorLastAlertHtml = '';
    state.timelineUserFilter = '';
    state.timelineBranchFilter = '';
    const curOly = getSelectedOlympiad();
    if (curOly) renderAlreadyRegisteredPanel(curOly);
    renderWorkspaceRepoAndGitGuide();
    void loadProgress();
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
      const olympiadId = state.selectedOlympiadId;
      const report = await runWithLoadingModal(
        {
          title: 'Sincronizando desde GitHub',
          message: 'Consultando commits, ramas y fusiones (merges) de la olimpiada en GitHub (UPTPC)...',
          stepLabel: 'Paso 1 de 3 • Leyendo actividad en GitHub',
          iconClass: 'bi-arrow-repeat',
          accent: 'success',
          initialPercent: 14,
          autoCap: 68,
          doneMessage: '¡Sincronización completada en Turso!',
        },
        async (loader) => {
          const syncReport = await apiRequest<SyncReport>('/sync', {
            method: 'POST',
            body: { olympiadId },
          });
          loader.setStep('Paso 2 de 3 • Actualizando tabla de avances y clasificación');
          loader.update(72, 'Refrescando línea de tiempo, resumen comparativo y clasificación desde Turso...', 89);
          await refreshOlympiadData();
          if (state.participant) {
            loader.setStep('Paso 3 de 3 • Refrescando tus equipos');
            loader.update(91, 'Actualizando el resumen de tus equipos inscritos...', 97);
            await loadMyTeams();
          }
          return syncReport;
        }
      );

      const syncDetails: Array<{ label: string; value: string }> = [
        { label: 'Equipos sincronizados', value: String(report.syncedTeams) },
        { label: 'Nuevos eventos', value: String(report.newLogs) },
        { label: 'Errores', value: String(report.errors.length) },
      ];
      if (report.errors.length > 0) {
        syncDetails.push({ label: 'Detalle', value: report.errors.slice(0, 2).join(' | ') });
      }
      showFeedbackModal(
        {
          title: report.errors.length > 0 ? 'Sincronización con Advertencias' : 'Sincronización GitHub → Turso',
          message: `Sincronización completada: ${report.syncedTeams} equipo(s), ${report.newLogs} nuevo(s) evento(s) guardados en Turso.`,
          variant: report.errors.length > 0 ? 'warning' : 'success',
          details: syncDetails,
        },
        'portal-alert'
      );
    } catch (err) {
      showFeedbackModal(
        {
          title: 'Error al Sincronizar desde GitHub',
          message: err instanceof Error ? err.message : 'Error sincronizando GitHub.',
          variant: 'danger',
        },
        'portal-alert'
      );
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

    const routeTarget = parsePortalOlyRoute(window.location.pathname, window.location.search);
    portalOlyIsShortRoot = routeTarget.isShortRoot;

    if (oauthStatus === 'ok' && state.myTeams.length > 0 && !routeTarget.hasExplicitSection) {
      const myInOly = getMyTeamsInSelectedOlympiad()[0] ?? state.myTeams[0]!;
      await runWithLoadingModal(
        {
          title: 'Sincronizando Tu Perfil y Avances',
          message: `Conectando con GitHub para cargar los commits y ramas de UPTPC/${myInOly.githubRepo}...`,
          stepLabel: 'Paso 1 de 3 • Consultando commits y ramas en GitHub',
          iconClass: 'bi-github',
          accent: 'success',
          initialPercent: 16,
          autoCap: 64,
          doneMessage: '¡Avances cargados correctamente!',
        },
        (loader) => openTeamProgress(myInOly.olympiadId, myInOly.id, true, loader)
      );
      showAlert(
        'portal-alert',
        `¡Bienvenido @${state.participant.githubUsername}! Mostrando la línea de tiempo y avances de "${myInOly.teamName}".`,
        'success'
      );
    } else {
      await refreshOlympiadData();
      if (routeTarget.hasExplicitSection) {
        activatePortalSection(routeTarget.tab, false);
      }
    }
  } catch (err) {
    showAlert('portal-alert', err instanceof Error ? err.message : 'No se pudieron cargar las olimpiadas.', 'danger');
  }
}

void initPortal();
