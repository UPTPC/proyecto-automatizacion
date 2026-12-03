import type { OlympiadTeam, TeamMember } from '../../shared/types.js';
import {
  isValidGitHubUsername,
  normalizeGitHubRepoInput,
  normalizeGitHubUsername,
  TEAM_MEMBER_ROLES,
} from '../../shared/utils.js';
import { apiRequest } from './api.js';
import { esc, openBootstrapModal } from './dom.js';

export interface TeamMembersSyncResponse {
  team: OlympiadTeam;
  invitationsUrl?: string;
  collaborators: {
    added: Array<{ username: string; status: string; detail?: string }>;
    removed: Array<{ username: string; status: string; detail?: string }>;
  };
  readmeUpdated?: boolean;
  readmeValidated?: boolean;
  readmeWarning?: string;
  auditSummary: string;
}

export interface TeamMembersEditorOptions {
  team: OlympiadTeam;
  maxMembers: number;
  onSaved: (updatedTeam: OlympiadTeam, syncRes?: TeamMembersSyncResponse) => Promise<void> | void;
  idPrefix?: string;
  initialAlertHtml?: string;
}

function buildRoleSelectHtml(selectedRole: string): string {
  const options = TEAM_MEMBER_ROLES.map(
    (role) =>
      `<option value="${esc(role)}" ${selectedRole === role ? 'selected' : ''}>${esc(role)}</option>`
  ).join('');
  const hasCustom = selectedRole && !(TEAM_MEMBER_ROLES as readonly string[]).includes(selectedRole);
  const customOpt = hasCustom
    ? `<option value="${esc(selectedRole)}" selected>${esc(selectedRole)}</option>`
    : '';
  return `<select class="form-select form-select-sm tm-role">${options}${customOpt}</select>`;
}

function renderMemberEditorRow(member: TeamMember, radioGroupName: string): string {
  const isCap = Boolean(member.isCaptain);
  const roleVal = member.role || (isCap ? TEAM_MEMBER_ROLES[0] : TEAM_MEMBER_ROLES[1]);
  return `
    <div class="tm-row border rounded p-2 mb-2" style="background: rgba(255, 255, 255, 0.03);">
      <div class="row g-2 align-items-center">
        <div class="col-md-3">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Nombre completo *</label>
          <input type="text" class="form-control form-control-sm tm-name" maxlength="80" required value="${esc(member.name)}" placeholder="Nombre y apellido">
        </div>
        <div class="col-md-3">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Usuario GitHub *</label>
          <div class="input-group input-group-sm">
            <span class="input-group-text">@</span>
            <input type="text" class="form-control tm-github" maxlength="100" required value="${esc(member.github)}" placeholder="usuario">
          </div>
        </div>
        <div class="col-md-4">
          <label class="form-label mb-1" style="font-size: 0.72rem;">Rol / Tarea asignada *</label>
          ${buildRoleSelectHtml(roleVal)}
        </div>
        <div class="col-md-2 d-flex flex-column align-items-end justify-content-between gap-1">
          <div class="form-check mb-0">
            <input class="form-check-input tm-captain" type="radio" name="${esc(radioGroupName)}" ${isCap ? 'checked' : ''} title="Designar como Capitán">
            <label class="form-check-label small fw-semibold" style="font-size: 0.72rem;">Capitán</label>
          </div>
          <button type="button" class="btn btn-xs btn-outline-danger tm-remove" title="Quitar integrante">
            <i class="bi bi-trash me-1"></i>Quitar
          </button>
        </div>
      </div>
    </div>`;
}

