import type {
  ActivityLog,
  ActivityType,
  BranchInsight,
  ProgressTotals,
  SyncReport,
  TeamProgressSummaryRow,
  UserActivitySummary,
} from '../../shared/types.js';
import { formatDateTime } from '../../shared/utils.js';
import { apiRequest } from './api.js';
import { activityBadge, byId, esc, openBootstrapModal, runWithLoadingModal } from './dom.js';

export interface ProgressPayload {
  userSummaries: UserActivitySummary[];
  branchInsights: BranchInsight[];
  totals: ProgressTotals;
  teamSummaries: TeamProgressSummaryRow[];
  logs: ActivityLog[];
}

export interface TimelineFilterState {
  typeFilter: 'ALL' | ActivityType;
  userFilter: string;
  branchFilter: string;
}

export interface TeamProgressModalOptions {
  olympiadId: number;
  teamId: number;
  projectName: string;
  teamName: string;
  githubRepo: string;
  githubUrl: string;
  canSync?: boolean;
  onAfterSync?: () => Promise<void> | void;
}

export function renderProgressKpisHtml(totals: ProgressTotals): string {
  const branchBadge = totals.mostActiveBranch
    ? `<span class="badge bg-warning-subtle text-dark border border-warning text-break" style="font-size: 0.78rem; line-height: 1.25;">⭐ ${esc(totals.mostActiveBranch)}</span>`
    : '<span class="text-muted" style="font-size: 0.9rem;">—</span>';

  return `
    <div class="col-6 col-sm-4 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value">${totals.totalCommits}</div>
        <div class="kpi-label">Total Commits</div>
      </div>
    </div>
    <div class="col-6 col-sm-4 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value text-success">${totals.totalMerges}</div>
        <div class="kpi-label">Fusiones (Merges)</div>
      </div>
    </div>
    <div class="col-6 col-sm-4 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value text-info-emphasis">${totals.activeBranches}</div>
        <div class="kpi-label">Ramas Activas</div>
      </div>
    </div>
    <div class="col-6 col-sm-6 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value text-danger">${totals.deletedBranches}</div>
        <div class="kpi-label">Ramas Eliminadas</div>
      </div>
    </div>
    <div class="col-12 col-sm-6 col-md">
      <div class="kpi-card h-100">
        <div class="kpi-value mb-1">${branchBadge}</div>
        <div class="kpi-label">Rama Más Activa</div>
      </div>
    </div>
  `;
}

export function renderMemberContribCardsHtml(
  userSummaries: UserActivitySummary[],
  selectedUsername: string
): string {
  if (userSummaries.length === 0) {
    return `
      <div class="col-12">
        <div class="alert alert-light border small text-muted mb-0">
          Sin aportes registrados todavía. Haz clic en <strong>Sincronizar desde GitHub</strong> para actualizar commits y ramas.
        </div>
      </div>`;
  }

  return userSummaries
    .map((u) => {
      const isSelected =
        Boolean(selectedUsername) &&
        selectedUsername.toLowerCase() === u.githubUsername.toLowerCase();
      return `
        <div class="col-md-6 col-lg-4">
          <div class="member-contrib-card h-100 ${isSelected ? 'active' : ''}" data-username="${esc(u.githubUsername)}" title="Haz clic para filtrar línea de tiempo por @${esc(u.githubUsername)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <div class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.86rem;">
                <i class="bi bi-person-circle me-1"></i>@${esc(u.githubUsername)}
              </div>
              <span class="badge bg-primary rounded-pill flex-shrink-0" style="font-size: 0.72rem;">${u.commits} commits</span>
            </div>
            <div class="progress mb-2" style="height: 6px;">
              <div class="progress-bar" role="progressbar" style="width: ${u.sharePercent}%; background-color: var(--uptpc-blue);" aria-valuenow="${u.sharePercent}" aria-valuemin="0" aria-valuemax="100"></div>
            </div>
            <div class="text-muted" style="font-size: 0.76rem;">
              ${u.sharePercent}% aporte • ${u.merges} merges • ${u.branches} ramas
            </div>
            <div class="text-secondary mt-1" style="font-size: 0.72rem;">Última: ${esc(formatDateTime(u.lastActivityAt))}</div>
          </div>
        </div>`;
    })
    .join('');
}

