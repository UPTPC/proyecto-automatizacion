import type { ActivitySubtype, ActivityType, OlympiadStatus, UserRole } from '../../shared/types.js';

export function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemento #${id} no encontrado en el DOM.`);
  return el as T;
}

export function showAlert(
  containerId: string,
  message: string,
  variant: 'success' | 'danger' | 'warning' | 'info' = 'info'
): void {
  const box = document.getElementById(containerId);
  if (!box) return;
  box.innerHTML = `
    <div class="alert alert-${variant} alert-dismissible fade show py-2 px-3 small mb-3" role="alert">
      ${esc(message)}
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `;
}

export function clearAlert(containerId: string): void {
  const box = document.getElementById(containerId);
  if (box) box.innerHTML = '';
}

export interface FeedbackModalOptions {
  title?: string;
  message: string;
  variant?: 'success' | 'danger' | 'warning' | 'info';
  details?: Array<{ label: string; value: string }>;
}

const MODAL_VARIANT_CFG: Record<
  'success' | 'danger' | 'warning' | 'info',
  { headerCls: string; iconCls: string; defaultTitle: string; btnCls: string }
> = {
  success: {
    headerCls: 'bg-success text-white',
    iconCls: 'bi-check-circle-fill text-success',
    defaultTitle: 'Actualización Aplicada',
    btnCls: 'btn-success',
  },
  danger: {
    headerCls: 'bg-danger text-white',
    iconCls: 'bi-x-octagon-fill text-danger',
    defaultTitle: 'Error en la Operación',
    btnCls: 'btn-danger',
  },
  warning: {
    headerCls: 'bg-warning text-dark',
    iconCls: 'bi-exclamation-triangle-fill text-warning',
    defaultTitle: 'Completado con Advertencias',
    btnCls: 'btn-warning',
  },
  info: {
    headerCls: 'text-white',
    iconCls: 'bi-info-circle-fill text-primary',
    defaultTitle: 'Información del Sistema',
    btnCls: 'btn-uptpc',
  },
};