export function buildTeamSyncResultHtml(res: TeamMembersSyncResponse): {
  html: string;
  hasWarnings: boolean;
} {
  const hasCollabIssue =
    res.collaborators.added.some((a) => a.status === 'error' || a.status === 'not_found') ||
    res.collaborators.removed.some((r) => r.status === 'error');
  const hasWarnings = hasCollabIssue || Boolean(res.readmeWarning);
  const hasInvited = res.collaborators.added.some((a) => a.status === 'invited');
  const invitationsUrl = res.invitationsUrl || `${res.team.githubUrl}/invitations`;

  const removedBadges = res.collaborators.removed
    .map((r) => {
      const cls =
        r.status === 'removed'
          ? 'bg-success'
          : r.status === 'error'
            ? 'bg-danger'
            : 'bg-secondary';
      const label =
        r.status === 'removed' ? 'Permiso revocado' : r.detail || r.status;
      return `<li>Salida <code>@${esc(r.username)}</code> — <span class="badge ${cls}">${esc(label)}</span></li>`;
    })
    .join('');

  const addedBadges = res.collaborators.added
    .map((a) => {
      const cls =
        a.status === 'invited' || a.status === 'already_collaborator'
          ? 'bg-success'
          : a.status === 'error'
            ? 'bg-danger'
            : 'bg-warning text-dark';
      const label =
        a.status === 'invited'
          ? 'Invitación push enviada'
          : a.status === 'already_collaborator'
            ? 'Colaborador activo'
            : a.detail || a.status;
      return `<li>Ingreso <code>@${esc(a.username)}</code> — <span class="badge ${cls} text-wrap text-start">${esc(label)}</span></li>`;
    })
    .join('');

  const readmeStatusLine = res.readmeUpdated
    ? `<div><span class="badge bg-success me-1">README.md actualizado y validado</span><code>UPTPC/${esc(res.team.githubRepo)}</code> (${esc(res.team.teamName)})</div>`
    : res.readmeWarning
      ? `<div class="text-warning-emphasis small mt-1"><i class="bi bi-exclamation-triangle me-1"></i>${esc(res.readmeWarning)}</div>`
      : '';

  const inviteLinkLine = hasInvited
    ? `<div class="mt-2 small">
         <strong>Paso obligatorio para los nuevos integrantes:</strong> aceptar la invitación en
         <a href="${esc(invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold text-break">${esc(invitationsUrl)}</a>
       </div>`
    : '';

  const variant = hasWarnings ? 'warning' : 'success';
  const titleText = hasWarnings
    ? 'Cambios guardados en Turso con advertencias de sincronización en GitHub'
    : 'Cambios guardados y sincronizados con GitHub correctamente';
  const iconCls = hasWarnings ? 'bi-exclamation-triangle-fill' : 'bi-check-circle-fill';

  const html = `
    <div class="alert alert-${variant} small py-2 mb-3">
      <div class="fw-bold mb-1"><i class="bi ${iconCls} me-1"></i>${titleText}</div>
      ${readmeStatusLine}
      ${removedBadges || addedBadges ? `<ul class="mb-0 mt-1 ps-3">${removedBadges}${addedBadges}</ul>` : ''}
      ${inviteLinkLine}
    </div>`;

  return { html, hasWarnings };
}

/**
 * Mounts an interactive, prefilled team & repository editor inside `hostEl`.
 * Shared by the Captain's inline "Editar Equipo" tab and the modal used in Session/Admin.
 */
