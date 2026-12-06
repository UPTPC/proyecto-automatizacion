// MIGRADO DESDE: competencias/2026/index.php, unirse_equipo.php, verificar_bandera.php
import type {
  CtfDesafioPublic,
  CtfEquipo,
  CtfEvento,
} from '../shared/competenciasTypes.js';
import {
  computeGlobalRemainingSeconds,
  formatClockSeconds,
} from '../shared/competenciasUtils.js';
import { apiRequest } from './shared/api.js';
import {
  byId,
  clearAlert,
  esc,
  openBootstrapModal,
  showAlert,
} from './shared/dom.js';
import { mountInstitutionalChrome } from './shared/layout.js';
import { renderChallengeLabModal } from './competencias/challengeLabs.js';
import { renderCtfDeployButton } from './competencias/deployBadge.js';
import { CompetenciasIAAvatar } from './competencias/iaAvatar.js';

const iaAvatar = new CompetenciasIAAvatar();

interface CompetenciasState {
  eventos: CtfEvento[];
  selectedSlug: string | null;
  activeTab: 'retos' | 'ranking';
  evento: CtfEvento | null;
  retos: CtfDesafioPublic[];
  ranking: CtfEquipo[];
  miEquipo: CtfEquipo | null;
  participante: { nombre: string; cedula: string } | null;
  hackathonActivo: boolean;
  clockTimerId: number | null;
  syncIntervalId: number | null;
  labCleanup: (() => void) | null;
}

const state: CompetenciasState = {
  eventos: [],
  selectedSlug: null,
  activeTab: 'retos',
  evento: null,
  retos: [],
  ranking: [],
  miEquipo: null,
  participante: null,
  hackathonActivo: false,
  clockTimerId: null,
  syncIntervalId: null,
  labCleanup: null,
};

function parseRouteTarget(): { slug: string | null; tab: 'retos' | 'ranking' } {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  const parts = path.split('/').filter(Boolean);
  // Expect olimpiadas/competencias[/slug[/tab]]
  const idx = parts.indexOf('competencias');
  if (idx >= 0) {
    const slugSeg = parts[idx + 1] && parts[idx + 1] !== 'index.html' ? decodeURIComponent(parts[idx + 1]!) : null;
    const subSeg = parts[idx + 2];
    const params = new URLSearchParams(window.location.search);
    const qSlug = params.get('evento')?.trim() || slugSeg;
    const tab = subSeg === 'ranking' || params.get('tab') === 'ranking' ? 'ranking' : 'retos';
    return { slug: qSlug || null, tab };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    slug: params.get('evento')?.trim() || null,
    tab: params.get('tab') === 'ranking' ? 'ranking' : 'retos',
  };
}

function stopTimers(): void {
  if (state.clockTimerId !== null) {
    window.clearInterval(state.clockTimerId);
    state.clockTimerId = null;
  }
  if (state.syncIntervalId !== null) {
    window.clearInterval(state.syncIntervalId);
    state.syncIntervalId = null;
  }
}

function updateGlobalClockDisplay(): void {
  const clkEl = document.getElementById('ctf-global-clock');
  const statusBadge = document.getElementById('ctf-room-status');
  if (!state.evento || !clkEl) return;

  if (state.evento.estado === 'archivado') {
    clkEl.textContent = 'ARCHIVADO';
    if (statusBadge) {
      statusBadge.innerHTML = `<span class="badge text-bg-secondary">Archivo Histórico (Solo Lectura)</span>`;
    }
    return;
  }

  const remaining = computeGlobalRemainingSeconds(state.evento);
  clkEl.textContent = state.evento.iniciado ? formatClockSeconds(remaining) : 'En espera';

  if (statusBadge) {
    if (state.evento.iniciado && remaining > 0) {
      statusBadge.innerHTML = `<span class="badge text-bg-success">EN VIVO</span>`;
    } else if (state.evento.iniciado && remaining <= 0) {
      statusBadge.innerHTML = `<span class="badge text-bg-dark">Tiempo Finalizado</span>`;
    } else {
      statusBadge.innerHTML = `<span class="badge text-bg-warning">En espera de inicio</span>`;
    }
  }
}

