import type {
  CreateInstitutionalRepoResponse,
  InstitutionalRepoRecord,
  ParticipantSession,
} from '../shared/types.js';
import {
  buildInstitutionalAboutDescription,
  buildInstitutionalRepoName,
  formatDateTime,
  GITHUB_ABOUT_MAX_LENGTH,
} from '../shared/utils.js';
import { apiRequest } from './shared/api.js';
import { byId, esc, openBootstrapModal, showAlert, showFeedbackModal } from './shared/dom.js';

export interface AttachedProjectFile {
  path: string;
  file: File;
}

interface FormWindowBridge extends Window {
  __uptpcGetInstitutionalPayload?: () => {
    rol: string;
    programa: string;
    tipoTitulo: string;
    areas: string[];
    authors: Array<{ name: string; ciType: 'V' | 'E'; cedula: string }>;
    tutorMetodologico: string;
    tutorEmpresarial: string;
    projectName: string;
    projectDescription: string;
  } | null;
  __uptpcResetInstitutionalForm?: () => void;
  __uptpcUpdateSlugPreview?: () => void;
  __uptpcUpdateAboutPreview?: () => void;
  __uptpcGetGithubLogin?: () => string;
  __uptpcOnInstitutionalCreated?: () => void;
}

function getOAuthNextTarget(): '/' | '/lista' {
  return /^\/lista(\/|\.html)?$/i.test(window.location.pathname) ? '/lista' : '/';
}

function isHostedInsideModal(): boolean {
  const modal = document.getElementById('modalCrearProyecto');
  return Boolean(modal && modal.classList.contains('show'));
}

const IGNORED_PATH_SEGMENTS = new Set([
  '.git',
  'node_modules',
  '.next',
  '.nuxt',
  '.cache',
  'dist',
  'build',
  '__pycache__',
  '.venv',
  'venv',
]);

const MAX_SINGLE_FILE_WARNING_BYTES = 25 * 1024 * 1024;

interface InstState {
  oauthEnabled: boolean;
  participant: ParticipantSession | null;
  myRepos: InstitutionalRepoRecord[];
  files: AttachedProjectFile[];
  ignoredCount: number;
}

