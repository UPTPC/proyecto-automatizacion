// NUEVO: Botón transversal "Ver Despliegue" con detección de plataforma para tablas CTF
import type { CtfEquipo } from '../../shared/competenciasTypes.js';
import { getDeployPlatformLabel } from '../../shared/competenciasUtils.js';
import { esc } from '../shared/dom.js';

export function renderCtfDeployButton(equipo: Pick<CtfEquipo, 'deploymentUrl' | 'deploymentPlatform'>): string {
  if (!equipo.deploymentUrl) {
    return `<span class="badge bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle">Sin despliegue</span>`;
  }
  const label = getDeployPlatformLabel(equipo.deploymentPlatform);
  const icon =
    equipo.deploymentPlatform === 'github-pages'
      ? 'bi-github'
      : equipo.deploymentPlatform === 'vercel'
        ? 'bi-triangle-fill'
        : 'bi-globe2';
  const btnCls =
    equipo.deploymentPlatform === 'github-pages'
      ? 'btn-outline-success'
      : equipo.deploymentPlatform === 'vercel'
        ? 'btn-outline-info'
        : 'btn-outline-primary';

  return `
    <a href="${esc(equipo.deploymentUrl)}" target="_blank" rel="noopener noreferrer"
       class="btn btn-xs js-deploy-link ${btnCls}" title="${esc(equipo.deploymentUrl)}">
      <i class="bi ${icon} me-1"></i>Ver Despliegue (${esc(label)})
    </a>
  `;
}