function renderHub(): void {
  stopTimers();
  byId('ctf-hub-section').classList.remove('d-none');
  byId('ctf-room-section').classList.add('d-none');

  const grid = byId('ctf-events-grid');
  if (state.eventos.length === 0) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="uptpc-card p-4 text-center text-muted">
          <i class="bi bi-shield-lock fs-2 d-block mb-2"></i>
          Aún no hay hackatones habilitados públicamente. Un administrador puede habilitarlos desde
          <a href="/olimpiadas/admin/competencias/" class="fw-bold">Panel Admin Competencias</a>.
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = state.eventos
    .map((ev) => {
      const estadoLabel =
        ev.estado === 'activo'
          ? 'En Vivo'
          : ev.estado === 'archivado'
            ? 'Archivado (Solo lectura)'
            : ev.estado === 'finalizado'
              ? 'Finalizado'
              : 'Abierto a Registro';
      const badgeCls =
        ev.estado === 'activo'
          ? 'text-bg-success'
          : ev.estado === 'archivado'
            ? 'text-bg-secondary'
            : 'text-bg-info';
      return `
        <div class="col-md-6">
          <div class="uptpc-card cyber-portal-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                <span class="badge ${badgeCls}">${esc(estadoLabel)}</span>
                <span class="badge bg-primary-subtle border border-primary-subtle">${ev.anio} • ${ev.duracionMinutos} min</span>
              </div>
              <h2 class="h5 fw-bold mb-2 text-neon-cyan">${esc(ev.nombre)}</h2>
              <p class="small text-muted mb-3">${esc(ev.descripcion || 'Competencia CTF de ciberseguridad UPTPC.')}</p>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm btn-uptpc js-enter-event" data-slug="${esc(ev.slug)}">
                <i class="bi bi-terminal-fill me-1"></i>Entrar al Evento
              </button>
              <button type="button" class="btn btn-sm btn-outline-uptpc js-enter-ranking" data-slug="${esc(ev.slug)}">
                <i class="bi bi-trophy me-1"></i>Ver Ranking
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  grid.querySelectorAll<HTMLButtonElement>('.js-enter-event').forEach((btn) => {
    btn.addEventListener('click', () => void openEventRoom(btn.dataset.slug!, 'retos'));
  });
  grid.querySelectorAll<HTMLButtonElement>('.js-enter-ranking').forEach((btn) => {
    btn.addEventListener('click', () => void openEventRoom(btn.dataset.slug!, 'ranking'));
  });
}

function renderTeamHeaderAndForms(): void {
  const authGate = byId('ctf-team-auth-gate');
  const teamBanner = byId('ctf-team-banner');
  const evento = state.evento;
  if (!evento) return;

  const isArchived = evento.estado === 'archivado';
  if (state.miEquipo) {
    authGate.classList.add('d-none');
    teamBanner.classList.remove('d-none');

    const eq = state.miEquipo;
    const miembrosHtml = (eq.miembros || [])
      .map((m) => `<span class="badge bg-info-subtle border border-info-subtle me-1">${esc(m.nombre)}</span>`)
      .join('');

    teamBanner.innerHTML = `
      <div class="uptpc-card p-3 p-md-4 mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div class="small text-muted">Equipo Conectado • ${esc(state.participante?.nombre || '')}</div>
            <h2 class="h5 fw-bold mb-1 text-neon-cyan">
              ${esc(eq.nombreEquipo)}
              <span class="badge bg-primary-subtle border border-primary-subtle ms-2 font-monospace">Código: ${esc(eq.codigoEquipo)}</span>
            </h2>
            <div class="mt-2">${miembrosHtml}</div>
          </div>
          <div class="d-flex flex-wrap align-items-center gap-3">
            <div class="text-center px-3 py-1 rounded border border-info-subtle">
              <div class="small text-muted">Puntos</div>
              <div class="h5 fw-bold mb-0 text-success" id="ctf-my-score">${eq.puntuacionTotal}</div>
            </div>
            <div class="text-center px-3 py-1 rounded border border-info-subtle">
              <div class="small text-muted">Retos</div>
              <div class="h5 fw-bold mb-0 text-info" id="ctf-my-done">${eq.desafiosCompletados} / ${state.retos.length}</div>
            </div>
            <button type="button" id="btn-ctf-logout" class="btn btn-sm btn-outline-danger">
              <i class="bi bi-box-arrow-right me-1"></i>Salir del Equipo
            </button>
          </div>
        </div>
        ${
          !isArchived
            ? `<form id="ctf-deploy-form" class="row g-2 align-items-end mt-3 pt-3 border-top border-secondary-subtle">
                 <div class="col-md-5">
                   <label class="form-label small mb-1">URL de Despliegue (GitHub Pages o Vercel para Ver Despliegue)</label>
                   <input type="url" id="ctf-deploy-url-input" class="form-control form-control-sm"
                     placeholder="https://usuario.github.io/proyecto o https://app.vercel.app"
                     value="${esc(eq.deploymentUrl || '')}">
                 </div>
                 <div class="col-md-5">
                   <label class="form-label small mb-1">Repositorio GitHub (Opcional)</label>
                   <input type="text" id="ctf-repo-url-input" class="form-control form-control-sm"
                     placeholder="https://github.com/UPTPC/..." value="${esc(eq.repoUrl || '')}">
                 </div>
                 <div class="col-md-2">
                   <button type="submit" class="btn btn-sm btn-outline-uptpc w-100">Guardar Despliegue</button>
                 </div>
               </form>`
            : ''
        }
      </div>
    `;

    byId('btn-ctf-logout').addEventListener('click', async () => {
      await apiRequest(`/competencias/${encodeURIComponent(evento.slug)}/logout`, { method: 'POST' });
      state.miEquipo = null;
      state.participante = null;
      await refreshEventRoomData();
    });

    document.getElementById('ctf-deploy-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert('ctf-room-alert');
      const deploymentUrl = (document.getElementById('ctf-deploy-url-input') as HTMLInputElement).value.trim();
      const repoUrl = (document.getElementById('ctf-repo-url-input') as HTMLInputElement).value.trim();
      try {
        const res = await apiRequest<{ equipo: CtfEquipo }>(
          `/competencias/${encodeURIComponent(evento.slug)}/equipos/${eq.id}`,
          { method: 'PATCH', body: { deploymentUrl, repoUrl } }
        );
        state.miEquipo = { ...res.equipo, miembros: eq.miembros };
        showAlert('ctf-room-alert', 'URL de despliegue actualizada en la tabla de posiciones.', 'success');
        await refreshRankingOnly();
      } catch (err) {
        showAlert('ctf-room-alert', err instanceof Error ? err.message : 'Error guardando URL', 'danger');
      }
    });
  } else {
    teamBanner.classList.add('d-none');
    if (isArchived) {
      authGate.classList.remove('d-none');
      authGate.innerHTML = `
        <div class="alert alert-info small mb-3">
          <i class="bi bi-archive me-1"></i>
          <strong>Hackatón Archivado (Solo lectura):</strong> puedes explorar los retos y el ranking histórico; el registro y el envío de banderas están deshabilitados.
        </div>
      `;
    } else {
      authGate.classList.remove('d-none');
      bindTeamAuthForms();
    }
  }
}

let authFormsRenderedForSlug = '';

function bindTeamAuthForms(): void {
  const evento = state.evento;
  if (!evento) return;
  const authGate = byId('ctf-team-auth-gate');
  if (authFormsRenderedForSlug === evento.slug && document.getElementById('ctf-create-team-form')) return;
  authFormsRenderedForSlug = evento.slug;

  authGate.innerHTML = `
    <div class="row g-3 mb-4">
      <div class="col-lg-6">
        <div class="uptpc-card p-3 p-md-4 h-100">
          <h3 class="h6 fw-bold mb-2 text-neon-cyan"><i class="bi bi-people-fill me-1"></i>Crear Nuevo Equipo</h3>
          <form id="ctf-create-team-form">
            <div class="mb-2">
              <label class="form-label small fw-semibold">Nombre del Equipo *</label>
              <input type="text" id="ctf-new-team-name" class="form-control form-control-sm" required maxlength="100" placeholder="Ej: CyberLobos UPTPC">
            </div>
            <div class="mb-2">
              <label class="form-label small">URL Despliegue (GitHub Pages / Vercel - Opcional)</label>
              <input type="url" id="ctf-new-deploy-url" class="form-control form-control-sm" placeholder="https://equipo.vercel.app">
            </div>
            <div id="ctf-members-rows" class="d-flex flex-column gap-2 my-2"></div>
            <button type="button" id="ctf-add-member-btn" class="btn btn-xs btn-outline-info mb-3">
              <i class="bi bi-plus-circle me-1"></i>Agregar Integrante (máx. 4)
            </button>
            <button type="submit" class="btn btn-sm btn-uptpc w-100 fw-bold">Registrar Equipo e Iniciar</button>
          </form>
        </div>
      </div>

      <div class="col-lg-6 d-flex flex-column gap-3">
        <div class="uptpc-card p-3 p-md-4">
          <h3 class="h6 fw-bold mb-2 text-neon-cyan"><i class="bi bi-key-fill me-1"></i>Unirse con Código de Equipo</h3>
          <form id="ctf-join-team-form">
            <div class="row g-2">
              <div class="col-sm-4">
                <input type="text" id="ctf-join-code" class="form-control form-control-sm text-uppercase font-monospace" maxlength="6" placeholder="Código (6)" required>
              </div>
              <div class="col-sm-4">
                <input type="text" id="ctf-join-name" class="form-control form-control-sm" placeholder="Tu Nombre" required>
              </div>
              <div class="col-sm-4">
                <input type="text" id="ctf-join-ci" class="form-control form-control-sm" placeholder="Cédula" inputmode="numeric" required>
              </div>
            </div>
            <button type="submit" class="btn btn-sm btn-outline-uptpc w-100 mt-2">Unirse al Equipo</button>
          </form>
        </div>

        <div class="uptpc-card p-3 p-md-4" id="ctf-access-card">
          <h3 class="h6 fw-bold mb-2 text-neon-cyan"><i class="bi bi-box-arrow-in-right me-1"></i>Acceder a Mi Equipo</h3>
          <form id="ctf-login-ci-form">
            <div class="input-group input-group-sm mb-2">
              <input type="text" id="ctf-login-ci" class="form-control" placeholder="Ingresa tu Cédula registrada" inputmode="numeric" required>
              <button type="submit" class="btn btn-primary">Entrar</button>
            </div>
          </form>
          <div class="text-center">
            <small class="text-muted" id="ctf-forgot-hint" style="cursor:default;">¿Olvidaste tu contraseña?</small>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('ctf-forgot-hint')?.addEventListener('click', () => {
    window.alert('FLAG{LOGIN_CLICKABLE_SECRET}');
  });

  const membersBox = document.getElementById('ctf-members-rows')!;
  const addMemberRow = (required: boolean, idxLabel: number) => {
    if (membersBox.children.length >= 4) return;
    const row = document.createElement('div');
    row.className = 'row g-2 align-items-center ctf-mem-row';
    row.innerHTML = `
      <div class="col-6">
        <input type="text" class="form-control form-control-sm ctf-mem-name" placeholder="Integrante ${idxLabel} (Nombre)" ${required ? 'required' : ''}>
      </div>
      <div class="col-5">
        <input type="text" class="form-control form-control-sm ctf-mem-ci" placeholder="Cédula" inputmode="numeric" ${required ? 'required' : ''}>
      </div>
      <div class="col-1 text-end">
        ${required ? '' : '<button type="button" class="btn btn-xs btn-outline-danger js-rm-mem">&times;</button>'}
      </div>
    `;
    row.querySelector('.js-rm-mem')?.addEventListener('click', () => row.remove());
    membersBox.appendChild(row);
  };
  addMemberRow(true, 1);

  document.getElementById('ctf-add-member-btn')?.addEventListener('click', () => {
    addMemberRow(false, membersBox.children.length + 1);
  });

  document.getElementById('ctf-create-team-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('ctf-room-alert');
    const nombreEquipo = (document.getElementById('ctf-new-team-name') as HTMLInputElement).value.trim();
    const deploymentUrl = (document.getElementById('ctf-new-deploy-url') as HTMLInputElement).value.trim();
    const participantes = Array.from(membersBox.querySelectorAll('.ctf-mem-row'))
      .map((r) => ({
        nombre: (r.querySelector('.ctf-mem-name') as HTMLInputElement).value.trim(),
        cedula: (r.querySelector('.ctf-mem-ci') as HTMLInputElement).value.trim(),
      }))
      .filter((m) => m.nombre || m.cedula);

    try {
      await apiRequest(`/competencias/${encodeURIComponent(evento.slug)}/equipos`, {
        method: 'POST',
        body: { nombreEquipo, deploymentUrl: deploymentUrl || undefined, participantes },
      });
      authFormsRenderedForSlug = '';
      await refreshEventRoomData();
      showAlert('ctf-room-alert', '¡Equipo registrado y sesión iniciada!', 'success');
    } catch (err) {
      showAlert('ctf-room-alert', err instanceof Error ? err.message : 'Error registrando equipo', 'danger');
    }
  });

  document.getElementById('ctf-join-team-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('ctf-room-alert');
    const codigoEquipo = (document.getElementById('ctf-join-code') as HTMLInputElement).value.trim();
    const nombre = (document.getElementById('ctf-join-name') as HTMLInputElement).value.trim();
    const cedula = (document.getElementById('ctf-join-ci') as HTMLInputElement).value.trim();
    try {
      await apiRequest(`/competencias/${encodeURIComponent(evento.slug)}/equipos/unirse`, {
        method: 'POST',
        body: { codigoEquipo, nombre, cedula },
      });
      authFormsRenderedForSlug = '';
      await refreshEventRoomData();
      showAlert('ctf-room-alert', '¡Te uniste al equipo correctamente!', 'success');
    } catch (err) {
      showAlert('ctf-room-alert', err instanceof Error ? err.message : 'Error uniéndose', 'danger');
    }
  });

  document.getElementById('ctf-login-ci-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('ctf-room-alert');
    const cedula = (document.getElementById('ctf-login-ci') as HTMLInputElement).value.trim();
    try {
      await apiRequest(`/competencias/${encodeURIComponent(evento.slug)}/equipos/acceso`, {
        method: 'POST',
        body: { cedula },
      });
      authFormsRenderedForSlug = '';
      await refreshEventRoomData();
    } catch (err) {
      showAlert('ctf-room-alert', err instanceof Error ? err.message : 'Error de acceso', 'danger');
    }
  });
}