const state: InstState = {
  oauthEnabled: false,
  participant: null,
  myRepos: [],
  files: [],
  ignoredCount: 0,
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function normalizeRelativePath(rawPath: string, stripTopFolder: boolean): string | null {
  const cleaned = rawPath
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .split('/')
    .filter((seg) => seg && seg !== '.' && seg !== '..');

  if (cleaned.length === 0) return null;

  const segments = stripTopFolder && cleaned.length > 1 ? cleaned.slice(1) : cleaned;
  if (segments.length === 0) return null;

  for (const seg of segments) {
    if (IGNORED_PATH_SEGMENTS.has(seg)) return null;
  }

  const fileName = segments[segments.length - 1] || '';
  if (
    fileName === '.DS_Store' ||
    fileName === 'Thumbs.db' ||
    fileName === '.env' ||
    fileName.startsWith('.env.')
  ) {
    return null;
  }

  let finalPath = segments.join('/');
  if (finalPath.toLowerCase() === 'license') {
    return null;
  }
  if (finalPath.toLowerCase() === 'readme.md') {
    finalPath = 'README-adjunto.md';
  }
  return finalPath;
}

function addFilesToState(fileList: FileList | File[], isFolderSelection: boolean): void {
  const existingMap = new Map(state.files.map((item) => [item.path, item]));
  let ignored = 0;

  for (const file of Array.from(fileList)) {
    const rawRel =
      isFolderSelection && file.webkitRelativePath ? file.webkitRelativePath : file.name;
    const normPath = normalizeRelativePath(rawRel, isFolderSelection);
    if (!normPath) {
      ignored++;
      continue;
    }
    existingMap.set(normPath, { path: normPath, file });
  }

  state.files = Array.from(existingMap.values()).sort((a, b) => a.path.localeCompare(b.path));
  state.ignoredCount += ignored;
  renderFilesPreview();
}

function renderFilesPreview(): void {
  const summaryEl = byId('inst-files-summary');
  const listEl = byId('inst-files-list');
  const clearBtn = byId<HTMLButtonElement>('btn-inst-clear-files');
  const warningEl = byId('inst-files-warning');

  clearBtn.classList.toggle('d-none', state.files.length === 0);

  if (state.files.length === 0) {
    summaryEl.textContent =
      state.ignoredCount > 0
        ? `Sin archivos seleccionados (${state.ignoredCount} archivo(s) ignorados como .git / node_modules / .env).`
        : 'Ningún archivo adjunto todavía. Puedes subir el proyecto ahora o después desde tu terminal.';
    listEl.innerHTML = '';
    listEl.classList.add('d-none');
    warningEl.classList.add('d-none');
    return;
  }

  const totalBytes = state.files.reduce((acc, item) => acc + item.file.size, 0);
  const largeFiles = state.files.filter((item) => item.file.size > MAX_SINGLE_FILE_WARNING_BYTES);

  summaryEl.innerHTML = `<strong>${state.files.length}</strong> archivo(s) listos (${formatBytes(totalBytes)} total) • Subida directa a GitHub API${
    state.ignoredCount > 0 ? ` • <span class="text-muted">${state.ignoredCount} ignorado(s)</span>` : ''
  }`;

  if (largeFiles.length > 0) {
    warningEl.classList.remove('d-none');
    warningEl.innerHTML = `<i class="bi bi-exclamation-triangle me-1"></i>Hay ${largeFiles.length} archivo(s) mayor(es) a 25 MB. Si GitHub REST API rechaza alguno por tamaño, usa el comando de terminal que te mostraremos al finalizar.`;
  } else {
    warningEl.classList.add('d-none');
  }

  listEl.classList.remove('d-none');
  listEl.innerHTML = state.files
    .map(
      (item, idx) => `
      <div class="d-flex justify-content-between align-items-center gap-2 py-1 px-2 border-bottom small">
        <div class="text-truncate" title="${esc(item.path)}">
          <i class="bi bi-file-earmark-code text-primary me-1"></i>
          <code>${esc(item.path)}</code>
        </div>
        <div class="d-flex align-items-center gap-2 flex-shrink-0">
          <span class="badge bg-light text-dark border">${esc(formatBytes(item.file.size))}</span>
          <button type="button" class="btn btn-xs btn-outline-danger js-remove-inst-file" data-idx="${idx}" title="Quitar archivo">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
      </div>`
    )
    .join('');

  listEl.querySelectorAll<HTMLButtonElement>('.js-remove-inst-file').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      if (Number.isInteger(idx) && idx >= 0) {
        state.files.splice(idx, 1);
        renderFilesPreview();
      }
    });
  });
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error(`No se pudo leer el archivo ${file.name}.`));
        return;
      }
      const commaIdx = reader.result.indexOf(',');
      resolve(commaIdx >= 0 ? reader.result.slice(commaIdx + 1) : reader.result);
    };
    reader.onerror = () => reject(new Error(`Error leyendo el archivo ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

async function githubDirectJson<T>(
  url: string,
  token: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await fetch(url, {
    method: options.method ?? 'GET',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    parsed = {};
  }

  if (!res.ok) {
    const msg = typeof parsed.message === 'string' ? parsed.message : `HTTP ${res.status}`;
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return parsed as T;
}

async function uploadFilesDirectlyToGitHub(params: {
  owner: string;
  repo: string;
  branch: string;
  token: string;
  files: AttachedProjectFile[];
  onProgress: (done: number, total: number, currentPath: string) => void;
}): Promise<number> {
  const { owner, repo, branch, token, files, onProgress } = params;
  const apiBase = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  let refData: { object?: { sha?: string } } | null = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      refData = await githubDirectJson<{ object?: { sha?: string } }>(
        `${apiBase}/git/ref/heads/${encodeURIComponent(branch)}`,
        token
      );
      if (refData?.object?.sha) break;
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 403 || status === 401 || attempt === 3) {
        throw err;
      }
      await sleep(500);
    }
  }

  const headCommitSha = refData?.object?.sha;
  if (!headCommitSha) {
    throw new Error('No se pudo obtener la referencia inicial de la rama main en GitHub.');
  }

  const commitData = await githubDirectJson<{ tree?: { sha?: string } }>(
    `${apiBase}/git/commits/${headCommitSha}`,
    token
  );
  const baseTreeSha = commitData.tree?.sha;
  if (!baseTreeSha) {
    throw new Error('No se pudo leer el árbol base del repositorio en GitHub.');
  }

  const treeEntries: Array<{ path: string; mode: '100644'; type: 'blob'; sha: string }> = [];
  for (let i = 0; i < files.length; i++) {
    const item = files[i]!;
    onProgress(i + 1, files.length, item.path);
    const base64 = await readFileAsBase64(item.file);
    const blob = await githubDirectJson<{ sha?: string }>(`${apiBase}/git/blobs`, token, {
      method: 'POST',
      body: { content: base64, encoding: 'base64' },
    });
    if (!blob.sha) {
      throw new Error(`GitHub no devolvió SHA para el archivo ${item.path}.`);
    }
    treeEntries.push({
      path: item.path,
      mode: '100644',
      type: 'blob',
      sha: blob.sha,
    });
  }

  const createdTree = await githubDirectJson<{ sha?: string }>(`${apiBase}/git/trees`, token, {
    method: 'POST',
    body: {
      base_tree: baseTreeSha,
      tree: treeEntries,
    },
  });
  if (!createdTree.sha) {
    throw new Error('No se pudo crear el árbol Git con los archivos adjuntos.');
  }

  const newCommit = await githubDirectJson<{ sha?: string }>(`${apiBase}/git/commits`, token, {
    method: 'POST',
    body: {
      message: `feat: subir archivos iniciales del proyecto (${files.length} archivo(s))`,
      tree: createdTree.sha,
      parents: [headCommitSha],
    },
  });
  if (!newCommit.sha) {
    throw new Error('No se pudo confirmar el commit en GitHub.');
  }

  await githubDirectJson(`${apiBase}/git/refs/heads/${encodeURIComponent(branch)}`, token, {
    method: 'PATCH',
    body: { sha: newCommit.sha },
  });

  return files.length;
}

function renderMyInstitutionalRepos(): void {
  const wrap = byId('inst-my-repos-wrap');
  const listEl = byId('inst-my-repos-list');
  if (state.myRepos.length === 0) {
    wrap.classList.add('d-none');
    listEl.innerHTML = '';
    return;
  }

  wrap.classList.remove('d-none');
  listEl.innerHTML = state.myRepos
    .map((r) => {
      const protectionBadge = r.mainProtected
        ? `<span class="badge bg-success-subtle text-success border border-success-subtle" style="font-size: 0.65rem;" title="Rama main protegida contra borrados; futuras ediciones en edicion"><i class="bi bi-shield-lock me-1"></i>main protegida · ${esc(r.editionBranch)}</span>`
        : `<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle" style="font-size: 0.65rem;">main abierta</span>`;
      return `
      <div class="col-md-6">
        <div class="p-2 rounded border bg-white h-100">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <a href="${esc(r.repoUrl)}" target="_blank" rel="noopener" class="fw-bold small text-decoration-none text-break" style="color: var(--uptpc-blue);">
              <i class="bi bi-github me-1"></i>UPTPC/${esc(r.repoName)}
            </a>
            <div class="d-flex align-items-center gap-1 flex-shrink-0">
              ${protectionBadge}
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.65rem;">${r.filesCount} arch.</span>
            </div>
          </div>
          <div class="text-muted text-break mt-1" style="font-size: 0.72rem;">${esc(r.rol)} • ${esc(r.programa)} • ${esc(formatDateTime(r.createdAt))}</div>
        </div>
      </div>`;
    })
    .join('');
}

