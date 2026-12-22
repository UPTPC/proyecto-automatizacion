// MIGRADO DESDE: competencias/2026/equipos.php y gestión administrativa + Bóveda R2 SUPER_ADMIN
import type {
  CtfDesafioAdmin,
  CtfDesafioDatasetAdminPayload,
  CtfEquipo,
  CtfEvento,
  CtfIntentoFlag,
  CtfSolutionsBackupPayload,
  CtfValidationMode,
} from '../shared/competenciasTypes.js';
import {
  computeGlobalRemainingSeconds,
  formatClockOrEmpty,
  formatClockSeconds,
  getCtfTeamStatusMeta,
} from '../shared/competenciasUtils.js';
import { parseDelimitedCsv } from '../shared/csvValidation.js';
import {
  type AdminCompSection,
  buildAdminCompetenciasUrl,
  parseAdminCompetenciasRoute,
} from '../shared/routeSections.js';
import type { AuthUser as CoreAuthUser } from '../shared/types.js';
import { apiRequest } from './shared/api.js';
import {
  byId,
  clearAlert,
  esc,
  hideBootstrapModal,
  initPasswordToggles,
  openBootstrapModal,
  roleBadge,
  showAlert,
  showImageModal,
} from './shared/dom.js';
import { mountInstitutionalChrome } from './shared/layout.js';
import { renderCtfDeployButton } from './competencias/deployBadge.js';
import { CompetenciasIAAvatar } from './competencias/iaAvatar.js';

const iaAvatar = new CompetenciasIAAvatar();

interface AdminCompState {
  user: CoreAuthUser | null;
  eventos: CtfEvento[];
  selectedSlug: string | null;
  activeTab: 'ranking' | 'retos' | 'equipos' | 'intentos' | 'boveda';
  ranking: CtfEquipo[];
  retos: CtfDesafioAdmin[];
  selectedChallengeIds: Set<number>;
  intentos: CtfIntentoFlag[];
  backupData: { source: string; backup: CtfSolutionsBackupPayload } | null;
  auditorioAudioOn: boolean;
  clockTimerId: number | null;
  pollTimerId: number | null;
}

const state: AdminCompState = {
  user: null,
  eventos: [],
  selectedSlug: null,
  activeTab: 'ranking',
  ranking: [],
  retos: [],
  selectedChallengeIds: new Set<number>(),
  intentos: [],
  backupData: null,
  auditorioAudioOn: false,
  clockTimerId: null,
  pollTimerId: null,
};

function getSelectedEvento(): CtfEvento | null {
  return state.eventos.find((e) => e.slug === state.selectedSlug) ?? state.eventos[0] ?? null;
}

function canEditConfig(): boolean {
  return state.user?.role === 'SUPER_ADMIN' || state.user?.role === 'ADMIN';
}

function isSuperAdmin(): boolean {
  return state.user?.role === 'SUPER_ADMIN';
}

let adminRouteIsShortRoot = false;
let adminRouteHasExplicitSlug = false;

function getAdminCompRouteContext(): { slug: string | null; tab: AdminCompSection; isShortRoot: boolean } {
  return parseAdminCompetenciasRoute(window.location.pathname, window.location.search);
}

function pushAdminCompHistory(tab: AdminCompSection, slug: string | null): void {
  const urlSlug = adminRouteIsShortRoot && !adminRouteHasExplicitSlug ? null : slug;
  const nextUrl = buildAdminCompetenciasUrl(tab, urlSlug, adminRouteIsShortRoot);
  if (window.location.pathname !== nextUrl) {
    window.history.pushState({ tab, slug: urlSlug }, '', nextUrl);
  }
}

function stopAdminTimers(): void {
  if (state.clockTimerId !== null) {
    window.clearInterval(state.clockTimerId);
    state.clockTimerId = null;
  }
  if (state.pollTimerId !== null) {
    window.clearInterval(state.pollTimerId);
    state.pollTimerId = null;
  }
}

function updateAdminClock(): void {
  const ev = getSelectedEvento();
  const el = document.getElementById('admin-ctf-clock');
  if (!el || !ev) return;
  if (ev.estado === 'archivado') {
    el.textContent = 'ARCHIVADO';
    return;
  }
  const rem = computeGlobalRemainingSeconds(ev);
  el.textContent = ev.iniciado ? formatClockSeconds(rem) : `Listo (${ev.duracionMinutos}:00)`;
}

function applyAuthViews(): void {
  const loggedIn = Boolean(state.user);
  byId('admin-ctf-login-view').classList.toggle('d-none', loggedIn);
  byId('admin-ctf-workspace').classList.toggle('d-none', !loggedIn);
  byId('admin-ctf-session-bar').classList.toggle('d-none', !loggedIn);
  byId('admin-ctf-session-bar').classList.toggle('d-flex', loggedIn);

  if (state.user) {
    byId('admin-ctf-user-label').textContent = `${state.user.displayName} (@${state.user.username})`;
    byId('admin-ctf-role-badge').innerHTML = roleBadge(state.user.role);
    byId('btn-tab-boveda').classList.toggle('d-none', !isSuperAdmin());
  }
}

