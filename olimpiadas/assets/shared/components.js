                                                                              
import { formatDateTime } from "../_shared/utils.js";
import { esc, freezeBadge } from './dom.js';

                                           
                        
                      
                                           
                                 
                                  
 

/**
 * Shared leaderboard renderer used by both the Participant Portal and Admin/Evaluator console.
 */
export function renderLeaderboardRows(
  entries                    ,
  options                           = {}
)         {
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

      let rankBadge        ;
      if (isClosed) {
        rankBadge =
          team.rank === 1
            ? '<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1 Oro</span>'
            : team.rank === 2
              ? '<span class="badge text-dark" style="background: linear-gradient(135deg, #f1f5f9, #94a3b8);"><i class="bi bi-trophy-fill me-1"></i>#2 Plata</span>'
              : team.rank === 3
                ? '<span class="badge text-white" style="background: linear-gradient(135deg, #d97706, #92400e);"><i class="bi bi-trophy-fill me-1"></i>#3 Bronce</span>'
                : `<span class="fw-semibold text-muted small">#${team.rank}</span>`;
      } else {
        rankBadge = `<span class="fw-semibold text-muted small">#${team.rank}</span>`;
      }

      const membersText = team.members.map((m) => `@${m.github}`).join(', ');
      const notesCol = options.showNotes
        ? `<td class="small text-muted text-break">${esc(team.evaluatorNotes || '—')}</td>`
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
        ? `class="team-row-clickable ${isMine ? 'table-primary bg-opacity-10' : ''}" data-inspect-team-id="${team.id}" title="Haz clic para ver ramas, aportes y línea de tiempo"`
        : isMine
          ? 'class="table-primary bg-opacity-10"'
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

const leaderboardHandlers = new WeakMap 
              
                                                                            
 ();

/**
 * Attaches click delegation once per table body so clicking a team row or
 * "Ver ramas y línea" button opens the repository inspection modal.
 */
export function bindLeaderboardInspectClicks(
  tbody             ,
  teams                    ,
  onInspect                                  
)       {
  const alreadyBound = leaderboardHandlers.has(tbody);
  leaderboardHandlers.set(tbody, { teams, onInspect });
  if (alreadyBound) return;

  tbody.addEventListener('click', (event) => {
    const target = event.target                      ;
    if (!target) return;
    if (target.closest('a')) return;

    const trigger = target.closest             ('[data-inspect-team-id]');
    if (!trigger) return;

    const teamId = Number(trigger.dataset.inspectTeamId);
    const current = leaderboardHandlers.get(tbody);
    const team = current?.teams.find((t) => t.id === teamId);
    if (team && current) {
      current.onInspect(team);
    }
  });
}


//# sourceURL=/home/marketingjh/Descargas/proyecto-automatizacion/olimpiadas/client/shared/components.ts