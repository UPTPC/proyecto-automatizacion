                                                                      
import { TEAM_MEMBER_ROLES } from "../_shared/utils.js";
import { apiRequest, esc, openBootstrapModal } from './dom.js';

                                          
                     
                     
                                      
 

                        
                     
                  
                                                                        
                                                                          
    
                          
                            
                         
                       
 

let currentOptions                                 = null;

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

function renderMemberEditorRow(member            , idx        )         {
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
            <input class="form-check-input tm-captain" type="radio" name="tm-captain-radio" ${isCap ? 'checked' : ''} title="Designar como Capitán">
            <label class="form-check-label small fw-semibold" style="font-size: 0.72rem;">Capitán</label>
          </div>
          <button type="button" class="btn btn-xs btn-outline-danger tm-remove" title="Quitar integrante">
            <i class="bi bi-trash me-1"></i>Quitar
          </button>
        </div>
      </div>
    </div>`;
}

function refreshRowControls(modalEl             )       {
  if (!currentOptions) return;
  const rows = modalEl.querySelectorAll('.tm-row');
  const addBtn = modalEl.querySelector                   ('#tm-add-member-btn');
  if (addBtn) {
    addBtn.disabled = rows.length >= currentOptions.maxMembers;
  }
  rows.forEach((row) => {
    const rmBtn = row.querySelector                   ('.tm-remove');
    if (rmBtn) {
      rmBtn.disabled = rows.length <= 1;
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
            <h2 class="modal-title h6 fw-bold mb-0"><i class="bi bi-people-fill me-1"></i>Gestionar Integrantes, Roles y Permisos GitHub</h2>
            <div id="tm-modal-subtitle" class="small text-white-50"></div>
          </div>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <form id="tm-modal-form">
          <div class="modal-body p-3 p-md-4">
            <div id="tm-modal-alert"></div>
            <div class="row g-2 mb-3 p-2 rounded border" style="background: rgba(255, 255, 255, 0.03);">
              <div class="col-md-4">
                <label for="tm-project-name" class="form-label mb-1 small fw-bold">Nombre del Proyecto *</label>
                <input type="text" id="tm-project-name" class="form-control form-control-sm" maxlength="100" required>
              </div>
              <div class="col-md-4">
                <label for="tm-team-name" class="form-label mb-1 small fw-bold">Nombre del Equipo *</label>
                <input type="text" id="tm-team-name" class="form-control form-control-sm" maxlength="80" required>
              </div>
              <div class="col-md-4">
                <label for="tm-github-repo" class="form-label mb-1 small fw-bold">Nombre del Repositorio *</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">UPTPC/</span>
                  <input type="text" id="tm-github-repo" class="form-control" maxlength="100" required>
                </div>
              </div>
              <div class="col-12 small text-muted">
                Si cambias el equipo o repositorio, se renombrará en GitHub y se validará/actualizará automáticamente en <code>README.md</code>.
              </div>
            </div>
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <div class="small text-muted">
                Al guardar, se <strong>revocan los permisos en GitHub</strong> a quienes salgan del equipo y se <strong>envía invitación push</strong> a los nuevos integrantes.
              </div>
              <button type="button" id="tm-add-member-btn" class="btn btn-sm btn-outline-uptpc">
                <i class="bi bi-person-plus me-1"></i>Agregar integrante
              </button>
            </div>
            <div id="tm-rows-container" class="mb-3"></div>
            <div>
              <label for="tm-reason-input" class="form-label small fw-bold">
                Justificación del cambio (obligatorio para bitácora) *
              </label>
              <textarea id="tm-reason-input" class="form-control form-control-sm" rows="2" minlength="5" maxlength="500" required
                placeholder="Ej: Reemplazo por retiro de integrante y reasignación de rol de Verificador/QA y Fusionador."></textarea>
            </div>
          </div>
          <div class="modal-footer bg-light d-flex flex-wrap justify-content-between gap-2">
            <button type="button" class="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Cerrar</button>
            <button type="submit" id="tm-save-btn" class="btn btn-sm btn-uptpc px-4">
              <i class="bi bi-check2-circle me-1"></i>Guardar Cambios y Sincronizar GitHub
            </button>
          </div>
        </form>
      </div>
    </div>`;

  document.body.appendChild(modalEl);

  const container = modalEl.querySelector             ('#tm-rows-container') ;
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
    refreshRowControls(modalEl );
  });

  modalEl.querySelector('#tm-add-member-btn')?.addEventListener('click', () => {
    if (!currentOptions) return;
    const rows = container.querySelectorAll('.tm-row');
    if (rows.length >= currentOptions.maxMembers) return;
    container.insertAdjacentHTML(
      'beforeend',
      renderMemberEditorRow({ name: '', github: '', role: TEAM_MEMBER_ROLES[1], isCaptain: false }, rows.length)
    );
    refreshRowControls(modalEl );
  });

  modalEl.querySelector('#tm-modal-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentOptions) return;
    const alertBox = modalEl .querySelector             ('#tm-modal-alert') ;
    const saveBtn = modalEl .querySelector                   ('#tm-save-btn') ;
    const reasonEl = modalEl .querySelector                     ('#tm-reason-input') ;
    const reason = reasonEl.value.trim();
    if (reason.length < 5) {
      alertBox.innerHTML = '<div class="alert alert-warning small py-2">Debes ingresar una justificación de al menos 5 caracteres.</div>';
      return;
    }

    const projectName = modalEl .querySelector                  ('#tm-project-name')?.value.trim() || '';
    const teamName = modalEl .querySelector                  ('#tm-team-name')?.value.trim() || '';
    const githubRepo = (modalEl .querySelector                  ('#tm-github-repo')?.value.trim() || '').replace(/^UPTPC\//i, '');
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
      const res = await apiRequest              (`/teams/${currentOptions.team.id}/members`, {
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
      currentOptions.team = res.team;
      const subtitle = modalEl .querySelector             ('#tm-modal-subtitle');
      if (subtitle) {
        subtitle.textContent = `${res.team.projectName} (${res.team.teamName}) • UPTPC/${res.team.githubRepo} • Máx. ${currentOptions.maxMembers} integrantes`;
      }
      const repoInput = modalEl .querySelector                  ('#tm-github-repo');
      if (repoInput) repoInput.value = res.team.githubRepo;
      await currentOptions.onSaved();
    } catch (err) {
      alertBox.innerHTML = `<div class="alert alert-danger small py-2 mb-3">${esc(err instanceof Error ? err.message : 'Error guardando cambios.')}</div>`;
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerHTML = prevHtml;
    }
  });

  return modalEl;
}

