import type { LeaderboardEntry, OlympiadRubric, OlympiadStatus } from '../../shared/types.js';
import { formatDateTime } from '../../shared/utils.js';
import { esc, freezeBadge } from './dom.js';

export interface LeaderboardRenderOptions {
  emptyMessage?: string;
  showNotes?: boolean;
  inspectableTeamIds?: 'ALL' | Set<number>;
  highlightTeamIds?: Set<number>;
  olympiadStatus?: OlympiadStatus;
  allowManageVercel?: boolean;
}

/**
 * Shared leaderboard renderer used by both the Participant Portal and Admin/Evaluator console.
 */
export function renderLeaderboardRows(
  entries: LeaderboardEntry[],
  options: LeaderboardRenderOptions = {}
): string {
  if (entries.length === 0) {
    const colSpan = options.showNotes ? 9 : 8;
    return `
      <tr>
        <td colspan="${colSpan}" class="text-center text-muted py-4 small">
          ${esc(options.emptyMessage || 'Aún no hay equipos participantes registrados en esta olimpiada.')}
        </td>
      </tr>
    `;
  }

  const isClosed = options.olympiadStatus === 'CLOSED';
  const sortedEntries = [...entries]
    .sort((a, b) => b.totalScore - a.totalScore || b.rubricScore - a.rubricScore || a.id - b.id)
    .map((team, idx) => ({ ...team, rank: idx + 1 }));

  return sortedEntries
    .map((team) => {
      const canInspect =
        options.inspectableTeamIds === 'ALL' ||
        (options.inspectableTeamIds instanceof Set && options.inspectableTeamIds.has(team.id));
      const isMine = options.highlightTeamIds?.has(team.id) ?? false;

      let rankBadge: string;
      if (isClosed) {
        rankBadge =
          team.rank === 1
            ? '<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1 Oro</span>'
            : team.rank === 2
              ? '<span class="badge" style="background: linear-gradient(135deg, #f1f5f9, #94a3b8); color: #0f172a;"><i class="bi bi-trophy-fill me-1"></i>#2 Plata</span>'
              : team.rank === 3
                ? '<span class="badge text-white" style="background: linear-gradient(135deg, #d97706, #92400e);"><i class="bi bi-trophy-fill me-1"></i>#3 Bronce</span>'
                : `<span class="fw-semibold text-muted small">#${team.rank}</span>`;
      } else {
        rankBadge = `<span class="fw-semibold text-muted small">#${team.rank}</span>`;
      }

      const membersText = team.members.map((m) => `@${m.github}`).join(', ');
      const notesCol = options.showNotes
        ? `<td class="small text-muted text-break" style="white-space: pre-line;">${esc(team.evaluatorNotes || '—')}</td>`
        : '';
      const mineBadge = isMine
        ? '<span class="badge bg-primary ms-1" style="font-size: 0.68rem;">Tu equipo</span>'
        : '';
      const inspectBtn = canInspect
        ? `<div class="mt-1">
             <button type="button" class="btn btn-xs btn-outline-uptpc js-inspect-team" data-inspect-team-id="${team.id}">
               <i class="bi bi-diagram-3 me-1"></i>Ver ramas y línea
             </button>
           </div>`
        : '';

      const rowAttrs = canInspect
        ? `class="team-row-clickable ${isMine ? 'table-primary uptpc-my-team-row' : ''}" data-inspect-team-id="${team.id}" title="Haz clic para ver ramas, aportes y línea de tiempo"`
        : isMine
          ? 'class="table-primary uptpc-my-team-row"'
          : '';

      const deployButtons: string[] = [];
      if (team.githubPagesUrl) {
        deployButtons.push(`
          <a href="${esc(team.githubPagesUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-outline-success js-deploy-link js-deploy-pages" title="Abrir proyecto desplegado en GitHub Pages">
            <i class="bi bi-globe2 me-1"></i>GitHub Pages
          </a>`);
      }
      if (team.vercelUrl) {
        const isVercelHost = (() => {
          try {
            return new URL(team.vercelUrl).hostname.toLowerCase().endsWith('.vercel.app');
          } catch {
            return false;
          }
        })();
        const deployLabel = isVercelHost
          ? '<i class="bi bi-triangle-fill me-1"></i>Vercel'
          : '<i class="bi bi-box-arrow-up-right me-1"></i>Web';
        const deployTitle = isVercelHost
          ? 'Abrir proyecto desplegado en Vercel'
          : 'Abrir sitio web de despliegue';
        const vercelLinkHtml = `
          <a href="${esc(team.vercelUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-outline-info js-deploy-link js-deploy-vercel" title="${deployTitle}">
            ${deployLabel}
          </a>`;
        if (options.allowManageVercel) {
          deployButtons.push(`
            <span class="btn-group btn-group-xs deploy-vercel-group" role="group">
              ${vercelLinkHtml}
              <button type="button" class="btn btn-xs btn-outline-danger js-clear-vercel" data-team-id="${team.id}" title="Quitar enlace de despliegue" aria-label="Quitar enlace de despliegue">
                <i class="bi bi-x-lg"></i>
              </button>
            </span>`);
        } else {
          deployButtons.push(vercelLinkHtml);
        }
      }
      const deployActionsHtml =
        deployButtons.length > 0
          ? `<div class="d-flex flex-wrap gap-1 mt-1">${deployButtons.join('')}</div>`
          : '';

      return `
        <tr ${rowAttrs}>
          <td class="text-center align-middle">${rankBadge}</td>
          <td class="align-middle">
            <div class="fw-bold text-break" style="font-size: 0.88rem;">${esc(team.projectName)}${mineBadge}</div>
            <div class="text-muted text-break" style="font-size: 0.77rem;">Equipo: ${esc(team.teamName)}</div>
            <div class="text-secondary text-break" style="font-size: 0.74rem;">${esc(membersText)}</div>
          </td>
          <td class="align-middle">
            <a href="${esc(team.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold text-break" style="color: var(--uptpc-blue); font-size: 0.82rem;">
              <i class="bi bi-github me-1"></i>UPTPC/${esc(team.githubRepo)}
            </a>
            <div class="text-muted" style="font-size: 0.73rem;">Sync: ${esc(formatDateTime(team.lastSyncedAt))}</div>
            ${deployActionsHtml}
          </td>
          <td class="align-middle">${freezeBadge(team.mainFrozen)}</td>
          <td class="text-center align-middle">
            <div class="d-inline-flex flex-wrap justify-content-center gap-1">
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${team.activity.commits} C</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${team.activity.branches} R</span>
              <span class="badge bg-light text-dark border" style="font-size: 0.72rem;">${team.activity.merges} M</span>
            </div>
            ${inspectBtn}
          </td>
          <td class="text-end align-middle fw-semibold" style="font-size: 0.84rem;">${team.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary" style="font-size: 0.84rem;">+${team.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fw-bold" style="color: var(--uptpc-blue); font-size: 0.92rem;">${team.totalScore.toFixed(2)}</span>
          </td>
          ${notesCol}
        </tr>
      `;
    })
    .join('');
}