export function renderBranchInsightsHtml(
  branches: BranchInsight[],
  selectedBranch = ''
): string {
  if (branches.length === 0) {
    return '<div class="col-12 small text-muted">Sin ramas sincronizadas todavía.</div>';
  }

  return branches
    .map((b) => {
      const isSelected = Boolean(selectedBranch) && selectedBranch === b.refName;
      const cardCls = [
        'branch-card',
        'branch-card-clickable',
        'h-100',
        b.status === 'DELETED' ? 'branch-deleted' : b.isMostActive ? 'branch-top' : '',
        isSelected ? 'branch-selected' : '',
      ]
        .filter(Boolean)
        .join(' ');

      const statusBadge =
        b.status === 'DELETED'
          ? '<span class="badge bg-danger-subtle text-danger border border-danger-subtle" style="font-size: 0.68rem;">Eliminada</span>'
          : b.status === 'UPDATED'
            ? '<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.68rem;">Actualizada</span>'
            : '<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle" style="font-size: 0.68rem;">Creada / Activa</span>';
      const topBadge = b.isMostActive
        ? '<span class="badge bg-warning text-dark ms-1" style="font-size: 0.68rem;">⭐ Más activa</span>'
        : '';

      return `
        <div class="col-md-6 col-lg-4">
          <div class="${cardCls}" data-branch="${esc(b.refName)}" title="Clic para filtrar eventos de la rama ${esc(b.refName)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <code class="fw-bold text-dark text-break" style="font-size: 0.8rem;">${esc(b.refName)}</code>
              <div class="flex-shrink-0 text-end">${statusBadge}${topBadge}</div>
            </div>
            <div class="text-muted mb-1" style="font-size: 0.76rem;">
              <strong>${b.commits}</strong> commits • <strong>${b.merges}</strong> merges • <strong>${b.updates}</strong> act.
            </div>
            <div class="text-secondary text-break" style="font-size: 0.72rem;">
              Último: <strong>@${esc(b.lastAuthor)}</strong> • ${esc(formatDateTime(b.lastActivityAt))}
            </div>
          </div>
        </div>`;
    })
    .join('');
}

