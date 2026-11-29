import type { LeaderboardEntry } from '../../shared/types.js';
import { formatDateTime } from '../../shared/utils.js';
import { esc, freezeBadge } from './dom.js';

/**
 * Shared leaderboard renderer used by both the Participant Portal and Admin/Evaluator console.
 */
export function renderLeaderboardRows(
  entries: LeaderboardEntry[],
  options: { emptyMessage?: string; showNotes?: boolean } = {}
): string {
  if (entries.length === 0) {
    const colSpan = options.showNotes ? 9 : 8;
    return `
      <tr>
        <td colspan="${colSpan}" class="text-center text-muted py-4">
          ${esc(options.emptyMessage || 'Aún no hay equipos participantes registrados en esta olimpiada.')}
        </td>
      </tr>
    `;
  }

  return entries
    .map((team) => {
      const rankBadge =
        team.rank === 1
          ? '<span class="badge bg-warning text-dark"><i class="bi bi-trophy-fill me-1"></i>#1</span>'
          : team.rank === 2
            ? '<span class="badge bg-secondary">#2</span>'
            : team.rank === 3
              ? '<span class="badge bg-primary-subtle text-primary border border-primary-subtle">#3</span>'
              : `<span class="fw-semibold text-muted">#${team.rank}</span>`;

      const membersText = team.members.map((m) => `@${m.github}`).join(', ');
      const notesCol = options.showNotes
        ? `<td class="small text-muted">${esc(team.evaluatorNotes || '—')}</td>`
        : '';

      return `
        <tr>
          <td class="text-center align-middle">${rankBadge}</td>
          <td class="align-middle">
            <div class="fw-bold">${esc(team.projectName)}</div>
            <div class="small text-muted">Equipo: ${esc(team.teamName)}</div>
            <div class="small text-secondary">${esc(membersText)}</div>
          </td>
          <td class="align-middle">
            <a href="${esc(team.githubUrl)}" target="_blank" rel="noopener" class="text-decoration-none fw-semibold" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${esc(team.githubRepo)}
            </a>
            <div class="small text-muted">Sync: ${esc(formatDateTime(team.lastSyncedAt))}</div>
          </td>
          <td class="align-middle">${freezeBadge(team.mainFrozen)}</td>
          <td class="text-center align-middle small">
            <span class="badge bg-light text-dark border">${team.activity.commits} C</span>
            <span class="badge bg-light text-dark border">${team.activity.branches} R</span>
            <span class="badge bg-light text-dark border">${team.activity.merges} M</span>
          </td>
          <td class="text-end align-middle fw-semibold">${team.rubricScore.toFixed(2)}</td>
          <td class="text-end align-middle fw-semibold text-primary">+${team.manualBonusScore.toFixed(2)}</td>
          <td class="text-end align-middle">
            <span class="fs-6 fw-bold" style="color: var(--uptpc-blue);">${team.totalScore.toFixed(2)}</span>
          </td>
          ${notesCol}
        </tr>
      `;
    })
    .join('');
}
