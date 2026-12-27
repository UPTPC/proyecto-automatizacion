import type {
  AuthUser,
  LeaderboardEntry,
  Olympiad,
  OlympiadRubric,
  OlympiadStatus,
  SyncReport,
  TeamRubricScore,
  UserRole,
} from '../shared/types.js';
import { renderReadmeTemplate } from '../shared/readme.js';
import {
  type AdminOlySection,
  buildAdminOlyUrl,
  parseAdminOlyRoute,
} from '../shared/routeSections.js';
import {
  canEditTemplateAndRubrics,
  canFreezeMain,
  canManageOlympiads,
  canManageUsers,
  DEFAULT_OLYMPIAD_CATEGORY,
  formatDateTime,
  OLYMPIAD_CATEGORIES,
  RUBRIC_PRESET_CRITERIA,
  splitEvaluatorNotes,
  suggestNextEdition,
  syncReadmeTemplateMembers,
} from '../shared/utils.js';
import { apiRequest } from './shared/api.js';
import { bindLeaderboardInspectClicks, renderLeaderboardRows } from './shared/components.js';
import { openTeamProgressModal } from './shared/progressModal.js';
import { openTeamMembersModal } from './shared/teamMembersModal.js';
import {
  byId,
  esc,
  freezeBadge,
  initPasswordToggles,
  olympiadStatusBadge,
  roleBadge,
  runWithLoadingModal,
  showAlert,
  showFeedbackModal,
  showImageModal,
} from './shared/dom.js';
import { mountInstitutionalChrome } from './shared/layout.js';

interface AdminState {
  user: AuthUser | null;
  olympiads: Olympiad[];
  selectedOlympiadId: number | null;
  teams: LeaderboardEntry[];
  rubrics: OlympiadRubric[];
  users: AuthUser[];
  pollTimer: number | null;
}

const state: AdminState = {
  user: null,
  olympiads: [],
  selectedOlympiadId: null,
  teams: [],
  rubrics: [],
  users: [],
  pollTimer: null,
};

const CUSTOM_CATEGORY_VALUE = '__CUSTOM__';

interface CategoryPickerRefs {
  selectId: string;
  customInputId: string;
}

const NEW_CAT_PICKER: CategoryPickerRefs = {
  selectId: 'new-oly-category-select',
  customInputId: 'new-oly-category-custom',
};
const EDIT_CAT_PICKER: CategoryPickerRefs = {
  selectId: 'edit-oly-category-select',
  customInputId: 'edit-oly-category-custom',
};
const DUP_CAT_PICKER: CategoryPickerRefs = {
  selectId: 'dup-oly-category-select',
  customInputId: 'dup-oly-category-custom',
};

function showAdminResult(
  message: string,
  variant: 'success' | 'danger' | 'warning' | 'info' = 'info',
  title?: string,
  details?: Array<{ label: string; value: string }>
): void {
  showFeedbackModal({ title, message, variant, details }, 'admin-alert');
}

function hideBootstrapModal(modalId: string): void {
  const modalEl = byId(modalId);
  const bs = (
    window as unknown as {
      bootstrap?: { Modal?: { getOrCreateInstance: (el: HTMLElement) => { hide: () => void } } };
    }
  ).bootstrap;
  bs?.Modal?.getOrCreateInstance(modalEl).hide();
}

function showBootstrapModal(modalId: string): void {
  const modalEl = byId(modalId);
  const bs = (
    window as unknown as {
      bootstrap?: { Modal?: { getOrCreateInstance: (el: HTMLElement) => { show: () => void } } };
    }
  ).bootstrap;
  bs?.Modal?.getOrCreateInstance(modalEl).show();
}