const leaderboardHandlers = new WeakMap<
  HTMLElement,
  { teams: LeaderboardEntry[]; onInspect: (team: LeaderboardEntry) => void }
>();

/**
 * Attaches click delegation once per table body so clicking a team row or
 * "Ver ramas y línea" button opens the repository inspection modal.
 */
export function bindLeaderboardInspectClicks(
  tbody: HTMLElement,
  teams: LeaderboardEntry[],
  onInspect: (team: LeaderboardEntry) => void
): void {
  const alreadyBound = leaderboardHandlers.has(tbody);
  leaderboardHandlers.set(tbody, { teams, onInspect });
  if (alreadyBound) return;

  tbody.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('a, .js-clear-vercel')) return;

    const trigger = target.closest<HTMLElement>('[data-inspect-team-id]');
    if (!trigger) return;

    const teamId = Number(trigger.dataset.inspectTeamId);
    const current = leaderboardHandlers.get(tbody);
    const team = current?.teams.find((t) => t.id === teamId);
    if (team && current) {
      current.onInspect(team);
    }
  });
}

export function getRubricsMaxTotal(rubrics: OlympiadRubric[]): number {
  return Math.round(rubrics.reduce((acc, r) => acc + (Number(r.maxPoints) || 0), 0) * 100) / 100;
}

/**
 * Renders the full responsive table of rubric criteria configured in `/olimpiadas/admin`.
 */
export function renderRubricCriteriaTableHtml(
  rubrics: OlympiadRubric[],
  emptyMessage = 'Aún no se han configurado criterios de rúbrica para esta olimpiada.'
): string {
  if (rubrics.length === 0) {
    return `
      <div class="alert alert-light border small text-muted mb-0">
        <i class="bi bi-info-circle me-1 text-primary"></i>${esc(emptyMessage)}
      </div>`;
  }

  const rowsHtml = rubrics
    .map(
      (r, idx) => `
        <tr>
          <td class="text-center align-middle fw-semibold text-muted">${idx + 1}</td>
          <td class="align-middle">
            <div class="fw-bold text-break">${esc(r.title)}</div>
            <div class="small text-muted text-break">${esc(r.description || 'Sin descripción adicional.')}</div>
          </td>
          <td class="text-end align-middle text-nowrap">
            <span class="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle">${Number(r.maxPoints)} pts</span>
          </td>
        </tr>`
    )
    .join('');

  return `
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead>
          <tr>
            <th class="text-center" style="width: 56px;">#</th>
            <th>Criterio y Descripción</th>
            <th class="text-end" style="width: 130px;">Puntaje Máx.</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

/**
 * Renders a compact list of configured rubric criteria for sidebar summary cards.
 */
export function renderRubricCriteriaCompactHtml(rubrics: OlympiadRubric[]): string {
  if (rubrics.length === 0) {
    return `
      <div class="mb-2">Aún no hay criterios específicos configurados en <code>/olimpiadas/admin</code>. Aplican los criterios generales:</div>
      <ul class="mb-0 ps-3 d-flex flex-column gap-1">
        <li>Historial y claridad de los <strong>commits</strong>.</li>
        <li>Organización de <strong>ramas</strong> y fusiones.</li>
        <li>Limpieza y documentación en producción.</li>
        <li>Uso obligatorio de <strong>GNU GPL v3.0</strong>.</li>
        <li>Cero contenido con propiedad intelectual ajena.</li>
      </ul>`;
  }

  return `
    <div class="d-flex flex-column gap-2">
      ${rubrics
        .map(
          (r, idx) => `
          <div class="p-2 rounded border">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <span class="fw-semibold text-break">${idx + 1}. ${esc(r.title)}</span>
              <span class="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle text-nowrap">${Number(r.maxPoints)} pts</span>
            </div>
            ${r.description ? `<div class="text-muted mt-1 text-break" style="font-size: 0.76rem;">${esc(r.description)}</div>` : ''}
          </div>`
        )
        .join('')}
    </div>`;
}