function ensureFeedbackModalElement(): HTMLElement {
  let modalEl = document.getElementById('uptpc-feedback-modal');
  if (modalEl) return modalEl;

  modalEl = document.createElement('div');
  modalEl.id = 'uptpc-feedback-modal';
  modalEl.className = 'modal fade';
  modalEl.tabIndex = -1;
  modalEl.setAttribute('aria-hidden', 'true');
  modalEl.innerHTML = `
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div id="uptpc-fb-header" class="modal-header">
          <h2 id="uptpc-fb-title" class="modal-title h6 fw-bold mb-0"></h2>
          <button type="button" id="uptpc-fb-close-x" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <div class="modal-body p-4 text-center">
          <div class="mb-3">
            <i id="uptpc-fb-icon" class="bi" style="font-size: 3rem;"></i>
          </div>
          <p id="uptpc-fb-message" class="fw-semibold mb-3"></p>
          <div id="uptpc-fb-details" class="text-start small rounded border p-3 bg-light d-none"></div>
        </div>
        <div class="modal-footer bg-light justify-content-center">
          <button type="button" id="uptpc-fb-ok" class="btn btn-sm px-4" data-bs-dismiss="modal">Entendido</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modalEl);
  return modalEl;
}

/**
 * Displays a visual Bootstrap modal confirming success or showing errors,
 * while optionally syncing the top inline alert container.
 */
export function showFeedbackModal(
  options: FeedbackModalOptions,
  inlineAlertId?: string
): void {
  const variant = options.variant ?? 'info';
  if (inlineAlertId) {
    showAlert(inlineAlertId, options.message, variant);
  }

  const cfg = MODAL_VARIANT_CFG[variant];
  const modalEl = ensureFeedbackModalElement();
  const headerEl = byId('uptpc-fb-header');
  const closeX = byId('uptpc-fb-close-x');
  const titleEl = byId('uptpc-fb-title');
  const iconEl = byId('uptpc-fb-icon');
  const msgEl = byId('uptpc-fb-message');
  const detailsEl = byId('uptpc-fb-details');
  const okBtn = byId('uptpc-fb-ok');

  headerEl.className = `modal-header ${cfg.headerCls}`;
  headerEl.style.background =
    variant === 'info'
      ? 'linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%)'
      : '';
  closeX.className = variant === 'warning' ? 'btn-close' : 'btn-close btn-close-white';
  titleEl.textContent = options.title ?? cfg.defaultTitle;
  iconEl.className = `bi ${cfg.iconCls}`;
  msgEl.textContent = options.message;
  okBtn.className = `btn btn-sm px-4 ${cfg.btnCls}`;

  if (options.details && options.details.length > 0) {
    detailsEl.classList.remove('d-none');
    detailsEl.innerHTML = options.details
      .map(
        (d) =>
          `<div class="d-flex justify-content-between gap-2 py-1 border-bottom border-secondary-subtle">
             <span class="text-muted">${esc(d.label)}:</span>
             <span class="fw-semibold text-end">${esc(d.value)}</span>
           </div>`
      )
      .join('');
  } else {
    detailsEl.classList.add('d-none');
    detailsEl.innerHTML = '';
  }

  openBootstrapModal(modalEl);
}

export function openBootstrapModal(modalEl: HTMLElement): void {
  const bs = (
    window as unknown as {
      bootstrap?: { Modal?: { getOrCreateInstance: (el: HTMLElement) => { show: () => void } } };
    }
  ).bootstrap;
  bs?.Modal?.getOrCreateInstance(modalEl).show();
}

export function hideBootstrapModal(modalEl: HTMLElement): void {
  const bs = (
    window as unknown as {
      bootstrap?: { Modal?: { getOrCreateInstance: (el: HTMLElement) => { hide: () => void } } };
    }
  ).bootstrap;
  bs?.Modal?.getOrCreateInstance(modalEl).hide();
}

export interface ImageModalOptions {
  title: string;
  imageUrl: string;
  subtitle?: string;
}

function ensureImageModalElement(): HTMLElement {
  let modalEl = document.getElementById('uptpc-image-modal');
  if (modalEl) return modalEl;

  modalEl = document.createElement('div');
  modalEl.id = 'uptpc-image-modal';
  modalEl.className = 'modal fade';
  modalEl.tabIndex = -1;
  modalEl.setAttribute('aria-hidden', 'true');
  modalEl.innerHTML = `
    <div class="modal-dialog modal-xl modal-fullscreen-sm-down modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div>
            <h2 id="uptpc-img-modal-title" class="modal-title h6 fw-bold mb-0"></h2>
            <div id="uptpc-img-modal-meta" class="small text-white-50"></div>
          </div>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <div id="uptpc-img-modal-body" class="modal-body p-3 text-center bg-light" style="overflow: auto; max-height: 82vh;">
          <img id="uptpc-img-modal-img" src="" alt="Imagen ampliada del evento" class="rounded shadow-sm" style="width: auto; height: auto; max-width: 100%; max-height: 76vh;">
        </div>
        <div class="modal-footer bg-light d-flex flex-wrap justify-content-between gap-2">
          <button type="button" id="uptpc-img-modal-zoom-btn" class="btn btn-sm btn-outline-uptpc">
            <i class="bi bi-arrows-fullscreen me-1"></i>Ver en tamaño original (1:1)
          </button>
          <button type="button" class="btn btn-sm btn-uptpc px-4" data-bs-dismiss="modal">Cerrar</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modalEl);

  const zoomBtn = byId<HTMLButtonElement>('uptpc-img-modal-zoom-btn');
  const modalImg = byId<HTMLImageElement>('uptpc-img-modal-img');
  zoomBtn.addEventListener('click', () => {
    const isFull = modalImg.dataset.zoomMode === 'full';
    if (isFull) {
      modalImg.dataset.zoomMode = 'fit';
      modalImg.style.maxWidth = '100%';
      modalImg.style.maxHeight = '76vh';
      zoomBtn.innerHTML = '<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tamaño original (1:1)';
    } else {
      modalImg.dataset.zoomMode = 'full';
      modalImg.style.maxWidth = 'none';
      modalImg.style.maxHeight = 'none';
      zoomBtn.innerHTML = '<i class="bi bi-fullscreen-exit me-1"></i>Ajustar a pantalla';
    }
  });

  return modalEl;
}