function jumpToCreateOlympiad(): void {
  const tabBtn = byId<HTMLButtonElement>('tab-btn-olympiads');
  tabBtn.click();
  window.setTimeout(() => {
    const input = document.getElementById('new-oly-name') as HTMLInputElement | null;
    input?.focus();
    input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 150);
}

function initCategoryPicker(refs: CategoryPickerRefs): void {
  const select = byId<HTMLSelectElement>(refs.selectId);
  const customInput = byId<HTMLInputElement>(refs.customInputId);
  select.innerHTML = [
    ...OLYMPIAD_CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`),
    `<option value="${CUSTOM_CATEGORY_VALUE}">Otra categoría (personalizada)...</option>`,
  ].join('');
  select.addEventListener('change', () => {
    const isCustom = select.value === CUSTOM_CATEGORY_VALUE;
    customInput.classList.toggle('d-none', !isCustom);
    customInput.required = isCustom;
    if (isCustom) customInput.focus();
  });
}

const CUSTOM_RUBRIC_VALUE = '__CUSTOM__';

function initRubricPresetSelect(refs: {
  selectId: string;
  titleId: string;
  descId: string;
  maxId?: string;
  placeholderLabel: string;
}): void {
  const select = byId<HTMLSelectElement>(refs.selectId);
  const grouped = new Map<string, Array<{ index: number; title: string }>>();
  RUBRIC_PRESET_CRITERIA.forEach((item, index) => {
    const arr = grouped.get(item.group) ?? [];
    arr.push({ index, title: item.title });
    grouped.set(item.group, arr);
  });

  const optgroupsHtml = Array.from(grouped.entries())
    .map(
      ([group, items]) =>
        `<optgroup label="${esc(group)}">${items
          .map((item) => `<option value="${item.index}">${esc(item.title)}</option>`)
          .join('')}</optgroup>`
    )
    .join('');

  select.innerHTML = [
    `<option value="">${esc(refs.placeholderLabel)}</option>`,
    optgroupsHtml,
    `<option value="${CUSTOM_RUBRIC_VALUE}">Otro criterio personalizado (escribir manualmente)...</option>`,
  ].join('');

  select.addEventListener('change', () => {
    const val = select.value;
    const titleEl = byId<HTMLInputElement>(refs.titleId);
    const descEl = byId<HTMLTextAreaElement>(refs.descId);

    if (val === CUSTOM_RUBRIC_VALUE) {
      titleEl.value = '';
      descEl.value = '';
      titleEl.focus();
      return;
    }

    const idx = Number(val);
    if (val !== '' && Number.isInteger(idx) && RUBRIC_PRESET_CRITERIA[idx]) {
      const preset = RUBRIC_PRESET_CRITERIA[idx];
      titleEl.value = preset.title;
      descEl.value = preset.description;
      if (refs.maxId) {
        byId<HTMLInputElement>(refs.maxId).focus();
      }
    }
  });
}

function setCategoryPickerValue(refs: CategoryPickerRefs, category: string): void {
  const select = byId<HTMLSelectElement>(refs.selectId);
  const customInput = byId<HTMLInputElement>(refs.customInputId);
  const normalized = category.trim() || DEFAULT_OLYMPIAD_CATEGORY;
  const isPreset = (OLYMPIAD_CATEGORIES as readonly string[]).includes(normalized);
  if (isPreset) {
    select.value = normalized;
    customInput.value = '';
    customInput.classList.add('d-none');
    customInput.required = false;
  } else {
    select.value = CUSTOM_CATEGORY_VALUE;
    customInput.value = normalized;
    customInput.classList.remove('d-none');
    customInput.required = true;
  }
}

function getCategoryPickerValue(refs: CategoryPickerRefs): string {
  const select = byId<HTMLSelectElement>(refs.selectId);
  if (select.value === CUSTOM_CATEGORY_VALUE) {
    return byId<HTMLInputElement>(refs.customInputId).value.trim() || DEFAULT_OLYMPIAD_CATEGORY;
  }
  return select.value || DEFAULT_OLYMPIAD_CATEGORY;
}

function updateTemplateMembersHint(maxMembers: number): void {
  const safe = Math.max(1, Math.min(20, Math.trunc(maxMembers) || 4));
  const hint = document.getElementById('edit-oly-members-hint');
  if (hint) {
    hint.textContent = safe === 1 ? '{{INTEGRANTE_1}}' : `{{INTEGRANTE_1}}..{{INTEGRANTE_${safe}}}`;
  }
}

function getSelectedOlympiad(): Olympiad | undefined {
  return state.olympiads.find((o) => o.id === state.selectedOlympiadId);
}

function stopLivePolling(): void {
  if (state.pollTimer !== null) {
    window.clearInterval(state.pollTimer);
    state.pollTimer = null;
  }
}

const MAX_EVENT_IMAGE_BYTES = 3 * 1024 * 1024;
const ALLOWED_EVENT_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

type OlympiadFormPrefix = 'new-oly' | 'edit-oly' | 'dup-oly';

function setEventImageState(prefix: OlympiadFormPrefix, imageUrl: string | null, customStatus = ''): void {
  const urlInput = byId<HTMLInputElement>(`${prefix}-image-url`);
  const fileInput = byId<HTMLInputElement>(`${prefix}-image-file`);
  const clearBtn = byId<HTMLButtonElement>(`${prefix}-image-clear`);
  const statusEl = byId<HTMLDivElement>(`${prefix}-image-status`);
  const previewWrap = byId<HTMLDivElement>(`${prefix}-image-preview-wrap`);
  const previewImg = byId<HTMLImageElement>(`${prefix}-image-preview`);

  const clean = (imageUrl || '').trim();
  urlInput.value = clean;
  if (clean) {
    previewImg.src = clean;
    previewWrap.classList.remove('d-none');
    clearBtn.classList.remove('d-none');
    statusEl.innerHTML =
      customStatus ||
      `<i class="bi bi-cloud-check-fill text-success me-1"></i>Imagen en Cloudflare R2 (<button type="button" class="btn btn-link btn-sm p-0 align-baseline text-decoration-underline js-open-img-modal">ver en grande</button>)`;
    const zoomTrigger = statusEl.querySelector<HTMLButtonElement>('.js-open-img-modal');
    const openPreviewModal = (): void => {
      const olyName =
        (document.getElementById(`${prefix}-name`) as HTMLInputElement | null)?.value.trim() ||
        getSelectedOlympiad()?.name ||
        'Imagen del Evento';
      showImageModal({ title: olyName, imageUrl: clean });
    };
    previewImg.onclick = openPreviewModal;
    if (zoomTrigger) zoomTrigger.onclick = openPreviewModal;
  } else {
    previewImg.removeAttribute('src');
    previewImg.onclick = null;
    previewWrap.classList.add('d-none');
    clearBtn.classList.add('d-none');
    fileInput.value = '';
    statusEl.textContent = customStatus;
  }
}

function readImageFileAsDataUrl(file: File): Promise<{ base64Data: string; contentType: string }> {
  if (!ALLOWED_EVENT_IMAGE_TYPES.has(file.type)) {
    return Promise.reject(new Error('Formato no soportado. Usa PNG, JPG, WEBP o GIF.'));
  }
  if (file.size > MAX_EVENT_IMAGE_BYTES) {
    return Promise.reject(new Error('La imagen supera el límite máximo permitido de 3 MB.'));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('No se pudo leer la imagen seleccionada.'));
        return;
      }
      resolve({ base64Data: reader.result, contentType: file.type });
    };
    reader.onerror = () => reject(new Error('Error leyendo el archivo de imagen.'));
    reader.readAsDataURL(file);
  });
}

function bindEventImageControl(prefix: OlympiadFormPrefix, slugInputId: string, submitBtnId?: string): void {
  const fileInput = byId<HTMLInputElement>(`${prefix}-image-file`);
  const clearBtn = byId<HTMLButtonElement>(`${prefix}-image-clear`);
  const statusEl = byId<HTMLDivElement>(`${prefix}-image-status`);
  const urlInput = byId<HTMLInputElement>(`${prefix}-image-url`);

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const submitBtn = submitBtnId ? document.getElementById(submitBtnId) as HTMLButtonElement | null : null;
    if (submitBtn) submitBtn.disabled = true;
    clearBtn.disabled = true;
    statusEl.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Subiendo imagen a Cloudflare R2...';

    try {
      const payload = await readImageFileAsDataUrl(file);
      const slugHint = (document.getElementById(slugInputId) as HTMLInputElement | null)?.value.trim() || prefix;
      const uploaded = await apiRequest<{ imageUrl: string; sizeBytes: number }>('/uploads/olympiad-image', {
        method: 'POST',
        body: {
          base64Data: payload.base64Data,
          contentType: payload.contentType,
          slugHint,
        },
      });
      setEventImageState(
        prefix,
        uploaded.imageUrl,
        `<i class="bi bi-cloud-check-fill text-success me-1"></i>Subida a R2 (${Math.round(uploaded.sizeBytes / 1024)} KB). <button type="button" class="btn btn-link btn-sm p-0 align-baseline text-decoration-underline js-open-img-modal">Ver en grande</button>`
      );
    } catch (err) {
      fileInput.value = '';
      setEventImageState(prefix, urlInput.value || null);
      showAdminResult(
        err instanceof Error ? err.message : 'No se pudo subir la imagen a Cloudflare R2.',
        'danger',
        'Error al Subir Imagen (R2)'
      );
    } finally {
      clearBtn.disabled = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  clearBtn.addEventListener('click', () => {
    setEventImageState(prefix, null, prefix === 'edit-oly' ? 'Imagen quitada (haz clic en Guardar para aplicar).' : '');
  });
}

function startLivePolling(): void {
  stopLivePolling();
  const toggle = byId<HTMLInputElement>('toggle-live-poll');
  if (!toggle.checked || !state.user) return;
  state.pollTimer = window.setInterval(() => {
    if (document.visibilityState === 'visible' && state.user && state.selectedOlympiadId) {
      void loadMonitorAndEvalData(false);
    }
  }, 10000);
}

function applyRoleVisibility(user: AuthUser): void {
  byId('login-view').classList.add('d-none');
  byId('admin-workspace').classList.remove('d-none');
  const sessionBar = byId('session-bar');
  sessionBar.classList.remove('d-none');
  sessionBar.classList.add('d-flex');

  byId('session-user-label').textContent = `${user.displayName} (${user.username})`;
  byId('session-role-badge').innerHTML = roleBadge(user.role);

  const isSuper = canManageOlympiads(user.role);
  const showOlympiadsTab = canEditTemplateAndRubrics(user.role);

  byId('nav-item-olympiads').classList.toggle('d-none', !showOlympiadsTab);
  byId('create-olympiad-col').classList.toggle('d-none', !isSuper);
  byId('edit-olympiad-col').className = isSuper ? 'col-lg-7' : 'col-12';
  byId('super-admin-oly-fields').classList.toggle('d-none', !isSuper);
  byId('btn-delete-olympiad').classList.toggle('d-none', !isSuper);

  byId('rubrics-config-col').classList.toggle('d-none', !canEditTemplateAndRubrics(user.role));
  byId('team-eval-col').className = canEditTemplateAndRubrics(user.role) ? 'col-lg-7' : 'col-12';
  byId('rubric-scores-form').classList.toggle('d-none', !canEditTemplateAndRubrics(user.role));

  const canManageTeamMembers = canEditTemplateAndRubrics(user.role);
  const teamCrud = byId('super-admin-team-crud');
  teamCrud.classList.toggle('d-none', !canManageTeamMembers);
  teamCrud.classList.toggle('d-flex', canManageTeamMembers);
  byId('btn-open-edit-team').classList.toggle('d-none', !isSuper);
  byId('btn-delete-team').classList.toggle('d-none', !isSuper);

  const freezeBox = byId('freeze-control-box');
  freezeBox.classList.toggle('d-none', !canFreezeMain(user.role));
  freezeBox.classList.toggle('d-flex', canFreezeMain(user.role));

  byId('admin-deploy-control-box').classList.toggle('d-none', !canEditTemplateAndRubrics(user.role));

  byId('nav-item-users').classList.toggle('d-none', !canManageUsers(user.role));
  byId('btn-auto-evaluate').classList.toggle('d-none', !canEditTemplateAndRubrics(user.role));

  const quickActions = byId('quick-oly-actions');
  quickActions.classList.toggle('d-none', !isSuper);
  quickActions.classList.toggle('d-flex', isSuper);

  const canEditLimit = canEditTemplateAndRubrics(user.role);
  const quickMembersLimitBox = byId('quick-members-limit-box');
  quickMembersLimitBox.classList.toggle('d-none', !canEditLimit);
  quickMembersLimitBox.classList.toggle('d-flex', canEditLimit);

  const quickCaptainLimitBox = byId('quick-captain-limit-box');
  quickCaptainLimitBox.classList.toggle('d-none', !canEditLimit);
  quickCaptainLimitBox.classList.toggle('d-flex', canEditLimit);
}

function renderOlympiadSelectAndEditor(): void {
  const select = byId<HTMLSelectElement>('admin-olympiad-select');
  const badge = byId<HTMLSpanElement>('admin-olympiad-badge');
  const categoryEl = byId<HTMLDivElement>('admin-olympiad-category');
  const toggleBtn = byId<HTMLButtonElement>('btn-quick-toggle-status');
  const dupBtn = byId<HTMLButtonElement>('btn-open-duplicate');
  const delBtn = byId<HTMLButtonElement>('btn-delete-olympiad');
  const emptyCta = byId<HTMLDivElement>('empty-olympiads-cta');
  const quickMembersInput = byId<HTMLInputElement>('quick-max-members');
  const quickMembersBtn = byId<HTMLButtonElement>('btn-save-members-limit');
  const quickCapInput = byId<HTMLInputElement>('quick-max-repos-captain');
  const quickCapBtn = byId<HTMLButtonElement>('btn-save-captain-limit');

  const isSuper = Boolean(state.user && canManageOlympiads(state.user.role));
  const showEmptyCta = isSuper && state.olympiads.length === 0;
  emptyCta.classList.toggle('d-none', !showEmptyCta);
  emptyCta.classList.toggle('d-flex', showEmptyCta);

  if (state.olympiads.length === 0) {
    select.innerHTML = '<option value="">Sin olimpiadas creadas</option>';
    badge.innerHTML = '';
    categoryEl.textContent = '';
    toggleBtn.disabled = true;
    dupBtn.disabled = true;
    delBtn.disabled = true;
    quickMembersInput.disabled = true;
    quickMembersBtn.disabled = true;
    quickCapInput.disabled = true;
    quickCapBtn.disabled = true;
    byId<HTMLTextAreaElement>('edit-oly-template').value = '';
    return;
  }

  select.innerHTML = state.olympiads
    .map((o) => `<option value="${o.id}">${esc(o.name)} • ${esc(o.category)} (${esc(o.status)})</option>`)
    .join('');

  if (!state.selectedOlympiadId || !state.olympiads.some((o) => o.id === state.selectedOlympiadId)) {
    const active = state.olympiads.find((o) => o.status === 'ACTIVE') ?? state.olympiads[0];
    state.selectedOlympiadId = active?.id ?? null;
  }

  if (state.selectedOlympiadId) {
    select.value = String(state.selectedOlympiadId);
  }

  const current = getSelectedOlympiad();
  toggleBtn.disabled = !current;
  dupBtn.disabled = !current;
  delBtn.disabled = !current;
  quickMembersInput.disabled = !current;
  quickMembersBtn.disabled = !current;
  quickCapInput.disabled = !current;
  quickCapBtn.disabled = !current;

  if (current) {
    badge.innerHTML = olympiadStatusBadge(current.status);
    categoryEl.innerHTML = `<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-tag-fill me-1"></i>${esc(current.category)}</span> <span class="badge bg-light text-dark border ms-1">Máx. ${current.maxMembers} integrantes</span> <span class="badge bg-light text-dark border ms-1">Máx. ${current.maxReposPerCaptain} repo(s)/capitán</span> Topic: <code>${esc(current.githubTopic)}</code>`;
    byId<HTMLInputElement>('edit-oly-name').value = current.name;
    byId<HTMLInputElement>('edit-oly-slug').value = current.slug;
    byId<HTMLInputElement>('edit-oly-topic').value = current.githubTopic;
    byId<HTMLSelectElement>('edit-oly-status').value = current.status;
    byId<HTMLInputElement>('edit-oly-max-members').value = String(current.maxMembers);
    quickMembersInput.value = String(current.maxMembers);
    byId<HTMLInputElement>('edit-oly-max-repos-captain').value = String(current.maxReposPerCaptain);
    quickCapInput.value = String(current.maxReposPerCaptain);
    byId<HTMLTextAreaElement>('edit-oly-description').value = current.description || '';
    setEventImageState('edit-oly', current.imageUrl);
    setCategoryPickerValue(EDIT_CAT_PICKER, current.category);
    byId<HTMLTextAreaElement>('edit-oly-template').value = current.readmeTemplate;
    updateTemplateMembersHint(current.maxMembers);

    if (current.status === 'ACTIVE') {
      toggleBtn.className = 'btn btn-sm btn-outline-danger';
      toggleBtn.innerHTML = '<i class="bi bi-lock-fill me-1"></i>Cerrar Olimpiada';
    } else {
      toggleBtn.className = 'btn btn-sm btn-outline-success';
      toggleBtn.innerHTML = '<i class="bi bi-unlock-fill me-1"></i>Abrir Inscripciones';
    }
  }
}

function renderMonitor(): void {
  const totalTeams = state.teams.length;
  const totalCommits = state.teams.reduce((acc, t) => acc + t.activity.commits, 0);
  const totalBranches = state.teams.reduce((acc, t) => acc + t.activity.branches, 0);
  const totalMerges = state.teams.reduce((acc, t) => acc + t.activity.merges, 0);
  const frozenCount = state.teams.filter((t) => t.mainFrozen).length;

  byId('monitor-kpis').innerHTML = `
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${totalTeams}</div>
        <div class="kpi-label">Equipos Participantes</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${totalCommits}</div>
        <div class="kpi-label">Commits Totales</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${totalBranches}</div>
        <div class="kpi-label">Ramas Creadas</div>
      </div>
    </div>
    <div class="col-6 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${totalMerges}</div>
        <div class="kpi-label">Fusiones (Merges)</div>
      </div>
    </div>
    <div class="col-12 col-md">
      <div class="kpi-card">
        <div class="kpi-value">${frozenCount}</div>
        <div class="kpi-label">Ramas main Congeladas</div>
      </div>
    </div>
  `;

  const monitorBody = byId('monitor-teams-body');
  monitorBody.innerHTML = renderLeaderboardRows(state.teams, {
    showNotes: true,
    inspectableTeamIds: 'ALL',
    olympiadStatus: getSelectedOlympiad()?.status,
    allowManageVercel: Boolean(state.user && canEditTemplateAndRubrics(state.user.role)),
  });
  bindLeaderboardInspectClicks(monitorBody, state.teams, (team) => {
    if (!state.selectedOlympiadId) return;
    void openTeamProgressModal({
      olympiadId: state.selectedOlympiadId,
      teamId: team.id,
      projectName: team.projectName,
      teamName: team.teamName,
      githubRepo: team.githubRepo,
      githubUrl: team.githubUrl,
      canSync: true,
      onAfterSync: () => loadMonitorAndEvalData(false),
    });
  });
  byId('monitor-last-update').textContent = `Última lectura en vivo desde Turso: ${formatDateTime(new Date().toISOString())}`;
}

function renderRubricsList(): void {
  const list = byId('rubrics-list');
  const totalBadge = byId('rubrics-total-badge');
  const totalMaxPoints = state.rubrics.reduce((acc, r) => acc + (Number(r.maxPoints) || 0), 0);
  totalBadge.textContent = `Total: ${Math.round(totalMaxPoints * 100) / 100} pts`;

  if (state.rubrics.length === 0) {
    list.innerHTML = '<li class="list-group-item rubric-item-empty">No hay criterios definidos aún para esta olimpiada.</li>';
    return;
  }
  list.innerHTML = state.rubrics
    .map(
      (r) => `
    <li class="list-group-item d-flex justify-content-between align-items-start gap-2">
      <div class="min-w-0">
        <div class="fw-bold rubric-item-title d-flex flex-wrap align-items-center gap-2">
          <span>${esc(r.title)}</span>
          <span class="badge rubric-points-badge">${r.maxPoints} pts</span>
        </div>
        <div class="rubric-item-desc mt-1">${esc(r.description || 'Sin descripción')}</div>
      </div>
      <div class="d-flex gap-1 flex-shrink-0">
        <button type="button" class="btn btn-sm btn-outline-primary btn-edit-rubric" data-id="${r.id}" title="Editar criterio">
          <i class="bi bi-pencil"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger btn-del-rubric" data-id="${r.id}" title="Eliminar criterio">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </li>`
    )
    .join('');

  list.querySelectorAll('.btn-edit-rubric').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number((btn as HTMLElement).dataset.id);
      const rubric = state.rubrics.find((item) => item.id === id);
      if (!rubric) return;
      byId<HTMLInputElement>('edit-rubric-id').value = String(rubric.id);
      const matchedIdx = RUBRIC_PRESET_CRITERIA.findIndex(
        (item) => item.title.toLowerCase() === rubric.title.trim().toLowerCase()
      );
      byId<HTMLSelectElement>('edit-rubric-preset-select').value = matchedIdx >= 0 ? String(matchedIdx) : '';
      byId<HTMLInputElement>('edit-rubric-title').value = rubric.title;
      byId<HTMLInputElement>('edit-rubric-max').value = String(rubric.maxPoints);
      byId<HTMLTextAreaElement>('edit-rubric-desc').value = rubric.description;
      showBootstrapModal('edit-rubric-modal');
    });
  });

  list.querySelectorAll('.btn-del-rubric').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = Number((btn as HTMLElement).dataset.id);
      if (!id) return;
      try {
        await apiRequest(`/rubrics/${id}`, { method: 'DELETE' });
        await loadMonitorAndEvalData(true);
        showAdminResult('Criterio eliminado y puntajes recalculados en Turso.', 'success', 'Rúbrica Actualizada');
      } catch (err) {
        showAdminResult(err instanceof Error ? err.message : 'Error eliminando criterio.', 'danger');
      }
    });
  });
}