function renderEventsBarAndTable(): void {
  const tbody = byId('admin-ctf-events-tbody');
  const readOnly = !canEditConfig();

  if (state.eventos.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">No hay olimpiadas o eventos registrados.</td></tr>`;
    return;
  }

  tbody.innerHTML = state.eventos
    .map((ev) => {
      const selected = getSelectedEvento()?.id === ev.id;
      const statusBadge =
        ev.estado === 'activo'
          ? '<span class="badge text-bg-success">Activo</span>'
          : ev.estado === 'archivado'
            ? '<span class="badge text-bg-secondary">Archivado</span>'
            : ev.estado === 'finalizado'
              ? '<span class="badge text-bg-dark">Finalizado</span>'
              : '<span class="badge text-bg-info">Borrador</span>';

      return `
        <tr class="${selected ? 'table-active' : ''}">
          <td>
            <div class="d-flex align-items-center gap-2">
              ${
                ev.flyerUrl
                  ? `<img src="${esc(ev.flyerUrl)}" alt="Flyer ${esc(ev.nombre)}" class="rounded border" style="width:36px;height:36px;object-fit:cover;flex-shrink:0;">`
                  : ''
              }
              <div>
                <div class="fw-bold">${esc(ev.nombre)}</div>
                <div class="small text-muted font-monospace">${esc(ev.slug)}</div>
              </div>
            </div>
          </td>
          <td>${ev.anio}</td>
          <td>${ev.duracionMinutos} min</td>
          <td>${statusBadge}</td>
          <td>
            <button type="button" class="btn btn-xs ${ev.habilitado ? 'btn-success' : 'btn-outline-secondary'} js-toggle-habilitar"
              data-slug="${esc(ev.slug)}" ${readOnly ? 'disabled' : ''}>
              ${ev.habilitado ? '<i class="bi bi-eye me-1"></i>Público ON' : '<i class="bi bi-eye-slash me-1"></i>Oculto'}
            </button>
          </td>
          <td class="text-end">
            <div class="d-inline-flex gap-1">
              <button type="button" class="btn btn-xs ${selected ? 'btn-uptpc' : 'btn-outline-uptpc'} js-select-evento" data-slug="${esc(ev.slug)}">
                ${selected ? 'Seleccionado' : 'Gestionar'}
              </button>
              <button type="button" class="btn btn-xs btn-outline-primary js-edit-evento" data-slug="${esc(ev.slug)}" ${readOnly ? 'disabled' : ''}>
                <i class="bi bi-pencil"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll<HTMLButtonElement>('.js-select-evento').forEach((b) => {
    b.addEventListener('click', () => {
      state.selectedSlug = b.dataset.slug || null;
      adminRouteHasExplicitSlug = Boolean(state.selectedSlug);
      state.selectedChallengeIds.clear();
      state.backupData = null;
      pushAdminCompHistory(state.activeTab, state.selectedSlug);
      renderEventsBarAndTable();
      void loadSelectedEventDetails();
      if (state.activeTab === 'boveda') {
        loadVaultDataInBackground();
      }
    });
  });

  tbody.querySelectorAll<HTMLButtonElement>('.js-toggle-habilitar').forEach((b) => {
    b.addEventListener('click', async () => {
      const slug = b.dataset.slug!;
      try {
        await apiRequest(`/competencias/${encodeURIComponent(slug)}/habilitar`, { method: 'POST', body: {} });
        await loadAllEvents();
      } catch (err) {
        showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error', 'danger');
      }
    });
  });

  tbody.querySelectorAll<HTMLButtonElement>('.js-edit-evento').forEach((b) => {
    b.addEventListener('click', () => {
      const ev = state.eventos.find((x) => x.slug === b.dataset.slug);
      if (ev) openEventModal(ev);
    });
  });

  const sel = getSelectedEvento();
  if (sel) {
    byId('admin-selected-event-title').textContent = sel.nombre;
    byId('admin-ctf-public-link').setAttribute('href', `/olimpiadas/competencias/?evento=${encodeURIComponent(sel.slug)}`);
    byId('admin-ctf-csv-btn').setAttribute('href', `/olimpiadas/api/competencias/${encodeURIComponent(sel.slug)}/ranking/csv`);
    (byId('btn-ctf-iniciar') as HTMLButtonElement).disabled = readOnly || sel.estado === 'archivado';
    (byId('btn-ctf-detener') as HTMLButtonElement).disabled = readOnly || !sel.iniciado;
    (byId('btn-ctf-reiniciar') as HTMLButtonElement).disabled = readOnly;
    const durInput = document.getElementById('admin-ctf-quick-dur') as HTMLInputElement | null;
    const durBtn = document.getElementById('btn-ctf-save-dur') as HTMLButtonElement | null;
    if (durInput) {
      durInput.value = String(sel.duracionMinutos);
      durInput.disabled = readOnly;
    }
    if (durBtn) durBtn.disabled = readOnly;
    updateAdminClock();
  }
}

const MAX_FLYER_UPLOAD_BYTES = 3 * 1024 * 1024;
const ALLOWED_FLYER_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

function setEventModalFlyerState(flyerUrl: string | null, customStatus = ''): void {
  const urlInput = byId('ev-modal-flyer-url') as HTMLInputElement;
  const fileInput = byId('ev-modal-flyer-file') as HTMLInputElement;
  const clearBtn = byId('ev-modal-flyer-clear') as HTMLButtonElement;
  const statusEl = byId('ev-modal-flyer-status');
  const previewWrap = byId('ev-modal-flyer-preview-wrap');
  const previewImg = byId('ev-modal-flyer-preview') as HTMLImageElement;

  const clean = (flyerUrl || '').trim();
  urlInput.value = clean;
  if (clean) {
    previewImg.src = clean;
    previewWrap.classList.remove('d-none');
    clearBtn.classList.remove('d-none');
    statusEl.innerHTML =
      customStatus ||
      `<i class="bi bi-image text-info me-1"></i>Flyer cargado (<button type="button" class="btn btn-link btn-sm p-0 align-baseline text-decoration-underline js-open-flyer-modal">ver en grande</button>)`;
    const openZoom = (): void => {
      const evTitle = (byId('ev-modal-nombre') as HTMLInputElement).value.trim() || 'Flyer del Evento';
      showImageModal({ title: evTitle, imageUrl: clean });
    };
    previewImg.onclick = openZoom;
    statusEl.querySelector<HTMLButtonElement>('.js-open-flyer-modal')?.addEventListener('click', openZoom);
  } else {
    previewImg.removeAttribute('src');
    previewImg.onclick = null;
    previewWrap.classList.add('d-none');
    clearBtn.classList.add('d-none');
    fileInput.value = '';
    statusEl.textContent = customStatus;
  }
}

function bindEventModalFlyerControl(): void {
  const fileInput = byId('ev-modal-flyer-file') as HTMLInputElement;
  const urlInput = byId('ev-modal-flyer-url') as HTMLInputElement;
  const clearBtn = byId('ev-modal-flyer-clear') as HTMLButtonElement;
  const statusEl = byId('ev-modal-flyer-status');

  urlInput.addEventListener('input', () => {
    const val = urlInput.value.trim();
    if (!val || /^https?:\/\//i.test(val) || /^data:image\//i.test(val)) {
      setEventModalFlyerState(val || null);
    }
  });

  clearBtn.addEventListener('click', () => {
    setEventModalFlyerState(null, 'Flyer quitado (pulsa Guardar para aplicar).');
  });

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (!ALLOWED_FLYER_TYPES.has(file.type)) {
      showAlert('admin-ctf-alert', 'Formato de flyer no soportado. Usa PNG, JPG, WEBP o GIF.', 'warning');
      fileInput.value = '';
      return;
    }
    if (file.size > MAX_FLYER_UPLOAD_BYTES) {
      showAlert('admin-ctf-alert', 'El flyer supera el límite máximo permitido de 3 MB.', 'warning');
      fileInput.value = '';
      return;
    }

    clearBtn.disabled = true;
    statusEl.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Subiendo flyer...';
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const slugHint = (byId('ev-modal-slug') as HTMLInputElement).value.trim() || 'evento-flyer';
      try {
        const uploaded = await apiRequest<{ imageUrl: string; sizeBytes: number }>('/uploads/olympiad-image', {
          method: 'POST',
          body: {
            base64Data: dataUrl,
            contentType: file.type,
            slugHint: `flyer-${slugHint}`,
          },
        });
        setEventModalFlyerState(
          uploaded.imageUrl,
          `<i class="bi bi-cloud-check-fill text-success me-1"></i>Subido a R2 (${Math.round(uploaded.sizeBytes / 1024)} KB).`
        );
      } catch (uploadErr) {
        // Fallback seguro en Turso si R2 no está configurado y la imagen es <= 1.4 MB DataURL
        if (dataUrl.length <= 1_400_000) {
          setEventModalFlyerState(
            dataUrl,
            `<i class="bi bi-database-check text-info me-1"></i>Flyer cargado (${Math.round(file.size / 1024)} KB, almacenamiento directo).`
          );
        } else {
          throw uploadErr;
        }
      }
    } catch (err) {
      fileInput.value = '';
      setEventModalFlyerState(urlInput.value || null);
      showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error subiendo flyer.', 'danger');
    } finally {
      clearBtn.disabled = false;
    }
  });
}

function openEventModal(existing?: CtfEvento): void {
  (byId('ev-modal-editing-slug') as HTMLInputElement).value = existing?.slug || '';
  (byId('ev-modal-nombre') as HTMLInputElement).value = existing?.nombre || '';
  (byId('ev-modal-slug') as HTMLInputElement).value = existing?.slug || '';
  (byId('ev-modal-slug') as HTMLInputElement).disabled = Boolean(existing);
  (byId('ev-modal-anio') as HTMLInputElement).value = String(existing?.anio ?? new Date().getFullYear());
  (byId('ev-modal-duracion') as HTMLInputElement).value = String(existing?.duracionMinutos ?? 80);
  (byId('ev-modal-estado') as HTMLSelectElement).value = existing?.estado || 'borrador';
  (byId('ev-modal-desc') as HTMLTextAreaElement).value = existing?.descripcion || '';
  (byId('ev-modal-habilitado') as HTMLInputElement).checked = existing?.habilitado ?? false;
  (byId('ev-modal-flyer-file') as HTMLInputElement).value = '';
  setEventModalFlyerState(existing?.flyerUrl ?? null);
  byId('admin-ctf-event-modal-title').textContent = existing ? 'Editar Olimpiada / Evento' : 'Nueva Olimpiada / Evento';
  openBootstrapModal(byId('admin-ctf-event-modal'));
}

let challengeDatasetReady = true;
let modalBinaryInput1: string | null = null;
let modalBinaryInput2: string | null = null;
const MAX_ADMIN_BINARY_FILE_BYTES = 1_200_000;

function isBinaryDatasetToken(raw: string): boolean {
  return raw.trim().startsWith('base64:');
}

function parseBinaryDatasetToken(token: string): { mime: string; base64: string } | null {
  const trimmed = token.trim();
  if (!trimmed.startsWith('base64:')) return null;
  const semi = trimmed.indexOf(';');
  if (semi <= 7) return null;
  return {
    mime: trimmed.slice(7, semi).trim() || 'application/octet-stream',
    base64: trimmed.slice(semi + 1).trim(),
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo binario'));
    reader.readAsDataURL(file);
  });
}

function updateDatasetSlotStats(
  textareaId: string,
  statsId: string,
  filenameId: string,
  binaryToken: string | null,
  emptyLabel = '0 filas',
  previewImgId?: string
): void {
  const statsEl = byId(statsId);
  const previewImg = previewImgId ? (byId(previewImgId) as HTMLImageElement) : null;
  if (binaryToken) {
    const parsed = parseBinaryDatasetToken(binaryToken);
    if (parsed) {
      const kb = Math.max(1, Math.round((parsed.base64.length * 3) / 4 / 1024));
      statsEl.textContent = `Archivo binario (${parsed.mime}, ~${kb} KB)`;
      if (previewImg) {
        if (parsed.mime.startsWith('image/')) {
          previewImg.src = `data:${parsed.mime};base64,${parsed.base64}`;
          previewImg.classList.remove('d-none');
        } else {
          previewImg.removeAttribute('src');
          previewImg.classList.add('d-none');
        }
      }
      return;
    }
  }
  if (previewImg) {
    previewImg.removeAttribute('src');
    previewImg.classList.add('d-none');
  }
  const txt = (byId(textareaId) as HTMLTextAreaElement).value;
  const filename = (byId(filenameId) as HTMLInputElement).value.trim();
  if (!txt.trim()) {
    statsEl.textContent = emptyLabel;
    return;
  }
  if (/\.(txt|json|md)$/i.test(filename)) {
    const lines = txt.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
    statsEl.textContent = `${lines} líneas • ${txt.length} caracteres`;
    return;
  }
  const parsed = parseDelimitedCsv(txt, { acceptSemicolon: true });
  const cols = parsed.rows[0]?.length ?? 0;
  statsEl.textContent = `${parsed.rows.length} filas × ${cols} col(s)`;
}

function applyDatasetSlotFromServer(
  rawContent: string,
  filename: string,
  textareaEl: HTMLTextAreaElement,
  filenameEl: HTMLInputElement,
  dlAnchor: HTMLAnchorElement,
  dlUrl: string,
  slot: 1 | 2 | 'expected'
): void {
  filenameEl.value = filename;
  if (isBinaryDatasetToken(rawContent)) {
    if (slot === 1) modalBinaryInput1 = rawContent;
    else if (slot === 2) modalBinaryInput2 = rawContent;
    textareaEl.value = `[ARCHIVO BINARIO CARGADO: ${filename} — descárgalo arriba o sube otro para reemplazarlo]`;
  } else {
    if (slot === 1) modalBinaryInput1 = null;
    else if (slot === 2) modalBinaryInput2 = null;
    textareaEl.value = rawContent;
  }
  if (rawContent.trim()) {
    dlAnchor.href = dlUrl;
    dlAnchor.classList.remove('d-none');
  } else {
    dlAnchor.classList.add('d-none');
  }
}

function syncChallengeModalModeFields(): void {
  const modo = (byId('ch-modal-modo') as HTMLSelectElement).value as CtfValidationMode;
  const isCsv = modo === 'dataset_csv';
  const isShort = modo === 'respuesta_corta';

  byId('ch-modal-flag-row').classList.toggle('d-none', isCsv);
  (byId('ch-modal-flag') as HTMLInputElement).required = !isCsv;
  byId('ch-modal-flag-label').textContent = isShort
    ? 'Respuesta Corta / Numérica Esperada *'
    : 'Flag Oficial (o Hash SHA-256) *';

  byId('ch-modal-flag-hash-wrap').classList.toggle('d-none', isCsv || isShort);
  byId('ch-modal-expected-col').classList.toggle('d-none', !isCsv);
  byId('ch-rule-tolerance-wrap').classList.toggle('d-none', !isShort);
}

function openChallengeModal(existing?: CtfDesafioAdmin): void {
  const superAdmin = isSuperAdmin();
  const ev = getSelectedEvento();
  const defaultMode: CtfValidationMode =
    existing?.modoValidacion ||
    (ev?.slug.includes('ia') ? 'dataset_csv' : 'flag');

  (byId('ch-modal-id') as HTMLInputElement).value = existing ? String(existing.id) : '';
  (byId('ch-modal-nombre') as HTMLInputElement).value = existing?.nombre || '';
  (byId('ch-modal-slug') as HTMLInputElement).value = existing?.slug || '';
  (byId('ch-modal-slug') as HTMLInputElement).disabled = Boolean(existing);
  (byId('ch-modal-tipo') as HTMLSelectElement).value = existing?.tipo || (defaultMode === 'dataset_csv' ? 'formato_ia' : 'web');
  (byId('ch-modal-puntaje') as HTMLInputElement).value = String(existing?.puntaje ?? 1);
  (byId('ch-modal-orden') as HTMLInputElement).value = String(existing?.orden ?? state.retos.length + 1);
  (byId('ch-modal-modo') as HTMLSelectElement).value = defaultMode;
  (byId('ch-modal-flag') as HTMLInputElement).value = existing?.flag || '';
  (byId('ch-modal-flag-alt') as HTMLInputElement).value = existing?.flagAlternativa || '';
  (byId('ch-modal-flag-hash') as HTMLInputElement).checked = existing?.flagEsHash ?? false;
  (byId('ch-modal-archivo') as HTMLInputElement).value = existing?.requiereArchivo || '';
  (byId('ch-modal-desc') as HTMLTextAreaElement).value = existing?.descripcion || '';
  (byId('ch-modal-pistas') as HTMLTextAreaElement).value = (existing?.pistas || []).join('\n');
  (byId('ch-modal-activo') as HTMLInputElement).checked = existing ? existing.activo : true;

  const r = existing?.validationRules || {};
  (byId('ch-rule-semicolon') as HTMLInputElement).checked = r.acceptSemicolon !== false;
  (byId('ch-rule-strict-order') as HTMLInputElement).checked = r.strictOrder !== false;
  (byId('ch-rule-accents') as HTMLInputElement).checked = r.ignoreAccents !== false;
  (byId('ch-rule-case') as HTMLInputElement).checked = r.caseSensitive === true;
  (byId('ch-rule-header') as HTMLSelectElement).value = r.hasHeader || 'auto';
  (byId('ch-rule-tolerance') as HTMLInputElement).value = String(r.numericTolerance ?? 0);

  const inCsvEl = byId('ch-modal-input-csv') as HTMLTextAreaElement;
  const in2CsvEl = byId('ch-modal-input2-csv') as HTMLTextAreaElement;
  const expCsvEl = byId('ch-modal-expected-csv') as HTMLTextAreaElement;
  const inFileNameEl = byId('ch-modal-input-filename') as HTMLInputElement;
  const in2FileNameEl = byId('ch-modal-input2-filename') as HTMLInputElement;
  const expFileNameEl = byId('ch-modal-expected-filename') as HTMLInputElement;
  const inDl = byId('ch-modal-input-dl') as HTMLAnchorElement;
  const in2Dl = byId('ch-modal-input2-dl') as HTMLAnchorElement;
  const expDl = byId('ch-modal-expected-dl') as HTMLAnchorElement;
  (byId('ch-modal-input-file') as HTMLInputElement).value = '';
  (byId('ch-modal-input2-file') as HTMLInputElement).value = '';
  (byId('ch-modal-expected-file') as HTMLInputElement).value = '';

  modalBinaryInput1 = null;
  modalBinaryInput2 = null;
  inCsvEl.value = '';
  in2CsvEl.value = '';
  expCsvEl.value = '';
  inFileNameEl.value = existing?.inputFilename || 'datos_entrada.csv';
  in2FileNameEl.value = existing?.input2Filename || '';
  expFileNameEl.value = existing?.expectedFilename || 'datos_esperados.csv';
  inDl.classList.add('d-none');
  in2Dl.classList.add('d-none');
  expDl.classList.add('d-none');
  updateDatasetSlotStats('ch-modal-input-csv', 'ch-modal-input-stats', 'ch-modal-input-filename', null, '0 filas', 'ch-modal-input-preview');
  updateDatasetSlotStats('ch-modal-input2-csv', 'ch-modal-input2-stats', 'ch-modal-input2-filename', null, 'Opcional (vacío)');
  updateDatasetSlotStats('ch-modal-expected-csv', 'ch-modal-expected-stats', 'ch-modal-expected-filename', null, '0 filas');
  syncChallengeModalModeFields();

  const solWrap = byId('ch-modal-solucion-wrap');
  solWrap.classList.toggle('d-none', !superAdmin);
  if (superAdmin) {
    (byId('ch-modal-solucion') as HTMLTextAreaElement).value = existing?.solucionAdmin || '';
  }

  byId('admin-ctf-challenge-modal-title').textContent = existing ? 'Editar Ejercicio / Reto' : 'Nuevo Ejercicio / Reto';
  openBootstrapModal(byId('admin-ctf-challenge-modal'));

  challengeDatasetReady = true;
  if (existing && ev && (existing.hasInputDataset || existing.hasInput2Dataset || existing.modoValidacion === 'dataset_csv')) {
    challengeDatasetReady = false;
    byId('ch-modal-input-stats').textContent = 'Cargando archivo desde Turso...';
    byId('ch-modal-input2-stats').textContent = 'Verificando archivo #2...';
    byId('ch-modal-expected-stats').textContent = 'Cargando CSV desde Turso...';
    void apiRequest<CtfDesafioDatasetAdminPayload>(
      `/competencias/${encodeURIComponent(ev.slug)}/retos/${existing.id}/dataset`
    )
      .then((ds) => {
        if ((byId('ch-modal-id') as HTMLInputElement).value !== String(existing.id)) return;
        const baseDsUrl = `/olimpiadas/api/competencias/${encodeURIComponent(ev.slug)}/retos/${existing.id}/dataset`;
        applyDatasetSlotFromServer(ds.inputCsv, ds.inputFilename, inCsvEl, inFileNameEl, inDl, `${baseDsUrl}/input?download=1`, 1);
        applyDatasetSlotFromServer(ds.input2Csv, ds.input2Filename, in2CsvEl, in2FileNameEl, in2Dl, `${baseDsUrl}/input2?download=1`, 2);
        applyDatasetSlotFromServer(ds.expectedCsv, ds.expectedFilename, expCsvEl, expFileNameEl, expDl, `${baseDsUrl}/expected?download=1`, 'expected');

        updateDatasetSlotStats('ch-modal-input-csv', 'ch-modal-input-stats', 'ch-modal-input-filename', modalBinaryInput1, '0 filas', 'ch-modal-input-preview');
        updateDatasetSlotStats('ch-modal-input2-csv', 'ch-modal-input2-stats', 'ch-modal-input2-filename', modalBinaryInput2, 'Opcional (vacío)');
        updateDatasetSlotStats('ch-modal-expected-csv', 'ch-modal-expected-stats', 'ch-modal-expected-filename', null, '0 filas');
        challengeDatasetReady = true;
      })
      .catch(() => {
        challengeDatasetReady = true;
        updateDatasetSlotStats('ch-modal-input-csv', 'ch-modal-input-stats', 'ch-modal-input-filename', modalBinaryInput1, '0 filas', 'ch-modal-input-preview');
        updateDatasetSlotStats('ch-modal-input2-csv', 'ch-modal-input2-stats', 'ch-modal-input2-filename', modalBinaryInput2, 'Opcional (vacío)');
        updateDatasetSlotStats('ch-modal-expected-csv', 'ch-modal-expected-stats', 'ch-modal-expected-filename', null, '0 filas');
      });
  }
}

let lastAutoPodiumKey = '';

function launchAdminConfetti(): void {
  const colors = ['#facc15', '#22d3ee', '#4ade80', '#f472b6', '#ffffff'];
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;';
  for (let i = 0; i < 45; i++) {
    const piece = document.createElement('span');
    const left = Math.random() * 100;
    const delay = Math.random() * 0.6;
    const dur = 1.6 + Math.random() * 1.4;
    const color = colors[i % colors.length]!;
    piece.style.cssText = `position:absolute;top:-12px;left:${left}%;width:9px;height:14px;background:${color};opacity:0.9;border-radius:2px;transition:transform ${dur}s ease-in ${delay}s, opacity ${dur}s ease-in ${delay}s;`;
    container.appendChild(piece);
    window.requestAnimationFrame(() => {
      piece.style.transform = `translateY(105vh) rotate(${Math.round(360 + Math.random() * 540)}deg)`;
      piece.style.opacity = '0';
    });
  }
  document.body.appendChild(container);
  window.setTimeout(() => container.remove(), 3500);
}

function showAdminPodiumModal(force = false): void {
  const ev = getSelectedEvento();
  if (!ev) return;
  const completedTeams = state.ranking.filter((t) => t.completado);
  const rem = computeGlobalRemainingSeconds(ev);
  const timeExpired = (ev.iniciado && rem <= 0) || ev.estado === 'finalizado';

  if (!force) {
    const doneEnough = completedTeams.length >= 3 || (timeExpired && state.ranking.length > 0);
    if (!doneEnough) return;
    const autoKey = `${ev.slug}:${ev.tiempoInicioGlobal || ''}:${completedTeams.length}:${timeExpired ? 'end' : 'run'}`;
    if (lastAutoPodiumKey === autoKey) return;
    lastAutoPodiumKey = autoKey;
  }

  const titleEl = document.getElementById('admin-ctf-podium-title');
  const bodyEl = document.getElementById('admin-ctf-podium-body');
  if (!titleEl || !bodyEl) return;

  if (state.ranking.length === 0) {
    titleEl.textContent = '📊 Resultados del Evento';
    bodyEl.innerHTML = '<div class="alert alert-secondary mb-0">No hay equipos registrados aún para mostrar resultados.</div>';
    openBootstrapModal(byId('admin-ctf-podium-modal'));
    return;
  }

  const top3 = completedTeams.length > 0 ? completedTeams.slice(0, 3) : state.ranking.slice(0, 3);
  const hasAnyScore = state.ranking.some((t) => t.puntuacionTotal > 0);
  const top1 = state.ranking[0]!;
  const tiedFirst = state.ranking.filter(
    (t) =>
      t.puntuacionTotal > 0 &&
      t.puntuacionTotal === top1.puntuacionTotal &&
      t.tiempoAcumulado === top1.tiempoAcumulado &&
      t.completado === top1.completado
  );

  if (timeExpired && !hasAnyScore) {
    titleEl.textContent = '⏰ Tiempo Agotado — Sin Puntuación';
    bodyEl.innerHTML = `
      <div class="text-center py-3">
        <i class="bi bi-hourglass-bottom text-warning d-block mb-3" style="font-size: 3rem;"></i>
        <h3 class="h5 fw-bold text-warning">Ningún equipo logró capturar banderas</h3>
        <p class="small text-muted mb-0">El tiempo reglamentario finalizó con 0 puntos registrados en todos los equipos.</p>
      </div>
    `;
  } else if (tiedFirst.length > 1 && completedTeams.length === 0) {
    titleEl.textContent = '🤝 Empate Exacto en la Cima';
    bodyEl.innerHTML = `
      <div class="text-center mb-3">
        <h3 class="h5 fw-bold text-info">Empate en Puntos y Tiempo Acumulado</h3>
        <p class="small text-muted">Los siguientes equipos comparten exactamente ${top1.puntuacionTotal} pts en ${formatClockOrEmpty(top1.tiempoAcumulado)}:</p>
      </div>
      <div class="list-group">
        ${tiedFirst
          .map(
            (t) => `<div class="list-group-item bg-black text-light border-info d-flex justify-content-between align-items-center">
                      <span class="fw-bold">${esc(t.nombreEquipo)}</span>
                      <span class="badge bg-info text-dark">${t.puntuacionTotal} pts • ${formatClockOrEmpty(t.tiempoAcumulado)}</span>
                    </div>`
          )
          .join('')}
      </div>
    `;
  } else if (completedTeams.length === 0) {
    titleEl.textContent = '🏅 Ganador por Puntuación y Tiempo';
    bodyEl.innerHTML = `
      <div class="text-center py-2">
        <div class="fs-1 mb-2">🥇</div>
        <h3 class="h4 fw-bold text-warning mb-1">${esc(top1.nombreEquipo)}</h3>
        <div class="text-info fw-semibold mb-3">${top1.puntuacionTotal} puntos • ${top1.desafiosCompletados} banderas • Tiempo ${formatClockOrEmpty(top1.tiempoAcumulado)}</div>
        <div class="small text-muted">${(top1.miembros || []).map((m) => esc(m.nombre)).join(', ')}</div>
      </div>
    `;
    launchAdminConfetti();
  } else {
    const labels = ['🥇 ORO (1° Lugar)', '🥈 PLATA (2° Lugar)', '🥉 BRONCE (3° Lugar)'];
    const borders = ['border-warning', 'border-light', 'border-info'];
    titleEl.textContent = '🏆 Podio Oficial de Ganadores CTF';
    bodyEl.innerHTML = `
      <div class="row g-3">
        ${top3
          .map(
            (t, idx) => `
              <div class="col-md-4">
                <div class="p-3 rounded bg-black border ${borders[idx] || 'border-secondary'} h-100 text-center">
                  <div class="small fw-bold text-warning mb-1">${labels[idx] || `${idx + 1}° Lugar`}</div>
                  <div class="h6 fw-bold text-light mb-1">${esc(t.nombreEquipo)}</div>
                  <div class="small text-success fw-bold">${t.puntuacionTotal} pts • ${t.desafiosCompletados} 🚩</div>
                  <div class="small text-info font-monospace">${formatClockOrEmpty(t.tiempoAcumulado)}</div>
                </div>
              </div>
            `
          )
          .join('')}
      </div>
    `;
    launchAdminConfetti();
  }

  openBootstrapModal(byId('admin-ctf-podium-modal'));
}

async function deleteAdminTeam(evSlug: string, teamId: number, teamName: string): Promise<void> {
  if (
    !window.confirm(
      `¿Eliminar permanentemente al equipo "${teamName}"? Se borrarán también sus participantes, respuestas e intentos para permitir nuevas pruebas.`
    )
  ) {
    return;
  }
  try {
    await apiRequest(`/competencias/${encodeURIComponent(evSlug)}/equipos/${teamId}`, {
      method: 'DELETE',
    });
    await loadSelectedEventDetails();
    showAlert('admin-ctf-alert', `Equipo "${teamName}" eliminado correctamente.`, 'success');
  } catch (err) {
    showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error eliminando equipo', 'danger');
  }
}

function bindDeleteTeamButtons(container: HTMLElement, evSlug: string): void {
  container.querySelectorAll<HTMLButtonElement>('.js-del-team').forEach((b) => {
    b.addEventListener('click', () => {
      const id = Number(b.dataset.id);
      const teamName = b.dataset.name || `#${id}`;
      void deleteAdminTeam(evSlug, id, teamName);
    });
  });
}