export function renderTimelineItemsHtml(
  logs: ActivityLog[],
  filters: TimelineFilterState
): string {
  const filtered = logs.filter((log) => {
    if (filters.typeFilter !== 'ALL' && log.activityType !== filters.typeFilter) {
      return false;
    }
    if (
      filters.userFilter &&
      log.githubUsername.toLowerCase() !== filters.userFilter.toLowerCase()
    ) {
      return false;
    }
    if (filters.branchFilter && log.refName !== filters.branchFilter) {
      return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    return `
      <div class="alert alert-light border small text-muted mb-0">
        No hay eventos registrados para este filtro. Haz clic en <strong>Sincronizar desde GitHub</strong> para traer commits, merges y ramas de este repositorio.
      </div>`;
  }

  return filtered
    .map((log) => {
      let dotCls = 'timeline-dot--commit';
      let iconCls = 'bi-git';
      if (log.activityType === 'MERGE') {
        dotCls = 'timeline-dot--merge';
        iconCls = 'bi-sign-merge-left-fill';
      } else if (log.activityType === 'BRANCH') {
        if (log.eventSubtype === 'MEMBER_CHANGE') {
          dotCls = 'timeline-dot--updated';
          iconCls = 'bi-people-fill';
        } else if (log.eventSubtype === 'DELETED') {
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
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-1 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-1" style="min-width: 0;">
                ${activityBadge(log.activityType, log.eventSubtype)}
                <span class="fw-bold text-break" style="color: var(--uptpc-blue); font-size: 0.78rem;">@${esc(log.githubUsername)}</span>
                <code class="text-break" style="font-size: 0.75rem;">${esc(log.refName)}</code>
              </div>
              <span class="text-muted flex-shrink-0" style="font-size: 0.72rem;">${esc(formatDateTime(log.recordedAt))}</span>
            </div>
            <div class="text-dark fw-medium text-break" style="font-size: 0.8rem;">${esc(log.summary)}</div>
          </div>
        </div>`;
    })
    .join('');
}

interface ModalRuntimeState {
  currentOptions: TeamProgressModalOptions | null;
  payload: ProgressPayload | null;
  filters: TimelineFilterState;
}

const modalState: ModalRuntimeState = {
  currentOptions: null,
  payload: null,
  filters: { typeFilter: 'ALL', userFilter: '', branchFilter: '' },
};

function renderModalBodyContent(): void {
  const loadingEl = byId('uptpc-tp-loading');
  const errorEl = byId('uptpc-tp-error');
  const contentEl = byId('uptpc-tp-content');

  if (!modalState.payload) {
    contentEl.classList.add('d-none');
    return;
  }

  loadingEl.classList.add('d-none');
  errorEl.classList.add('d-none');
  contentEl.classList.remove('d-none');

  const payload = modalState.payload;
  byId('uptpc-tp-kpis').innerHTML = renderProgressKpisHtml(payload.totals);

  const membersEl = byId('uptpc-tp-members');
  membersEl.innerHTML = renderMemberContribCardsHtml(payload.userSummaries, modalState.filters.userFilter);
  membersEl.querySelectorAll('.member-contrib-card').forEach((card) => {
    card.addEventListener('click', () => {
      const username = (card as HTMLElement).dataset.username || '';
      modalState.filters.userFilter =
        modalState.filters.userFilter.toLowerCase() === username.toLowerCase() ? '' : username;
      renderModalBodyContent();
    });
  });

  const branchesEl = byId('uptpc-tp-branches');
  branchesEl.innerHTML = renderBranchInsightsHtml(payload.branchInsights, modalState.filters.branchFilter);
  branchesEl.querySelectorAll('.branch-card-clickable').forEach((card) => {
    card.addEventListener('click', () => {
      const branch = (card as HTMLElement).dataset.branch || '';
      modalState.filters.branchFilter = modalState.filters.branchFilter === branch ? '' : branch;
      renderModalBodyContent();
    });
  });

  const clearUserBtn = byId('uptpc-tp-clear-user');
  clearUserBtn.classList.toggle('d-none', !modalState.filters.userFilter);
  clearUserBtn.textContent = modalState.filters.userFilter
    ? `Quitar filtro @${modalState.filters.userFilter}`
    : 'Todos';

  const clearBranchBtn = byId('uptpc-tp-clear-branch');
  clearBranchBtn.classList.toggle('d-none', !modalState.filters.branchFilter);
  clearBranchBtn.textContent = modalState.filters.branchFilter
    ? `Quitar rama ${modalState.filters.branchFilter}`
    : 'Todas las ramas';

  byId('uptpc-tp-timeline').innerHTML = renderTimelineItemsHtml(payload.logs, modalState.filters);
}

function ensureTeamProgressModalElement(): HTMLElement {
  let modalEl = document.getElementById('uptpc-team-progress-modal');
  if (modalEl) return modalEl;

  modalEl = document.createElement('div');
  modalEl.id = 'uptpc-team-progress-modal';
  modalEl.className = 'modal fade';
  modalEl.tabIndex = -1;
  modalEl.setAttribute('aria-hidden', 'true');
  modalEl.innerHTML = `
    <div class="modal-dialog modal-xl modal-fullscreen-md-down modal-dialog-scrollable modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white py-2 px-3 px-md-4" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div style="min-width: 0;">
            <h2 id="uptpc-tp-title" class="modal-title fw-bold mb-0 text-break" style="font-size: 0.98rem;"></h2>
            <div id="uptpc-tp-subtitle" class="text-white-50 text-break" style="font-size: 0.78rem;"></div>
          </div>
          <div class="d-flex align-items-center gap-2 ms-auto ps-2">
            <button type="button" id="uptpc-tp-sync-btn" class="btn btn-sm btn-light fw-semibold d-none" style="font-size: 0.76rem;">
              <i class="bi bi-arrow-repeat me-1"></i>Sincronizar GitHub
            </button>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
          </div>
        </div>
        <div class="modal-body p-3 p-md-4 bg-light">
          <div id="uptpc-tp-loading" class="text-center py-4 small text-muted">
            <div class="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
            Cargando ramas, aportes individuales y línea de tiempo desde Turso...
          </div>
          <div id="uptpc-tp-status" class="alert alert-success small d-none mb-3 py-2"></div>
          <div id="uptpc-tp-error" class="alert alert-danger small d-none mb-0"></div>
          <div id="uptpc-tp-content" class="d-none">
            <div class="row g-2 mb-3" id="uptpc-tp-kpis"></div>

            <div class="uptpc-card p-3 mb-3">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h3 class="fw-bold mb-0" style="color: var(--uptpc-blue); font-size: 0.88rem;">
                  <i class="bi bi-people-fill me-1"></i>Aportes y Commits por Integrante
                </h3>
                <button type="button" id="uptpc-tp-clear-user" class="btn btn-xs btn-outline-secondary d-none"></button>
              </div>
              <div class="row g-2" id="uptpc-tp-members"></div>
            </div>

            <div class="uptpc-card p-3 mb-3">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h3 class="fw-bold mb-0" style="color: var(--uptpc-blue); font-size: 0.88rem;">
                  <i class="bi bi-diagram-3-fill me-1"></i>Ramas del Repositorio (Creadas, Actualizadas, Eliminadas y Más Activa)
                </h3>
                <button type="button" id="uptpc-tp-clear-branch" class="btn btn-xs btn-outline-secondary d-none"></button>
              </div>
              <div class="row g-2" id="uptpc-tp-branches"></div>
            </div>

            <div class="uptpc-card p-3">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h3 class="fw-bold mb-0" style="color: var(--uptpc-blue); font-size: 0.88rem;">
                  <i class="bi bi-clock-history me-1"></i>Línea de Tiempo de Commits, Merges y Ramas
                </h3>
                <div class="btn-group btn-group-sm" role="group" aria-label="Filtrar eventos del modal">
                  <button type="button" class="btn btn-outline-primary active tp-type-btn" data-type="ALL">Todos</button>
                  <button type="button" class="btn btn-outline-primary tp-type-btn" data-type="COMMIT">Commits</button>
                  <button type="button" class="btn btn-outline-primary tp-type-btn" data-type="MERGE">Merges</button>
                  <button type="button" class="btn btn-outline-primary tp-type-btn" data-type="BRANCH">Ramas</button>
                </div>
              </div>
              <div id="uptpc-tp-timeline" class="uptpc-timeline"></div>
            </div>
          </div>
        </div>
        <div class="modal-footer bg-white py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <a id="uptpc-tp-repo-link" href="#" target="_blank" rel="noopener" class="small text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue);">
            <i class="bi bi-github me-1"></i>Ver repositorio en GitHub
          </a>
          <button type="button" class="btn btn-sm btn-outline-secondary px-3" data-bs-dismiss="modal">Cerrar</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modalEl);

  byId('uptpc-tp-clear-user').addEventListener('click', () => {
    modalState.filters.userFilter = '';
    renderModalBodyContent();
  });

  byId('uptpc-tp-clear-branch').addEventListener('click', () => {
    modalState.filters.branchFilter = '';
    renderModalBodyContent();
  });

  modalEl.querySelectorAll('.tp-type-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalEl!.querySelectorAll('.tp-type-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      modalState.filters.typeFilter = ((btn as HTMLElement).dataset.type || 'ALL') as 'ALL' | ActivityType;
      renderModalBodyContent();
    });
  });

  byId('uptpc-tp-sync-btn').addEventListener('click', async () => {
    const opts = modalState.currentOptions;
    if (!opts) return;
    const btn = byId<HTMLButtonElement>('uptpc-tp-sync-btn');
    const errorEl = byId('uptpc-tp-error');
    const statusEl = byId('uptpc-tp-status');
    btn.disabled = true;
    errorEl.classList.add('d-none');
    statusEl.classList.add('d-none');
    const origHtml = btn.innerHTML;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...';
    try {
      const report = await runWithLoadingModal(
        {
          title: 'Sincronizando Repositorio desde GitHub',
          message: `Consultando commits, ramas y merges de UPTPC/${opts.githubRepo} en GitHub...`,
          stepLabel: 'Paso 1 de 3 • Consultando GitHub API',
          iconClass: 'bi-github',
          accent: 'success',
          initialPercent: 16,
          autoCap: 66,
          doneMessage: '¡Repositorio actualizado desde GitHub!',
        },
        async (loader) => {
          const syncReport = await apiRequest<SyncReport>('/sync', {
            method: 'POST',
            body: { olympiadId: opts.olympiadId, teamId: opts.teamId },
          });
          loader.setStep('Paso 2 de 3 • Actualizando línea de tiempo');
          loader.update(72, 'Cargando métricas por integrante, ramas y eventos desde Turso...', 88);
          await fetchAndRenderModalProgress(opts);
          if (opts.onAfterSync) {
            loader.setStep('Paso 3 de 3 • Refrescando vista principal');
            loader.update(90, 'Actualizando tabla principal desde Turso...', 97);
            await opts.onAfterSync();
          }
          return syncReport;
        }
      );

      const hasWarnings = report.errors.length > 0;
      statusEl.className = `alert ${hasWarnings ? 'alert-warning' : 'alert-success'} small mb-3 py-2`;
      statusEl.innerHTML = hasWarnings
        ? `<i class="bi bi-exclamation-triangle-fill me-1"></i>Sincronización completada con advertencias (${report.newLogs} nuevo(s) evento(s)): ${esc(report.errors.slice(0, 2).join(' | '))}`
        : `<i class="bi bi-check-circle-fill me-1"></i>Sincronización completada en Turso: <strong>${report.newLogs}</strong> nuevo(s) evento(s) detectado(s) en <code>UPTPC/${esc(opts.githubRepo)}</code>.`;
    } catch (err) {
      errorEl.textContent = err instanceof Error ? err.message : 'Error sincronizando GitHub.';
      errorEl.classList.remove('d-none');
    } finally {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  });

  return modalEl;
}

async function fetchAndRenderModalProgress(options: TeamProgressModalOptions): Promise<void> {
  const params = new URLSearchParams({
    olympiadId: String(options.olympiadId),
    teamId: String(options.teamId),
  });
  const data = await apiRequest<ProgressPayload>(`/progress?${params.toString()}`);
  modalState.payload = data;
  renderModalBodyContent();
}

/**
 * Opens an interactive Bootstrap modal displaying created/updated/deleted branches,
 * per-member commit stats and timeline for a specific repository.
 */
export async function openTeamProgressModal(options: TeamProgressModalOptions): Promise<void> {
  const modalEl = ensureTeamProgressModalElement();
  modalState.currentOptions = options;
  modalState.payload = null;
  modalState.filters = { typeFilter: 'ALL', userFilter: '', branchFilter: '' };

  modalEl.querySelectorAll('.tp-type-btn').forEach((b) => {
    b.classList.toggle('active', (b as HTMLElement).dataset.type === 'ALL');
  });

  byId('uptpc-tp-title').textContent = `${options.projectName} • ${options.teamName}`;
  byId('uptpc-tp-subtitle').textContent = `Repositorio UPTPC/${options.githubRepo}`;
  const repoLink = byId<HTMLAnchorElement>('uptpc-tp-repo-link');
  repoLink.href = options.githubUrl;
  repoLink.innerHTML = `<i class="bi bi-github me-1"></i>UPTPC/${esc(options.githubRepo)}`;

  const syncBtn = byId<HTMLButtonElement>('uptpc-tp-sync-btn');
  syncBtn.classList.toggle('d-none', options.canSync === false);

  byId('uptpc-tp-loading').classList.remove('d-none');
  byId('uptpc-tp-status').classList.add('d-none');
  byId('uptpc-tp-error').classList.add('d-none');
  byId('uptpc-tp-content').classList.add('d-none');

  openBootstrapModal(modalEl);

  try {
    await fetchAndRenderModalProgress(options);
  } catch (err) {
    byId('uptpc-tp-loading').classList.add('d-none');
    const errorEl = byId('uptpc-tp-error');
    errorEl.textContent = err instanceof Error ? err.message : 'No se pudo cargar el progreso del repositorio.';
    errorEl.classList.remove('d-none');
  }
}