async function renderSelectedTeamEvaluation(): Promise<void> {
  const select = byId<HTMLSelectElement>('eval-team-select');
  const teamId = Number(select.value);
  const team = state.teams.find((t) => t.id === teamId);
  const detailsEl = byId('eval-team-details');
  const editTeamBtn = byId<HTMLButtonElement>('btn-open-edit-team');
  const manageMembersBtn = byId<HTMLButtonElement>('btn-open-manage-members');
  const delTeamBtn = byId<HTMLButtonElement>('btn-delete-team');

  editTeamBtn.disabled = !team;
  manageMembersBtn.disabled = !team;
  delTeamBtn.disabled = !team;

  if (!team) {
    detailsEl.textContent = 'No hay equipos inscritos en esta olimpiada.';
    byId('rubric-score-inputs').innerHTML = '';
    byId('eval-auto-summary').classList.add('d-none');
    byId('eval-auto-summary').innerHTML = '';
    byId('admin-deploy-links').innerHTML = '';
    byId<HTMLInputElement>('admin-vercel-url-input').value = '';
    byId<HTMLInputElement>('eval-bonus-score').value = '0';
    byId<HTMLInputElement>('eval-notes').value = '';
    return;
  }

  const deployBadges: string[] = [];
  if (team.githubPagesUrl) {
    deployBadges.push(
      `<a href="${esc(team.githubPagesUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-outline-success js-deploy-link"><i class="bi bi-globe2 me-1"></i>GitHub Pages</a>`
    );
  }
  if (team.vercelUrl) {
    deployBadges.push(
      `<a href="${esc(team.vercelUrl)}" target="_blank" rel="noopener" class="btn btn-xs btn-outline-info js-deploy-link"><i class="bi bi-triangle-fill me-1"></i>Vercel</a>`
    );
  }
  byId('admin-deploy-links').innerHTML =
    deployBadges.length > 0
      ? deployBadges.join('')
      : '<span class="small text-muted">Sin despliegue registrado</span>';
  byId<HTMLInputElement>('admin-vercel-url-input').value = team.vercelUrl || '';

  detailsEl.innerHTML = `
    <strong>${esc(team.projectName)}</strong> (${esc(team.teamName)}) •
    <a href="${esc(team.githubUrl)}" target="_blank" rel="noopener">UPTPC/${esc(team.githubRepo)}</a> •
    Rúbrica: <strong>${team.rubricScore.toFixed(2)}</strong> + Manual: <strong>${team.manualBonusScore.toFixed(2)}</strong> =
    <strong style="color: var(--uptpc-blue);">${team.totalScore.toFixed(2)} pts</strong>
    ${deployBadges.length > 0 ? `<div class="d-inline-flex flex-wrap gap-1 ms-2">${deployBadges.join('')}</div>` : ''}
  `;

  const { humanNotes, autoEvalSummary } = splitEvaluatorNotes(team.evaluatorNotes);
  const autoBox = byId('eval-auto-summary');
  if (autoEvalSummary) {
    autoBox.classList.remove('d-none');
    autoBox.innerHTML = `<i class="bi bi-cpu me-1 text-primary"></i><strong>Diagnóstico Auto-Eval:</strong> ${esc(autoEvalSummary.replace(/^\[Auto-Eval\]\s*/i, ''))}`;
  } else {
    autoBox.classList.add('d-none');
    autoBox.innerHTML = '';
  }

  byId<HTMLInputElement>('eval-bonus-score').value = String(team.manualBonusScore);
  byId<HTMLInputElement>('eval-notes').value = humanNotes;

  const freezeLabel = byId('freeze-status-label');
  const freezeBtn = byId<HTMLButtonElement>('btn-toggle-freeze');
  freezeLabel.innerHTML = freezeBadge(team.mainFrozen);
  freezeBtn.textContent = team.mainFrozen ? 'Descongelar main' : 'Congelar main';
  freezeBtn.className = team.mainFrozen ? 'btn btn-sm btn-outline-success' : 'btn btn-sm btn-outline-danger';

  if (state.user && canEditTemplateAndRubrics(state.user.role)) {
    const scoreData = await apiRequest<{ scores: TeamRubricScore[] }>(`/teams/${team.id}/scores`);
    const scoreMap = new Map(scoreData.scores.map((s) => [s.rubricId, s.score]));
    const container = byId('rubric-score-inputs');

    if (state.rubrics.length === 0) {
      container.innerHTML = '<div class="small text-muted">Agrega criterios en la columna de Rúbrica para calificar.</div>';
    } else {
      container.innerHTML = state.rubrics
        .map(
          (r) => `
        <div class="rubric-score-row d-flex justify-content-between align-items-center gap-2 border rounded p-2">
          <div class="small">
            <div class="fw-semibold">${esc(r.title)}</div>
            <div class="text-muted">Máximo: ${r.maxPoints} pts</div>
          </div>
          <input type="number" class="form-control form-control-sm rubric-score-input" style="width: 110px;"
            data-rubric-id="${r.id}" min="0" max="${r.maxPoints}" step="0.5"
            value="${scoreMap.get(r.id) ?? 0}">
        </div>`
        )
        .join('');
    }
  }
}