/**
 * Displays an event image in a centered Bootstrap modal without leaving the page.
 */
export function showImageModal(options: ImageModalOptions): void {
  const modalEl = ensureImageModalElement();
  const titleEl = byId('uptpc-img-modal-title');
  const metaEl = byId('uptpc-img-modal-meta');
  const bodyEl = byId('uptpc-img-modal-body');
  const imgEl = byId<HTMLImageElement>('uptpc-img-modal-img');
  const zoomBtn = byId<HTMLButtonElement>('uptpc-img-modal-zoom-btn');

  titleEl.textContent = options.title || 'Imagen del Evento';
  metaEl.textContent = options.subtitle || '';
  imgEl.dataset.zoomMode = 'fit';
  imgEl.style.width = 'auto';
  imgEl.style.height = 'auto';
  imgEl.style.maxWidth = '100%';
  imgEl.style.maxHeight = '76vh';
  zoomBtn.innerHTML = '<i class="bi bi-arrows-fullscreen me-1"></i>Ver en tamaño original (1:1)';
  bodyEl.scrollTop = 0;
  bodyEl.scrollLeft = 0;

  const updateDims = (): void => {
    if (imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
      const dims = `${imgEl.naturalWidth} × ${imgEl.naturalHeight} px`;
      metaEl.textContent = options.subtitle ? `${options.subtitle} • ${dims}` : dims;
    }
  };
  imgEl.onload = updateDims;
  imgEl.alt = options.title || 'Imagen del evento';
  imgEl.src = options.imageUrl;
  updateDims();

  openBootstrapModal(modalEl);
}

export interface PdfModalOptions {
  title: string;
  viewUrl: string;
  downloadUrl: string;
  downloadFileName?: string;
  subtitle?: string;
}