export function mountTeamMembersEditor(
  hostEl: HTMLElement,
  options: TeamMembersEditorOptions
): void {
  const prefix = options.idPrefix || 'tm';
  const radioName = `${prefix}-captain-radio`;
  let currentTeam = options.team;
  const maxMembers = Math.max(1, options.maxMembers || 4);

  const normalizedMembers = currentTeam.members.map((m, idx) => ({
    ...m,
    isCaptain: currentTeam.members.some((x) => x.isCaptain) ? Boolean(m.isCaptain) : idx === 0,
  }));

  hostEl.innerHTML = `
    <form class="tm-editor-form" novalidate>
      <div class="tm-alert-box">${options.initialAlertHtml || ''}</div>
      <div class="row g-2 mb-3 p-2 rounded border" style="background: rgba(255, 255, 255, 0.03);">
        <div class="col-md-4">
          <label for="${esc(prefix)}-project-name" class="form-label mb-1 small fw-bold">Nombre del Proyecto *</label>
          <input type="text" id="${esc(prefix)}-project-name" class="form-control form-control-sm tm-project-name" maxlength="100" required value="${esc(currentTeam.projectName)}">
        </div>
        <div class="col-md-4">
          <label for="${esc(prefix)}-team-name" class="form-label mb-1 small fw-bold">Nombre del Equipo *</label>
          <input type="text" id="${esc(prefix)}-team-name" class="form-control form-control-sm tm-team-name" maxlength="80" required value="${esc(currentTeam.teamName)}">
        </div>
        <div class="col-md-4">
          <label for="${esc(prefix)}-github-repo" class="form-label mb-1 small fw-bold">Nombre del Repositorio *</label>
          <div class="input-group input-group-sm">
            <span class="input-group-text">UPTPC/</span>
            <input type="text" id="${esc(prefix)}-github-repo" class="form-control tm-github-repo" maxlength="180" required value="${esc(currentTeam.githubRepo)}">
          </div>
        </div>
        <div class="col-12">
          <label for="${esc(prefix)}-description" class="form-label mb-1 small fw-semibold">Descripción del Proyecto</label>
          <textarea id="${esc(prefix)}-description" class="form-control form-control-sm tm-description" rows="2" maxlength="1200" placeholder="Objetivo y alcance del proyecto...">${esc(currentTeam.description || '')}</textarea>
        </div>
        <div class="col-12 small text-muted">
          Si cambias el equipo o repositorio, se renombrará en GitHub y se validará/actualizará automáticamente en <code>README.md</code>.
        </div>
      </div>

      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div class="small text-muted">
          Al guardar, se <strong>revocan los permisos en GitHub</strong> a quienes salgan del equipo y se <strong>envía invitación push</strong> a los nuevos integrantes (máx. ${maxMembers}).
        </div>
        <button type="button" class="btn btn-sm btn-outline-uptpc tm-add-btn">
          <i class="bi bi-person-plus me-1"></i>Agregar integrante
        </button>
      </div>

      <div class="tm-rows-container mb-3">
        ${normalizedMembers.map((m) => renderMemberEditorRow(m, radioName)).join('')}
      </div>

      <div class="form-check mb-3">
        <input class="form-check-input tm-reinvite-all" type="checkbox" id="${esc(prefix)}-reinvite-all">
        <label class="form-check-label small text-muted" for="${esc(prefix)}-reinvite-all">
          Reenviar invitaciones <code>push</code> en GitHub a todos los integrantes actuales (útil si alguna invitación expiró o no llegó).
        </label>
      </div>

      <div class="mb-3">
        <label for="${esc(prefix)}-reason-input" class="form-label small fw-bold">
          Justificación del cambio (obligatorio para bitácora, mín. 5 caracteres) *
        </label>
        <textarea id="${esc(prefix)}-reason-input" class="form-control form-control-sm tm-reason-input" rows="2" minlength="5" maxlength="500" required
          placeholder="Ej: Incorporación de nuevo integrante, actualización de repositorio o reasignación de roles."></textarea>
      </div>

      <div class="tm-bottom-alert-box"></div>

      <div class="d-flex justify-content-end">
        <button type="submit" class="btn btn-sm btn-uptpc px-4 tm-save-btn">
          <i class="bi bi-check2-circle me-1"></i>Guardar Cambios y Sincronizar GitHub
        </button>
      </div>
    </form>`;

  const container = hostEl.querySelector<HTMLElement>('.tm-rows-container')!;
  const addBtn = hostEl.querySelector<HTMLButtonElement>('.tm-add-btn')!;
  const form = hostEl.querySelector<HTMLFormElement>('.tm-editor-form')!;
  const alertBox = hostEl.querySelector<HTMLElement>('.tm-alert-box')!;
  const bottomAlertBox = hostEl.querySelector<HTMLElement>('.tm-bottom-alert-box')!;
  const saveBtn = hostEl.querySelector<HTMLButtonElement>('.tm-save-btn')!;

  function showEditorFeedback(html: string, scrollBottom = false): void {
    alertBox.innerHTML = html;
    bottomAlertBox.innerHTML = html;
    const target = scrollBottom ? bottomAlertBox : alertBox;
    target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function clearEditorFeedback(): void {
    alertBox.innerHTML = '';
    bottomAlertBox.innerHTML = '';
  }

  function refreshControls(): void {
    const rows = container.querySelectorAll('.tm-row');
    addBtn.disabled = rows.length >= maxMembers;
    rows.forEach((row) => {
      const rmBtn = row.querySelector<HTMLButtonElement>('.tm-remove');
      if (rmBtn) rmBtn.disabled = rows.length <= 1;
    });
  }

  refreshControls();

  container.addEventListener('click', (e) => {
    const rmBtn = (e.target as HTMLElement).closest('.tm-remove');
    if (!rmBtn) return;
    const rows = container.querySelectorAll('.tm-row');
    if (rows.length <= 1) return;
    const row = rmBtn.closest('.tm-row');
    const wasCaptain = row?.querySelector<HTMLInputElement>('.tm-captain')?.checked;
    row?.remove();
    if (wasCaptain) {
      const firstRadio = container.querySelector<HTMLInputElement>('.tm-captain');
      if (firstRadio) firstRadio.checked = true;
    }
    refreshControls();
  });

  addBtn.addEventListener('click', () => {
    const rows = container.querySelectorAll('.tm-row');
    if (rows.length >= maxMembers) return;
    container.insertAdjacentHTML(
      'beforeend',
      renderMemberEditorRow({ name: '', github: '', role: TEAM_MEMBER_ROLES[1], isCaptain: false }, radioName)
    );
    refreshControls();
    const lastNameInput = container.querySelector<HTMLInputElement>('.tm-row:last-child .tm-name');
    lastNameInput?.focus();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const projectEl = hostEl.querySelector<HTMLInputElement>('.tm-project-name');
    const teamEl = hostEl.querySelector<HTMLInputElement>('.tm-team-name');
    const repoEl = hostEl.querySelector<HTMLInputElement>('.tm-github-repo');
    const descEl = hostEl.querySelector<HTMLTextAreaElement>('.tm-description');
    const reinviteEl = hostEl.querySelector<HTMLInputElement>('.tm-reinvite-all');
    const reasonEl = hostEl.querySelector<HTMLTextAreaElement>('.tm-reason-input')!;

    const projectName = projectEl?.value.trim() || '';
    const teamName = teamEl?.value.trim() || '';
    const githubRepo = normalizeGitHubRepoInput(repoEl?.value || '');
    const description = descEl?.value.trim() || '';
    const reinviteAll = Boolean(reinviteEl?.checked);
    const reason = reasonEl.value.trim();

    if (!projectName || !teamName || !githubRepo) {
      showEditorFeedback(
        '<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>Nombre del proyecto, nombre del equipo y nombre del repositorio son obligatorios.</div>',
        true
      );
      if (!projectName) projectEl?.focus();
      else if (!teamName) teamEl?.focus();
      else repoEl?.focus();
      return;
    }

    const members: TeamMember[] = [];
    const seenGithub = new Set<string>();
    const rowEls = Array.from(container.querySelectorAll('.tm-row'));
    for (let i = 0; i < rowEls.length; i++) {
      const row = rowEls[i]!;
      const nameInput = row.querySelector<HTMLInputElement>('.tm-name');
      const ghInput = row.querySelector<HTMLInputElement>('.tm-github');
      const roleSelect = row.querySelector<HTMLSelectElement>('.tm-role');
      const capRadio = row.querySelector<HTMLInputElement>('.tm-captain');

      const name = nameInput?.value.trim() || '';
      const rawGh = ghInput?.value.trim() || '';
      const github = normalizeGitHubUsername(rawGh);
      const role = roleSelect?.value.trim() || '';
      const isCaptain = Boolean(capRadio?.checked);

      if (!name && !rawGh) continue;
      if (!name || !github) {
        showEditorFeedback(
          `<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>Completa tanto el <strong>nombre completo</strong> como el <strong>usuario de GitHub</strong> en la fila #${i + 1} (o quita la fila vacía).</div>`,
          true
        );
        if (!name) nameInput?.focus();
        else ghInput?.focus();
        return;
      }
      if (!isValidGitHubUsername(github)) {
        showEditorFeedback(
          `<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>El usuario de GitHub <code>@${esc(github)}</code> en la fila #${i + 1} no tiene un formato válido (usa solo letras, números y guiones simples, sin espacios).</div>`,
          true
        );
        ghInput?.focus();
        return;
      }
      const key = github.toLowerCase();
      if (seenGithub.has(key)) {
        showEditorFeedback(
          `<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>El usuario <code>@${esc(github)}</code> está repetido en la lista de integrantes.</div>`,
          true
        );
        ghInput?.focus();
        return;
      }
      seenGithub.add(key);
      if (ghInput && ghInput.value.trim() !== github) {
        ghInput.value = github;
      }
      members.push({ name, github, role, isCaptain });
    }

    if (members.length === 0) {
      showEditorFeedback(
        '<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>El equipo debe tener al menos 1 integrante válido.</div>',
        true
      );
      return;
    }

    if (reason.length < 5) {
      showEditorFeedback(
        '<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle me-1"></i>Debes escribir una <strong>justificación del cambio</strong> de al menos 5 caracteres antes de guardar.</div>',
        true
      );
      reasonEl.focus();
      return;
    }

    saveBtn.disabled = true;
    const prevHtml = saveBtn.innerHTML;
    saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...';
    clearEditorFeedback();

    try {
      const res = await apiRequest<TeamMembersSyncResponse>(`/teams/${currentTeam.id}/members`, {
        method: 'PUT',
        body: { projectName, teamName, description, githubRepo, members, reason, reinviteAll },
      });

      const { html } = buildTeamSyncResultHtml(res);
      showEditorFeedback(html, false);
      reasonEl.value = '';
      if (reinviteEl) reinviteEl.checked = false;
      currentTeam = res.team;
      if (repoEl) repoEl.value = res.team.githubRepo;
      if (projectEl) projectEl.value = res.team.projectName;
      if (teamEl) teamEl.value = res.team.teamName;
      if (descEl) descEl.value = res.team.description || '';
      await options.onSaved(res.team, res);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Error guardando cambios.';
      showEditorFeedback(
        `<div class="alert alert-danger small py-2 mb-3"><i class="bi bi-x-octagon-fill me-1"></i>${esc(errMsg)}</div>`,
        true
      );
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerHTML = prevHtml;
    }
  });
}

function ensureTeamMembersModal(): HTMLElement {
  let modalEl = document.getElementById('uptpc-team-members-modal');
  if (modalEl) return modalEl;

  modalEl = document.createElement('div');
  modalEl.id = 'uptpc-team-members-modal';
  modalEl.className = 'modal fade';
  modalEl.tabIndex = -1;
  modalEl.setAttribute('aria-hidden', 'true');
  modalEl.innerHTML = `
    <div class="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div>
            <h2 class="modal-title h6 fw-bold mb-0"><i class="bi bi-people-fill me-1"></i>Gestionar Equipo, Integrantes, Roles y Repositorio</h2>
            <div id="tm-modal-subtitle" class="small text-white-50"></div>
          </div>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <div id="tm-modal-body-host" class="modal-body p-3 p-md-4"></div>
        <div class="modal-footer bg-light d-flex justify-content-end">
          <button type="button" class="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Cerrar</button>
        </div>
      </div>
    </div>`;

  document.body.appendChild(modalEl);
  return modalEl;
}

export function openTeamMembersModal(options: TeamMembersEditorOptions): void {
  const modalEl = ensureTeamMembersModal();
  const subtitle = modalEl.querySelector<HTMLElement>('#tm-modal-subtitle');
  const host = modalEl.querySelector<HTMLElement>('#tm-modal-body-host')!;
  if (subtitle) {
    subtitle.textContent = `${options.team.projectName} (${options.team.teamName}) • UPTPC/${options.team.githubRepo} • Máx. ${options.maxMembers} integrantes`;
  }

  mountTeamMembersEditor(host, {
    ...options,
    idPrefix: 'tm-modal',
    onSaved: async (updatedTeam, syncRes) => {
      if (subtitle) {
        subtitle.textContent = `${updatedTeam.projectName} (${updatedTeam.teamName}) • UPTPC/${updatedTeam.githubRepo} • Máx. ${options.maxMembers} integrantes`;
      }
      await options.onSaved(updatedTeam, syncRes);
    },
  });

  openBootstrapModal(modalEl);
}