function updateLiveAboutPreview(): void {
  const previewEl = document.getElementById('about-preview-text');
  const counterEl = document.getElementById('about-char-counter');
  if (!previewEl || !counterEl) return;

  const rol = (document.getElementById('rol-solicitante') as HTMLSelectElement | null)?.value || 'Estudiante';
  const authorNames = Array.from(
    document.querySelectorAll<HTMLInputElement>('#users-list .nombre-input')
  )
    .map((el) => el.value.trim())
    .filter(Boolean);

  const noAplicaMet =
    (document.getElementById('no-aplica-tutor-metodologico') as HTMLInputElement | null)?.checked ?? false;
  const noAplicaEmp =
    (document.getElementById('no-aplica-tutor-empresarial') as HTMLInputElement | null)?.checked ?? false;

  const tutorMet =
    rol === 'Estudiante' && !noAplicaMet
      ? (document.getElementById('tutor-metodologico-nombre') as HTMLInputElement | null)?.value.trim() || ''
      : 'NO APLICA';
  const tutorEmp =
    rol === 'Estudiante' && !noAplicaEmp
      ? (document.getElementById('tutor-empresarial-nombre') as HTMLInputElement | null)?.value.trim() || ''
      : 'NO APLICA';

  const projectName =
    (document.getElementById('project-name') as HTMLInputElement | null)?.value.trim() || '';
  const projectDescription =
    (document.getElementById('project-description') as HTMLTextAreaElement | null)?.value.trim() || '';

  const about = buildInstitutionalAboutDescription({
    projectName: projectName || '<Nombre de la producción>',
    authors: authorNames.length > 0 ? authorNames : ['<Integrantes>'],
    tutorMetodologico: tutorMet || (rol === 'Estudiante' ? '<Tutor Metodológico>' : 'NO APLICA'),
    tutorEmpresarial: tutorEmp,
    projectDescription,
  });

  previewEl.textContent = about;
  counterEl.textContent = `${about.length} / ${GITHUB_ABOUT_MAX_LENGTH}`;
  counterEl.className =
    projectName && authorNames.length > 0
      ? 'badge bg-success-subtle text-success border border-success-subtle'
      : 'badge bg-light text-secondary border';
}