function renderTeamEvalSelector(): void {
  const select = byId<HTMLSelectElement>('eval-team-select');
  const prev = select.value;
  select.innerHTML = '';
  for (const t of state.teams) {
    const opt = document.createElement('option');
    opt.value = String(t.id);
    opt.textContent = `${t.teamName} — ${t.projectName}`;
    select.appendChild(opt);
  }
  if (prev && state.teams.some((t) => String(t.id) === prev)) {
    select.value = prev;
  }
}

async function loadUsers(): Promise<void> {
  if (!state.user || !canManageUsers(state.user.role)) return;
  const data = await apiRequest<{ users: AuthUser[] }>('/users');
  state.users = data.users;
  const tbody = byId('users-table-body');
  tbody.innerHTML = state.users
    .map((u) => {
      const isRoot = u.username === 'CIENCIA_TECNOLOGIA' || u.role === 'SUPER_ADMIN';
      const actionHtml = isRoot
        ? `<button type="button" class="btn btn-sm btn-outline-uptpc" data-bs-toggle="modal" data-bs-target="#change-password-modal">
             <i class="bi bi-key me-1"></i>Cambiar mi clave
           </button>`
        : `<div class="d-inline-flex gap-1">
             <button type="button" class="btn btn-sm btn-outline-primary btn-edit-user" data-id="${u.id}" title="Editar / Cambiar clave">
               <i class="bi bi-pencil"></i>
             </button>
             <button type="button" class="btn btn-sm ${u.isActive ? 'btn-outline-warning' : 'btn-outline-success'} btn-toggle-user"
               data-id="${u.id}" data-active="${u.isActive ? '1' : '0'}" title="${u.isActive ? 'Desactivar' : 'Activar'}">
               <i class="bi ${u.isActive ? 'bi-pause-circle' : 'bi-play-circle'}"></i>
             </button>
             <button type="button" class="btn btn-sm btn-outline-danger btn-delete-user" data-id="${u.id}" title="Eliminar cuenta">
               <i class="bi bi-trash"></i>
             </button>
           </div>`;

      return `
        <tr>
          <td class="fw-bold">${esc(u.username)}</td>
          <td>${esc(u.displayName)}</td>
          <td>${roleBadge(u.role)}</td>
          <td>${u.isActive ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-secondary">Inactivo</span>'}</td>
          <td class="text-end">${actionHtml}</td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('.btn-edit-user').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number((btn as HTMLElement).dataset.id);
      const user = state.users.find((item) => item.id === id);
      if (!user) return;
      byId<HTMLInputElement>('edit-user-id').value = String(user.id);
      byId<HTMLInputElement>('edit-user-username').value = user.username;
      byId<HTMLInputElement>('edit-user-display').value = user.displayName;
      byId<HTMLSelectElement>('edit-user-role').value = user.role === 'ADMIN' ? 'ADMIN' : 'EVALUADOR';
      byId<HTMLInputElement>('edit-user-password').value = '';
      byId<HTMLInputElement>('edit-user-active').checked = user.isActive;
      showBootstrapModal('edit-user-modal');
    });
  });

  tbody.querySelectorAll('.btn-toggle-user').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const el = btn as HTMLElement;
      const id = Number(el.dataset.id);
      const currentlyActive = el.dataset.active === '1';
      try {
        await apiRequest(`/users/${id}`, {
          method: 'PATCH',
          body: { isActive: !currentlyActive },
        });
        await loadUsers();
        showAdminResult(
          currentlyActive ? 'Cuenta desactivada en Turso.' : 'Cuenta activada en Turso.',
          'success',
          'Estado de Cuenta'
        );
      } catch (err) {
        showAdminResult(err instanceof Error ? err.message : 'Error actualizando usuario.', 'danger');
      }
    });
  });

  tbody.querySelectorAll('.btn-delete-user').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = Number((btn as HTMLElement).dataset.id);
      const user = state.users.find((item) => item.id === id);
      if (!user || !window.confirm(`¿Eliminar definitivamente la cuenta "${user.username}"?`)) return;
      try {
        await apiRequest(`/users/${id}`, { method: 'DELETE' });
        await loadUsers();
        showAdminResult(`Cuenta "${user.username}" eliminada de Turso.`, 'success', 'Usuario Eliminado');
      } catch (err) {
        showAdminResult(err instanceof Error ? err.message : 'Error eliminando cuenta.', 'danger');
      }
    });
  });
}

async function loadOlympiads(): Promise<void> {
  const data = await apiRequest<{ olympiads: Olympiad[] }>('/olympiads?scope=all');
  state.olympiads = data.olympiads;
  renderOlympiadSelectAndEditor();
}

async function loadMonitorAndEvalData(refreshEvalPanel = true): Promise<void> {
  if (!state.selectedOlympiadId) {
    state.teams = [];
    state.rubrics = [];
    renderMonitor();
    renderRubricsList();
    renderTeamEvalSelector();
    await renderSelectedTeamEvaluation();
    return;
  }

  const [teamsData, rubricsData] = await Promise.all([
    apiRequest<{ teams: LeaderboardEntry[] }>(`/teams?olympiadId=${state.selectedOlympiadId}`),
    apiRequest<{ rubrics: OlympiadRubric[] }>(`/rubrics?olympiadId=${state.selectedOlympiadId}`),
  ]);

  state.teams = teamsData.teams;
  state.rubrics = rubricsData.rubrics;
  renderMonitor();
  renderRubricsList();
  if (refreshEvalPanel) {
    renderTeamEvalSelector();
    await renderSelectedTeamEvaluation();
  }
}

let suppressAdminTabHistory = false;
let adminOlyIsShortRoot = parseAdminOlyRoute(window.location.pathname, window.location.search).isShortRoot;

const ADMIN_TAB_BTN_TO_SECTION: Record<string, AdminOlySection> = {
  'tab-btn-monitor': 'monitor',
  'tab-btn-olympiads': 'olympiads',
  'tab-btn-eval': 'eval',
  'tab-btn-users': 'users',
};

const ADMIN_SECTION_TO_BTN_ID: Record<AdminOlySection, string> = {
  monitor: 'tab-btn-monitor',
  olympiads: 'tab-btn-olympiads',
  eval: 'tab-btn-eval',
  users: 'tab-btn-users',
};

function resolvePermittedAdminOlySection(section: AdminOlySection, user: AuthUser): AdminOlySection {
  if (section === 'users' && !canManageUsers(user.role)) return 'monitor';
  if (section === 'olympiads' && !canEditTemplateAndRubrics(user.role)) return 'monitor';
  return section;
}

function activateAdminOlySection(section: AdminOlySection, updateHistory = false): void {
  if (!state.user) return;
  const permitted = resolvePermittedAdminOlySection(section, state.user);
  const btn = byId<HTMLButtonElement>(ADMIN_SECTION_TO_BTN_ID[permitted]);
  if (!updateHistory) {
    suppressAdminTabHistory = true;
    try {
      btn.click();
    } finally {
      suppressAdminTabHistory = false;
    }
  } else {
    btn.click();
  }
}

async function onAuthenticated(user: AuthUser): Promise<void> {
  state.user = user;
  applyRoleVisibility(user);
  await loadOlympiads();
  await Promise.all([loadMonitorAndEvalData(true), loadUsers()]);
  startLivePolling();

  const routeTarget = parseAdminOlyRoute(window.location.pathname, window.location.search);
  adminOlyIsShortRoot = routeTarget.isShortRoot;

  if (routeTarget.hasExplicitSection) {
    activateAdminOlySection(routeTarget.tab, false);
  } else if (canManageOlympiads(user.role) && state.olympiads.length === 0) {
    jumpToCreateOlympiad();
  }
}

async function initAdmin(): Promise<void> {
  mountInstitutionalChrome('admin');
  initPasswordToggles();
  initCategoryPicker(NEW_CAT_PICKER);
  initCategoryPicker(EDIT_CAT_PICKER);
  initCategoryPicker(DUP_CAT_PICKER);
  initRubricPresetSelect({
    selectId: 'rubric-preset-select',
    titleId: 'rubric-title',
    descId: 'rubric-desc',
    maxId: 'rubric-max',
    placeholderLabel: `-- Selecciona un criterio de evaluación (${RUBRIC_PRESET_CRITERIA.length} disponibles) --`,
  });
  initRubricPresetSelect({
    selectId: 'edit-rubric-preset-select',
    titleId: 'edit-rubric-title',
    descId: 'edit-rubric-desc',
    placeholderLabel: `-- Mantener actual o elegir del catálogo (${RUBRIC_PRESET_CRITERIA.length}) --`,
  });
  bindEventImageControl('new-oly', 'new-oly-slug', 'btn-create-olympiad-submit');
  bindEventImageControl('edit-oly', 'edit-oly-slug');
  bindEventImageControl('dup-oly', 'dup-oly-slug');

  byId('btn-jump-create-olympiad').addEventListener('click', () => jumpToCreateOlympiad());
  byId('btn-empty-create-oly').addEventListener('click', () => jumpToCreateOlympiad());

  byId('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = byId<HTMLInputElement>('login-username').value.trim();
    const password = byId<HTMLInputElement>('login-password').value;
    try {
      const data = await apiRequest<{ user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: { username, password },
      });
      await onAuthenticated(data.user);
      showAlert('admin-alert', `Sesión iniciada como ${data.user.displayName} (${data.user.role}).`, 'success');
    } catch (err) {
      showAdminResult(
        err instanceof Error ? err.message : 'Error al iniciar sesión.',
        'danger',
        'Error de Autenticación'
      );
    }
  });

  byId('btn-logout').addEventListener('click', async () => {
    stopLivePolling();
    await apiRequest('/auth/logout', { method: 'POST' });
    state.user = null;
    byId('admin-workspace').classList.add('d-none');
    byId('session-bar').classList.add('d-none');
    byId('login-view').classList.remove('d-none');
  });

  byId('change-password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const currentPassword = byId<HTMLInputElement>('my-current-password').value;
    const newPassword = byId<HTMLInputElement>('my-new-password').value;
    const confirmPassword = byId<HTMLInputElement>('my-confirm-password').value;
    if (newPassword !== confirmPassword) {
      showAdminResult('La confirmación no coincide con la nueva contraseña.', 'warning', 'Validación');
      return;
    }
    try {
      await apiRequest('/auth/password', {
        method: 'PATCH',
        body: { currentPassword, newPassword },
      });
      byId<HTMLFormElement>('change-password-form').reset();
      hideBootstrapModal('change-password-modal');
      showAdminResult('Tu contraseña ha sido actualizada correctamente en Turso.', 'success', 'Contraseña Actualizada');
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error cambiando contraseña.', 'danger');
    }
  });

  byId('admin-olympiad-select').addEventListener('change', (e) => {
    state.selectedOlympiadId = Number((e.target as HTMLSelectElement).value) || null;
    renderOlympiadSelectAndEditor();
    void loadMonitorAndEvalData(true);
  });

  byId('toggle-live-poll').addEventListener('change', () => startLivePolling());
  byId('btn-refresh-now').addEventListener('click', async () => {
    const btn = byId<HTMLButtonElement>('btn-refresh-now');
    btn.disabled = true;
    try {
      await runWithLoadingModal(
        {
          title: 'Refrescando Datos desde Turso',
          message: 'Consultando olimpiadas, equipos, clasificación y criterios de rúbrica en Turso...',
          stepLabel: 'Paso 1 de 2 • Consultando base de datos Turso',
          iconClass: 'bi-database-check',
          accent: 'cyan',
          initialPercent: 18,
          autoCap: 60,
          doneMessage: '¡Consola actualizada desde Turso!',
        },
        async (loader) => {
          await loadOlympiads();
          loader.setStep('Paso 2 de 2 • Actualizando monitoreo y evaluación');
          loader.update(64, 'Actualizando tabla de equipos, KPIs y panel de calificación...', 94);
          await loadMonitorAndEvalData(true);
        }
      );

      const currentOly = getSelectedOlympiad();
      showAdminResult(
        'Los datos de monitoreo, clasificación y rúbricas se actualizaron correctamente desde Turso.',
        'success',
        'Datos Actualizados desde Turso',
        [
          { label: 'Olimpiada', value: currentOly?.name ?? 'Sin seleccionar' },
          { label: 'Equipos cargados', value: String(state.teams.length) },
          { label: 'Criterios de rúbrica', value: String(state.rubrics.length) },
        ]
      );
    } catch (err) {
      showAdminResult(
        err instanceof Error ? err.message : 'Error consultando datos actualizados en Turso.',
        'danger',
        'Error al Refrescar Turso'
      );
    } finally {
      btn.disabled = false;
    }
  });

  byId('btn-auto-evaluate').addEventListener('click', async () => {
    if (!state.selectedOlympiadId) return;
    const btn = byId<HTMLButtonElement>('btn-auto-evaluate');
    btn.disabled = true;
    const prevHtml = btn.innerHTML;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Evaluando...';
    try {
      const olympiadId = state.selectedOlympiadId;
      const res = await runWithLoadingModal(
        {
          title: 'Evaluando Rúbricas Automáticamente',
          message:
            'Sincronizando repositorios en GitHub e inspeccionando código fuente, README, licencia, pruebas y commits...',
          stepLabel: 'Paso 1 de 2 • Inspeccionando repositorios en GitHub',
          iconClass: 'bi-cpu',
          accent: 'magenta',
          initialPercent: 12,
          autoCap: 76,
          doneMessage: '¡Evaluación determinística completada!',
        },
        async (loader) => {
          const evalRes = await apiRequest<{
            teamsEvaluated: number;
            rubricsCount: number;
            results: Array<{ teamId: number; projectName: string; teamName: string; rubricScore: number }>;
            warnings?: string[];
          }>(`/olympiads/${olympiadId}/auto-evaluate`, { method: 'POST' });
          loader.setStep('Paso 2 de 2 • Actualizando puntajes desde Turso');
          loader.update(82, 'Guardando calificaciones y refrescando tabla y panel de evaluación...', 96);
          await loadMonitorAndEvalData(true);
          return evalRes;
        }
      );

      const warnings = res.warnings ?? [];
      const details: Array<{ label: string; value: string }> = [
        { label: 'Equipos evaluados', value: String(res.teamsEvaluated) },
        { label: 'Criterios aplicados', value: String(res.rubricsCount) },
        ...res.results.slice(0, 6).map((item) => ({
          label: item.teamName || item.projectName,
          value: `${item.rubricScore.toFixed(2)} pts`,
        })),
      ];
      if (warnings.length > 0) {
        details.push({ label: 'Advertencias GitHub', value: warnings.slice(0, 3).join(' | ') });
      }

      if (res.teamsEvaluated === 0) {
        showAdminResult(
          'Esta olimpiada aún no tiene equipos inscritos para evaluar.',
          'warning',
          'Sin Equipos para Evaluar',
          details
        );
      } else {
        showAdminResult(
          warnings.length > 0
            ? 'Evaluación determinística ejecutada con advertencias al consultar algunos repositorios en GitHub.'
            : 'Evaluación determinística completada sobre todos los repositorios participantes.',
          warnings.length > 0 ? 'warning' : 'success',
          'Rúbricas Evaluadas Automáticamente',
          details
        );
      }
    } catch (err) {
      showAdminResult(
        err instanceof Error ? err.message : 'Error ejecutando la evaluación automática.',
        'danger',
        'Error en Evaluación Automática'
      );
    } finally {
      btn.disabled = false;
      btn.innerHTML = prevHtml;
    }
  });

  byId('btn-sync-github-now').addEventListener('click', async () => {
    if (!state.selectedOlympiadId) return;
    const btn = byId<HTMLButtonElement>('btn-sync-github-now');
    btn.disabled = true;
    try {
      const olympiadId = state.selectedOlympiadId;
      const report = await runWithLoadingModal(
        {
          title: 'Sincronizando GitHub → Turso',
          message:
            'Consultando commits, ramas y fusiones (merges) de todos los repositorios participantes en GitHub (UPTPC)...',
          stepLabel: 'Paso 1 de 2 • Sincronizando actividad desde GitHub',
          iconClass: 'bi-github',
          accent: 'success',
          initialPercent: 14,
          autoCap: 72,
          doneMessage: '¡Sincronización con GitHub completada!',
        },
        async (loader) => {
          const syncReport = await apiRequest<SyncReport>('/sync', {
            method: 'POST',
            body: { olympiadId },
          });
          loader.setStep('Paso 2 de 2 • Refrescando consola desde Turso');
          loader.update(78, 'Actualizando tabla de monitoreo, KPIs y evaluación desde Turso...', 95);
          await loadMonitorAndEvalData(true);
          return syncReport;
        }
      );

      const syncDetails: Array<{ label: string; value: string }> = [
        { label: 'Equipos sincronizados', value: String(report.syncedTeams) },
        { label: 'Nuevos eventos', value: String(report.newLogs) },
        { label: 'Errores', value: String(report.errors.length) },
      ];
      if (report.errors.length > 0) {
        syncDetails.push({ label: 'Detalle', value: report.errors.slice(0, 3).join(' | ') });
      }

      showAdminResult(
        `GitHub sincronizado en Turso: ${report.syncedTeams} equipo(s), ${report.newLogs} nuevo(s) evento(s).`,
        report.errors.length > 0 ? 'warning' : 'success',
        'Sincronización GitHub → Turso',
        syncDetails
      );
    } catch (err) {
      showAdminResult(
        err instanceof Error ? err.message : 'Error sincronizando GitHub.',
        'danger',
        'Error al Sincronizar GitHub'
      );
    } finally {
      btn.disabled = false;
    }
  });

  byId('create-olympiad-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest<{ olympiad: Olympiad }>('/olympiads', {
        method: 'POST',
        body: {
          name: byId<HTMLInputElement>('new-oly-name').value.trim(),
          slug: byId<HTMLInputElement>('new-oly-slug').value.trim(),
          githubTopic: byId<HTMLInputElement>('new-oly-topic').value.trim(),
          category: getCategoryPickerValue(NEW_CAT_PICKER),
          maxMembers: Number(byId<HTMLInputElement>('new-oly-max-members').value),
          maxReposPerCaptain: Number(byId<HTMLInputElement>('new-oly-max-repos-captain').value),
          description: byId<HTMLTextAreaElement>('new-oly-description').value.trim(),
          imageUrl: byId<HTMLInputElement>('new-oly-image-url').value.trim() || null,
          status: byId<HTMLSelectElement>('new-oly-status').value as OlympiadStatus,
        },
      });
      byId<HTMLFormElement>('create-olympiad-form').reset();
      byId<HTMLInputElement>('new-oly-max-members').value = '4';
      byId<HTMLInputElement>('new-oly-max-repos-captain').value = '1';
      setEventImageState('new-oly', null);
      setCategoryPickerValue(NEW_CAT_PICKER, DEFAULT_OLYMPIAD_CATEGORY);
      state.selectedOlympiadId = data.olympiad.id;
      await loadOlympiads();
      await loadMonitorAndEvalData(true);
      showAdminResult(
        `Olimpiada "${data.olympiad.name}" creada correctamente en Turso.`,
        'success',
        'Olimpiada Creada',
        [
          { label: 'Nombre', value: data.olympiad.name },
          { label: 'Categoría', value: data.olympiad.category },
          { label: 'Máx. integrantes', value: String(data.olympiad.maxMembers) },
          { label: 'Máx. repos / capitán', value: String(data.olympiad.maxReposPerCaptain) },
          { label: 'Estado', value: data.olympiad.status },
        ]
      );
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error creando olimpiada.', 'danger');
    }
  });

  byId('btn-save-members-limit').addEventListener('click', async () => {
    const current = getSelectedOlympiad();
    if (!current || !state.user || !canEditTemplateAndRubrics(state.user.role)) return;
    const val = Number(byId<HTMLInputElement>('quick-max-members').value);
    if (!Number.isInteger(val) || val < 1 || val > 20) {
      showAdminResult('El máximo de participantes por equipo debe ser un entero entre 1 y 20.', 'warning');
      return;
    }
    const btn = byId<HTMLButtonElement>('btn-save-members-limit');
    btn.disabled = true;
    try {
      const updated = await apiRequest<{ olympiad: Olympiad }>(`/olympiads/${current.id}`, {
        method: 'PATCH',
        body: { maxMembers: val },
      });
      await loadOlympiads();
      showAdminResult(
        `Límite actualizado: cada equipo puede tener hasta ${updated.olympiad.maxMembers} participante(s) en "${updated.olympiad.name}".`,
        'success',
        'Máx. Participantes / Equipo Actualizado',
        [
          { label: 'Olimpiada', value: updated.olympiad.name },
          { label: 'Máx. participantes / equipo', value: String(updated.olympiad.maxMembers) },
        ]
      );
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error actualizando el máximo de participantes por equipo.', 'danger');
    } finally {
      btn.disabled = false;
    }
  });

  byId('btn-save-captain-limit').addEventListener('click', async () => {
    const current = getSelectedOlympiad();
    if (!current || !state.user || !canEditTemplateAndRubrics(state.user.role)) return;
    const val = Number(byId<HTMLInputElement>('quick-max-repos-captain').value);
    if (!Number.isInteger(val) || val < 1 || val > 20) {
      showAdminResult('El máximo de repositorios por capitán debe ser un entero entre 1 y 20.', 'warning');
      return;
    }
    const btn = byId<HTMLButtonElement>('btn-save-captain-limit');
    btn.disabled = true;
    try {
      const updated = await apiRequest<{ olympiad: Olympiad }>(`/olympiads/${current.id}`, {
        method: 'PATCH',
        body: { maxReposPerCaptain: val },
      });
      await loadOlympiads();
      showAdminResult(
        `Límite actualizado: cada capitán puede crear hasta ${updated.olympiad.maxReposPerCaptain} repositorio(s) en "${updated.olympiad.name}".`,
        'success',
        'Límite por Capitán Actualizado',
        [
          { label: 'Olimpiada', value: updated.olympiad.name },
          { label: 'Máx. repos / capitán', value: String(updated.olympiad.maxReposPerCaptain) },
        ]
      );
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error actualizando límite por capitán.', 'danger');
    } finally {
      btn.disabled = false;
    }
  });

  byId('btn-quick-toggle-status').addEventListener('click', async () => {
    const current = getSelectedOlympiad();
    if (!current || !state.user || !canManageOlympiads(state.user.role)) return;
    const nextStatus: OlympiadStatus = current.status === 'ACTIVE' ? 'CLOSED' : 'ACTIVE';
    try {
      const res = await apiRequest<{
        olympiad: Olympiad;
        closureSummary?: {
          totalTeams: number;
          lockedMainCount: number;
          lockedProduccionCount: number;
          missingProduccionCount: number;
          warnings: string[];
        };
      }>(`/olympiads/${current.id}`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      await loadOlympiads();
      await loadMonitorAndEvalData(false);
      if (nextStatus === 'CLOSED' && res.closureSummary) {
        const s = res.closureSummary;
        showAdminResult(
          `Olimpiada "${current.name}" CERRADA. Se congelaron ramas y se asignaron los trofeos Oro, Plata y Bronce en la clasificación.`,
          s.warnings.length > 0 ? 'warning' : 'success',
          'Olimpiada Cerrada Automáticamente',
          [
            { label: 'Equipos procesados', value: String(s.totalTeams) },
            { label: 'Ramas main cerradas', value: `${s.lockedMainCount}/${s.totalTeams}` },
            { label: 'Ramas produccion cerradas', value: `${s.lockedProduccionCount}/${s.totalTeams}` },
            { label: 'Sin rama produccion', value: String(s.missingProduccionCount) },
          ]
        );
      } else {
        showAdminResult(
          nextStatus === 'ACTIVE'
            ? `Olimpiada "${current.name}" ABIERTA para inscripciones.`
            : `Olimpiada "${current.name}" CERRADA (solo consulta de resultados).`,
          'success',
          'Estado Actualizado'
        );
      }
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error cambiando estado.', 'danger');
    }
  });

  byId('btn-open-duplicate').addEventListener('click', () => {
    const current = getSelectedOlympiad();
    if (!current) return;
    const suggestion = suggestNextEdition(current);
    byId<HTMLInputElement>('dup-oly-name').value = suggestion.name;
    byId<HTMLInputElement>('dup-oly-slug').value = suggestion.slug;
    byId<HTMLInputElement>('dup-oly-topic').value = suggestion.githubTopic;
    byId<HTMLInputElement>('dup-oly-max-members').value = String(current.maxMembers);
    byId<HTMLInputElement>('dup-oly-max-repos-captain').value = String(current.maxReposPerCaptain);
    byId<HTMLTextAreaElement>('dup-oly-description').value = current.description || '';
    setEventImageState('dup-oly', current.imageUrl);
    setCategoryPickerValue(DUP_CAT_PICKER, current.category);
    byId<HTMLSelectElement>('dup-oly-status').value = 'DRAFT';
    byId<HTMLInputElement>('dup-copy-rubrics').checked = true;
    byId<HTMLTextAreaElement>('dup-oly-template').value = current.readmeTemplate;
  });

  byId('duplicate-olympiad-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const current = getSelectedOlympiad();
    if (!current) return;
    try {
      const data = await apiRequest<{ olympiad: Olympiad; copiedRubricsCount: number }>(
        `/olympiads/${current.id}/duplicate`,
        {
          method: 'POST',
          body: {
            name: byId<HTMLInputElement>('dup-oly-name').value.trim(),
            slug: byId<HTMLInputElement>('dup-oly-slug').value.trim(),
            githubTopic: byId<HTMLInputElement>('dup-oly-topic').value.trim(),
            category: getCategoryPickerValue(DUP_CAT_PICKER),
            maxMembers: Number(byId<HTMLInputElement>('dup-oly-max-members').value),
            maxReposPerCaptain: Number(byId<HTMLInputElement>('dup-oly-max-repos-captain').value),
            description: byId<HTMLTextAreaElement>('dup-oly-description').value.trim(),
            imageUrl: byId<HTMLInputElement>('dup-oly-image-url').value.trim() || null,
            status: byId<HTMLSelectElement>('dup-oly-status').value as OlympiadStatus,
            copyRubrics: byId<HTMLInputElement>('dup-copy-rubrics').checked,
            readmeTemplate: byId<HTMLTextAreaElement>('dup-oly-template').value,
          },
        }
      );
      hideBootstrapModal('duplicate-olympiad-modal');
      state.selectedOlympiadId = data.olympiad.id;
      await loadOlympiads();
      await loadMonitorAndEvalData(true);
      showAdminResult(
        `Edición "${data.olympiad.name}" duplicada correctamente en Turso.`,
        'success',
        'Edición Duplicada',
        [
          { label: 'Nueva edición', value: data.olympiad.name },
          { label: 'Categoría', value: data.olympiad.category },
          { label: 'Máx. integrantes', value: String(data.olympiad.maxMembers) },
          { label: 'Máx. repos / capitán', value: String(data.olympiad.maxReposPerCaptain) },
          { label: 'Rúbricas copiadas', value: String(data.copiedRubricsCount) },
        ]
      );
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error duplicando olimpiada.', 'danger');
    }
  });

  byId('edit-olympiad-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.selectedOlympiadId || !state.user) return;
    const body: Record<string, unknown> = {
      readmeTemplate: byId<HTMLTextAreaElement>('edit-oly-template').value,
      maxMembers: Number(byId<HTMLInputElement>('edit-oly-max-members').value),
      maxReposPerCaptain: Number(byId<HTMLInputElement>('edit-oly-max-repos-captain').value),
    };
    if (canManageOlympiads(state.user.role)) {
      body.name = byId<HTMLInputElement>('edit-oly-name').value.trim();
      body.slug = byId<HTMLInputElement>('edit-oly-slug').value.trim();
      body.githubTopic = byId<HTMLInputElement>('edit-oly-topic').value.trim();
      body.category = getCategoryPickerValue(EDIT_CAT_PICKER);
      body.description = byId<HTMLTextAreaElement>('edit-oly-description').value.trim();
      body.imageUrl = byId<HTMLInputElement>('edit-oly-image-url').value.trim() || null;
      body.status = byId<HTMLSelectElement>('edit-oly-status').value;
    }
    try {
      const updated = await apiRequest<{
        olympiad: Olympiad;
        closureSummary?: {
          totalTeams: number;
          lockedMainCount: number;
          lockedProduccionCount: number;
          missingProduccionCount: number;
          warnings: string[];
        };
      }>(`/olympiads/${state.selectedOlympiadId}`, {
        method: 'PATCH',
        body,
      });
      await loadOlympiads();
      await loadMonitorAndEvalData(false);
      const closureDetails = updated.closureSummary
        ? [
            { label: 'Ramas main cerradas', value: `${updated.closureSummary.lockedMainCount}/${updated.closureSummary.totalTeams}` },
            { label: 'Ramas produccion cerradas', value: `${updated.closureSummary.lockedProduccionCount}/${updated.closureSummary.totalTeams}` },
          ]
        : [];
      showAdminResult(
        updated.closureSummary
          ? 'Olimpiada cerrada, ramas main/produccion congeladas y trofeos Oro/Plata/Bronce asignados.'
          : 'Olimpiada y plantilla README.md actualizadas en Turso.',
        'success',
        'Cambios Guardados en Turso',
        [
          { label: 'Olimpiada', value: updated.olympiad.name },
          { label: 'Categoría', value: updated.olympiad.category },
          { label: 'Máx. integrantes', value: String(updated.olympiad.maxMembers) },
          { label: 'Máx. repos / capitán', value: String(updated.olympiad.maxReposPerCaptain) },
          { label: 'Estado', value: updated.olympiad.status },
          { label: 'Plantilla README.md', value: `${updated.olympiad.readmeTemplate.length} caracteres` },
          ...closureDetails,
        ]
      );
    } catch (err) {
      showAdminResult(
        err instanceof Error ? err.message : 'Error guardando olimpiada.',
        'danger',
        'Error al Guardar en Turso'
      );
    }
  });

  byId('btn-delete-olympiad').addEventListener('click', async () => {
    const current = getSelectedOlympiad();
    if (!current || !window.confirm(`¿Eliminar la olimpiada "${current.name}" y todos sus equipos/rúbricas en Turso?`)) {
      return;
    }
    try {
      await apiRequest(`/olympiads/${current.id}`, { method: 'DELETE' });
      state.selectedOlympiadId = null;
      await loadOlympiads();
      await loadMonitorAndEvalData(true);
      showAdminResult(`Olimpiada "${current.name}" eliminada de Turso.`, 'success', 'Olimpiada Eliminada');
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error eliminando olimpiada.', 'danger');
    }
  });

  const bindMaxMembersLiveSync = (
    inputId: string,
    textareaId: string,
    updateHint = false
  ): void => {
    byId(inputId).addEventListener('input', () => {
      const val = Number(byId<HTMLInputElement>(inputId).value);
      if (!Number.isInteger(val) || val < 1 || val > 20) return;
      const area = byId<HTMLTextAreaElement>(textareaId);
      area.value = syncReadmeTemplateMembers(area.value, val);
      if (updateHint) updateTemplateMembersHint(val);
    });
  };

  bindMaxMembersLiveSync('edit-oly-max-members', 'edit-oly-template', true);
  bindMaxMembersLiveSync('dup-oly-max-members', 'dup-oly-template', false);

  byId('btn-preview-readme').addEventListener('click', () => {
    const current = getSelectedOlympiad();
    const maxMembers = Math.max(
      1,
      Math.min(20, Math.trunc(Number(byId<HTMLInputElement>('edit-oly-max-members').value) || current?.maxMembers || 4))
    );
    const olyName = byId<HTMLInputElement>('edit-oly-name').value.trim() || current?.name || 'Olimpiada UPTPC';
    const olySlug = byId<HTMLInputElement>('edit-oly-slug').value.trim() || current?.slug || 'olimpiada';
    const template = byId<HTMLTextAreaElement>('edit-oly-template').value;
    const sampleMembers = Array.from({ length: maxMembers }, (_, i) => ({
      name: `Integrante Ejemplo ${i + 1}`,
      github: `usuario${i + 1}`,
    }));
    const preview = renderReadmeTemplate(template, {
      projectName: 'Sistema Inteligente UPTPC',
      teamName: 'Equipo Innovación',
      description: 'Descripción generada automáticamente con los datos registrados por el equipo.',
      members: sampleMembers,
      repoUrl: `https://github.com/UPTPC/${olySlug}-equipo-innovacion`,
      repoSlug: `${olySlug}-equipo-innovacion`,
      olympiadName: olyName,
    });
    byId('preview-readme-subtitle').textContent =
      `Simulación con {{NOMBRE_PROYECTO}}, {{NOMBRE_EQUIPO}} y ${maxMembers} integrante(s)`;
    byId('preview-readme-content').textContent = preview;
    showBootstrapModal('preview-readme-modal');
  });

  byId('btn-restore-template').addEventListener('click', async () => {
    try {
      const current = getSelectedOlympiad();
      const maxVal = Number(byId<HTMLInputElement>('edit-oly-max-members').value) || current?.maxMembers || 4;
      const data = await apiRequest<{ template: string }>(`/olympiads/default-template?maxMembers=${maxVal}`);
      byId<HTMLTextAreaElement>('edit-oly-template').value = data.template;
      updateTemplateMembersHint(maxVal);
      showAlert(
        'admin-alert',
        `Borrador oficial cargado con ${maxVal} espacio(s) de integrantes (recuerda presionar Guardar).`,
        'info'
      );
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error cargando plantilla.', 'danger');
    }
  });

  byId('add-rubric-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.selectedOlympiadId) return;
    try {
      await apiRequest('/rubrics', {
        method: 'POST',
        body: {
          olympiadId: state.selectedOlympiadId,
          title: byId<HTMLInputElement>('rubric-title').value.trim(),
          maxPoints: Number(byId<HTMLInputElement>('rubric-max').value),
          description: byId<HTMLTextAreaElement>('rubric-desc').value.trim(),
          sortOrder: state.rubrics.length + 1,
        },
      });
      byId<HTMLFormElement>('add-rubric-form').reset();
      byId<HTMLSelectElement>('rubric-preset-select').value = '';
      await loadMonitorAndEvalData(true);
      showAdminResult('Criterio de rúbrica agregado correctamente en Turso.', 'success', 'Rúbrica Actualizada');
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error creando criterio.', 'danger');
    }
  });

  byId('edit-rubric-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = Number(byId<HTMLInputElement>('edit-rubric-id').value);
    if (!id) return;
    try {
      await apiRequest(`/rubrics/${id}`, {
        method: 'PATCH',
        body: {
          title: byId<HTMLInputElement>('edit-rubric-title').value.trim(),
          maxPoints: Number(byId<HTMLInputElement>('edit-rubric-max').value),
          description: byId<HTMLTextAreaElement>('edit-rubric-desc').value.trim(),
        },
      });
      hideBootstrapModal('edit-rubric-modal');
      await loadMonitorAndEvalData(true);
      showAdminResult('Criterio de rúbrica actualizado en Turso.', 'success', 'Rúbrica Actualizada');
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error actualizando criterio.', 'danger');
    }
  });

  byId('eval-team-select').addEventListener('change', () => void renderSelectedTeamEvaluation());

  byId('btn-open-manage-members').addEventListener('click', () => {
    const teamId = Number(byId<HTMLSelectElement>('eval-team-select').value);
    const team = state.teams.find((t) => t.id === teamId);
    if (!team) return;
    const oly = getSelectedOlympiad();
    openTeamMembersModal({
      team,
      maxMembers: oly?.maxMembers ?? 4,
      onSaved: () => loadMonitorAndEvalData(true),
    });
  });

  byId('btn-open-edit-team').addEventListener('click', () => {
    const teamId = Number(byId<HTMLSelectElement>('eval-team-select').value);
    const team = state.teams.find((t) => t.id === teamId);
    if (!team) return;
    byId<HTMLInputElement>('edit-team-project').value = team.projectName;
    byId<HTMLInputElement>('edit-team-name').value = team.teamName;
    byId<HTMLTextAreaElement>('edit-team-desc').value = team.description;
    byId<HTMLTextAreaElement>('edit-team-members').value = team.members
      .map((m) => `${m.name} | @${m.github}`)
      .join('\n');
  });

  byId('edit-team-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const teamId = Number(byId<HTMLSelectElement>('eval-team-select').value);
    if (!teamId) return;
    const rawLines = byId<HTMLTextAreaElement>('edit-team-members')
      .value.split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const parsedMembers = rawLines.map((line) => {
      const [namePart, ghPart] = line.split('|');
      return {
        name: (namePart || '').trim(),
        github: (ghPart || '').trim().replace(/^@+/, ''),
      };
    });

    try {
      await apiRequest(`/teams/${teamId}`, {
        method: 'PATCH',
        body: {
          projectName: byId<HTMLInputElement>('edit-team-project').value.trim(),
          teamName: byId<HTMLInputElement>('edit-team-name').value.trim(),
          description: byId<HTMLTextAreaElement>('edit-team-desc').value.trim(),
          ...(parsedMembers.length > 0 ? { members: parsedMembers } : {}),
        },
      });
      hideBootstrapModal('edit-team-modal');
      await loadMonitorAndEvalData(true);
      showAdminResult('Datos del equipo actualizados en Turso.', 'success', 'Equipo Actualizado');
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error actualizando equipo.', 'danger');
    }
  });

  byId('btn-delete-team').addEventListener('click', async () => {
    const teamId = Number(byId<HTMLSelectElement>('eval-team-select').value);
    const team = state.teams.find((t) => t.id === teamId);
    if (!team || !window.confirm(`¿Eliminar el equipo "${team.teamName}" de Turso?`)) return;
    try {
      await apiRequest(`/teams/${team.id}`, { method: 'DELETE' });
      await loadMonitorAndEvalData(true);
      showAdminResult(`Equipo "${team.teamName}" eliminado de Turso.`, 'success', 'Equipo Eliminado');
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error eliminando equipo.', 'danger');
    }
  });

  byId('rubric-scores-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const teamId = Number(byId<HTMLSelectElement>('eval-team-select').value);
    if (!teamId) return;

    const scores: Array<{ rubricId: number; score: number }> = [];
    document.querySelectorAll('.rubric-score-input').forEach((input) => {
      const el = input as HTMLInputElement;
      scores.push({ rubricId: Number(el.dataset.rubricId), score: Number(el.value) });
    });

    try {
      await apiRequest(`/teams/${teamId}/rubric-scores`, { method: 'PUT', body: { scores } });
      await loadMonitorAndEvalData(true);
      showAdminResult('Puntajes de rúbrica guardados en Turso.', 'success', 'Evaluación Guardada');
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error guardando rúbrica.', 'danger');
    }
  });

  byId('bonus-score-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const teamId = Number(byId<HTMLSelectElement>('eval-team-select').value);
    if (!teamId) return;
    try {
      await apiRequest(`/teams/${teamId}/bonus`, {
        method: 'PATCH',
        body: {
          manualBonusScore: Number(byId<HTMLInputElement>('eval-bonus-score').value),
          evaluatorNotes: byId<HTMLInputElement>('eval-notes').value.trim(),
        },
      });
      await loadMonitorAndEvalData(true);
      showAdminResult('Puntaje manual del evaluador actualizado en Turso.', 'success', 'Puntaje Guardado');
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error guardando puntaje manual.', 'danger');
    }
  });

  byId('btn-toggle-freeze').addEventListener('click', async () => {
    const teamId = Number(byId<HTMLSelectElement>('eval-team-select').value);
    const team = state.teams.find((t) => t.id === teamId);
    if (!team) return;
    try {
      const res = await apiRequest<{ githubBranchProtection: { warning?: string } }>(
        `/teams/${team.id}/freeze`,
        { method: 'PATCH', body: { freeze: !team.mainFrozen } }
      );
      await loadMonitorAndEvalData(true);
      const msg = res.githubBranchProtection.warning
        ? `Estado main actualizado. ${res.githubBranchProtection.warning}`
        : 'Estado de rama main actualizado correctamente.';
      showAdminResult(
        msg,
        res.githubBranchProtection.warning ? 'warning' : 'success',
        'Control de Rama main'
      );
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error cambiando congelamiento.', 'danger');
    }
  });

  const saveAdminVercel = async (vercelUrl: string | null): Promise<void> => {
    const teamId = Number(byId<HTMLSelectElement>('eval-team-select').value);
    if (!teamId) return;
    try {
      const res = await apiRequest<{ team: LeaderboardEntry }>(`/teams/${teamId}/deploy-url`, {
        method: 'PATCH',
        body: { vercelUrl },
      });
      await loadMonitorAndEvalData(true);
      showAdminResult(
        res.team.vercelUrl
          ? `URL de Vercel guardada (${res.team.vercelUrl}) para la tabla de posiciones.`
          : 'URL de Vercel removida del equipo.',
        'success',
        'Despliegue Actualizado'
      );
    } catch (err) {
      showAdminResult(
        err instanceof Error ? err.message : 'Error guardando URL de despliegue.',
        'danger'
      );
    }
  };

  byId('monitor-teams-body').addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const clearBtn = target?.closest<HTMLButtonElement>('.js-clear-vercel');
    if (!clearBtn) return;
    event.stopPropagation();

    const teamId = Number(clearBtn.dataset.teamId);
    const team = state.teams.find((t) => t.id === teamId);
    if (!team || !team.vercelUrl) return;
    if (
      !window.confirm(
        `¿Quitar el enlace de Vercel (${team.vercelUrl}) del equipo "${team.teamName}" (UPTPC/${team.githubRepo})?`
      )
    ) {
      return;
    }
    void (async () => {
      try {
        await apiRequest<{ team: LeaderboardEntry }>(`/teams/${teamId}/deploy-url`, {
          method: 'PATCH',
          body: { vercelUrl: null },
        });
        await loadMonitorAndEvalData(true);
        showAdminResult(
          `URL de Vercel removida de "${team.teamName}".`,
          'success',
          'Despliegue Actualizado'
        );
      } catch (err) {
        showAdminResult(
          err instanceof Error ? err.message : 'Error quitando URL de despliegue.',
          'danger'
        );
      }
    })();
  });

  byId('btn-admin-save-vercel').addEventListener('click', () => {
    const val = byId<HTMLInputElement>('admin-vercel-url-input').value.trim();
    void saveAdminVercel(val || null);
  });

  byId('btn-admin-clear-vercel').addEventListener('click', () => {
    void saveAdminVercel(null);
  });

  byId('create-user-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/users', {
        method: 'POST',
        body: {
          username: byId<HTMLInputElement>('new-user-username').value.trim(),
          displayName: byId<HTMLInputElement>('new-user-display').value.trim(),
          role: byId<HTMLSelectElement>('new-user-role').value as UserRole,
          password: byId<HTMLInputElement>('new-user-password').value,
        },
      });
      byId<HTMLFormElement>('create-user-form').reset();
      await loadUsers();
      showAdminResult('Cuenta creada correctamente en Turso.', 'success', 'Usuario Creado');
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error creando cuenta.', 'danger');
    }
  });

  byId('edit-user-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = Number(byId<HTMLInputElement>('edit-user-id').value);
    if (!id) return;
    const body: Record<string, unknown> = {
      displayName: byId<HTMLInputElement>('edit-user-display').value.trim(),
      role: byId<HTMLSelectElement>('edit-user-role').value,
      isActive: byId<HTMLInputElement>('edit-user-active').checked,
    };
    const newPass = byId<HTMLInputElement>('edit-user-password').value.trim();
    if (newPass) body.password = newPass;

    try {
      await apiRequest(`/users/${id}`, { method: 'PATCH', body });
      hideBootstrapModal('edit-user-modal');
      await loadUsers();
      showAdminResult('Cuenta actualizada correctamente en Turso.', 'success', 'Usuario Actualizado');
    } catch (err) {
      showAdminResult(err instanceof Error ? err.message : 'Error actualizando cuenta.', 'danger');
    }
  });

  document.querySelectorAll<HTMLButtonElement>('#admin-tabs button[data-bs-toggle="pill"]').forEach((btn) => {
    btn.addEventListener('shown.bs.tab', () => {
      if (suppressAdminTabHistory || !state.user) return;
      const section = ADMIN_TAB_BTN_TO_SECTION[btn.id];
      if (!section) return;
      const nextUrl = buildAdminOlyUrl(section, adminOlyIsShortRoot);
      if (window.location.pathname !== nextUrl) {
        window.history.pushState({ section }, '', nextUrl);
      }
    });
  });

  window.addEventListener('popstate', () => {
    if (!state.user) return;
    const next = parseAdminOlyRoute(window.location.pathname, window.location.search);
    adminOlyIsShortRoot = next.isShortRoot;
    activateAdminOlySection(next.tab, false);
  });

  try {
    const session = await apiRequest<{ user: AuthUser | null }>('/auth/me');
    if (session.user) {
      await onAuthenticated(session.user);
    }
  } catch {
    // Stay on login view
  }
}

void initAdmin();