function renderChallengesGrid(): void {
  const container = byId('ctf-challenges-grid');
  const evento = state.evento;
  if (!evento) return;

  if (state.retos.length === 0) {
    container.innerHTML = `
      <div class="col-12">
        <div class="uptpc-card p-4 text-center text-muted">
          No hay desafíos activos publicados para este evento todavía.
        </div>
      </div>
    `;
    return;
  }

  const canSubmit = Boolean(state.miEquipo && evento.estado !== 'archivado');
  container.innerHTML = state.retos
    .map((reto) => {
      const done = reto.completado === true;
      return `
        <div class="col-md-6 col-xl-4">
          <div class="uptpc-card p-3 h-100 d-flex flex-column justify-content-between ${done ? 'border-success' : ''}">
            <div>
              <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                <span class="badge bg-info-subtle border border-info-subtle text-uppercase">${esc(reto.tipo)}</span>
                <span class="badge ${done ? 'text-bg-success' : 'text-bg-primary'}">${done ? '✅ Completado' : `${reto.puntaje} pt(s)`}</span>
              </div>
              <h3 class="h6 fw-bold mb-2">${esc(reto.nombre)}</h3>
              <p class="small text-muted mb-3">${esc(reto.descripcion)}</p>
            </div>
            <div>
              <div class="d-flex flex-wrap gap-2 mb-2">
                <button type="button" class="btn btn-sm btn-outline-uptpc js-open-lab" data-id="${reto.id}">
                  <i class="bi bi-terminal me-1"></i>Abrir Laboratorio
                </button>
                ${
                  reto.requiereArchivo
                    ? `<a href="${esc(reto.requiereArchivo)}" target="_blank" rel="noopener" download class="btn btn-sm btn-outline-info">
                         <i class="bi bi-download me-1"></i>Archivo
                       </a>`
                    : ''
                }
              </div>
              ${
                evento.estado !== 'archivado'
                  ? `<form class="js-flag-submit-form" data-id="${reto.id}">
                       <div class="input-group input-group-sm">
                         <input type="text" class="form-control js-flag-input" data-reto-id="${reto.id}"
                           placeholder="${done ? 'Bandera validada' : 'FLAG{...}'}"
                           ${done || !canSubmit ? 'disabled' : ''} required>
                         <button type="submit" class="btn btn-success" ${done || !canSubmit ? 'disabled' : ''}>
                           ${done ? 'Listo' : 'Enviar'}
                         </button>
                       </div>
                     </form>`
                  : `<div class="small text-secondary"><i class="bi bi-lock me-1"></i>Solo lectura (archivado)</div>`
              }
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  container.querySelectorAll<HTMLButtonElement>('.js-open-lab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const retoId = Number(btn.dataset.id);
      const reto = state.retos.find((r) => r.id === retoId);
      if (reto) void openChallengeLabModal(reto);
    });
  });

  container.querySelectorAll<HTMLFormElement>('.js-flag-submit-form').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert('ctf-room-alert');
      const desafioId = Number(form.dataset.id);
      const input = form.querySelector<HTMLInputElement>('.js-flag-input')!;
      const flag = input.value.trim();
      if (!flag) return;
      try {
        const res = await apiRequest<{
          correct: boolean;
          message: string;
          puntos?: number;
          puntuacionTotal?: number;
          desafiosCompletados?: number;
          completadoTodo?: boolean;
        }>(`/competencias/${encodeURIComponent(evento.slug)}/retos/${desafioId}/flag`, {
          method: 'POST',
          body: { flag },
        });
        iaAvatar.triggerFlagReaction({
          correct: res.correct,
          teamName: state.miEquipo?.nombreEquipo || 'Tu equipo',
          teamScoreAfter: res.puntuacionTotal ?? (state.miEquipo?.puntuacionTotal || 0),
          completedAll: res.completadoTodo === true,
        });
        showAlert('ctf-room-alert', res.message, res.correct ? 'success' : 'warning');
        if (res.correct) {
          await refreshEventRoomData();
        }
      } catch (err) {
        showAlert('ctf-room-alert', err instanceof Error ? err.message : 'Error validando bandera', 'danger');
      }
    });
  });
}

async function openChallengeLabModal(reto: CtfDesafioPublic): Promise<void> {
  if (!state.evento) return;
  const modalEl = byId('ctf-lab-modal');
  const titleEl = byId('ctf-lab-modal-title');
  const bodyEl = byId('ctf-lab-modal-body');

  if (state.labCleanup) {
    state.labCleanup();
    state.labCleanup = null;
  }

  iaAvatar.setContext({
    eventoActivo: state.hackathonActivo,
    equipoNombre: state.miEquipo?.nombreEquipo || null,
    banderasEquipo: state.miEquipo?.desafiosCompletados || 0,
    manifest: state.evento.audiosManifest,
    currentChallengeSlug: reto.slug,
  });

  openBootstrapModal(modalEl);
  state.labCleanup = await renderChallengeLabModal(bodyEl, titleEl, {
    eventoSlug: state.evento.slug,
    reto,
    onFlagSolvedOrFound: (flagValue) => {
      const input = document.querySelector<HTMLInputElement>(`.js-flag-input[data-reto-id="${reto.id}"]`);
      if (input && !input.disabled) {
        input.value = flagValue;
      }
    },
  });

  modalEl.addEventListener(
    'hidden.bs.modal',
    () => {
      state.labCleanup?.();
      state.labCleanup = null;
      iaAvatar.setContext({
        eventoActivo: state.hackathonActivo,
        equipoNombre: state.miEquipo?.nombreEquipo || null,
        banderasEquipo: state.miEquipo?.desafiosCompletados || 0,
        manifest: state.evento?.audiosManifest || {},
        currentChallengeSlug: null,
      });
    },
    { once: true }
  );
}

function renderRankingTable(): void {
  const tbody = byId('ctf-ranking-tbody');
  if (state.ranking.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Aún no hay equipos inscritos en este hackatón.</td></tr>`;
    return;
  }

  tbody.innerHTML = state.ranking
    .map((eq, idx) => {
      const isMine = state.miEquipo?.id === eq.id;
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}°`;
      const mins = Math.floor(eq.tiempoAcumulado / 60);
      const secs = eq.tiempoAcumulado % 60;
      const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      return `
        <tr class="${isMine ? 'uptpc-my-team-row' : ''}">
          <td class="fw-bold">${medal}</td>
          <td>
            <div class="fw-bold">${esc(eq.nombreEquipo)} ${isMine ? '<span class="badge bg-info text-dark ms-1">Tu equipo</span>' : ''}</div>
            <div class="small text-muted">${(eq.miembros || []).map((m) => esc(m.nombre)).join(', ')}</div>
          </td>
          <td class="fw-bold text-success">${eq.puntuacionTotal}</td>
          <td>${eq.desafiosCompletados}</td>
          <td class="font-monospace small">${timeFormatted}</td>
          <td>${renderCtfDeployButton(eq)}</td>
        </tr>
      `;
    })
    .join('');
}

async function refreshRankingOnly(): Promise<void> {
  if (!state.selectedSlug) return;
  try {
    const res = await apiRequest<{
      ranking: CtfEquipo[];
      hackathonActivo: boolean;
      tiempoRestante: number;
      globalProgress: { maxDesafiosEquipo: number };
    }>(`/competencias/${encodeURIComponent(state.selectedSlug)}/ranking`);
    state.ranking = res.ranking;
    state.hackathonActivo = res.hackathonActivo;
    renderRankingTable();
    const leader = res.ranking[0];
    iaAvatar.checkGlobalAuditorioMilestones(res.globalProgress.maxDesafiosEquipo, leader?.nombreEquipo);
  } catch {}
}

async function refreshEventRoomData(): Promise<void> {
  if (!state.selectedSlug) return;
  try {
    const data = await apiRequest<{
      evento: CtfEvento;
      retos: CtfDesafioPublic[];
      tiempoRestante: number;
      hackathonActivo: boolean;
      miEquipo: CtfEquipo | null;
      participanteActual: { nombre: string; cedula: string } | null;
      globalProgress: { maxDesafiosEquipo: number };
    }>(`/competencias/${encodeURIComponent(state.selectedSlug)}`);

    state.evento = data.evento;
    state.retos = data.retos;
    state.hackathonActivo = data.hackathonActivo;
    state.miEquipo = data.miEquipo;
    state.participante = data.participanteActual;

    byId('ctf-room-title').textContent = data.evento.nombre;
    byId('ctf-room-desc').textContent = data.evento.descripcion || '';

    updateGlobalClockDisplay();
    renderTeamHeaderAndForms();
    renderChallengesGrid();
    await refreshRankingOnly();

    iaAvatar.setContext({
      eventoActivo: data.hackathonActivo,
      equipoNombre: data.miEquipo?.nombreEquipo || null,
      banderasEquipo: data.miEquipo?.desafiosCompletados || 0,
      manifest: data.evento.audiosManifest,
    });
  } catch (err) {
    showAlert('ctf-hub-alert', err instanceof Error ? err.message : 'No se pudo cargar el evento.', 'warning');
    renderHub();
  }
}

function setActiveTab(tab: 'retos' | 'ranking'): void {
  state.activeTab = tab;
  byId('ctf-tab-retos-pane').classList.toggle('d-none', tab !== 'retos');
  byId('ctf-tab-ranking-pane').classList.toggle('d-none', tab !== 'ranking');
  byId('ctf-tab-btn-retos').className = tab === 'retos' ? 'btn btn-sm btn-uptpc' : 'btn btn-sm btn-outline-uptpc';
  byId('ctf-tab-btn-ranking').className = tab === 'ranking' ? 'btn btn-sm btn-uptpc' : 'btn btn-sm btn-outline-uptpc';
}

async function openEventRoom(slug: string, tab: 'retos' | 'ranking'): Promise<void> {
  stopTimers();
  authFormsRenderedForSlug = '';
  state.selectedSlug = slug;
  byId('ctf-hub-section').classList.add('d-none');
  byId('ctf-room-section').classList.remove('d-none');
  setActiveTab(tab);

  await refreshEventRoomData();

  state.clockTimerId = window.setInterval(updateGlobalClockDisplay, 1000);
  // Sync ranking/estado every 12s (avoiding 1s polling on Vercel serverless)
  state.syncIntervalId = window.setInterval(() => {
    void refreshEventRoomData();
  }, 12000);
}

async function initCompetencias(): Promise<void> {
  mountInstitutionalChrome('portal');
  iaAvatar.mount();

  byId('ctf-back-hub-btn').addEventListener('click', () => {
    state.selectedSlug = null;
    window.history.replaceState({}, '', '/olimpiadas/competencias/');
    renderHub();
  });
  byId('ctf-tab-btn-retos').addEventListener('click', () => setActiveTab('retos'));
  byId('ctf-tab-btn-ranking').addEventListener('click', () => {
    setActiveTab('ranking');
    void refreshRankingOnly();
  });

  try {
    const res = await apiRequest<{ eventos: CtfEvento[] }>('/competencias');
    state.eventos = res.eventos;
    const target = parseRouteTarget();
    if (target.slug) {
      await openEventRoom(target.slug, target.tab);
    } else {
      renderHub();
    }
  } catch (err) {
    showAlert('ctf-hub-alert', err instanceof Error ? err.message : 'Error cargando competencias.', 'danger');
  }
}

void initCompetencias();