function applyAuthGate(): void {
  const gate = byId('inst-login-gate');
  const workspace = byId('inst-workspace');
  const unconfiguredHint = byId('inst-oauth-unconfigured');
  const scopeUpgradeNotice = byId('inst-scope-upgrade-notice');
  const loginBtn = byId<HTMLAnchorElement>('btn-inst-oauth-login');
  const gateLogoutBtn = byId<HTMLButtonElement>('btn-inst-gate-logout');

  const hasValidWriteAuth = Boolean(state.participant && state.participant.hasRepoWriteScope);
  const nextTarget = getOAuthNextTarget();
  loginBtn.href = `/olimpiadas/api/auth/github/login?next=${encodeURIComponent(nextTarget)}&scope=public_repo`;

  gate.classList.toggle('d-none', hasValidWriteAuth);
  workspace.classList.toggle('d-none', !hasValidWriteAuth);
  unconfiguredHint.classList.toggle('d-none', state.oauthEnabled);

  if (state.participant && !state.participant.hasRepoWriteScope) {
    scopeUpgradeNotice.classList.remove('d-none');
    scopeUpgradeNotice.innerHTML = `
      <i class="bi bi-shield-exclamation me-1"></i>
      Estás conectado como <strong>@${esc(state.participant.githubUsername)}</strong> solo con permiso de lectura (Olimpiadas).
      Haz clic en el botón negro <strong>«Autorizar Creación y Subida»</strong> justo debajo para habilitar la creación de repositorios y subida directa de archivos hacia <strong>UPTPC</strong>.
    `;
    loginBtn.innerHTML = `<i class="bi bi-github me-2"></i><span>Autorizar Creación y Subida (@${esc(state.participant.githubUsername)})</span>`;
    gateLogoutBtn.classList.remove('d-none');
  } else {
    scopeUpgradeNotice.classList.add('d-none');
    loginBtn.innerHTML = `<i class="bi bi-github me-2"></i><span>Iniciar sesión y Autorizar en GitHub</span>`;
    gateLogoutBtn.classList.add('d-none');
  }

  if (hasValidWriteAuth && state.participant) {
    const avatar = byId<HTMLImageElement>('inst-user-avatar');
    if (state.participant.avatarUrl) {
      avatar.src = state.participant.avatarUrl;
      avatar.classList.remove('d-none');
    } else {
      avatar.classList.add('d-none');
    }
    byId('inst-user-identity').textContent = `${state.participant.displayName} (@${state.participant.githubUsername})`;
    (window as FormWindowBridge).__uptpcUpdateSlugPreview?.();
    updateLiveAboutPreview();
  }
}