export function openTeamMembersModal(options                         )       {
  currentOptions = options;
  const modalEl = ensureTeamMembersModal();
  const subtitle = modalEl.querySelector             ('#tm-modal-subtitle');
  if (subtitle) {
    subtitle.textContent = `${options.team.projectName} (${options.team.teamName}) • UPTPC/${options.team.githubRepo} • Máx. ${options.maxMembers} integrantes`;
  }
  const alertBox = modalEl.querySelector             ('#tm-modal-alert');
  if (alertBox) alertBox.innerHTML = '';

  const reasonEl = modalEl.querySelector                     ('#tm-reason-input');
  if (reasonEl) reasonEl.value = '';

  const projEl = modalEl.querySelector                  ('#tm-project-name');
  if (projEl) projEl.value = options.team.projectName;
  const teamEl = modalEl.querySelector                  ('#tm-team-name');
  if (teamEl) teamEl.value = options.team.teamName;
  const repoEl = modalEl.querySelector                  ('#tm-github-repo');
  if (repoEl) repoEl.value = options.team.githubRepo;

  const container = modalEl.querySelector             ('#tm-rows-container') ;
  const normalizedMembers = options.team.members.map((m, idx) => ({
    ...m,
    isCaptain: options.team.members.some((x) => x.isCaptain) ? Boolean(m.isCaptain) : idx === 0,
  }));
  container.innerHTML = normalizedMembers.map((m, idx) => renderMemberEditorRow(m, idx)).join('');
  refreshRowControls(modalEl);

  openBootstrapModal(modalEl);
}


//# sourceURL=/home/marketingjh/Descargas/proyecto-automatizacion/olimpiadas/client/shared/teamMembersModal.ts