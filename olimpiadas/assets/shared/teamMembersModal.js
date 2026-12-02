                                                                      
import { TEAM_MEMBER_ROLES } from "../_shared/utils.js";
import { apiRequest } from './api.js';
import { esc, openBootstrapModal } from './dom.js';

                                           
                     
                     
                                                               
                    
 

                        
                     
                  
                                                                        
                                                                          
    
                          
                            
                         
                       
 

function buildRoleSelectHtml(selectedRole        )         {
  const options = TEAM_MEMBER_ROLES.map(
    (role) =>
      `<option value="${esc(role)}" ${selectedRole === role ? 'selected' : ''}>${esc(role)}</option>`
  ).join('');
  const hasCustom = selectedRole && !(TEAM_MEMBER_ROLES                     ).includes(selectedRole);
  const customOpt = hasCustom
    ? `<option value="${esc(selectedRole)}" selected>${esc(selectedRole)}</option>`
    : '';
  return `<select class="form-select form-select-sm tm-role">${options}${customOpt}</select>`;
}

function renderMemberEditorRow(member            , radioGroupName        )         {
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
            <input type="text" class="form-control tm-github" maxlength="39" required value="${esc(member.github)}" placeholder="usuario">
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

/**
 * Mounts an interactive, prefilled team & repository editor inside `hostEl`.
 * Shared by the Captain's inline "Editar Equipo" tab and the modal used in Session/Admin.
 */
export function mountTeamMembersEditor(
  hostEl             ,
  options                          
)       {
  const prefix = options.idPrefix || 'tm';
  const radioName = `${prefix}-captain-radio`;
  let currentTeam = options.team;
  const maxMembers = options.maxMembers;

  const normalizedMembers = currentTeam.members.map((m, idx) => ({
    ...m,
    isCaptain: currentTeam.members.some((x) => x.isCaptain) ? Boolean(m.isCaptain) : idx === 0,
  }));

  hostEl.innerHTML = `
    <form class="tm-editor-form">
      <div class="tm-alert-box"></div>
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
            <input type="text" id="${esc(prefix)}-github-repo" class="form-control tm-github-repo" maxlength="100" required value="${esc(currentTeam.githubRepo)}">
          </div>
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

      <div class="mb-3">
        <label for="${esc(prefix)}-reason-input" class="form-label small fw-bold">
          Justificación del cambio (obligatorio para bitácora) *
        </label>
        <textarea id="${esc(prefix)}-reason-input" class="form-control form-control-sm tm-reason-input" rows="2" minlength="5" maxlength="500" required
          placeholder="Ej: Reemplazo por retiro de integrante, actualización de repositorio o reasignación de roles."></textarea>
      </div>

      <div class="d-flex justify-content-end">
        <button type="submit" class="btn btn-sm btn-uptpc px-4 tm-save-btn">
          <i class="bi bi-check2-circle me-1"></i>Guardar Cambios y Sincronizar GitHub
        </button>
      </div>
    </form>`;

  const container = hostEl.querySelector             ('.tm-rows-container') ;
  const addBtn = hostEl.querySelector                   ('.tm-add-btn') ;
  const form = hostEl.querySelector                 ('.tm-editor-form') ;
  const alertBox = hostEl.querySelector             ('.tm-alert-box') ;
  const saveBtn = hostEl.querySelector                   ('.tm-save-btn') ;

  function refreshControls()       {
    const rows = container.querySelectorAll('.tm-row');
    addBtn.disabled = rows.length >= maxMembers;
    rows.forEach((row) => {
      const rmBtn = row.querySelector                   ('.tm-remove');
      if (rmBtn) rmBtn.disabled = rows.length <= 1;
    });
  }

  refreshControls();

  container.addEventListener('click', (e) => {
    const rmBtn = (e.target               ).closest('.tm-remove');
    if (!rmBtn) return;
    const rows = container.querySelectorAll('.tm-row');
    if (rows.length <= 1) return;
    const row = rmBtn.closest('.tm-row');
    const wasCaptain = row?.querySelector                  ('.tm-captain')?.checked;
    row?.remove();
    if (wasCaptain) {
      const firstRadio = container.querySelector                  ('.tm-captain');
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
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const reasonEl = hostEl.querySelector                     ('.tm-reason-input') ;
    const reason = reasonEl.value.trim();
    if (reason.length < 5) {
      alertBox.innerHTML = '<div class="alert alert-warning small py-2">Debes ingresar una justificación de al menos 5 caracteres.</div>';
      return;
    }

    const projectName = hostEl.querySelector                  ('.tm-project-name')?.value.trim() || '';
    const teamName = hostEl.querySelector                  ('.tm-team-name')?.value.trim() || '';
    const githubRepo = (hostEl.querySelector                  ('.tm-github-repo')?.value.trim() || '').replace(/^UPTPC\//i, '');
    if (!projectName || !teamName || !githubRepo) {
      alertBox.innerHTML = '<div class="alert alert-warning small py-2">Proyecto, equipo y repositorio son obligatorios.</div>';
      return;
    }

    const members               = [];
    container.querySelectorAll('.tm-row').forEach((row) => {
      const name = row.querySelector                  ('.tm-name')?.value.trim() || '';
      const github = (row.querySelector                  ('.tm-github')?.value.trim() || '').replace(/^@+/, '');
      const role = row.querySelector                   ('.tm-role')?.value.trim() || '';
      const isCaptain = Boolean(row.querySelector                  ('.tm-captain')?.checked);
      if (name && github) {
        members.push({ name, github, role, isCaptain });
      }
    });

    if (members.length === 0) {
      alertBox.innerHTML = '<div class="alert alert-warning small py-2">El equipo debe tener al menos 1 integrante válido.</div>';
      return;
    }

    saveBtn.disabled = true;
    const prevHtml = saveBtn.innerHTML;
    saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Sincronizando...';
    alertBox.innerHTML = '';

    try {
      const res = await apiRequest              (`/teams/${currentTeam.id}/members`, {
        method: 'PUT',
        body: { projectName, teamName, githubRepo, members, reason },
      });

      const removedBadges = res.collaborators.removed
        .map((r) => `<li>Salida <code>@${esc(r.username)}</code> — <span class="badge ${r.status === 'removed' ? 'bg-success' : 'bg-secondary'}">${esc(r.status === 'removed' ? 'Permiso revocado' : r.detail || r.status)}</span></li>`)
        .join('');
      const addedBadges = res.collaborators.added
        .map((a) => `<li>Ingreso <code>@${esc(a.username)}</code> — <span class="badge ${a.status === 'invited' || a.status === 'already_collaborator' ? 'bg-success' : 'bg-warning text-dark'}">${esc(a.status === 'invited' ? 'Invitación enviada' : a.status === 'already_collaborator' ? 'Colaborador activo' : a.detail || a.status)}</span></li>`)
        .join('');
      const readmeStatusLine = res.readmeUpdated
        ? `<div><span class="badge bg-success me-1">README.md actualizado y validado</span><code>UPTPC/${esc(res.team.githubRepo)}</code> (${esc(res.team.teamName)})</div>`
        : res.readmeWarning
          ? `<div class="text-warning-emphasis small mt-1"><i class="bi bi-exclamation-triangle me-1"></i>${esc(res.readmeWarning)}</div>`
          : '';

      alertBox.innerHTML = `
        <div class="alert alert-success small py-2 mb-3">
          <div class="fw-bold mb-1"><i class="bi bi-check-circle-fill me-1"></i>Cambios guardados y registrados en la bitácora</div>
          ${readmeStatusLine}
          ${removedBadges || addedBadges ? `<ul class="mb-0 mt-1 ps-3">${removedBadges}${addedBadges}</ul>` : ''}
        </div>`;
      reasonEl.value = '';
      currentTeam = res.team;
      const repoInput = hostEl.querySelector                  ('.tm-github-repo');
      if (repoInput) repoInput.value = res.team.githubRepo;
      await options.onSaved(res.team);
    } catch (err) {
      alertBox.innerHTML = `<div class="alert alert-danger small py-2 mb-3">${esc(err instanceof Error ? err.message : 'Error guardando cambios.')}</div>`;
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerHTML = prevHtml;
    }
  });
}

function ensureTeamMembersModal()              {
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

export function openTeamMembersModal(options                          )       {
  const modalEl = ensureTeamMembersModal();
  const subtitle = modalEl.querySelector             ('#tm-modal-subtitle');
  const host = modalEl.querySelector             ('#tm-modal-body-host') ;
  if (subtitle) {
    subtitle.textContent = `${options.team.projectName} (${options.team.teamName}) • UPTPC/${options.team.githubRepo} • Máx. ${options.maxMembers} integrantes`;
  }

  mountTeamMembersEditor(host, {
    ...options,
    idPrefix: 'tm-modal',
    onSaved: async (updatedTeam) => {
      if (subtitle) {
        subtitle.textContent = `${updatedTeam.projectName} (${updatedTeam.teamName}) • UPTPC/${updatedTeam.githubRepo} • Máx. ${options.maxMembers} integrantes`;
      }
      await options.onSaved(updatedTeam);
    },
  });

  openBootstrapModal(modalEl);
}


//# sourceURL=/home/marketingjh/Descargas/proyecto-automatizacion/olimpiadas/client/shared/teamMembersModal.ts