function ensurePdfModalElement(): HTMLElement {
  let modalEl = document.getElementById('uptpc-pdf-modal');
  if (modalEl) return modalEl;

  modalEl = document.createElement('div');
  modalEl.id = 'uptpc-pdf-modal';
  modalEl.className = 'modal fade';
  modalEl.tabIndex = -1;
  modalEl.setAttribute('aria-hidden', 'true');
  modalEl.innerHTML = `
    <div class="modal-dialog modal-xl modal-fullscreen-md-down modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header text-white" style="background: linear-gradient(135deg, var(--uptpc-blue) 0%, var(--uptpc-blue-accent) 100%);">
          <div>
            <h2 id="uptpc-pdf-modal-title" class="modal-title h6 fw-bold mb-0"></h2>
            <div id="uptpc-pdf-modal-subtitle" class="small text-white-50"></div>
          </div>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <div class="modal-body p-0 bg-dark-subtle">
          <iframe id="uptpc-pdf-modal-frame" title="Visor PDF en línea" style="width: 100%; height: 76vh; border: 0; display: block;"></iframe>
        </div>
        <div class="modal-footer bg-light d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span class="small text-muted">
            <i class="bi bi-cloud-check me-1 text-primary"></i>Alojado en Cloudflare R2 • Si tu móvil no muestra la vista previa, usa Descargar PDF.
          </span>
          <div class="d-flex gap-2">
            <a id="uptpc-pdf-modal-download" href="#" download class="btn btn-sm btn-uptpc">
              <i class="bi bi-download me-1"></i>Descargar PDF
            </a>
            <button type="button" class="btn btn-sm btn-outline-secondary px-3" data-bs-dismiss="modal">Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modalEl);
  return modalEl;
}

/**
 * Displays a PDF inline inside a Bootstrap modal with a direct download action.
 */
export function showPdfModal(options: PdfModalOptions): void {
  const modalEl = ensurePdfModalElement();
  const titleEl = byId('uptpc-pdf-modal-title');
  const subtitleEl = byId('uptpc-pdf-modal-subtitle');
  const frameEl = byId<HTMLIFrameElement>('uptpc-pdf-modal-frame');
  const downloadEl = byId<HTMLAnchorElement>('uptpc-pdf-modal-download');

  titleEl.textContent = options.title;
  subtitleEl.textContent = options.subtitle || '';
  if (frameEl.getAttribute('src') !== options.viewUrl) {
    frameEl.setAttribute('src', options.viewUrl);
  }
  downloadEl.href = options.downloadUrl;
  downloadEl.download = options.downloadFileName || 'documento.pdf';

  openBootstrapModal(modalEl);
}

export function olympiadStatusBadge(status: OlympiadStatus): string {
  const map: Record<OlympiadStatus, { cls: string; label: string }> = {
    ACTIVE: { cls: 'text-bg-success', label: 'Activa' },
    DRAFT: { cls: 'text-bg-secondary', label: 'Borrador' },
    CLOSED: { cls: 'text-bg-dark', label: 'Cerrada' },
  };
  const cfg = map[status] ?? { cls: 'text-bg-secondary', label: status };
  return `<span class="badge ${cfg.cls}">${esc(cfg.label)}</span>`;
}

export function roleBadge(role: UserRole): string {
  const map: Record<UserRole, string> = {
    SUPER_ADMIN: 'bg-primary',
    ADMIN: 'bg-info text-dark',
    EVALUADOR: 'bg-warning text-dark',
  };
  return `<span class="badge ${map[role] ?? 'bg-secondary'}">${esc(role)}</span>`;
}

export function activityBadge(type: ActivityType, subtype?: ActivitySubtype): string {
  if (type === 'BRANCH') {
    if (subtype === 'MEMBER_CHANGE') {
      return '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle"><i class="bi bi-people-fill me-1"></i>BITÁCORA EQUIPO</span>';
    }
    if (subtype === 'DELETED') {
      return '<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-trash me-1"></i>RAMA ELIMINADA</span>';
    }
    if (subtype === 'UPDATED') {
      return '<span class="badge bg-indigo-subtle text-primary border border-primary-subtle" style="background-color:#EEF2FF;"><i class="bi bi-arrow-up-circle me-1"></i>RAMA ACTUALIZADA</span>';
    }
    return '<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle"><i class="bi bi-diagram-2 me-1"></i>RAMA CREADA</span>';
  }
  const map: Record<'COMMIT' | 'MERGE', { cls: string; icon: string; label: string }> = {
    COMMIT: { cls: 'bg-primary-subtle text-primary border border-primary-subtle', icon: 'bi-git', label: 'COMMIT' },
    MERGE: { cls: 'bg-success-subtle text-success border border-success-subtle', icon: 'bi-sign-merge-left', label: 'MERGE' },
  };
  const cfg = map[type] ?? { cls: 'bg-secondary', icon: 'bi-circle', label: type };
  return `<span class="badge ${cfg.cls}"><i class="bi ${cfg.icon} me-1"></i>${esc(cfg.label)}</span>`;
}

export function freezeBadge(frozen: boolean): string {
  return frozen
    ? `<span class="badge bg-danger-subtle text-danger border border-danger-subtle"><i class="bi bi-lock-fill me-1"></i>main congelada</span>`
    : `<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-unlock me-1"></i>main abierta</span>`;
}

/**
 * Binds show/hide password eye toggle buttons (`data-toggle-password="inputId"`).
 */
export function initPasswordToggles(root: ParentNode = document): void {
  root.querySelectorAll<HTMLButtonElement>('[data-toggle-password]').forEach((btn) => {
    if (btn.dataset.pwBound === '1') return;
    btn.dataset.pwBound = '1';

    btn.addEventListener('click', () => {
      const targetId = btn.dataset.togglePassword;
      if (!targetId) return;
      const input = document.getElementById(targetId) as HTMLInputElement | null;
      if (!input) return;

      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = showing ? 'bi bi-eye' : 'bi bi-eye-slash';
      }
      btn.setAttribute('aria-label', showing ? 'Mostrar contraseña' : 'Ocultar contraseña');
    });
  });
}