function renderRankingAdmin(): void {
  const tbody = byId('admin-ctf-ranking-tbody');
  const readOnly = !canEditConfig();
  if (state.ranking.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-3">Sin equipos registrados aún.</td></tr>`;
    return;
  }
  tbody.innerHTML = state.ranking
    .map((eq, idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}°`;
      const tStr = formatClockOrEmpty(eq.tiempoAcumulado);
      const statusMeta = getCtfTeamStatusMeta(eq);
      const rowTier = eq.puntuacionTotal > 0 && idx < 3 ? (idx === 0 ? 'table-warning' : '') : '';
      return `
        <tr class="${rowTier}">
          <td class="fw-bold">${medal}</td>
          <td>
            <div class="fw-bold">${esc(eq.nombreEquipo)} <span class="badge bg-secondary font-monospace ms-1">${esc(eq.codigoEquipo)}</span></div>
            <div class="small text-muted">${(eq.miembros || []).map((m) => esc(m.nombre)).join(', ')}</div>
          </td>
          <td class="fw-bold text-success">${eq.puntuacionTotal}</td>
          <td>${eq.desafiosCompletados}</td>
          <td class="font-monospace small">${tStr}</td>
          <td>
            <span class="badge text-bg-${statusMeta.variant}">${statusMeta.label}</span>
            ${statusMeta.isLate ? '<span class="badge bg-warning text-dark ms-1">TARDÍO</span>' : ''}
          </td>
          <td>${renderCtfDeployButton(eq)}</td>
          <td class="text-end">
            <button type="button" class="btn btn-xs btn-outline-danger js-del-team" data-id="${eq.id}" data-name="${esc(eq.nombreEquipo)}" ${readOnly ? 'disabled' : ''}>
              <i class="bi bi-trash me-1"></i>Eliminar
            </button>
          </td>
        </tr>
      `;
    })
    .join('');

  const ev = getSelectedEvento();
  if (ev) bindDeleteTeamButtons(tbody, ev.slug);
}

function syncBulkSelectionControls(): void {
  const readOnly = !canEditConfig();
  const total = state.retos.length;
  const count = state.selectedChallengeIds.size;

  byId('admin-retos-selected-count').textContent = String(count);

  const masterCb = byId('admin-retos-select-all') as HTMLInputElement;
  masterCb.checked = total > 0 && count === total;
  masterCb.indeterminate = count > 0 && count < total;
  masterCb.disabled = readOnly || total === 0;

  (byId('btn-retos-select-all') as HTMLButtonElement).disabled = readOnly || total === 0;
  (byId('btn-retos-clear-sel') as HTMLButtonElement).disabled = readOnly || count === 0;
  (byId('btn-retos-bulk-activate') as HTMLButtonElement).disabled = readOnly || count === 0;
  (byId('btn-retos-bulk-deactivate') as HTMLButtonElement).disabled = readOnly || count === 0;
}

function renderChallengesAdmin(): void {
  const tbody = byId('admin-ctf-retos-tbody');
  const readOnly = !canEditConfig();

  const validIds = new Set(state.retos.map((r) => r.id));
  for (const id of Array.from(state.selectedChallengeIds)) {
    if (!validIds.has(id)) state.selectedChallengeIds.delete(id);
  }
  const activeCount = state.retos.filter((r) => r.activo).length;
  byId('admin-retos-summary').textContent = `${activeCount} activos / ${state.retos.length} total`;

  if (state.retos.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-3">Sin desafíos en este evento.</td></tr>`;
    syncBulkSelectionControls();
    return;
  }
  tbody.innerHTML = state.retos
    .map((r) => {
      const dualTag = r.hasInput2Dataset ? '+2do' : '';
      return `
      <tr>
        <td>
          <input type="checkbox" class="form-check-input js-select-reto" data-id="${r.id}"
            ${state.selectedChallengeIds.has(r.id) ? 'checked' : ''} ${readOnly ? 'disabled' : ''}
            aria-label="Seleccionar ${esc(r.nombre)}">
        </td>
        <td>${r.orden}</td>
        <td>
          <div class="fw-bold">${esc(r.nombre)}</div>
          <div class="small text-muted font-monospace">${esc(r.slug)} • ${esc(r.tipo)}</div>
        </td>
        <td>${r.puntaje} pt</td>
        <td class="font-monospace small text-break">${
          r.modoValidacion === 'dataset_csv'
            ? `<span class="badge bg-info text-dark">📊 CSV IA</span> <span class="text-muted">(${r.inputRowCount ?? 0}${dualTag} in → ${r.expectedRowCount ?? 0} esp)</span>`
            : r.modoValidacion === 'respuesta_corta'
              ? `<span class="badge bg-warning text-dark">🔢 Resp. Corta</span> ${esc(r.flag)}${r.hasInputDataset ? ` <span class="text-muted">(${r.inputRowCount ?? 0}${dualTag} in)</span>` : ''}`
              : `${r.flagEsHash ? '<span class="badge bg-info text-dark">SHA-256</span> ' : ''}${esc(r.flag)}`
        }</td>
        <td>
          <button type="button" class="btn btn-xs ${r.activo ? 'btn-success' : 'btn-outline-secondary'} js-toggle-reto-activo"
            data-id="${r.id}" ${readOnly ? 'disabled' : ''}>
            ${r.activo ? 'Activo' : 'Inactivo'}
          </button>
        </td>
        <td class="text-end">
          <button type="button" class="btn btn-xs btn-outline-primary js-edit-reto" data-id="${r.id}" ${readOnly ? 'disabled' : ''}>
            <i class="bi bi-pencil"></i>
          </button>
          <button type="button" class="btn btn-xs btn-outline-danger js-del-reto" data-id="${r.id}" ${readOnly ? 'disabled' : ''}>
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
    })
    .join('');

  syncBulkSelectionControls();

  tbody.querySelectorAll<HTMLInputElement>('.js-select-reto').forEach((cb) => {
    cb.addEventListener('change', () => {
      const id = Number(cb.dataset.id);
      if (cb.checked) state.selectedChallengeIds.add(id);
      else state.selectedChallengeIds.delete(id);
      syncBulkSelectionControls();
    });
  });

  const ev = getSelectedEvento();
  tbody.querySelectorAll<HTMLButtonElement>('.js-toggle-reto-activo').forEach((b) => {
    b.addEventListener('click', async () => {
      if (!ev) return;
      const id = Number(b.dataset.id);
      const reto = state.retos.find((x) => x.id === id);
      if (!reto) return;
      await apiRequest(`/competencias/${encodeURIComponent(ev.slug)}/retos/${id}`, {
        method: 'PATCH',
        body: { activo: !reto.activo },
      });
      await loadSelectedEventDetails();
    });
  });

  tbody.querySelectorAll<HTMLButtonElement>('.js-edit-reto').forEach((b) => {
    b.addEventListener('click', () => {
      const reto = state.retos.find((x) => x.id === Number(b.dataset.id));
      if (reto) openChallengeModal(reto);
    });
  });

  tbody.querySelectorAll<HTMLButtonElement>('.js-del-reto').forEach((b) => {
    b.addEventListener('click', async () => {
      if (!ev) return;
      if (!window.confirm('¿Eliminar este desafío permanentemente?')) return;
      await apiRequest(`/competencias/${encodeURIComponent(ev.slug)}/retos/${b.dataset.id}`, {
        method: 'DELETE',
      });
      await loadSelectedEventDetails();
    });
  });
}

function renderTeamsAdmin(): void {
  const tbody = byId('admin-ctf-equipos-tbody');
  const readOnly = !canEditConfig();
  if (state.ranking.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-3">Sin equipos registrados.</td></tr>`;
    return;
  }
  tbody.innerHTML = state.ranking
    .map(
      (eq) => `
      <tr>
        <td>
          <div class="fw-bold">${esc(eq.nombreEquipo)}</div>
          <div class="small text-muted">${(eq.miembros || []).map((m) => esc(m.nombre)).join(', ')}</div>
        </td>
        <td class="font-monospace">${esc(eq.codigoEquipo)}</td>
        <td>
          <input type="url" class="form-control form-control-sm js-admin-deploy-input" data-id="${eq.id}"
            value="${esc(eq.deploymentUrl || '')}" placeholder="https://..." ${readOnly ? 'disabled' : ''}>
        </td>
        <td>${renderCtfDeployButton(eq)}</td>
        <td class="text-end">
          <button type="button" class="btn btn-xs btn-outline-success js-save-team-deploy" data-id="${eq.id}" ${readOnly ? 'disabled' : ''}>
            Guardar URL
          </button>
          <button type="button" class="btn btn-xs btn-outline-danger js-del-team" data-id="${eq.id}" data-name="${esc(eq.nombreEquipo)}" ${readOnly ? 'disabled' : ''}>
            <i class="bi bi-trash me-1"></i>Eliminar
          </button>
        </td>
      </tr>
    `
    )
    .join('');

  const ev = getSelectedEvento();
  tbody.querySelectorAll<HTMLButtonElement>('.js-save-team-deploy').forEach((b) => {
    b.addEventListener('click', async () => {
      if (!ev) return;
      const id = Number(b.dataset.id);
      const input = tbody.querySelector<HTMLInputElement>(`.js-admin-deploy-input[data-id="${id}"]`)!;
      try {
        await apiRequest(`/competencias/${encodeURIComponent(ev.slug)}/equipos/${id}`, {
          method: 'PATCH',
          body: { deploymentUrl: input.value.trim() },
        });
        showAlert('admin-ctf-alert', 'URL de despliegue guardada.', 'success');
        await loadSelectedEventDetails();
      } catch (err) {
        showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error guardando URL', 'danger');
      }
    });
  });

  if (ev) bindDeleteTeamButtons(tbody, ev.slug);
}

function renderAttemptsAdmin(): void {
  const tbody = byId('admin-ctf-intentos-tbody');
  if (state.intentos.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-3">Sin intentos registrados aún.</td></tr>`;
    return;
  }
  tbody.innerHTML = state.intentos
    .map(
      (i) => `
      <tr>
        <td class="small">${esc(i.createdAt)}</td>
        <td>${esc(i.nombreEquipo || '')}</td>
        <td class="small">${esc(i.desafioNombre || i.desafioSlug || '')}</td>
        <td class="font-monospace small text-break">${esc(i.flagIntentada)}</td>
        <td>
          ${i.exitoso ? '<span class="badge text-bg-success">Válida</span>' : '<span class="badge text-bg-danger">Incorrecta</span>'}
          <div class="small text-muted font-monospace">${esc(i.ip)}</div>
        </td>
      </tr>
    `
    )
    .join('');
}

function getSolutionsBackupEndpointForSelectedEvent(): string {
  const ev = getSelectedEvento();
  return ev
    ? `/competencias/admin/solutions-backup?evento=${encodeURIComponent(ev.slug)}`
    : '/competencias/admin/solutions-backup';
}

function getFilteredBackupEntries(backup: CtfSolutionsBackupPayload): CtfSolutionsBackupPayload['entries'] {
  const ev = getSelectedEvento();
  if (!ev) return backup.entries;
  return backup.entries.filter((entry) => entry.eventoSlug.toLowerCase() === ev.slug.toLowerCase());
}

function renderSuperAdminVault(): void {
  if (!isSuperAdmin()) return;
  const container = byId('admin-ctf-boveda-content');
  const ev = getSelectedEvento();
  if (!state.backupData) {
    container.innerHTML = `<div class="text-muted small">Pulsa «Descifrar desde R2» para inspeccionar las soluciones privadas de <strong>${esc(ev?.nombre || 'este evento')}</strong>.</div>`;
    return;
  }

  const { source, backup } = state.backupData;
  const visibleEntries = getFilteredBackupEntries(backup);
  container.innerHTML = `
    <div class="alert alert-info small mb-3">
      <strong>Evento filtrado:</strong> <code>${esc(ev?.slug || 'todos')}</code> (${visibleEntries.length} desafío(s)) •
      <strong>Origen actual:</strong> ${source === 'r2_encrypted' ? '☁️ Cloudflare R2 (descifrado con AES-256-GCM)' : '🗄️ Turso en vivo (aún sin respaldo en R2 para este evento)'} •
      <strong>Última actualización:</strong> ${esc(backup.updatedAt)} por <code>${esc(backup.updatedBy)}</code>
    </div>
    ${
      visibleEntries.length === 0
        ? `<div class="text-muted small py-3 text-center">No hay soluciones registradas para <code>${esc(ev?.slug || '')}</code> todavía.</div>`
        : `<div class="table-responsive">
             <table class="table table-sm align-middle">
               <thead>
                 <tr>
                   <th>Evento</th>
                   <th>Desafío</th>
                   <th>Flag Oficial / Hash</th>
                   <th>Guía / Solución Privada</th>
                 </tr>
               </thead>
               <tbody>
                 ${visibleEntries
                   .map(
                     (entry) => `
                     <tr>
                       <td class="small font-monospace">${esc(entry.eventoSlug)}</td>
                       <td class="fw-semibold small">${esc(entry.desafioNombre)}</td>
                       <td class="font-monospace small text-break">${esc(entry.flag)}${entry.flagAlternativa ? `<br><span class="text-muted">Alt: ${esc(entry.flagAlternativa)}</span>` : ''}</td>
                       <td class="small">${esc(entry.solucionAdmin)}</td>
                     </tr>
                   `
                   )
                   .join('')}
               </tbody>
             </table>
           </div>`
    }
  `;
}

async function loadSelectedEventDetails(): Promise<void> {
  const ev = getSelectedEvento();
  if (!ev || !state.user) return;
  try {
    const [rankRes, retosRes, intentosRes] = await Promise.all([
      apiRequest<{ ranking: CtfEquipo[]; hackathonActivo: boolean; globalProgress: { maxDesafiosEquipo: number } }>(
        `/competencias/${encodeURIComponent(ev.slug)}/ranking`
      ),
      apiRequest<{ retos: CtfDesafioAdmin[] }>(`/competencias/${encodeURIComponent(ev.slug)}/admin/retos`),
      apiRequest<{ intentos: CtfIntentoFlag[] }>(`/competencias/${encodeURIComponent(ev.slug)}/intentos`),
    ]);
    state.ranking = rankRes.ranking;
    state.retos = retosRes.retos;
    state.intentos = intentosRes.intentos;

    renderRankingAdmin();
    renderChallengesAdmin();
    renderTeamsAdmin();
    renderAttemptsAdmin();
    showAdminPodiumModal(false);

    if (state.auditorioAudioOn && rankRes.hackathonActivo) {
      iaAvatar.setContext({
        eventoActivo: true,
        equipoNombre: rankRes.ranking[0]?.nombreEquipo || null,
        banderasEquipo: rankRes.globalProgress.maxDesafiosEquipo,
        manifest: ev.audiosManifest,
      });
      iaAvatar.checkGlobalAuditorioMilestones(
        rankRes.globalProgress.maxDesafiosEquipo,
        rankRes.ranking[0]?.nombreEquipo
      );
    }
  } catch (err) {
    showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error cargando evento', 'danger');
  }
}

async function loadAllEvents(): Promise<void> {
  const res = await apiRequest<{ eventos: CtfEvento[] }>('/competencias?scope=all');
  state.eventos = res.eventos;
  const routeTarget = getAdminCompRouteContext();
  adminRouteIsShortRoot = routeTarget.isShortRoot;
  if (routeTarget.slug && state.eventos.some((e) => e.slug === routeTarget.slug)) {
    adminRouteHasExplicitSlug = true;
    state.selectedSlug = routeTarget.slug;
  } else if (!state.selectedSlug || !state.eventos.some((e) => e.slug === state.selectedSlug)) {
    state.selectedSlug =
      state.eventos.find((e) => e.slug === 'olimpiada-ia-2026')?.slug ||
      state.eventos.find((e) => e.anio === 2026)?.slug ||
      state.eventos[0]?.slug ||
      null;
  }
  renderEventsBarAndTable();
  await loadSelectedEventDetails();
}

function loadVaultDataInBackground(): void {
  if (!isSuperAdmin()) return;
  const ev = getSelectedEvento();
  const targetSlug = ev?.slug || '';
  if (!state.backupData) {
    const box = document.getElementById('admin-ctf-boveda-content');
    if (box) {
      box.innerHTML = `<div class="small text-muted py-2"><span class="spinner-border spinner-border-sm me-2"></span>Cargando soluciones de <code>${esc(targetSlug || 'evento')}</code>...</div>`;
    }
  }
  void apiRequest<{ source: string; backup: CtfSolutionsBackupPayload }>(
    getSolutionsBackupEndpointForSelectedEvent()
  )
    .then((res) => {
      if ((getSelectedEvento()?.slug || '') !== targetSlug) return;
      state.backupData = res;
      renderSuperAdminVault();
    })
    .catch((err) => {
      showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error leyendo bóveda', 'danger');
    });
}

function switchAdminTab(tab: AdminCompSection, opts?: { updateHistory?: boolean }): void {
  const resolvedTab: AdminCompSection = tab === 'boveda' && !isSuperAdmin() ? 'ranking' : tab;
  state.activeTab = resolvedTab;
  const panes = ['ranking', 'retos', 'equipos', 'intentos', 'boveda'] as const;
  for (const p of panes) {
    byId(`admin-pane-${p}`).classList.toggle('d-none', p !== resolvedTab);
    byId(`btn-tab-${p}`).className =
      p === resolvedTab
        ? `btn btn-sm btn-uptpc ${p === 'boveda' && !isSuperAdmin() ? 'd-none' : ''}`
        : `btn btn-sm btn-outline-uptpc ${p === 'boveda' && !isSuperAdmin() ? 'd-none' : ''}`;
  }
  if (resolvedTab === 'boveda') {
    loadVaultDataInBackground();
  }
  if (opts?.updateHistory !== false && state.user) {
    pushAdminCompHistory(resolvedTab, state.selectedSlug);
  }
}

async function initAdminCompetencias(): Promise<void> {
  mountInstitutionalChrome('admin');
  initPasswordToggles();

  byId('admin-ctf-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('admin-ctf-alert');
    const username = (byId('admin-login-user') as HTMLInputElement).value.trim();
    const password = (byId('admin-login-pass') as HTMLInputElement).value;
    try {
      const res = await apiRequest<{ user: CoreAuthUser }>('/auth/login', {
        method: 'POST',
        body: { username, password },
      });
      state.user = res.user;
      applyAuthViews();
      await loadAllEvents();
      switchAdminTab(getAdminCompRouteContext().tab, { updateHistory: false });
    } catch (err) {
      showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Credenciales inválidas', 'danger');
    }
  });

  byId('admin-ctf-logout-btn').addEventListener('click', async () => {
    await apiRequest('/auth/logout', { method: 'POST' });
    state.user = null;
    stopAdminTimers();
    applyAuthViews();
  });

  byId('btn-new-ctf-event').addEventListener('click', () => openEventModal());
  byId('btn-new-ctf-challenge').addEventListener('click', () => openChallengeModal());
  bindEventModalFlyerControl();

  byId('admin-ctf-event-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editingSlug = (byId('ev-modal-editing-slug') as HTMLInputElement).value.trim();
    const payload = {
      nombre: (byId('ev-modal-nombre') as HTMLInputElement).value.trim(),
      slug: (byId('ev-modal-slug') as HTMLInputElement).value.trim(),
      anio: Number((byId('ev-modal-anio') as HTMLInputElement).value),
      duracionMinutos: Number((byId('ev-modal-duracion') as HTMLInputElement).value),
      estado: (byId('ev-modal-estado') as HTMLSelectElement).value,
      descripcion: (byId('ev-modal-desc') as HTMLTextAreaElement).value.trim(),
      flyerUrl: (byId('ev-modal-flyer-url') as HTMLInputElement).value.trim() || null,
      habilitado: (byId('ev-modal-habilitado') as HTMLInputElement).checked,
    };
    try {
      if (editingSlug) {
        await apiRequest(`/competencias/${encodeURIComponent(editingSlug)}`, { method: 'PATCH', body: payload });
      } else {
        const res = await apiRequest<{ evento: CtfEvento }>('/competencias', { method: 'POST', body: payload });
        state.selectedSlug = res.evento.slug;
        state.selectedChallengeIds.clear();
      }
      hideBootstrapModal(byId('admin-ctf-event-modal'));
      await loadAllEvents();
      showAlert('admin-ctf-alert', 'Evento CTF guardado.', 'success');
    } catch (err) {
      showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error guardando evento', 'danger');
    }
  });

  const applyBulkSelection = (selectAll: boolean) => {
    if (selectAll) {
      for (const r of state.retos) state.selectedChallengeIds.add(r.id);
    } else {
      state.selectedChallengeIds.clear();
    }
    byId('admin-ctf-retos-tbody')
      .querySelectorAll<HTMLInputElement>('.js-select-reto')
      .forEach((cb) => {
        cb.checked = selectAll;
      });
    syncBulkSelectionControls();
  };

  const runBulkChallengeStatusUpdate = async (activo: boolean) => {
    const ev = getSelectedEvento();
    if (!ev || !canEditConfig()) return;
    const ids = Array.from(state.selectedChallengeIds);
    if (ids.length === 0) return;
    try {
      const res = await apiRequest<{ updatedCount: number; activo: boolean }>(
        `/competencias/${encodeURIComponent(ev.slug)}/retos/estado-masivo`,
        { method: 'POST', body: { ids, activo } }
      );
      await loadSelectedEventDetails();
      showAlert(
        'admin-ctf-alert',
        `${activo ? 'Activados' : 'Desactivados'} ${res.updatedCount} ejercicio(s) seleccionados.`,
        'success'
      );
    } catch (err) {
      showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error en actualización masiva', 'danger');
    }
  };

  (byId('admin-retos-select-all') as HTMLInputElement).addEventListener('change', (e) => {
    applyBulkSelection((e.currentTarget as HTMLInputElement).checked);
  });
  byId('btn-retos-select-all').addEventListener('click', () => applyBulkSelection(true));
  byId('btn-retos-clear-sel').addEventListener('click', () => applyBulkSelection(false));
  byId('btn-retos-bulk-activate').addEventListener('click', () => void runBulkChallengeStatusUpdate(true));
  byId('btn-retos-bulk-deactivate').addEventListener('click', () => void runBulkChallengeStatusUpdate(false));

  byId('ch-modal-modo').addEventListener('change', syncChallengeModalModeFields);
  byId('ch-modal-input-csv').addEventListener('input', () => {
    modalBinaryInput1 = null;
    updateDatasetSlotStats('ch-modal-input-csv', 'ch-modal-input-stats', 'ch-modal-input-filename', null, '0 filas', 'ch-modal-input-preview');
  });
  byId('ch-modal-input2-csv').addEventListener('input', () => {
    modalBinaryInput2 = null;
    updateDatasetSlotStats('ch-modal-input2-csv', 'ch-modal-input2-stats', 'ch-modal-input2-filename', null, 'Opcional (vacío)');
  });
  byId('ch-modal-expected-csv').addEventListener('input', () => {
    updateDatasetSlotStats('ch-modal-expected-csv', 'ch-modal-expected-stats', 'ch-modal-expected-filename', null, '0 filas');
  });

  const bindAdminDatasetUpload = (
    fileInputId: string,
    filenameInputId: string,
    textareaId: string,
    statsId: string,
    slot: 1 | 2 | 'expected',
    previewImgId?: string
  ) => {
    byId(fileInputId).addEventListener('change', async () => {
      const input = byId(fileInputId) as HTMLInputElement;
      const file = input.files?.[0];
      if (!file) return;
      const isBinary =
        /\.(png|jpe?g|webp|pdf)$/i.test(file.name) ||
        (!file.type.startsWith('text/') && !/\.(csv|txt|json|md)$/i.test(file.name));

      if (isBinary && slot !== 'expected') {
        if (file.size > MAX_ADMIN_BINARY_FILE_BYTES) {
          showAlert('admin-ctf-alert', 'El archivo binario supera 1.2 MB (límite permitido).', 'warning');
          input.value = '';
          return;
        }
        const dataUrl = await readFileAsDataUrl(file);
        const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
        if (!match) {
          showAlert('admin-ctf-alert', 'No se pudo codificar el archivo binario.', 'danger');
          return;
        }
        const token = `base64:${match[1]};${match[2]}`;
        if (slot === 1) modalBinaryInput1 = token;
        else modalBinaryInput2 = token;
        (byId(filenameInputId) as HTMLInputElement).value = file.name;
        (byId(textareaId) as HTMLTextAreaElement).value =
          `[ARCHIVO BINARIO CARGADO: ${file.name} (${match[1]})]`;
        updateDatasetSlotStats(textareaId, statsId, filenameInputId, token, '0 filas', previewImgId);
        return;
      }

      if (slot === 1) modalBinaryInput1 = null;
      else if (slot === 2) modalBinaryInput2 = null;
      (byId(filenameInputId) as HTMLInputElement).value = file.name;
      (byId(textareaId) as HTMLTextAreaElement).value = await file.text();
      updateDatasetSlotStats(
        textareaId,
        statsId,
        filenameInputId,
        null,
        slot === 2 ? 'Opcional (vacío)' : '0 filas',
        previewImgId
      );
    });
  };
  bindAdminDatasetUpload('ch-modal-input-file', 'ch-modal-input-filename', 'ch-modal-input-csv', 'ch-modal-input-stats', 1, 'ch-modal-input-preview');
  bindAdminDatasetUpload('ch-modal-input2-file', 'ch-modal-input2-filename', 'ch-modal-input2-csv', 'ch-modal-input2-stats', 2);
  bindAdminDatasetUpload('ch-modal-expected-file', 'ch-modal-expected-filename', 'ch-modal-expected-csv', 'ch-modal-expected-stats', 'expected');

  byId('admin-ctf-challenge-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ev = getSelectedEvento();
    if (!ev) return;
    if (!challengeDatasetReady) {
      showAlert('admin-ctf-alert', 'Espera un momento mientras terminan de cargar los archivos del ejercicio.', 'warning');
      return;
    }
    const chId = (byId('ch-modal-id') as HTMLInputElement).value.trim();
    const modoValidacion = (byId('ch-modal-modo') as HTMLSelectElement).value as CtfValidationMode;
    const pistas = (byId('ch-modal-pistas') as HTMLTextAreaElement).value
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Record<string, unknown> = {
      nombre: (byId('ch-modal-nombre') as HTMLInputElement).value.trim(),
      slug: (byId('ch-modal-slug') as HTMLInputElement).value.trim(),
      tipo: (byId('ch-modal-tipo') as HTMLSelectElement).value,
      modoValidacion,
      puntaje: Number((byId('ch-modal-puntaje') as HTMLInputElement).value),
      orden: Number((byId('ch-modal-orden') as HTMLInputElement).value),
      flag:
        modoValidacion === 'dataset_csv'
          ? (byId('ch-modal-flag') as HTMLInputElement).value.trim() || 'DATASET_CSV_VALIDATED'
          : (byId('ch-modal-flag') as HTMLInputElement).value.trim(),
      flagAlternativa: (byId('ch-modal-flag-alt') as HTMLInputElement).value.trim(),
      flagEsHash: modoValidacion === 'flag' && (byId('ch-modal-flag-hash') as HTMLInputElement).checked,
      requiereArchivo: (byId('ch-modal-archivo') as HTMLInputElement).value.trim(),
      descripcion: (byId('ch-modal-desc') as HTMLTextAreaElement).value.trim(),
      pistas,
      activo: (byId('ch-modal-activo') as HTMLInputElement).checked,
      validationRules: {
        acceptSemicolon: (byId('ch-rule-semicolon') as HTMLInputElement).checked,
        strictOrder: (byId('ch-rule-strict-order') as HTMLInputElement).checked,
        ignoreAccents: (byId('ch-rule-accents') as HTMLInputElement).checked,
        caseSensitive: (byId('ch-rule-case') as HTMLInputElement).checked,
        hasHeader: (byId('ch-rule-header') as HTMLSelectElement).value,
        trimAndCollapseSpaces: true,
        numericTolerance: Number((byId('ch-rule-tolerance') as HTMLInputElement).value || 0),
      },
      inputFilename: (byId('ch-modal-input-filename') as HTMLInputElement).value.trim(),
      inputCsv: modalBinaryInput1 ?? (byId('ch-modal-input-csv') as HTMLTextAreaElement).value,
      input2Filename: (byId('ch-modal-input2-filename') as HTMLInputElement).value.trim(),
      input2Csv: modalBinaryInput2 ?? (byId('ch-modal-input2-csv') as HTMLTextAreaElement).value,
      expectedFilename: (byId('ch-modal-expected-filename') as HTMLInputElement).value.trim(),
      expectedCsv: (byId('ch-modal-expected-csv') as HTMLTextAreaElement).value,
    };
    if (isSuperAdmin()) {
      payload.solucionAdmin = (byId('ch-modal-solucion') as HTMLTextAreaElement).value.trim();
    }
    try {
      if (chId) {
        await apiRequest(`/competencias/${encodeURIComponent(ev.slug)}/retos/${chId}`, {
          method: 'PATCH',
          body: payload,
        });
      } else {
        await apiRequest(`/competencias/${encodeURIComponent(ev.slug)}/retos`, {
          method: 'POST',
          body: payload,
        });
      }
      hideBootstrapModal(byId('admin-ctf-challenge-modal'));
      await loadSelectedEventDetails();
      showAlert('admin-ctf-alert', 'Ejercicio guardado correctamente.', 'success');
    } catch (err) {
      showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error guardando ejercicio', 'danger');
    }
  });

  byId('btn-ctf-iniciar').addEventListener('click', async () => {
    const ev = getSelectedEvento();
    if (!ev) return;
    await apiRequest(`/competencias/${encodeURIComponent(ev.slug)}/iniciar`, { method: 'POST', body: {} });
    await loadAllEvents();
    showAlert('admin-ctf-alert', `Cronómetro global iniciado para ${ev.nombre}.`, 'success');
  });

  byId('btn-ctf-detener').addEventListener('click', async () => {
    const ev = getSelectedEvento();
    if (!ev) return;
    await apiRequest(`/competencias/${encodeURIComponent(ev.slug)}/detener`, { method: 'POST', body: {} });
    await loadAllEvents();
  });

  byId('btn-ctf-reiniciar').addEventListener('click', async () => {
    const ev = getSelectedEvento();
    if (!ev) return;
    if (!window.confirm('¿Reiniciar puntajes, banderas completadas y reloj del evento seleccionado?')) return;
    lastAutoPodiumKey = '';
    await apiRequest(`/competencias/${encodeURIComponent(ev.slug)}/reiniciar`, { method: 'POST', body: {} });
    await loadAllEvents();
    showAlert('admin-ctf-alert', 'Evento reiniciado.', 'info');
  });

  byId('btn-ctf-save-dur').addEventListener('click', async () => {
    const ev = getSelectedEvento();
    if (!ev) return;
    const dur = Math.trunc(Number((byId('admin-ctf-quick-dur') as HTMLInputElement).value));
    if (!Number.isFinite(dur) || dur < 1 || dur > 480) {
      showAlert('admin-ctf-alert', 'La duración debe estar entre 1 y 480 minutos.', 'danger');
      return;
    }
    try {
      await apiRequest(`/competencias/${encodeURIComponent(ev.slug)}`, {
        method: 'PATCH',
        body: { duracionMinutos: dur },
      });
      await loadAllEvents();
      showAlert('admin-ctf-alert', `Duración de ${ev.nombre} actualizada a ${dur} minutos.`, 'success');
    } catch (err) {
      showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error actualizando duración', 'danger');
    }
  });

  byId('btn-ctf-ver-podio').addEventListener('click', () => showAdminPodiumModal(true));

  byId('btn-ctf-auditorio-audio').addEventListener('click', () => {
    state.auditorioAudioOn = !state.auditorioAudioOn;
    const btn = byId('btn-ctf-auditorio-audio');
    btn.className = state.auditorioAudioOn ? 'btn btn-sm btn-success' : 'btn btn-sm btn-outline-secondary';
    btn.innerHTML = state.auditorioAudioOn
      ? '<i class="bi bi-volume-up-fill me-1"></i>Audio Auditorio ON'
      : '<i class="bi bi-volume-mute me-1"></i>Audio Auditorio OFF';
    if (state.auditorioAudioOn) {
      iaAvatar.mount();
      iaAvatar.hablar('Monitor de auditorio activado. Reproduciré audios de R2 al capturar banderas.');
    }
  });

  byId('btn-tab-ranking').addEventListener('click', () => switchAdminTab('ranking'));
  byId('btn-tab-retos').addEventListener('click', () => switchAdminTab('retos'));
  byId('btn-tab-equipos').addEventListener('click', () => switchAdminTab('equipos'));
  byId('btn-tab-intentos').addEventListener('click', () => switchAdminTab('intentos'));
  byId('btn-tab-boveda').addEventListener('click', () => switchAdminTab('boveda'));

  window.addEventListener('popstate', () => {
    if (!state.user) return;
    const nextRoute = getAdminCompRouteContext();
    adminRouteIsShortRoot = nextRoute.isShortRoot;
    adminRouteHasExplicitSlug = Boolean(nextRoute.slug);
    if (
      nextRoute.slug &&
      nextRoute.slug !== state.selectedSlug &&
      state.eventos.some((ev) => ev.slug === nextRoute.slug)
    ) {
      state.selectedSlug = nextRoute.slug;
      state.selectedChallengeIds.clear();
      state.backupData = null;
      renderEventsBarAndTable();
      void loadSelectedEventDetails();
    }
    switchAdminTab(nextRoute.tab, { updateHistory: false });
  });

  byId('btn-boveda-cargar').addEventListener('click', async () => {
    try {
      state.backupData = await apiRequest(getSolutionsBackupEndpointForSelectedEvent());
      renderSuperAdminVault();
    } catch (err) {
      showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error', 'danger');
    }
  });

  byId('btn-boveda-sync-r2').addEventListener('click', async () => {
    try {
      const res = await apiRequest<{ synced: { key: string; entriesCount: number } }>(
        '/competencias/admin/solutions-backup',
        { method: 'POST', body: {} }
      );
      state.backupData = await apiRequest(getSolutionsBackupEndpointForSelectedEvent());
      renderSuperAdminVault();
      showAlert(
        'admin-ctf-alert',
        `Respaldo cifrado AES-256-GCM guardado en R2 (${res.synced.entriesCount} soluciones en ${res.synced.key}).`,
        'success'
      );
    } catch (err) {
      showAlert('admin-ctf-alert', err instanceof Error ? err.message : 'Error subiendo a R2', 'danger');
    }
  });

  byId('btn-boveda-download-json').addEventListener('click', async () => {
    const res =
      state.backupData ??
      (await apiRequest<{ source: string; backup: CtfSolutionsBackupPayload }>(
        getSolutionsBackupEndpointForSelectedEvent()
      ));
    if (!res) return;
    const ev = getSelectedEvento();
    const filteredBackup: CtfSolutionsBackupPayload = {
      ...res.backup,
      entries: getFilteredBackupEntries(res.backup),
    };
    const blob = new Blob([JSON.stringify(filteredBackup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ctf-soluciones-${ev?.slug || 'uptpc'}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  try {
    const me = await apiRequest<{ user: CoreAuthUser | null }>('/auth/me');
    state.user = me.user;
    applyAuthViews();
    if (me.user) {
      await loadAllEvents();
      switchAdminTab(getAdminCompRouteContext().tab, { updateHistory: false });
    }
  } catch {
    applyAuthViews();
  }

  state.clockTimerId = window.setInterval(updateAdminClock, 1000);
  state.pollTimerId = window.setInterval(() => {
    if (state.user && getSelectedEvento()?.iniciado) {
      void loadSelectedEventDetails();
    }
  }, 12000);
}

void initAdminCompetencias();
