import type { ActivityType, OlympiadStatus, UserRole } from '../../shared/types.js';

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

export function activityBadge(type: ActivityType): string {
  const map: Record<ActivityType, { cls: string; icon: string; label: string }> = {
    COMMIT: { cls: 'bg-primary-subtle text-primary border border-primary-subtle', icon: 'bi-git', label: 'COMMIT' },
    BRANCH: { cls: 'bg-info-subtle text-info-emphasis border border-info-subtle', icon: 'bi-diagram-2', label: 'RAMA' },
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