async function refreshSessionAndRepos(): Promise<void> {
  const status = await apiRequest<{
    oauthEnabled: boolean;
    participant: ParticipantSession | null;
  }>('/auth/github/status');
  state.oauthEnabled = status.oauthEnabled;
  state.participant = status.participant;
  applyAuthGate();

  if (status.participant?.hasRepoWriteScope) {
    try {
      const reposData = await apiRequest<{ repositories: InstitutionalRepoRecord[] }>('/institutional/repos');
      state.myRepos = reposData.repositories;
      renderMyInstitutionalRepos();
    } catch {
      state.myRepos = [];
    }
  }
}

function showResultPanel(params: {
  repoId: number;
  repoName: string;
  repoUrl: string;
  invitationsUrl: string;
  aboutDescription?: string;
  uploadedCount: number;
  uploadError?: string;
  editionBranchCreated: boolean;
  rulesetApplied: boolean;
  protectionWarning?: string;
}): void {
  const box = byId('inst-result-box');
  box.classList.remove('d-none');

  const protectionDetail =
    params.rulesetApplied && params.editionBranchCreated
      ? `<div class="mt-2 p-2 rounded bg-white border border-success-subtle text-dark" style="font-size: 0.78rem;">
           <i class="bi bi-shield-lock-fill text-success me-1"></i>
           <strong>Protección activada:</strong> la rama <code>main</code> quedó resguardada contra borrados o force-push y requiere Pull Request. Para futuras actualizaciones, usa automáticamente la rama <code>edicion</code>.
         </div>`
      : '';

  const protectionWarnHtml = params.protectionWarning
    ? `<div class="mt-2 small text-warning-emphasis"><i class="bi bi-info-circle me-1"></i>${esc(params.protectionWarning)}</div>`
    : '';

  const finalizeBtnHtml =
    !params.rulesetApplied
      ? `<button type="button" id="btn-inst-finalize-protection" class="btn btn-sm btn-outline-success">
           <i class="bi bi-shield-lock me-1"></i>Crear rama edicion y proteger main
         </button>`
      : '';

  const uploadBanner = params.uploadError
    ? `<div class="alert alert-warning border-warning-subtle small mb-3">
         <div class="fw-bold mb-1"><i class="bi bi-exclamation-triangle-fill me-1"></i>El repositorio fue creado (con <code>main</code> temporalmente abierta), pero la subida automática desde el navegador no se completó:</div>
         <div class="mb-2">${esc(params.uploadError)}</div>
         <div>
           1) Acepta la invitación en <a href="${esc(params.invitationsUrl)}" target="_blank" rel="noopener" class="fw-bold">${esc(params.invitationsUrl)}</a><br>
           2) Sube tu entrega inicial por terminal y luego presiona <strong>"Crear rama edicion y proteger main"</strong> aquí abajo (o solicita aprobar la OAuth App en UPTPC → Third-party access).
         </div>
         ${protectionWarnHtml}
       </div>`
    : `<div class="alert alert-success border-success-subtle small mb-3">
         <i class="bi bi-check-circle-fill me-1"></i>
         <strong>¡Proceso completado!</strong> Repositorio creado en <code>UPTPC/${esc(params.repoName)}</code> con licencia <strong>GNU GPL v3.0</strong>, <code>README.md</code> oficial, registro guardado en <strong>Turso</strong> y <strong>${params.uploadedCount} archivo(s)</strong> subidos directo a GitHub.
         ${protectionDetail}
         ${protectionWarnHtml}
       </div>`;

  const gitCommands = params.editionBranchCreated
    ? `git clone ${esc(params.repoUrl)}.git
cd ${esc(params.repoName)}
git checkout edicion
git add .
git commit -m "feat: actualización de proyecto"
git push origin edicion`
    : `git clone ${esc(params.repoUrl)}.git
cd ${esc(params.repoName)}
git add .
git commit -m "feat: entrega inicial"
git push origin main`;

  const gitNote = params.editionBranchCreated
    ? `<div class="text-muted mt-2" style="font-size: 0.74rem;">
         <i class="bi bi-git me-1"></i>Cualquier edición posterior se guarda en la rama <code>edicion</code>; cuando esté lista, solicita un <strong>Pull Request</strong> hacia <code>main</code> para aprobación del tutor o administrador.
       </div>`
    : '';

  const aboutBoxHtml = params.aboutDescription
    ? `<div class="mt-2 p-2 rounded bg-white border text-dark small">
         <div class="fw-semibold" style="color: var(--uptpc-blue);">
           <i class="bi bi-tag-fill me-1"></i>About publicado en GitHub (para buscadores):
         </div>
         <div class="font-monospace mt-1 text-break" style="font-size: 0.74rem;">${esc(params.aboutDescription)}</div>
       </div>`
    : '';

  box.innerHTML = `
    <div class="uptpc-card p-3 p-md-4 mt-3">
      ${uploadBanner}
      ${aboutBoxHtml}
      <div class="d-flex flex-wrap gap-2 mb-3 ${aboutBoxHtml ? 'mt-3' : ''}">
        <a href="${esc(params.repoUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-uptpc">
          <i class="bi bi-github me-1"></i>Abrir Repositorio UPTPC/${esc(params.repoName)}
        </a>
        <a href="${esc(params.invitationsUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-uptpc">
          <i class="bi bi-envelope-check me-1"></i>Ver Invitaciones
        </a>
        ${finalizeBtnHtml}
      </div>
      <div class="small fw-semibold mb-1" style="color: var(--uptpc-blue);">
        ${params.editionBranchCreated ? 'Comandos para futuras ediciones en la rama edicion (sin límite de tamaño):' : 'Comandos para completar la entrega inicial desde tu terminal:'}
      </div>
      <div class="code-snippet mb-0">${gitCommands}</div>
      ${gitNote}
    </div>
  `;

  const finalizeBtn = box.querySelector<HTMLButtonElement>('#btn-inst-finalize-protection');
  finalizeBtn?.addEventListener('click', async () => {
    finalizeBtn.disabled = true;
    finalizeBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Activando protección...';
    try {
      const res = await apiRequest<{
        repository: InstitutionalRepoRecord;
        editionBranchCreated: boolean;
        rulesetApplied: boolean;
        protectionWarning?: string;
      }>(`/institutional/repos/${params.repoId}/files`, {
        method: 'PATCH',
        body: { filesCount: params.uploadedCount, finalizeProtection: true },
      });
      await refreshSessionAndRepos();
      (window as FormWindowBridge).__uptpcOnInstitutionalCreated?.();
      showResultPanel({
        ...params,
        uploadError: undefined,
        editionBranchCreated: res.editionBranchCreated,
        rulesetApplied: res.rulesetApplied,
        protectionWarning: res.protectionWarning,
      });
    } catch (err) {
      finalizeBtn.disabled = false;
      finalizeBtn.innerHTML = '<i class="bi bi-shield-lock me-1"></i>Crear rama edicion y proteger main';
      const errMsg = err instanceof Error ? err.message : 'Error creando rama edicion.';
      if (isHostedInsideModal()) {
        showAlert('inst-alert', `No se pudo activar la protección: ${errMsg}`, 'warning');
      } else {
        showFeedbackModal(
          {
            title: 'No se pudo activar la protección',
            message: errMsg,
            variant: 'warning',
          },
          'inst-alert'
        );
      }
    }
  });

  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function handleCreateSubmit(): Promise<void> {
  const bridge = window as FormWindowBridge;
  const payload = bridge.__uptpcGetInstitutionalPayload?.();
  if (!payload) return;

  const submitBtn = byId<HTMLButtonElement>('btn-submit');
  const progressBox = byId('inst-upload-progress');
  const progressText = byId('inst-upload-progress-text');
  const progressBar = byId<HTMLDivElement>('inst-upload-progress-bar');

  submitBtn.disabled = true;
  const origBtnHtml = submitBtn.innerHTML;
  submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Creando repositorio...';
  progressBox.classList.remove('d-none');
  progressBar.style.width = '20%';
  progressText.textContent = 'Creando repositorio en UPTPC, licencia GNU GPL v3.0, README.md y registro en Turso...';

  try {
    const created = await apiRequest<CreateInstitutionalRepoResponse>('/institutional/repos/create', {
      method: 'POST',
      body: {
        ...payload,
        hasInitialFiles: state.files.length > 0,
      },
    });

    progressBar.style.width = state.files.length > 0 ? '40%' : '100%';
    let uploadedCount = 0;
    let uploadError: string | undefined;
    let editionBranchCreated = created.editionBranchCreated;
    let rulesetApplied = created.rulesetApplied;
    let protectionWarning = created.protectionWarning;

    if (state.files.length > 0) {
      if (!created.uploadToken) {
        uploadError = 'No se encontró token OAuth activo para subir directamente desde el navegador.';
      } else {
        try {
          uploadedCount = await uploadFilesDirectlyToGitHub({
            owner: created.owner,
            repo: created.repo,
            branch: created.branch,
            token: created.uploadToken,
            files: state.files,
            onProgress: (done, total, currentPath) => {
              const pct = 40 + Math.round((done / total) * 50);
              progressBar.style.width = `${pct}%`;
              progressText.textContent = `Subiendo directo a GitHub (${done}/${total}): ${currentPath}`;
            },
          });

          progressBar.style.width = '95%';
          progressText.textContent = 'Creando rama edicion, protegiendo main y guardando en Turso...';
          const finalized = await apiRequest<{
            repository: InstitutionalRepoRecord;
            editionBranchCreated: boolean;
            rulesetApplied: boolean;
            protectionWarning?: string;
          }>(`/institutional/repos/${created.repository.id}/files`, {
            method: 'PATCH',
            body: { filesCount: uploadedCount, finalizeProtection: true },
          });
          editionBranchCreated = finalized.editionBranchCreated;
          rulesetApplied = finalized.rulesetApplied;
          protectionWarning = finalized.protectionWarning;
        } catch (err) {
          uploadError = err instanceof Error ? err.message : 'Error subiendo archivos a api.github.com.';
        }
      }
    }

    progressBar.style.width = '100%';
    progressText.textContent = uploadError ? 'Repositorio creado (revisar aviso de archivos).' : '¡Completado!';

    showResultPanel({
      repoId: created.repository.id,
      repoName: created.repo,
      repoUrl: created.repository.repoUrl,
      invitationsUrl: created.invitationsUrl,
      aboutDescription: created.aboutDescription,
      uploadedCount,
      uploadError,
      editionBranchCreated,
      rulesetApplied,
      protectionWarning,
    });

    await refreshSessionAndRepos();
    bridge.__uptpcOnInstitutionalCreated?.();

    const insideModal = isHostedInsideModal();
    if (!uploadError) {
      bridge.__uptpcResetInstitutionalForm?.();
      state.files = [];
      state.ignoredCount = 0;
      renderFilesPreview();
      const successMsg =
        rulesetApplied && editionBranchCreated
          ? `¡Repositorio UPTPC/${created.repo} creado! Listo con GNU GPL v3.0, README.md, ${uploadedCount} archivo(s) en main (protegida) y rama edicion.`
          : `¡Repositorio UPTPC/${created.repo} creado! Listo con licencia GNU GPL v3.0, README.md y ${uploadedCount} archivo(s) subidos.`;
      if (insideModal) {
        showAlert('inst-alert', successMsg, 'success');
      } else {
        showFeedbackModal(
          {
            title: '¡Repositorio Institucional Creado!',
            message: successMsg,
            variant: 'success',
            details: [
              { label: 'Repositorio', value: `UPTPC/${created.repo}` },
              { label: 'Licencia', value: 'GNU GPL v3.0' },
              { label: 'Archivos subidos', value: String(uploadedCount) },
              { label: 'Rama de edición', value: editionBranchCreated ? 'edicion (main protegida)' : 'Pendiente' },
              { label: 'Base de datos', value: 'Registrado en Turso' },
            ],
          },
          'inst-alert'
        );
      }
    } else {
      const warnMsg = `El repositorio UPTPC/${created.repo} ya fue creado y registrado en Turso, pero la subida automática reportó: ${uploadError}`;
      if (insideModal) {
        showAlert('inst-alert', warnMsg, 'warning');
      } else {
        showFeedbackModal(
          {
            title: 'Repositorio Creado (Subida Manual / OAuth)',
            message: warnMsg,
            variant: 'warning',
          },
          'inst-alert'
        );
      }
    }
  } catch (err) {
    progressBox.classList.add('d-none');
    const errMsg = err instanceof Error ? err.message : 'Error creando repositorio institucional.';
    if (isHostedInsideModal()) {
      showAlert('inst-alert', errMsg, 'danger');
      document.getElementById('inst-alert')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      showFeedbackModal(
        {
          title: 'No se pudo crear el repositorio',
          message: errMsg,
          variant: 'danger',
        },
        'inst-alert'
      );
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = origBtnHtml;
  }
}

async function initInstitutional(): Promise<void> {
  const bridge = window as FormWindowBridge;
  bridge.__uptpcGetGithubLogin = () =>
    state.participant?.githubUsername || '';
  bridge.__uptpcUpdateAboutPreview = updateLiveAboutPreview;

  const workspaceEl = document.getElementById('inst-workspace');
  if (workspaceEl) {
    workspaceEl.addEventListener('input', updateLiveAboutPreview);
    workspaceEl.addEventListener('change', updateLiveAboutPreview);
  }
  const usersListEl = document.getElementById('users-list');
  if (usersListEl && typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(() => updateLiveAboutPreview());
    observer.observe(usersListEl, { childList: true });
  }
  updateLiveAboutPreview();

  const filesInput = byId<HTMLInputElement>('inst-files-input');
  const folderInput = byId<HTMLInputElement>('inst-folder-input');
  const dropzone = byId('inst-dropzone');

  byId('btn-inst-pick-files').addEventListener('click', () => filesInput.click());
  byId('btn-inst-pick-folder').addEventListener('click', () => folderInput.click());
  byId('btn-inst-clear-files').addEventListener('click', () => {
    state.files = [];
    state.ignoredCount = 0;
    filesInput.value = '';
    folderInput.value = '';
    renderFilesPreview();
  });

  filesInput.addEventListener('change', () => {
    if (filesInput.files && filesInput.files.length > 0) {
      addFilesToState(filesInput.files, false);
    }
  });

  folderInput.addEventListener('change', () => {
    if (folderInput.files && folderInput.files.length > 0) {
      addFilesToState(folderInput.files, true);
    }
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('border-primary', 'bg-primary-subtle');
  });
  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('border-primary', 'bg-primary-subtle');
  });
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('border-primary', 'bg-primary-subtle');
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      addFilesToState(e.dataTransfer.files, false);
    }
  });

  byId('btn-submit').addEventListener('click', () => void handleCreateSubmit());

  const performLogout = async (): Promise<void> => {
    await apiRequest('/auth/github/logout', { method: 'POST' });
    state.participant = null;
    state.myRepos = [];
    applyAuthGate();
  };

  byId('btn-inst-logout').addEventListener('click', () => void performLogout());
  byId('btn-inst-gate-logout').addEventListener('click', () => void performLogout());

  const params = new URLSearchParams(window.location.search);
  const oauthStatus = params.get('oauth');
  if (oauthStatus === 'unconfigured') {
    showAlert(
      'inst-alert',
      'Falta configurar GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET en Vercel para el inicio de sesión con GitHub.',
      'warning'
    );
  } else if (oauthStatus === 'error') {
    showAlert(
      'inst-alert',
      'No se pudo completar la autorización con GitHub. Inténtalo nuevamente.',
      'danger'
    );
  }

  try {
    await refreshSessionAndRepos();
    if (oauthStatus === 'ok' && state.participant?.hasRepoWriteScope) {
      showAlert(
        'inst-alert',
        `¡Sesión GitHub verificada como @${state.participant.githubUsername}! Vista previa de repositorio: ${buildInstitutionalRepoName(state.participant.githubUsername, 'ejemplo')}`,
        'success'
      );
    }
  } catch (err) {
    showAlert(
      'inst-alert',
      err instanceof Error ? err.message : 'No se pudo comprobar tu sesión de GitHub.',
      'danger'
    );
  }

  const hostModal = document.getElementById('modalCrearProyecto');
  if (
    hostModal &&
    (oauthStatus === 'ok' ||
      oauthStatus === 'error' ||
      oauthStatus === 'unconfigured' ||
      window.location.hash === '#crear' ||
      params.has('nuevo'))
  ) {
    openBootstrapModal(hostModal);
  }
}

void initInstitutional();
