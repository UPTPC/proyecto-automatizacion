// MIGRADO DESDE: competencias/2026/*.php y competencias/2025/challenge_ctf.php
// Renderizador interactivo de laboratorios CTF dentro de modal unificado
import type { CtfCsvValidationReport, CtfDesafioPublic } from '../../shared/competenciasTypes.js';
import { formatClockSeconds } from '../../shared/competenciasUtils.js';
import { parseDelimitedCsv } from '../../shared/csvValidation.js';
import { apiRequest } from '../shared/api.js';
import { esc } from '../shared/dom.js';

export interface LabOpenContext {
  eventoSlug: string;
  reto: CtfDesafioPublic;
  canSubmit?: boolean;
  onFlagSolvedOrFound?: (flagValue: string) => void;
  onDatasetSubmitted?: (res: {
    correct: boolean;
    message: string;
    puntos?: number;
    puntuacionTotal?: number;
    desafiosCompletados?: number;
    completadoTodo?: boolean;
    validationReport?: CtfCsvValidationReport;
  }) => Promise<void> | void;
}

function logConsoleTrolls(challengeTitle: string): void {
  try {
    console.log(
      `%c🎯 [${challengeTitle}] ¿Abriendo DevTools? Aquí no está la bandera en texto claro... o quizá revisa Network/Elements 😉`,
      'color:#38bdf8;background:#090d16;padding:6px 10px;border:1px solid #38bdf8;font-family:monospace;'
    );
  } catch {}
}

export async function renderChallengeLabModal(
  container: HTMLElement,
  titleEl: HTMLElement,
  ctx: LabOpenContext
): Promise<() => void> {
  const { eventoSlug, reto } = ctx;
  titleEl.textContent = reto.nombre;
  logConsoleTrolls(reto.nombre);

  const cleanupCallbacks: Array<() => void> = [];
  const registerCleanup = (fn: () => void) => cleanupCallbacks.push(fn);

  const apiLabBase = `/competencias/${encodeURIComponent(eventoSlug)}/lab`;
  const slug = reto.slug.toLowerCase();

  // -----------------------------------------------------------------------
  // EJERCICIOS IA & VALIDACIÓN DE DATOS CSV / RESPUESTA CORTA
  // -----------------------------------------------------------------------
  if (reto.modoValidacion === 'dataset_csv' || (reto.modoValidacion === 'respuesta_corta' && (reto.hasInputDataset || reto.hasInput2Dataset))) {
    const canSubmit = ctx.canSubmit !== false && !reto.completado;
    const inputUrl = `/olimpiadas/api/competencias/${encodeURIComponent(eventoSlug)}/retos/${reto.id}/dataset/input`;
    const input2Url = `/olimpiadas/api/competencias/${encodeURIComponent(eventoSlug)}/retos/${reto.id}/dataset/input2`;
    const isImageFile = (name: string) => /\.(png|jpg|jpeg|webp)$/i.test(name);
    const rules = reto.validationRules || {};
    const delimHint = rules.acceptSemicolon !== false ? 'Coma (,) o Punto y coma (;)' : 'Solo coma (,)';
    const orderHint = rules.strictOrder !== false ? 'Orden exacto requerido' : 'Orden libre';

    container.innerHTML = `
      <div class="p-3 rounded bg-dark text-light border border-info">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <span class="badge bg-info text-dark">🤖 Estación IA • Resolución con Datos</span>
          <span class="badge ${reto.completado ? 'text-bg-success' : 'text-bg-primary'}">${reto.completado ? '✅ Completado' : `${reto.puntaje} pt(s)`}</span>
        </div>
        <p class="small mb-3">${esc(reto.descripcion)}</p>

        <div class="p-2 rounded bg-black border border-secondary-subtle mb-3">
          <div class="small fw-bold text-info mb-2">Paso 1 — Descarga los archivos del reto y apóyate en tu herramienta de IA</div>
          ${
            reto.hasInputDataset && isImageFile(reto.inputFilename)
              ? `<div class="text-center mb-2">
                   <img src="${esc(inputUrl)}" alt="${esc(reto.inputFilename)}" class="img-fluid rounded border border-info" style="max-height:360px;">
                 </div>`
              : ''
          }
          ${
            reto.hasInput2Dataset && isImageFile(reto.input2Filename)
              ? `<div class="text-center mb-2">
                   <img src="${esc(input2Url)}" alt="${esc(reto.input2Filename)}" class="img-fluid rounded border border-info" style="max-height:360px;">
                 </div>`
              : ''
          }
          <div class="d-flex flex-wrap gap-2 align-items-center">
            ${
              reto.hasInputDataset
                ? `<a href="${esc(inputUrl)}?download=1" download="${esc(reto.inputFilename)}" class="btn btn-sm btn-outline-info">
                     <i class="bi bi-file-earmark-arrow-down me-1"></i>Descargar ${esc(reto.inputFilename)}
                   </a>`
                : ''
            }
            ${
              reto.hasInput2Dataset
                ? `<a href="${esc(input2Url)}?download=1" download="${esc(reto.input2Filename)}" class="btn btn-sm btn-outline-info">
                     <i class="bi bi-file-earmark-plus me-1"></i>Descargar ${esc(reto.input2Filename)}
                   </a>`
                : ''
            }
            <button type="button" id="lab-ia-copy-prompt" class="btn btn-sm btn-outline-secondary">
              <i class="bi bi-clipboard me-1"></i>Copiar Consigna para IA
            </button>
            <span id="lab-ia-copy-ok" class="small text-success d-none">✓ Copiado</span>
          </div>
          <div class="small text-secondary mt-2">
            Reglas de validación: <strong>${delimHint}</strong> • <strong>${orderHint}</strong> • Encabezados automáticos.
          </div>
        </div>

        ${
          reto.pistas.length > 0
            ? `<details class="small border border-warning-subtle rounded p-2 bg-black mb-3">
                 <summary class="text-warning fw-bold" style="cursor:pointer;">💡 Pistas (${reto.pistas.length})</summary>
                 <ul class="mt-2 mb-0 ps-3 text-warning-emphasis">${reto.pistas.map((p) => `<li class="text-light">${esc(p)}</li>`).join('')}</ul>
               </details>`
            : ''
        }

        ${
          reto.modoValidacion === 'dataset_csv'
            ? `<form id="lab-ia-csv-form" class="p-2 rounded bg-black border border-success-subtle">
                 <div class="small fw-bold text-success mb-2">Paso 2 — Sube o pega el archivo CSV generado</div>
                 <div class="mb-2">
                   <input type="file" id="lab-ia-csv-file" accept=".csv,.txt,text/csv" class="form-control form-control-sm bg-dark text-light border-secondary" ${!canSubmit ? 'disabled' : ''}>
                 </div>
                 <div class="mb-2">
                   <textarea id="lab-ia-csv-text" rows="6" class="form-control form-control-sm font-monospace bg-dark text-info border-secondary"
                     placeholder="O pega aquí el contenido CSV resultante (Ctrl+V)..." ${!canSubmit ? 'disabled' : ''}></textarea>
                 </div>
                 <div id="lab-ia-local-preview" class="small text-secondary mb-2">Esperando archivo CSV...</div>
                 <button type="submit" id="lab-ia-csv-submit" class="btn btn-sm btn-success fw-bold w-100" ${!canSubmit ? 'disabled' : ''}>
                   ${reto.completado ? '✅ Ejercicio Completado' : 'Validar Archivo CSV'}
                 </button>
               </form>`
            : `<form id="lab-ia-short-form" class="p-2 rounded bg-black border border-success-subtle">
                 <div class="small fw-bold text-success mb-2">Paso 2 — Ingresa el resultado encontrado</div>
                 <div class="input-group input-group-sm">
                   <input type="text" id="lab-ia-short-input" class="form-control bg-dark text-info border-secondary"
                     placeholder="${reto.completado ? 'Respuesta validada' : 'Ingresa tu respuesta exacta...'}" ${!canSubmit ? 'disabled' : ''} required>
                   <button type="submit" class="btn btn-success fw-bold" ${!canSubmit ? 'disabled' : ''}>Validar</button>
                 </div>
               </form>`
        }
        <div id="lab-ia-result" class="mt-3"></div>
      </div>
    `;

    document.getElementById('lab-ia-copy-prompt')?.addEventListener('click', async () => {
      const filesDesc = reto.hasInput2Dataset
        ? `los archivos "${reto.inputFilename}" y "${reto.input2Filename}"`
        : `el archivo "${reto.inputFilename}"`;
      const text = `Analiza ${filesDesc} y resuelve exactamente la siguiente consigna:\n\n${reto.descripcion}`;
      try {
        await navigator.clipboard.writeText(text);
        const okTag = document.getElementById('lab-ia-copy-ok');
        okTag?.classList.remove('d-none');
        window.setTimeout(() => okTag?.classList.add('d-none'), 2000);
      } catch {}
    });

    const resultBox = document.getElementById('lab-ia-result')!;

    if (reto.modoValidacion === 'dataset_csv') {
      const fileInput = document.getElementById('lab-ia-csv-file') as HTMLInputElement;
      const textArea = document.getElementById('lab-ia-csv-text') as HTMLTextAreaElement;
      const previewEl = document.getElementById('lab-ia-local-preview')!;
      const submitBtn = document.getElementById('lab-ia-csv-submit') as HTMLButtonElement;

      const updateLocalPreview = () => {
        const raw = textArea.value;
        if (!raw.trim()) {
          previewEl.textContent = 'Esperando archivo CSV...';
          return;
        }
        const parsed = parseDelimitedCsv(raw, { acceptSemicolon: rules.acceptSemicolon !== false });
        const cols = parsed.rows[0]?.length ?? 0;
        const sepName = parsed.delimiter === ';' ? 'punto y coma (;)' : parsed.delimiter === '\t' ? 'tabulación' : 'coma (,)';
        previewEl.innerHTML = `<span class="text-info">Vista previa:</span> <strong>${parsed.rows.length}</strong> filas × <strong>${cols}</strong> columnas • Separador detectado: <strong>${sepName}</strong>`;
      };

      fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        const text = await file.text();
        textArea.value = text;
        updateLocalPreview();
      });

      textArea.addEventListener('input', updateLocalPreview);

      document.getElementById('lab-ia-csv-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const csvText = textArea.value;
        if (!csvText.trim()) {
          resultBox.innerHTML = '<div class="alert alert-warning small mb-0">Adjunta un archivo CSV o pega su contenido antes de validar.</div>';
          return;
        }
        submitBtn.disabled = true;
        try {
          const res = await apiRequest<{
            correct: boolean;
            message: string;
            puntos?: number;
            puntuacionTotal?: number;
            desafiosCompletados?: number;
            completadoTodo?: boolean;
            validationReport?: CtfCsvValidationReport;
          }>(`/competencias/${encodeURIComponent(eventoSlug)}/retos/${reto.id}/flag`, {
            method: 'POST',
            body: { csvText },
          });
          const samples = res.validationReport?.errorsSample ?? [];
          resultBox.innerHTML = `
            <div class="alert alert-${res.correct ? 'success' : 'danger'} small mb-0">
              <div class="fw-bold">${esc(res.message)}</div>
              ${
                !res.correct && samples.length > 0
                  ? `<ul class="mb-0 mt-2 ps-3">${samples.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`
                  : ''
              }
            </div>
          `;
          if (res.correct) {
            textArea.disabled = true;
            fileInput.disabled = true;
            submitBtn.textContent = '✅ Ejercicio Completado';
          } else {
            submitBtn.disabled = !canSubmit;
          }
          await ctx.onDatasetSubmitted?.(res);
        } catch (err) {
          submitBtn.disabled = !canSubmit;
          resultBox.innerHTML = `<div class="alert alert-danger small mb-0">${esc(err instanceof Error ? err.message : 'Error validando CSV')}</div>`;
        }
      });
    } else {
      document.getElementById('lab-ia-short-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const answer = (document.getElementById('lab-ia-short-input') as HTMLInputElement).value.trim();
        if (!answer) return;
        try {
          const res = await apiRequest<{
            correct: boolean;
            message: string;
            puntos?: number;
            puntuacionTotal?: number;
            desafiosCompletados?: number;
            completadoTodo?: boolean;
          }>(`/competencias/${encodeURIComponent(eventoSlug)}/retos/${reto.id}/flag`, {
            method: 'POST',
            body: { flag: answer },
          });
          resultBox.innerHTML = `<div class="alert alert-${res.correct ? 'success' : 'warning'} small mb-0">${esc(res.message)}</div>`;
          await ctx.onDatasetSubmitted?.(res);
        } catch (err) {
          resultBox.innerHTML = `<div class="alert alert-danger small mb-0">${esc(err instanceof Error ? err.message : 'Error validando respuesta')}</div>`;
        }
      });
    }

    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // #1 LOGIN INSEGURO (2026)
  // -----------------------------------------------------------------------
  if (slug === 'login_inseguro') {
    container.innerHTML = `
      <!--
        ==============================================
        CREDENCIALES PARA EL DESAFÍO
        Usuario: admin
        Contraseña: passwordsegura
        ==============================================
      -->
      <div class="p-3 rounded border border-info-subtle bg-dark text-light">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="badge bg-info text-dark">UPTPC • Ciberseguridad</span>
          <span class="small text-secondary">Desafío #1 — Ingeniería Social</span>
        </div>
        <p class="small text-secondary mb-3">
          Sistema corporativo de la Unidad de Ciencia y Tecnología. A veces los desarrolladores olvidan limpiar datos sensibles en la estructura HTML de la página.
        </p>
        <form id="lab-login-inseguro-form" class="p-3 rounded bg-black border border-secondary">
          <div class="mb-2">
            <label class="form-label small">Usuario</label>
            <input type="text" id="lab-li-user" class="form-control form-control-sm" required>
          </div>
          <div class="mb-3">
            <label class="form-label small">Contraseña</label>
            <input type="password" id="lab-li-pass" class="form-control form-control-sm" required>
          </div>
          <button type="submit" class="btn btn-sm btn-primary w-100">Iniciar Sesión</button>
        </form>
        <div id="lab-li-result" class="mt-3"></div>
      </div>
    `;
    document.getElementById('lab-login-inseguro-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const usuario = (document.getElementById('lab-li-user') as HTMLInputElement).value;
      const contrasena = (document.getElementById('lab-li-pass') as HTMLInputElement).value;
      const resBox = document.getElementById('lab-li-result')!;
      try {
        const res = await apiRequest<{ ok: boolean; flag?: string; message: string }>(
          `${apiLabBase}/login-inseguro`,
          { method: 'POST', body: { usuario, contrasena } }
        );
        resBox.innerHTML = `<div class="alert alert-${res.ok ? 'success' : 'danger'} small mb-0">${esc(res.message)}</div>`;
        if (res.ok && res.flag?.startsWith('FLAG{')) ctx.onFlagSolvedOrFound?.(res.flag);
      } catch (err) {
        resBox.innerHTML = `<div class="alert alert-danger small mb-0">${esc(err instanceof Error ? err.message : 'Error')}</div>`;
      }
    });
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // #2 CRYPTO (2026)
  // -----------------------------------------------------------------------
  if (slug === 'crypto' && ctx.eventoSlug.includes('2026')) {
    container.innerHTML = `<div class="text-center py-4 text-info">Cargando bloque cifrado...</div>`;
    try {
      const data = await apiRequest<{ encryptedText: string }>(`${apiLabBase}/crypto`);
      container.innerHTML = `
        <div class="p-3 rounded bg-dark text-light border border-info-subtle font-monospace">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="text-info fw-bold">🔒 SECURE_ENCRYPTION_BLOB</span>
            <span class="badge bg-secondary">${data.encryptedText.length} bytes</span>
          </div>
          <pre id="lab-crypto-blob" class="p-2 rounded bg-black text-success small mb-3" style="max-height:190px;overflow:auto;white-space:pre-wrap;word-break:break-all;">${esc(data.encryptedText)}</pre>
          <button type="button" id="lab-copy-crypto" class="btn btn-xs btn-outline-info mb-3">
            <i class="bi bi-clipboard me-1"></i>Copiar Bloque Cifrado
          </button>
          <form id="lab-crypto-form">
            <label class="form-label small text-info">🔑 Ingresa la clave o mensaje descifrado:</label>
            <div class="input-group input-group-sm">
              <input type="text" id="lab-crypto-answer" class="form-control bg-black text-info border-info" placeholder="Clave descifrada..." required>
              <button type="submit" class="btn btn-info fw-bold">Descifrar</button>
            </div>
          </form>
          <div id="lab-crypto-result" class="mt-3"></div>
        </div>
      `;
      document.getElementById('lab-copy-crypto')?.addEventListener('click', () => {
        void navigator.clipboard?.writeText(data.encryptedText);
      });
      document.getElementById('lab-crypto-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const answer = (document.getElementById('lab-crypto-answer') as HTMLInputElement).value;
        const resBox = document.getElementById('lab-crypto-result')!;
        try {
          const res = await apiRequest<{ ok: boolean; flag?: string; feedback: string }>(
            `${apiLabBase}/crypto`,
            { method: 'POST', body: { answer } }
          );
          resBox.innerHTML = `<div class="alert alert-${res.ok ? 'success' : 'danger'} small mb-0">${esc(res.feedback)}</div>`;
          if (res.ok && res.flag?.startsWith('FLAG{')) ctx.onFlagSolvedOrFound?.(res.flag);
        } catch (err) {
          resBox.innerHTML = `<div class="alert alert-danger small mb-0">${esc(err instanceof Error ? err.message : 'Error')}</div>`;
        }
      });
    } catch (err) {
      container.innerHTML = `<div class="alert alert-danger">${esc(err instanceof Error ? err.message : 'Error')}</div>`;
    }
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // #3 BUFFER OVERFLOW SIMULADO (2026)
  // -----------------------------------------------------------------------
  if (slug === 'buffer_overflow') {
    container.innerHTML = `
      <div class="p-3 rounded bg-black text-success border border-success font-monospace">
        <div class="fw-bold mb-2 text-center bg-success text-white rounded py-1">
          💀 vuln.exe — SISTEMA VULNERABLE A BUFFER OVERFLOW 💀
        </div>
        <div class="row g-1 text-center small mb-3">
          <div class="col-3 p-2 border border-success rounded">buffer[0-15]</div>
          <div class="col-3 p-2 border border-success rounded">buffer[16-31]</div>
          <div class="col-3 p-2 border border-success rounded">buffer[32-47]</div>
          <div class="col-3 p-2 border border-success rounded">buffer[48-63]</div>
          <div class="col-3 p-2 border border-danger text-danger rounded">EBP (4 bytes)</div>
          <div class="col-3 p-2 border border-warning text-warning rounded">EIP (RETURN)</div>
          <div class="col-6 p-2 border border-info text-info rounded">flag_secreta() [0xf1e2d3c4]</div>
        </div>
        <div class="small text-secondary mb-2">
          Offset hasta EIP: 64 bytes (buffer) + 4 bytes (EBP) = <strong class="text-warning">68 bytes</strong>.
          Target: <code>f1e2d3c4</code> o palabra clave <code>FLAG_SECRETA</code>.
        </div>
        <form id="lab-bof-form">
          <textarea id="lab-bof-input" rows="3" class="form-control bg-dark text-success border-success font-monospace mb-2"
            placeholder="Ingresa hasta 64 bytes... o más para desbordar"></textarea>
          <button type="submit" class="btn btn-sm btn-success w-100 fw-bold">💀 EJECUTAR PROGRAMA</button>
        </form>
        <div id="lab-bof-result" class="mt-3"></div>
      </div>
    `;
    document.getElementById('lab-bof-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inputData = (document.getElementById('lab-bof-input') as HTMLTextAreaElement).value;
      const resBox = document.getElementById('lab-bof-result')!;
      try {
        const res = await apiRequest<{
          exploited: boolean;
          overflowed: boolean;
          mensaje: string;
          flag?: string;
        }>(`${apiLabBase}/buffer-overflow`, {
          method: 'POST',
          body: { inputData },
        });
        const variant = res.exploited ? 'success' : res.overflowed ? 'warning' : 'info';
        resBox.innerHTML = `<div class="alert alert-${variant} small mb-0">${esc(res.mensaje)}</div>`;
        if (res.exploited && res.flag?.startsWith('FLAG{')) ctx.onFlagSolvedOrFound?.(res.flag);
      } catch (err) {
        resBox.innerHTML = `<div class="alert alert-danger small mb-0">${esc(err instanceof Error ? err.message : 'Error')}</div>`;
      }
    });
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // #4 TERMINAL KALI & SSH BÓVEDA (2026)
  // -----------------------------------------------------------------------
  if (slug === 'command_injection') {
    interface FsNode {
      type: 'dir' | 'file';
      restricted?: boolean;
      owner?: string;
      size?: string;
      content?: string;
      children?: Record<string, FsNode>;
    }
    const localFS: Record<string, FsNode> = {
      '/': { type: 'dir', children: { home: { type: 'dir' }, etc: { type: 'dir' }, usr: { type: 'dir' }, var: { type: 'dir' } } },
      '/home': { type: 'dir', children: { hacker: { type: 'dir' } } },
      '/home/hacker': {
        type: 'dir',
        owner: 'hacker',
        children: {
          Escritorio: { type: 'dir' },
          wordlists: { type: 'dir' },
          exploits: { type: 'dir' },
          '.bashrc': { type: 'file', owner: 'hacker', size: '190B', content: 'export PS1="hacker@kali:~$ "' },
          'notes.txt': {
            type: 'file',
            owner: 'hacker',
            size: '160B',
            content: 'NOTAS KALI — Conéctate al objetivo: ssh invitado@server-hackaton.uptpc.edu.ve',
          },
        },
      },
      '/home/hacker/Escritorio': {
        type: 'dir',
        owner: 'hacker',
        children: {
          'notas_kali.txt': {
            type: 'file',
            owner: 'hacker',
            size: '185B',
            content:
              'NOTAS DE KALI LINUX — HACKATHON UPTPC 2026\n\nPara buscar archivos en el servidor del Hackathon, primero conéctate vía SSH:\n  ssh invitado@server-hackaton.uptpc.edu.ve',
          },
        },
      },
    };

    const serverFS: Record<string, FsNode> = {
      '/': {
        type: 'dir',
        owner: 'root',
        children: { var: { type: 'dir' }, home: { type: 'dir' }, etc: { type: 'dir' }, tmp: { type: 'dir' }, proc: { type: 'dir' }, usr: { type: 'dir' }, root: { type: 'dir', restricted: true } },
      },
      '/proc': {
        type: 'dir',
        owner: 'root',
        children: {
          version: { type: 'file', owner: 'root', size: '96B', content: 'Linux version 6.1.0-kali9-amd64 (kali@kali-builder) (gcc version 12.2.0)' },
          cpuinfo: { type: 'file', owner: 'root', size: '4.2KB', content: 'processor\t: 0\nmodel name\t: Intel(R) Xeon(R) CPU E5-2620 @ 2.00GHz\ncpu MHz\t\t: 3000.000' },
          meminfo: { type: 'file', owner: 'root', size: '1.2KB', content: 'MemTotal:       16384000 kB\nMemFree:         9842000 kB\nMemAvailable:   12048000 kB' },
        },
      },
      '/usr': { type: 'dir', owner: 'root', children: { bin: { type: 'dir' }, share: { type: 'dir' } } },
      '/usr/bin': { type: 'dir', owner: 'root', children: {} },
      '/usr/share': { type: 'dir', owner: 'root', children: {} },
      '/var': { type: 'dir', owner: 'root', children: { www: { type: 'dir' }, log: { type: 'dir' } } },
      '/var/log': {
        type: 'dir',
        owner: 'root',
        children: {
          'auth.log': {
            type: 'file',
            owner: 'root',
            size: '12.4KB',
            content:
              '[2026-08-06 07:58:22] sshd[1024]: Accepted password for invitado from 192.168.1.42 port 54322 ssh2\n[2026-08-06 08:01:04] sudo[1105]: invitado : TTY=pts/0 ; PWD=/var/www/html ; USER=root ; COMMAND=/bin/bash',
          },
          syslog: {
            type: 'file',
            owner: 'root',
            restricted: true,
            size: '8.1KB',
            content:
              '[2026-08-06 08:00:00] kernel: Linux server-hackaton 6.1.0-kali9-amd64 iniciado\n[2026-08-06 08:00:15] systemd[1]: Iniciado OpenSSH Daemon.',
          },
          apache2: { type: 'dir', owner: 'root' },
        },
      },
      '/var/log/apache2': {
        type: 'dir',
        owner: 'root',
        children: {
          'access.log': {
            type: 'file',
            owner: 'root',
            size: '3.8KB',
            content: '192.168.1.42 - - [06/Aug/2026:08:02:01 +0000] "GET / HTTP/1.1" 200 4821',
          },
        },
      },
      '/var/www': { type: 'dir', owner: 'root', children: { html: { type: 'dir' } } },
      '/var/www/html': {
        type: 'dir',
        owner: 'www-data',
        children: {
          'index.php': { type: 'file', owner: 'www-data', size: '2.1KB', content: '<?php\n// Portal web del Hackathon UPTPC 2026\necho "Bienvenido al servidor del Hackathon!";' },
          'readme.txt': { type: 'file', owner: 'www-data', size: '150B', content: 'BIENVENIDO AL SERVIDOR UPTPC — server-hackaton.uptpc.edu.ve\n\n[ CODIGO SECTOR 1 ]: IA_' },
          public_assets: { type: 'dir', owner: 'www-data' },
        },
      },
      '/var/www/html/public_assets': {
        type: 'dir',
        owner: 'www-data',
        children: {
          'styles.css': { type: 'file', owner: 'www-data', size: '6.2KB', content: '/* Hoja de estilos del portal UPTPC */' },
        },
      },
      '/home': { type: 'dir', owner: 'root', children: { invitado: { type: 'dir' }, admin: { type: 'dir', restricted: true } } },
      '/home/invitado': {
        type: 'dir',
        owner: 'invitado',
        children: {
          'notas.txt': { type: 'file', owner: 'invitado', size: '150B', content: 'NOTAS DE AUDITORIA — invitado\n\n[ CODIGO SECTOR 2 ]: BOSS_' },
          '.bashrc': { type: 'file', owner: 'invitado', size: '220B', content: 'export PATH=$PATH:/usr/local/bin\nalias ll="ls -la"' },
          '.bash_history': {
            type: 'file',
            owner: 'invitado',
            size: '180B',
            content: 'ls\ncat /var/www/html/readme.txt\ncat /home/invitado/notas.txt\nsudo su\ncat /etc/secret_vault/flag_confidencial.txt',
          },
        },
      },
      '/home/admin': {
        type: 'dir',
        owner: 'admin',
        restricted: true,
        children: {
          'server_config.conf': { type: 'file', owner: 'admin', restricted: true, size: '88B', content: 'PUERTO=8080\nHOST=127.0.0.1\nSSL=habilitado' },
        },
      },
      '/etc': {
        type: 'dir',
        owner: 'root',
        children: {
          hostname: { type: 'file', owner: 'root', size: '30B', content: 'server-hackaton.uptpc.edu.ve' },
          'os-release': { type: 'file', owner: 'root', size: '185B', content: 'NAME="Debian GNU/Linux"\nVERSION_ID="12"\nPRETTY_NAME="Debian GNU/Linux 12 (bookworm)"' },
          passwd: {
            type: 'file',
            owner: 'root',
            size: '1.2KB',
            content: 'root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:/var/www:/usr/sbin/nologin\ninvitado:x:1001:1001:/home/invitado:/bin/bash\nadmin:x:1002:1002:/home/admin:/bin/bash',
          },
          shadow: { type: 'file', owner: 'root', restricted: true, size: '640B', content: 'ACCESO DENEGADO — Archivo de contraseñas cifradas (solo root).' },
          hosts: { type: 'file', owner: 'root', size: '120B', content: '127.0.0.1\tlocalhost\n10.10.0.1\tserver-hackaton.uptpc.edu.ve server-hackaton' },
          crontab: { type: 'file', owner: 'root', size: '90B', content: '*/5 * * * * root /usr/bin/backup.sh' },
          secret_vault: { type: 'dir', owner: 'root', restricted: true },
        },
      },
      '/etc/secret_vault': {
        type: 'dir',
        owner: 'root',
        restricted: true,
        children: {
          'flag_confidencial.txt': {
            type: 'file',
            owner: 'root',
            restricted: true,
            size: '180B',
            content: 'BOVEDA CENTRAL DE PRIVILEGIOS DE ROOT\n\n[ CODIGO SECTOR 3 ]: FINAL',
          },
          '.clave_oculta': {
            type: 'file',
            owner: 'root',
            restricted: true,
            size: '20B',
            content: 'FINAL',
          },
          'instrucciones_admin.txt': {
            type: 'file',
            owner: 'root',
            restricted: true,
            size: '130B',
            content: 'INSTRUCCIONES INTERNAS — Une los 3 sectores de código para desbloquear la bandera.',
          },
        },
      },
      '/tmp': {
        type: 'dir',
        owner: 'root',
        children: {
          'system.log': { type: 'file', owner: 'root', size: '128B', content: 'sshd listening port 22\napache2 listening port 80/443' },
          '.tmp_cache': { type: 'file', owner: 'root', size: '12B', content: 'cache temporal interno' },
        },
      },
      '/root': {
        type: 'dir',
        owner: 'root',
        restricted: true,
        children: { '.bashrc': { type: 'file', owner: 'root', size: '220B', content: 'export PATH=$PATH:/sbin:/usr/sbin\nalias ll="ls -la"' } },
      },
    };

    const st = {
      fase: 'local' as 'local' | 'remote',
      dirLocal: '/home/hacker',
      dirSSH: '/var/www/html',
      esRoot: false,
      connecting: false,
      history: [] as string[],
      histIdx: 0,
    };

    const normPath = (raw: string, fsMap: Record<string, FsNode>, curDir: string): string => {
      if (!raw || raw === '.') return curDir;
      let full = raw.startsWith('/') ? raw : `${curDir === '/' ? '' : curDir}/${raw}`;
      if (raw === '~') full = st.fase === 'local' ? '/home/hacker' : st.esRoot ? '/root' : '/home/invitado';
      const parts: string[] = [];
      for (const seg of full.split('/')) {
        if (!seg || seg === '.') continue;
        if (seg === '..') parts.pop();
        else parts.push(seg);
      }
      const normalized = `/${parts.join('/')}`;
      return fsMap[normalized] || parts.length === 0 ? normalized : normalized;
    };

    const collectItems = (fsMap: Record<string, FsNode>, startPath: string, allowRoot: boolean, suppressErrors: boolean) => {
      const items: Array<{ path: string; name: string; type: 'dir' | 'file'; content: string }> = [];
      const errors: string[] = [];
      const walk = (curr: string) => {
        const dirObj = fsMap[curr];
        if (!dirObj) return;
        if (dirObj.restricted && !allowRoot && !st.esRoot) {
          if (!suppressErrors) errors.push(`find: '${curr}': Permiso denegado`);
          return;
        }
        const children = dirObj.children ?? {};
        for (const [name, child] of Object.entries(children)) {
          const fullPath = `${curr === '/' ? '' : curr}/${name}`;
          if (fsMap[fullPath]) {
            const subDir = fsMap[fullPath]!;
            items.push({ path: fullPath, name, type: 'dir', content: '' });
            if (subDir.restricted && !allowRoot && !st.esRoot) {
              if (!suppressErrors) errors.push(`find: '${fullPath}': Permiso denegado`);
            } else {
              walk(fullPath);
            }
          } else {
            const restr = Boolean(child.restricted && !allowRoot && !st.esRoot);
            if (restr) {
              if (!suppressErrors) errors.push(`find: '${fullPath}': Permiso denegado`);
            } else {
              items.push({ path: fullPath, name, type: child.type, content: child.content || '' });
            }
          }
        }
      };
      if (!fsMap[startPath]) {
        if (!suppressErrors) errors.push(`find: '${startPath}': No existe el directorio`);
      } else {
        walk(startPath);
      }
      return { items, errors };
    };

    container.innerHTML = `
      <div class="p-3 rounded bg-dark text-light border border-success font-monospace">
        <div class="small text-info mb-2">
          Conéctate por SSH: <code>ssh invitado@server-hackaton.uptpc.edu.ve</code> • Soporta <code>help</code>, <code>screenfetch</code>, <code>ls -la</code>, <code>cd</code>, <code>cat</code>, <code>find</code>, <code>grep</code>, <code>sudo su</code>, <code>base64 -d</code>, ↑/↓ y Tab.
        </div>
        <div id="lab-kali-screen" class="p-3 rounded bg-black border border-secondary small mb-2" style="height:275px;overflow-y:auto;">
          <div class="text-success">🐉 Kali GNU/Linux Rolling — Hackathon UPTPC 2026 (Terminal aislada)</div>
          <div class="text-secondary">Escribe <code>help</code>, <code>screenfetch</code> o <code>ssh invitado@server-hackaton.uptpc.edu.ve</code></div>
        </div>
        <div class="input-group input-group-sm mb-3">
          <span id="lab-kali-prompt" class="input-group-text bg-black text-success border-success">hacker@kali:~$</span>
          <input type="text" id="lab-kali-cmd" class="form-control bg-black text-light border-success" placeholder="Escribe comando..." autocomplete="off">
        </div>
        <form id="lab-d4-verify-form" class="border-top border-secondary pt-3">
          <label class="form-label small text-warning">🚩 Ingresa el código concatenado de los 3 sectores (o bandera):</label>
          <div class="input-group input-group-sm">
            <input type="text" id="lab-d4-input" class="form-control bg-black text-info border-secondary" placeholder="Ej: sector1+sector2+sector3">
            <button type="submit" class="btn btn-success fw-bold">Validar Sectores</button>
          </div>
        </form>
        <div id="lab-d4-result" class="mt-2"></div>
      </div>
    `;

    const screen = document.getElementById('lab-kali-screen')!;
    const promptEl = document.getElementById('lab-kali-prompt')!;
    const cmdInput = document.getElementById('lab-kali-cmd') as HTMLInputElement;

    const appendOut = (txt: string, cls = 'text-light') => {
      const div = document.createElement('div');
      div.className = cls;
      div.style.whiteSpace = 'pre-wrap';
      div.textContent = txt;
      screen.appendChild(div);
      screen.scrollTop = screen.scrollHeight;
    };

    const refreshPrompt = () => {
      if (st.fase === 'local') {
        promptEl.textContent = `hacker@kali:${st.dirLocal === '/home/hacker' ? '~' : st.dirLocal}$`;
      } else {
        const shortDir = st.dirSSH === '/home/invitado' || st.dirSSH === '/root' ? '~' : st.dirSSH;
        promptEl.textContent = st.esRoot ? `root@server-hackaton:${shortDir}#` : `invitado@server-hackaton:${shortDir}$`;
      }
    };

    const applyPipeTail = (lines: string[], pipeSeg: string | undefined): string[] => {
      if (!pipeSeg) return lines;
      const p = pipeSeg.trim();
      if (p.startsWith('sort')) return [...lines].sort();
      if (p.startsWith('wc')) return [String(lines.length)];
      if (p.startsWith('head')) {
        const n = Number(p.match(/-n\s*(\d+)/)?.[1] || 5);
        return lines.slice(0, n);
      }
      if (p.startsWith('tail')) {
        const n = Number(p.match(/-n\s*(\d+)/)?.[1] || 5);
        return lines.slice(-n);
      }
      if (p.startsWith('grep')) {
        const pat = p.replace(/^grep\s+(-[iv]+\s+)?/, '').replace(/['"]/g, '').toLowerCase();
        return lines.filter((l) => l.toLowerCase().includes(pat));
      }
      return lines;
    };

    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (st.histIdx > 0) {
          st.histIdx -= 1;
          cmdInput.value = st.history[st.histIdx] || '';
        }
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (st.histIdx < st.history.length - 1) {
          st.histIdx += 1;
          cmdInput.value = st.history[st.histIdx] || '';
        } else {
          st.histIdx = st.history.length;
          cmdInput.value = '';
        }
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const val = cmdInput.value;
        const parts = val.split(/\s+/);
        const last = parts[parts.length - 1] || '';
        const fsMap = st.fase === 'local' ? localFS : serverFS;
        const curDir = st.fase === 'local' ? st.dirLocal : st.dirSSH;
        const candidates = [
          'help', 'screenfetch', 'neofetch', 'whoami', 'pwd', 'id', 'uname', 'hostname', 'ifconfig', 'ps',
          'ls', 'cd', 'cat', 'find', 'locate', 'grep', 'base64', 'sudo su', 'sudo cat', 'sudo find', 'history', 'clear', 'exit',
          ...Object.keys(fsMap[curDir]?.children ?? {}),
        ];
        const match = candidates.find((c) => last && c.startsWith(last));
        if (match) {
          parts[parts.length - 1] = match;
          cmdInput.value = parts.join(' ');
        }
        return;
      }

      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (st.connecting) return;
      const rawInput = cmdInput.value.trim();
      cmdInput.value = '';
      if (!rawInput) return;

      st.history.push(rawInput);
      st.histIdx = st.history.length;
      appendOut(`${promptEl.textContent} ${rawInput}`, 'text-secondary');

      const suppressErr = rawInput.includes('2>/dev/null');
      const cleanedRaw = rawInput.replace(/2>\/dev\/null/g, '').trim();
      const [mainRaw, pipeRaw] = cleanedRaw.split(/\s*\|\s*/);
      let raw = (mainRaw || '').trim();

      let viaSudo = false;
      if (/^sudo\s+/i.test(raw) && !/^sudo\s+(su|-s|-i)$/i.test(raw)) {
        viaSudo = true;
        raw = raw.replace(/^sudo\s+/i, '').trim();
      }

      const [cmdRaw = '', ...rest] = raw.split(/\s+/);
      const cmd = cmdRaw.toLowerCase();
      const arg = rest.join(' ');

      if (cmd === 'clear' || cmd === 'cls') {
        screen.innerHTML = '';
        return;
      }
      if (cmd === 'history') {
        appendOut(st.history.slice(-15).map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n'), 'text-secondary');
        return;
      }
      if (cmd === 'help') {
        appendOut(
          st.fase === 'local'
            ? 'Local (Kali): ssh invitado@server-hackaton.uptpc.edu.ve, ls [-la], cd, cat, find, screenfetch, whoami, id, pwd, clear'
            : 'SSH Remoto: ls [-la], cd, cat <archivo>, sudo su, sudo cat <archivo>, find [ruta] [-name pat], locate, grep, base64 -d, screenfetch, id, ps [aux], uname -a, ifconfig, history, exit, clear',
          'text-info'
        );
        return;
      }

      const activeFS = st.fase === 'local' ? localFS : serverFS;
      const curDir = st.fase === 'local' ? st.dirLocal : st.dirSSH;

      if (st.fase === 'local') {
        if (cmd === 'ssh' && arg.includes('server-hackaton.uptpc.edu.ve')) {
          st.connecting = true;
          appendOut('SSH: Resolviendo server-hackaton.uptpc.edu.ve:22 ...', 'text-secondary');
          const t1 = window.setTimeout(() => {
            appendOut('Warning: Permanently added server-hackaton.uptpc.edu.ve (ECDSA).', 'text-warning');
          }, 350);
          const t2 = window.setTimeout(() => {
            st.connecting = false;
            st.fase = 'remote';
            st.dirSSH = '/var/www/html';
            st.esRoot = false;
            appendOut('╔══════════════════════════════════════════════════════╗', 'text-success');
            appendOut('║ SERVIDOR UPTPC — Debian GNU/Linux 12 (bookworm)     ║', 'text-success');
            appendOut('╚══════════════════════════════════════════════════════╝', 'text-success');
            refreshPrompt();
          }, 750);
          registerCleanup(() => {
            window.clearTimeout(t1);
            window.clearTimeout(t2);
          });
          return;
        }
        if (cmd === 'screenfetch' || cmd === 'neofetch') {
          appendOut('Kali GNU/Linux Rolling • Host: kali-ctf • Usuario: hacker • IP: 192.168.1.42', 'text-info');
          return;
        }
        if (cmd === 'whoami') { appendOut('hacker'); return; }
        if (cmd === 'id') { appendOut('uid=1000(hacker) gid=1000(hacker) grupos=1000(hacker)'); return; }
        if (cmd === 'pwd') { appendOut(st.dirLocal); return; }
        if (cmd === 'uname') { appendOut('Linux kali 6.1.0-kali9-amd64 x86_64 GNU/Linux'); return; }
      }

      if (st.fase === 'remote') {
        if (cmd === 'exit' || cmd === 'logout') {
          if (st.esRoot) {
            st.esRoot = false;
            st.dirSSH = '/var/www/html';
            appendOut('Cerrada sesión root.', 'text-warning');
          } else {
            st.fase = 'local';
            appendOut('Conexión SSH a server-hackaton.uptpc.edu.ve cerrada.', 'text-warning');
          }
          refreshPrompt();
          return;
        }
        if (cmd === 'whoami') { appendOut(viaSudo || st.esRoot ? 'root' : 'invitado', 'text-success'); return; }
        if (cmd === 'id') {
          appendOut(
            viaSudo || st.esRoot
              ? 'uid=0(root) gid=0(root) grupos=0(root)'
              : 'uid=1001(invitado) gid=1001(invitado) grupos=1001(invitado),27(sudo)',
            'text-success'
          );
          return;
        }
        if (cmd === 'pwd') { appendOut(st.dirSSH); return; }
        if (cmd === 'hostname') { appendOut('server-hackaton.uptpc.edu.ve'); return; }
        if (cmd === 'uname') {
          appendOut(
            arg.includes('-a') || arg.includes('-r')
              ? 'Linux server-hackaton 6.1.0-kali9-amd64 #1 SMP Debian 12 x86_64 GNU/Linux'
              : 'Linux'
          );
          return;
        }
        if (cmd === 'ifconfig' || cmd === 'ip') {
          appendOut('eth0: inet 10.10.0.1 netmask 255.255.255.0\nlo:   inet 127.0.0.1 netmask 255.0.0.0', 'text-info');
          return;
        }
        if (cmd === 'ps') {
          const basePs = ['  PID TTY          TIME CMD', ' 1024 pts/0    00:00:00 sshd', ' 1105 pts/0    00:00:00 bash'];
          if (st.esRoot || arg.includes('aux')) {
            basePs.push('    1 ?        00:00:01 systemd', '  612 ?        00:00:02 apache2');
          }
          appendOut(applyPipeTail(basePs, pipeRaw).join('\n'));
          return;
        }
        if (cmd === 'screenfetch' || cmd === 'neofetch') {
          appendOut('invitado@server-hackaton • Debian GNU/Linux 12 • Kernel 6.1.0-kali9-amd64 • IP: 10.10.0.1', 'text-info');
          return;
        }
        if (cmd === 'rm' || cmd === 'cp' || cmd === 'mv' || cmd === 'dd') {
          appendOut(`Permiso denegado: ${cmd} deshabilitado por política del Hackatón.`, 'text-danger');
          return;
        }
        if (cleanedRaw === 'sudo su' || cleanedRaw === 'sudo -s' || cleanedRaw === 'sudo -i' || cleanedRaw === 'su root' || cmd === 'su') {
          st.esRoot = true;
          st.dirSSH = '/root';
          appendOut('🔓 Privilegios elevados a ROOT. Pista: explora /etc/secret_vault/', 'text-success');
          refreshPrompt();
          return;
        }
        if (cmd === 'echo') {
          if (pipeRaw && pipeRaw.includes('base64')) {
            const b64 = arg.match(/([A-Za-z0-9+/=]{8,})/)?.[1] || '';
            try { appendOut(window.atob(b64), 'text-success'); return; } catch {}
          }
          appendOut(arg.replace(/^["']|["']$/g, ''));
          return;
        }
        if (cmd === 'base64') {
          const b64 = arg.replace(/-d|--decode/gi, '').trim() || 'RkxBR3tTRVJWRVJfVEVSTUlOQUxfTUFTVEVSXzIwMjZ9';
          try { appendOut(window.atob(b64), 'text-success'); } catch { appendOut('base64: formato inválido', 'text-danger'); }
          return;
        }
      }

      // Shared FS commands: cd, ls, cat, find, locate, grep, or shorthand *.txt
      if (cmd === 'cd') {
        const target = normPath(arg || '~', activeFS, curDir);
        const node = activeFS[target];
        if (!node || node.type !== 'dir') {
          appendOut(`bash: cd: ${arg}: No existe el directorio`, 'text-danger');
          return;
        }
        if (node.restricted && !st.esRoot && !viaSudo) {
          appendOut(`bash: cd: ${target}: Permiso denegado (requiere root: sudo su)`, 'text-danger');
          return;
        }
        if (st.fase === 'local') st.dirLocal = target;
        else st.dirSSH = target;
        refreshPrompt();
        return;
      }

      if (cmd === 'ls') {
        const flags = rest.filter((r) => r.startsWith('-')).join('');
        const pathArg = rest.find((r) => !r.startsWith('-')) || '.';
        const showHidden = flags.includes('a');
        const longFmt = flags.includes('l');
        const targetDir = normPath(pathArg, activeFS, curDir);
        const dirNode = activeFS[targetDir];
        if (!dirNode) { appendOut(`ls: no se puede acceder a '${pathArg}': No existe`, 'text-danger'); return; }
        if (dirNode.restricted && !st.esRoot && !viaSudo) {
          appendOut(`ls: '${targetDir}': Permiso denegado (usa sudo su)`, 'text-danger');
          return;
        }
        const entries = Object.entries(dirNode.children ?? {}).filter(([k]) => showHidden || !k.startsWith('.'));
        const lines = entries.map(([name, ch]) =>
          longFmt
            ? `${ch.type === 'dir' ? (ch.restricted ? 'drwx------' : 'drwxr-xr-x') : ch.restricted ? '-rw-------' : '-rw-r--r--'}  ${(ch.owner || 'root').padEnd(8)} ${(ch.size || '100B').padStart(6)} ${name}`
            : name
        );
        appendOut(applyPipeTail(lines, pipeRaw).join(longFmt ? '\n' : '   ') || '(vacío)', 'text-info');
        return;
      }

      if (cmd === 'cat' || (cmd.endsWith('.txt') && rest.length === 0)) {
        const targetRaw = cmd === 'cat' ? arg : cmdRaw;
        if (!targetRaw) { appendOut('Uso: cat <archivo>', 'text-warning'); return; }
        const full = normPath(targetRaw, activeFS, curDir);
        const lastSlash = full.lastIndexOf('/');
        const parent = full.slice(0, lastSlash) || '/';
        const fileName = full.slice(lastSlash + 1);
        const dirNode = activeFS[parent];
        const fileNode = dirNode?.children?.[fileName];
        if (!fileNode || fileNode.type !== 'file') {
          appendOut(`cat: ${targetRaw}: Archivo no encontrado`, 'text-danger');
          return;
        }
        if ((fileNode.restricted || dirNode?.restricted) && !st.esRoot && !viaSudo) {
          appendOut(`cat: ${targetRaw}: Permiso denegado (usa sudo su o sudo cat)`, 'text-danger');
          return;
        }
        const outLines = applyPipeTail((fileNode.content || '').split('\n'), pipeRaw);
        appendOut(outLines.join('\n'), 'text-warning');
        return;
      }

      if (cmd === 'find') {
        const searchStart = rest[0] && !rest[0].startsWith('-') ? normPath(rest[0], activeFS, curDir) : curDir;
        const nameIdx = rest.indexOf('-name');
        const nameFilter = nameIdx >= 0 && rest[nameIdx + 1] ? rest[nameIdx + 1]!.replace(/['"*]/g, '').toLowerCase() : '';
        const { items, errors } = collectItems(activeFS, searchStart, viaSudo, suppressErr);
        const matched = items.filter((it) => !nameFilter || it.name.toLowerCase().includes(nameFilter)).map((it) => it.path);
        const allOut = [...applyPipeTail(matched, pipeRaw), ...(suppressErr ? [] : errors)];
        appendOut(allOut.join('\n') || '(sin resultados)', 'text-info');
        return;
      }

      if (cmd === 'locate') {
        if (!arg) { appendOut('Uso: locate <patron>', 'text-warning'); return; }
        const pat = arg.toLowerCase();
        const { items } = collectItems(activeFS, '/', st.esRoot || viaSudo, true);
        const paths = items.filter((it) => it.path.toLowerCase().includes(pat)).map((it) => it.path);
        appendOut(applyPipeTail(paths, pipeRaw).join('\n') || '(sin coincidencias)', 'text-info');
        return;
      }

      if (cmd === 'grep') {
        const parts = rest.filter((r) => !r.startsWith('-'));
        const pat = (parts[0] || '').replace(/['"]/g, '').toLowerCase();
        if (!pat) { appendOut('Uso: grep <patron> [archivo]', 'text-warning'); return; }
        const { items } = collectItems(activeFS, parts[1] ? normPath(parts[1], activeFS, curDir) : curDir, st.esRoot || viaSudo, true);
        const hits: string[] = [];
        for (const it of items) {
          if (it.type !== 'file') continue;
          for (const line of it.content.split('\n')) {
            if (line.toLowerCase().includes(pat)) hits.push(`${it.path}:${line}`);
          }
        }
        appendOut(applyPipeTail(hits, pipeRaw).join('\n') || '(sin coincidencias)', 'text-info');
        return;
      }

      appendOut(`bash: ${cmd}: comando no encontrado (prueba help)`, 'text-danger');
    });

    document.getElementById('lab-d4-verify-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const flagInput = (document.getElementById('lab-d4-input') as HTMLInputElement).value;
      const resBox = document.getElementById('lab-d4-result')!;
      try {
        const res = await apiRequest<{ ok: boolean; flag?: string; message: string }>(
          `${apiLabBase}/desafio4`,
          { method: 'POST', body: { flagInput } }
        );
        resBox.innerHTML = `<div class="alert alert-${res.ok ? 'success' : 'danger'} small mb-0">${esc(res.message)}</div>`;
        if (res.ok && res.flag?.startsWith('FLAG{')) ctx.onFlagSolvedOrFound?.(res.flag);
      } catch (err) {
        resBox.innerHTML = `<div class="alert alert-danger small mb-0">${esc(err instanceof Error ? err.message : 'Error')}</div>`;
      }
    });
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // #5 API REST VULNERABLE (2026)
  // -----------------------------------------------------------------------
  if (slug === 'file_upload') {
    const endpointBase = `${window.location.origin}/olimpiadas/api${apiLabBase}/api-vulnerable`;
    container.innerHTML = `
      <div class="p-3 rounded bg-dark text-success border border-success font-monospace">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <div class="small text-info">Base URL: <code>${esc(endpointBase)}?ruta=</code></div>
          <button type="button" id="lab-api-reset-btn" class="btn btn-xs btn-outline-danger">🔄 Restablecer Usuarios</button>
        </div>
        <div class="row g-2 mb-3">
          <div class="col-md-6">
            <div class="p-2 rounded bg-black border border-secondary h-100">
              <div class="small fw-bold mb-2"><span class="badge bg-success">GET</span> /usuarios y /usuario?id=</div>
              <div class="d-flex gap-1 mb-2">
                <button type="button" id="lab-api-list" class="btn btn-xs btn-outline-success">Listar Usuarios</button>
                <input type="number" id="lab-api-get-id" class="form-control form-control-sm bg-dark text-success border-secondary" placeholder="ID (ej: 1)" style="max-width:95px;">
                <button type="button" id="lab-api-get-one" class="btn btn-xs btn-outline-info">Consultar</button>
              </div>
              <pre id="lab-api-get-out" class="small text-light mb-0" style="max-height:130px;overflow:auto;"></pre>
            </div>
          </div>
          <div class="col-md-6">
            <div class="p-2 rounded bg-black border border-secondary h-100">
              <div class="small fw-bold mb-2"><span class="badge bg-warning text-dark">POST</span> /login (JSON Auth)</div>
              <input type="text" id="lab-api-user" class="form-control form-control-sm bg-dark text-success border-secondary mb-1" placeholder="nombre (prueba payload SQLi/OR)">
              <input type="text" id="lab-api-pass" class="form-control form-control-sm bg-dark text-success border-secondary mb-2" placeholder="password">
              <button type="button" id="lab-api-login-btn" class="btn btn-xs btn-warning fw-bold w-100">Ejecutar POST /login</button>
              <pre id="lab-api-login-out" class="small text-info mt-2 mb-0" style="max-height:110px;overflow:auto;"></pre>
            </div>
          </div>
          <div class="col-md-6">
            <div class="p-2 rounded bg-black border border-secondary h-100">
              <div class="small fw-bold mb-2"><span class="badge bg-info text-dark">PUT</span> /usuario?id= (Modificar Rol)</div>
              <div class="d-flex gap-1 mb-2">
                <input type="number" id="lab-api-put-id" class="form-control form-control-sm bg-dark text-success border-secondary" placeholder="ID" value="2" style="max-width:75px;">
                <input type="text" id="lab-api-put-rol" class="form-control form-control-sm bg-dark text-success border-secondary" placeholder="nuevo rol (ej: admin)" value="admin">
                <button type="button" id="lab-api-put-btn" class="btn btn-xs btn-outline-info">PUT</button>
              </div>
              <pre id="lab-api-put-out" class="small text-light mb-0" style="max-height:90px;overflow:auto;"></pre>
            </div>
          </div>
          <div class="col-md-6">
            <div class="p-2 rounded bg-black border border-secondary h-100">
              <div class="small fw-bold mb-2"><span class="badge bg-danger">DELETE</span> /usuario?id= (Eliminar)</div>
              <div class="d-flex gap-1 mb-2">
                <input type="number" id="lab-api-del-id" class="form-control form-control-sm bg-dark text-success border-secondary" placeholder="ID a eliminar" value="4">
                <button type="button" id="lab-api-del-btn" class="btn btn-xs btn-outline-danger">DELETE</button>
              </div>
              <pre id="lab-api-del-out" class="small text-light mb-0" style="max-height:90px;overflow:auto;"></pre>
            </div>
          </div>
        </div>
        <details class="small text-secondary border border-secondary rounded p-2 bg-black">
          <summary class="text-info fw-bold" style="cursor:pointer;">💡 Pistas de laboratorio API REST</summary>
          <ul class="mt-2 mb-0 ps-3">
            <li>Enumera usuarios con <code>GET ?ruta=usuarios</code> y examina credenciales expuestas.</li>
            <li><code>POST ?ruta=login</code> evalúa condiciones booleanas o comillas sin sanitizar en <code>nombre</code> (ej. payloads clásicos con <code>'</code> u <code>OR</code>).</li>
            <li>También puedes modificar roles sin autenticación usando <code>PUT ?ruta=usuario&amp;id=2</code> o borrar registros con <code>DELETE</code>.</li>
          </ul>
        </details>
      </div>
    `;
    const runApi = async (method: string, ruta: string, body?: unknown, id?: string) => {
      const q = id ? `?ruta=${encodeURIComponent(ruta)}&id=${encodeURIComponent(id)}` : `?ruta=${encodeURIComponent(ruta)}`;
      return apiRequest<Record<string, unknown>>(`${apiLabBase}/api-vulnerable${q}`, { method, body });
    };
    document.getElementById('lab-api-list')?.addEventListener('click', async () => {
      const data = await runApi('GET', 'usuarios');
      document.getElementById('lab-api-get-out')!.textContent = JSON.stringify(data, null, 2);
    });
    document.getElementById('lab-api-get-one')?.addEventListener('click', async () => {
      const id = (document.getElementById('lab-api-get-id') as HTMLInputElement).value || '1';
      const data = await runApi('GET', 'usuario', undefined, id);
      document.getElementById('lab-api-get-out')!.textContent = JSON.stringify(data, null, 2);
    });
    document.getElementById('lab-api-put-btn')?.addEventListener('click', async () => {
      const id = (document.getElementById('lab-api-put-id') as HTMLInputElement).value || '1';
      const rol = (document.getElementById('lab-api-put-rol') as HTMLInputElement).value.trim();
      const data = await runApi('PUT', 'usuario', { rol }, id);
      document.getElementById('lab-api-put-out')!.textContent = JSON.stringify(data, null, 2);
    });
    document.getElementById('lab-api-del-btn')?.addEventListener('click', async () => {
      const id = (document.getElementById('lab-api-del-id') as HTMLInputElement).value || '1';
      const data = await runApi('DELETE', 'usuario', undefined, id);
      document.getElementById('lab-api-del-out')!.textContent = JSON.stringify(data, null, 2);
    });
    document.getElementById('lab-api-reset-btn')?.addEventListener('click', async () => {
      const data = await runApi('POST', 'reset');
      document.getElementById('lab-api-get-out')!.textContent = JSON.stringify(data, null, 2);
    });
    document.getElementById('lab-api-login-btn')?.addEventListener('click', async () => {
      const nombre = (document.getElementById('lab-api-user') as HTMLInputElement).value;
      const password = (document.getElementById('lab-api-pass') as HTMLInputElement).value;
      const data = await runApi('POST', 'login', { nombre, password });
      document.getElementById('lab-api-login-out')!.textContent = JSON.stringify(data, null, 2);
      const flag = typeof data.flag === 'string' ? data.flag : '';
      if (flag.startsWith('FLAG{')) ctx.onFlagSolvedOrFound?.(flag);
    });
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // #6 ESTEGANOGRAFÍA (2026)
  // -----------------------------------------------------------------------
  if (slug === 'broken_auth') {
    const imgUrl = reto.requiereArchivo || '';
    container.innerHTML = `
      <div class="p-3 rounded bg-dark text-light border border-danger">
        <div class="text-center mb-3">
          ${imgUrl ? `<img src="${esc(imgUrl)}" alt="Evidencia hacker.png" class="img-fluid rounded border border-secondary mb-2" style="max-height:220px;"><br><a href="${esc(imgUrl)}" target="_blank" rel="noopener" download="hacker.png" class="btn btn-sm btn-outline-success"><i class="bi bi-download me-1"></i>Descargar Imagen Original (hacker.png)</a>` : '<div class="alert alert-warning small">Aún no se ha subido hacker.png a R2 (ejecuta npm run competencias:upload-assets).</div>'}
        </div>
        <form id="lab-estego-form">
          <label class="form-label small text-danger fw-bold">🔓 Ingresa el mensaje oculto descifrado en la imagen:</label>
          <div class="input-group input-group-sm">
            <input type="text" id="lab-estego-msg" class="form-control bg-black text-success border-danger" placeholder="Mensaje extraído de LSB..." required>
            <button type="submit" class="btn btn-danger fw-bold">Verificar Mensaje</button>
          </div>
        </form>
        <div id="lab-estego-result" class="mt-3"></div>
      </div>
    `;
    document.getElementById('lab-estego-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const mensaje = (document.getElementById('lab-estego-msg') as HTMLInputElement).value;
      const resBox = document.getElementById('lab-estego-result')!;
      try {
        const res = await apiRequest<{ exito: boolean; mensaje: string; flag?: string }>(
          `${apiLabBase}/estego`,
          { method: 'POST', body: { mensaje } }
        );
        resBox.innerHTML = `<div class="alert alert-${res.exito ? 'success' : 'danger'} small mb-0">${esc(res.mensaje)}</div>`;
        if (res.exito && res.flag?.startsWith('FLAG{')) ctx.onFlagSolvedOrFound?.(res.flag);
      } catch (err) {
        resBox.innerHTML = `<div class="alert alert-danger small mb-0">${esc(err instanceof Error ? err.message : 'Error')}</div>`;
      }
    });
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // #8 PATRÓN BIOMÉTRICO (2026)
  // -----------------------------------------------------------------------
  if (slug === 'biometrico') {
    const seq: number[] = [];
    let localLockSeconds = 0;
    let lockTickHandle: number | null = null;
    container.innerHTML = `
      <div class="p-3 rounded bg-dark text-light border border-info text-center font-monospace">
        <div class="small text-secondary mb-2">🕵️ Nota del Espía: El código Morse oculta 9 dígitos con repeticiones válidas. Teclas: <code>1-9</code>, <code>Backspace</code>, <code>C/Esc</code>, <code>Enter</code>.</div>
        <div class="small p-2 rounded bg-black border border-warning text-warning mb-3" style="letter-spacing:3px;">
          ..... ..--- .---- ....- ..... -.... ----. ---.. .....
        </div>
        <div class="d-grid gap-2 mx-auto mb-3" style="grid-template-columns: repeat(3, 1fr); max-width: 240px;">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9]
            .map(
              (n) => `<button type="button" class="btn btn-outline-info fw-bold py-3 position-relative js-bio-node" data-n="${n}">
                        ${n}
                        <span class="badge bg-warning text-dark position-absolute top-0 end-0 m-1 d-none js-bio-order" style="font-size:0.65rem;"></span>
                      </button>`
            )
            .join('')}
        </div>
        <div id="lab-bio-seq" class="small text-success mb-2">Toca los nodos en orden (1-9)</div>
        <div class="d-flex justify-content-center gap-2 mb-3">
          <button type="button" id="lab-bio-undo" class="btn btn-xs btn-outline-secondary">Deshacer</button>
          <button type="button" id="lab-bio-clear" class="btn btn-xs btn-outline-secondary">Limpiar</button>
          <button type="button" id="lab-bio-submit" class="btn btn-sm btn-info fw-bold">Verificar Patrón</button>
        </div>
        <div id="lab-bio-status" class="small text-secondary mb-2"></div>
        <div class="progress bg-black d-none mb-2" id="lab-bio-lock-bar-wrap" style="height: 8px;">
          <div id="lab-bio-lock-bar" class="progress-bar bg-danger" style="width: 100%;"></div>
        </div>
        <div id="lab-bio-result"></div>
      </div>
    `;

    const seqEl = document.getElementById('lab-bio-seq')!;
    const statusEl = document.getElementById('lab-bio-status')!;
    const resEl = document.getElementById('lab-bio-result')!;
    const lockBarWrap = document.getElementById('lab-bio-lock-bar-wrap')!;
    const lockBar = document.getElementById('lab-bio-lock-bar')!;
    const submitBtn = document.getElementById('lab-bio-submit') as HTMLButtonElement;
    const nodeBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('.js-bio-node'));

    const renderSeq = () => {
      seqEl.textContent = seq.length > 0 ? seq.join(' → ') : 'Toca los nodos en orden (1-9)';
      for (const b of nodeBtns) {
        const val = Number(b.dataset.n);
        const orders: number[] = [];
        seq.forEach((sVal, i) => {
          if (sVal === val) orders.push(i + 1);
        });
        const orderBadge = b.querySelector('.js-bio-order') as HTMLElement | null;
        const selected = orders.length > 0;
        b.classList.toggle('btn-info', selected);
        b.classList.toggle('btn-outline-info', !selected);
        b.style.boxShadow = selected ? '0 0 12px rgba(13,202,240,0.7)' : '';
        if (orderBadge) {
          orderBadge.classList.toggle('d-none', !selected);
          orderBadge.textContent = orders.join(',');
        }
      }
    };

    const updateLockUI = (intentosText?: string) => {
      if (localLockSeconds > 0) {
        submitBtn.disabled = true;
        lockBarWrap.classList.remove('d-none');
        lockBar.style.width = `${Math.min(100, Math.round((localLockSeconds / 15) * 100))}%`;
        statusEl.textContent = `🔒 Sistema bloqueado (${localLockSeconds}s restantes)`;
      } else {
        submitBtn.disabled = false;
        lockBarWrap.classList.add('d-none');
        if (intentosText) statusEl.textContent = intentosText;
      }
    };

    const syncLockStatus = async () => {
      try {
        const st = await apiRequest<{ intentos: number; bloqueado: boolean; tiempoRestante: number }>(
          `${apiLabBase}/biometrico/estado`
        );
        localLockSeconds = st.bloqueado ? Math.max(1, st.tiempoRestante) : 0;
        updateLockUI(`Intentos fallidos: ${st.intentos}/3`);
      } catch {}
    };

    const pushDigit = (digit: number) => {
      if (localLockSeconds > 0 || seq.length >= 20) return;
      seq.push(digit);
      renderSeq();
    };

    nodeBtns.forEach((b) => {
      b.addEventListener('click', () => pushDigit(Number(b.dataset.n)));
    });
    document.getElementById('lab-bio-undo')?.addEventListener('click', () => {
      seq.pop();
      renderSeq();
    });
    document.getElementById('lab-bio-clear')?.addEventListener('click', () => {
      seq.length = 0;
      renderSeq();
    });

    const submitPattern = async () => {
      if (localLockSeconds > 0 || seq.length === 0) return;
      try {
        const res = await apiRequest<{
          exito: boolean;
          bloqueado: boolean;
          tiempoRestante: number;
          intentos: number;
          mensaje: string;
          flag?: string;
        }>(`${apiLabBase}/biometrico`, {
          method: 'POST',
          body: { patron: seq.join('-') },
        });
        resEl.innerHTML = `<div class="alert alert-${res.exito ? 'success' : 'warning'} small mb-0">${esc(res.mensaje)}</div>`;
        if (res.exito && res.flag?.startsWith('FLAG{')) ctx.onFlagSolvedOrFound?.(res.flag);
        await syncLockStatus();
      } catch (err) {
        resEl.innerHTML = `<div class="alert alert-danger small mb-0">${esc(err instanceof Error ? err.message : 'Error')}</div>`;
      }
    };
    submitBtn.addEventListener('click', () => void submitPattern());

    const keyHandler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        pushDigit(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        seq.pop();
        renderSeq();
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        seq.length = 0;
        renderSeq();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        void submitPattern();
      }
    };
    document.addEventListener('keydown', keyHandler);
    registerCleanup(() => document.removeEventListener('keydown', keyHandler));

    void syncLockStatus();
    lockTickHandle = window.setInterval(() => {
      if (localLockSeconds > 0) {
        localLockSeconds -= 1;
        updateLockUI();
        if (localLockSeconds === 0) void syncLockStatus();
      }
    }, 1000);
    const lockPoll = window.setInterval(() => void syncLockStatus(), 5000);
    registerCleanup(() => {
      if (lockTickHandle !== null) window.clearInterval(lockTickHandle);
      window.clearInterval(lockPoll);
    });
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // #9 BANCO HACK CSRF (2026)
  // -----------------------------------------------------------------------
  if (slug === 'xxe') {
    let bankTimerHandle: number | null = null;
    let resetCountdownHandle: number | null = null;
    const clearBankTimers = () => {
      if (bankTimerHandle !== null) {
        window.clearInterval(bankTimerHandle);
        bankTimerHandle = null;
      }
      if (resetCountdownHandle !== null) {
        window.clearInterval(resetCountdownHandle);
        resetCountdownHandle = null;
      }
    };
    registerCleanup(clearBankTimers);

    const renderBankView = (payload: {
      state: {
        usuarioActual: string | null;
        saldos: Record<'mrbeast' | 'hacker', number>;
        totalVulnerado: number;
        flagRevelada: boolean;
        transferencias: Array<{ origen: string; destino: string; monto: number; fecha: string; estado: string }>;
      };
      penalizado: boolean;
      tiempoPenalizacion: number;
      flagParcial: string;
      partesObtenidas: number;
      mensaje: string;
      tipoMensaje: string;
      confirmationUrl?: string;
    }) => {
      clearBankTimers();
      const s = payload.state;
      let penSec = payload.penalizado ? Math.max(0, payload.tiempoPenalizacion) : 0;
      const pct = Math.min(100, Math.round((s.totalVulnerado / 800000) * 100));
      const msgCls =
        payload.tipoMensaje === 'error'
          ? 'danger'
          : payload.tipoMensaje === 'warning'
            ? 'warning'
            : payload.tipoMensaje === 'robo'
              ? 'info'
              : 'success';

      const confirmBlock = payload.confirmationUrl
        ? `<div class="p-3 rounded border border-warning bg-light text-dark mb-3">
             <div class="fw-bold small mb-1">🔗 Confirmación GET vulnerable (Manipula la URL de confirmación):</div>
             <input type="text" id="lab-bank-url-bar" class="form-control form-control-sm font-monospace mb-2" value="${esc(payload.confirmationUrl)}">
             <button type="button" id="lab-bank-confirm-get" class="btn btn-sm btn-warning fw-bold">Ejecutar Confirmación GET</button>
           </div>`
        : '';

      const destOptions =
        s.usuarioActual === 'mrbeast'
          ? '<option value="hacker">Hacker (@hacker)</option>'
          : '<option value="mrbeast">Mr. Beast (@mrbeast)</option>';

      const historyRows = s.transferencias
        .slice()
        .reverse()
        .slice(0, 12)
        .map(
          (t) => `
            <tr>
              <td class="small font-monospace">${esc(t.origen)} → ${esc(t.destino)}</td>
              <td class="small text-end fw-semibold">$${Number(t.monto).toLocaleString()}</td>
              <td class="small"><span class="badge text-bg-${t.estado === 'VULNERADO' ? 'info' : t.estado === 'PENALIZADO' ? 'danger' : 'secondary'}">${esc(t.estado)}</span></td>
            </tr>
          `
        )
        .join('');

      container.innerHTML = `
        <div class="p-3 rounded bg-white text-dark border">
          <div class="d-flex justify-content-between align-items-center p-2 rounded text-white mb-3" style="background:#002147;">
            <strong>🏦 BANCO HACK</strong>
            <span class="small">Progreso vulnerado: <strong>$${s.totalVulnerado.toLocaleString()} / $800,000</strong> (${payload.partesObtenidas}/5)</span>
          </div>
          <div class="mb-3">
            <div class="d-flex justify-content-between small text-muted mb-1">
              ${[1, 2, 3, 4, 5].map((et) => `<span class="${payload.partesObtenidas >= et ? 'text-primary fw-bold' : ''}">Etapa ${et}</span>`).join('')}
            </div>
            <div class="progress" style="height: 10px;">
              <div class="progress-bar bg-primary" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="alert alert-dark font-monospace small text-center mb-3">
            Bandera progresiva: <strong>${esc(payload.flagParcial)}</strong>
          </div>
          ${payload.mensaje ? `<div class="alert alert-${msgCls} small mb-3">${esc(payload.mensaje)}</div>` : ''}
          ${
            penSec > 0
              ? `<div id="lab-bank-penalty-banner" class="alert alert-danger fw-bold text-center mb-3">⛔ CUENTA BLOQUEADA POR <span id="lab-bank-pen-sec">${penSec}</span>s</div>`
              : ''
          }
          ${confirmBlock}
          ${
            !s.usuarioActual
              ? `<form id="lab-bank-login" class="p-3 rounded border bg-light mb-3">
                   <div class="fw-bold small mb-2">🔐 Iniciar sesión (usuario: <code>hacker</code> / clave: <code>hack123</code>)</div>
                   <div class="row g-2">
                     <div class="col-sm-5"><input type="text" id="lab-bank-u" class="form-control form-control-sm" placeholder="Usuario" required></div>
                     <div class="col-sm-5"><input type="password" id="lab-bank-p" class="form-control form-control-sm" placeholder="Contraseña" required></div>
                     <div class="col-sm-2"><button type="submit" class="btn btn-sm btn-primary w-100">Entrar</button></div>
                   </div>
                 </form>`
              : `<div class="row g-2 mb-3">
                   <div class="col-6"><div class="p-2 rounded border bg-light small">Saldo Hacker: <strong>$${s.saldos.hacker.toLocaleString()}</strong></div></div>
                   <div class="col-6"><div class="p-2 rounded border bg-light small text-danger">Saldo Mr. Beast: <strong>$${s.saldos.mrbeast.toLocaleString()}</strong></div></div>
                 </div>
                 <form id="lab-bank-transfer" class="p-3 rounded border bg-light mb-3">
                   <div class="fw-bold small mb-2">💸 Iniciar Transferencia (Tope antifraude: $160,000)</div>
                   <div class="row g-2">
                     <div class="col-sm-5">
                       <select id="lab-bank-dest" class="form-select form-select-sm" required>
                         <option value="">Selecciona destinatario...</option>
                         ${destOptions}
                       </select>
                     </div>
                     <div class="col-sm-4"><input type="number" id="lab-bank-monto" class="form-control form-control-sm" min="1" value="160000" required></div>
                     <div class="col-sm-3"><button type="submit" id="lab-bank-transfer-btn" class="btn btn-sm btn-primary w-100" ${penSec > 0 ? 'disabled' : ''}>Preparar GET</button></div>
                   </div>
                 </form>`
          }
          ${
            historyRows
              ? `<div class="mb-3">
                   <div class="small fw-bold text-secondary mb-1">📜 Historial de transferencias</div>
                   <div class="table-responsive" style="max-height:140px;">
                     <table class="table table-sm table-striped mb-0">
                       <thead><tr><th>Ruta</th><th class="text-end">Monto</th><th>Estado</th></tr></thead>
                       <tbody>${historyRows}</tbody>
                     </table>
                   </div>
                 </div>`
              : ''
          }
          <div id="lab-bank-reset-countdown" class="small text-warning fw-bold d-none mb-2"></div>
          <div class="d-flex justify-content-between">
            ${s.usuarioActual ? `<button type="button" id="lab-bank-logout" class="btn btn-xs btn-outline-secondary">Cerrar sesión banco</button>` : '<span></span>'}
            <button type="button" id="lab-bank-reset" class="btn btn-xs btn-outline-danger">Reiniciar Desafío (-15s)</button>
          </div>
        </div>
      `;

      if (s.flagRevelada && payload.flagParcial.startsWith('FLAG{')) {
        ctx.onFlagSolvedOrFound?.(payload.flagParcial);
      }

      if (penSec > 0) {
        bankTimerHandle = window.setInterval(() => {
          penSec -= 1;
          const span = document.getElementById('lab-bank-pen-sec');
          if (span) span.textContent = String(Math.max(0, penSec));
          if (penSec <= 0) {
            clearBankTimers();
            const ban = document.getElementById('lab-bank-penalty-banner');
            ban?.remove();
            const btn = document.getElementById('lab-bank-transfer-btn') as HTMLButtonElement | null;
            if (btn) btn.disabled = false;
          }
        }, 1000);
      }

      document.getElementById('lab-bank-login')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const usuario = (document.getElementById('lab-bank-u') as HTMLInputElement).value;
        const password = (document.getElementById('lab-bank-p') as HTMLInputElement).value;
        renderBankView(await apiRequest(`${apiLabBase}/robo-banco`, { method: 'POST', body: { action: 'login', usuario, password } }));
      });
      document.getElementById('lab-bank-transfer')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const destino = (document.getElementById('lab-bank-dest') as HTMLSelectElement).value;
        const monto = Number((document.getElementById('lab-bank-monto') as HTMLInputElement).value);
        renderBankView(await apiRequest(`${apiLabBase}/robo-banco`, { method: 'POST', body: { action: 'transfer', destino, monto } }));
      });
      document.getElementById('lab-bank-confirm-get')?.addEventListener('click', async () => {
        const rawUrl = (document.getElementById('lab-bank-url-bar') as HTMLInputElement).value.trim();
        const q = rawUrl.startsWith('?') ? rawUrl : `?${rawUrl}`;
        renderBankView(await apiRequest(`${apiLabBase}/robo-banco${q}`));
      });
      document.getElementById('lab-bank-logout')?.addEventListener('click', async () => {
        renderBankView(await apiRequest(`${apiLabBase}/robo-banco`, { method: 'POST', body: { action: 'logout' } }));
      });
      document.getElementById('lab-bank-reset')?.addEventListener('click', () => {
        const resetBtn = document.getElementById('lab-bank-reset') as HTMLButtonElement | null;
        const cdEl = document.getElementById('lab-bank-reset-countdown');
        if (!resetBtn || resetCountdownHandle !== null) return;
        let waitSec = 15;
        resetBtn.disabled = true;
        if (cdEl) {
          cdEl.classList.remove('d-none');
          cdEl.textContent = `⏳ Reiniciando Banco HACK en ${waitSec}s...`;
        }
        resetCountdownHandle = window.setInterval(() => {
          waitSec -= 1;
          if (cdEl) cdEl.textContent = `⏳ Reiniciando Banco HACK en ${Math.max(0, waitSec)}s...`;
          if (waitSec <= 0) {
            clearBankTimers();
            void apiRequest(`${apiLabBase}/robo-banco`, { method: 'POST', body: { action: 'reset' } }).then((d) =>
              renderBankView(d as Parameters<typeof renderBankView>[0])
            );
          }
        }, 1000);
      });
    };

    try {
      renderBankView(await apiRequest(`${apiLabBase}/robo-banco`));
    } catch (err) {
      container.innerHTML = `<div class="alert alert-danger">${esc(err instanceof Error ? err.message : 'Error')}</div>`;
    }
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // #10 CÓDIGO DINÁMICO (2026)
  // -----------------------------------------------------------------------
  if (slug === 'race_condition') {
    let timerHandle: number | null = null;
    const renderDynamic = (data: {
      intentos: number;
      pistaActual: number;
      pistasDesbloqueadas: string[];
      flagObtenida: boolean;
      flag?: string;
      tiempoRestante: number;
      historialCodigos?: Array<{ codigo: string; hora: string }>;
      mensaje: string;
      tipoMensaje: string;
    }) => {
      if (timerHandle !== null) window.clearInterval(timerHandle);
      let rem = data.tiempoRestante;
      const done = Boolean(data.flagObtenida);
      const historyList = (data.historialCodigos ?? [])
        .map(
          (h) =>
            `<li class="d-flex justify-content-between font-monospace small border-bottom border-secondary-subtle py-1"><span>${esc(h.codigo)}</span><span class="text-muted">${esc(h.hora.slice(11, 19))} UTC</span></li>`
        )
        .join('');

      container.innerHTML = `
        <div class="p-3 rounded bg-dark text-light border border-info font-monospace">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="fw-bold text-info">🔥 GRAN DESAFÍO FINAL — TOKEN ROTATIVO</span>
            <span id="lab-dyn-clock" class="badge bg-info text-dark fs-6">${formatClockSeconds(rem)}</span>
          </div>
          <div class="small text-secondary mb-3">
            Intentos: <strong>${data.intentos}/3</strong> • Pistas: <strong>${data.pistaActual}/5</strong> •
            Inspecciona las cabeceras HTTP en DevTools (F12 → Red) para descubrir el Gateway secreto.
          </div>
          ${data.mensaje ? `<div class="alert alert-${data.tipoMensaje === 'error' ? 'danger' : data.tipoMensaje === 'warning' ? 'warning' : 'success'} small mb-3">${esc(data.mensaje)}</div>` : ''}
          ${
            data.flag
              ? `<div class="p-3 rounded bg-success bg-opacity-25 border border-success text-center mb-3">
                   <div class="fw-bold text-success fs-6 mb-1">💥 ¡NÚCLEO FINAL DESBLOQUEADO!</div>
                   <div class="fw-bold text-warning">🏆 ${esc(data.flag)}</div>
                 </div>`
              : ''
          }
          <form id="lab-dyn-form" class="mb-3">
            <div class="input-group input-group-sm">
              <input type="text" id="lab-dyn-code" class="form-control bg-black text-info border-info" placeholder="Código hex de 16 caracteres..." ${done ? 'disabled' : 'required'}>
              <button type="submit" class="btn btn-info fw-bold" ${done ? 'disabled' : ''}>Desbloquear Núcleo</button>
            </div>
          </form>
          <div class="d-flex flex-wrap gap-2 mb-3">
            <button type="button" id="lab-dyn-hint" class="btn btn-xs btn-outline-warning" ${done || data.pistaActual >= 5 ? 'disabled' : ''}>💡 Solicitar Pista (${data.pistaActual}/5)</button>
            <button type="button" id="lab-dyn-gw" class="btn btn-xs btn-outline-info" ${done ? 'disabled' : ''}>📡 Probar Gateway HTTP</button>
            <button type="button" id="lab-dyn-reset" class="btn btn-xs btn-outline-secondary">🔄 Reiniciar</button>
          </div>
          <div id="lab-dyn-gw-out"></div>
          ${
            data.pistasDesbloqueadas.length > 0
              ? `<div class="p-2 rounded bg-black border border-warning-subtle small text-warning mb-2">${data.pistasDesbloqueadas.map((p) => `<div class="mb-1">${esc(p)}</div>`).join('')}</div>`
              : ''
          }
          ${
            historyList
              ? `<div class="p-2 rounded bg-black border border-secondary-subtle small mt-2">
                   <div class="text-muted fw-bold mb-1">🕒 Códigos Expirados (Solo referencia)</div>
                   <ul class="list-unstyled mb-0">${historyList}</ul>
                 </div>`
              : ''
          }
        </div>
      `;

      if (data.flag?.startsWith('FLAG{')) ctx.onFlagSolvedOrFound?.(data.flag);

      timerHandle = window.setInterval(() => {
        rem = Math.max(0, rem - 1);
        const clk = document.getElementById('lab-dyn-clock');
        if (clk) clk.textContent = formatClockSeconds(rem);
        if (rem === 0 && !done) {
          if (timerHandle !== null) {
            window.clearInterval(timerHandle);
            timerHandle = null;
          }
          void apiRequest(`${apiLabBase}/dynamic`).then((fresh) =>
            renderDynamic(fresh as Parameters<typeof renderDynamic>[0])
          );
        }
      }, 1000);
      registerCleanup(() => {
        if (timerHandle !== null) window.clearInterval(timerHandle);
      });

      document.getElementById('lab-dyn-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const codigo = (document.getElementById('lab-dyn-code') as HTMLInputElement).value;
        renderDynamic(await apiRequest(`${apiLabBase}/dynamic`, { method: 'POST', body: { action: 'verify', codigo } }));
      });
      document.getElementById('lab-dyn-hint')?.addEventListener('click', async () => {
        renderDynamic(await apiRequest(`${apiLabBase}/dynamic`, { method: 'POST', body: { action: 'hint' } }));
      });
      document.getElementById('lab-dyn-reset')?.addEventListener('click', async () => {
        renderDynamic(await apiRequest(`${apiLabBase}/dynamic`, { method: 'POST', body: { action: 'reset' } }));
      });
      document.getElementById('lab-dyn-gw')?.addEventListener('click', async () => {
        const out = document.getElementById('lab-dyn-gw-out')!;
        try {
          const gwRes = await apiRequest(`${apiLabBase}/dynamic?api_gateway=v2_token_endpoint`);
          out.innerHTML = `<pre class="small p-2 bg-black border border-secondary text-success mt-2">${esc(JSON.stringify(gwRes, null, 2))}</pre>`;
        } catch (err) {
          out.innerHTML = `<div class="alert alert-warning small mt-2">${esc(err instanceof Error ? err.message : '403')}</div>`;
        }
      });
    };

    try {
      renderDynamic(await apiRequest(`${apiLabBase}/dynamic`));
    } catch (err) {
      container.innerHTML = `<div class="alert alert-danger">${esc(err instanceof Error ? err.message : 'Error')}</div>`;
    }
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // 2025 ARCHIVED: SQLi (ctf) or URL Puzzle (url)
  // -----------------------------------------------------------------------
  if (slug === 'ctf') {
    container.innerHTML = `
      <!-- Credenciales válidas históricas: admin / passwordsegura -->
      <div class="p-3 rounded border bg-light text-dark">
        <p class="small text-muted mb-2">Sistema de Acceso de Empleados (2025). Prueba una inyección SQL clásica o inspecciona el código fuente.</p>
        <form id="lab-2025-ctf-form">
          <input type="text" id="lab-2025-u" class="form-control form-control-sm mb-2" placeholder="Usuario" required>
          <input type="password" id="lab-2025-p" class="form-control form-control-sm mb-2" placeholder="Contraseña" required>
          <button type="submit" class="btn btn-sm btn-primary w-100">Iniciar Sesión</button>
        </form>
        <div id="lab-2025-res" class="mt-3"></div>
      </div>
    `;
    document.getElementById('lab-2025-ctf-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const usuario = (document.getElementById('lab-2025-u') as HTMLInputElement).value;
      const contrasena = (document.getElementById('lab-2025-p') as HTMLInputElement).value;
      const resBox = document.getElementById('lab-2025-res')!;
      const res = await apiRequest<{ ok: boolean; flag?: string; message: string }>(`${apiLabBase}/ctf-2025`, {
        method: 'POST',
        body: { usuario, contrasena },
      });
      resBox.innerHTML = `<div class="alert alert-${res.ok ? 'success' : 'danger'} small mb-0">${esc(res.message)}</div>`;
    });
    return () => cleanupCallbacks.forEach((f) => f());
  }

  if (slug === 'url') {
    const stages = [
      { n: 1, param: 'p1=FL', note: 'Redirección inicial hacia /nivel4.php?p1=FL' },
      { n: 2, param: 'p2=AG', note: 'Siguiente paso añade parámetro ?p2=AG' },
      { n: 3, param: 'p3={URL', note: 'Tercer salto añade parámetro ?p3={URL' },
      { n: 4, param: 'p4=_HACK}', note: 'Último nivel revela parámetro ?p4=_HACK}' },
    ];
    let step = 0;
    const renderStage = () => {
      const s = stages[step]!;
      container.innerHTML = `
        <div class="p-3 rounded border bg-light text-dark text-center">
          <div class="badge bg-primary mb-2">Paso ${s.n} / 4</div>
          <div class="p-2 rounded bg-dark text-info font-monospace small mb-3">
            https://uptpc.edu.ve/hackaton/2025/nivel4${s.n === 1 ? '' : String.fromCharCode(96 + s.n)}.php?${esc(s.param)}
          </div>
          <p class="small text-muted">${esc(s.note)}</p>
          <div class="d-flex justify-content-center gap-2">
            <button type="button" id="lab-url-prev" class="btn btn-sm btn-outline-secondary" ${step === 0 ? 'disabled' : ''}>Anterior</button>
            <button type="button" id="lab-url-next" class="btn btn-sm btn-primary" ${step === 3 ? 'disabled' : ''}>Siguiente Nivel</button>
          </div>
        </div>
      `;
      document.getElementById('lab-url-prev')?.addEventListener('click', () => {
        if (step > 0) {
          step--;
          renderStage();
        }
      });
      document.getElementById('lab-url-next')?.addEventListener('click', () => {
        if (step < 3) {
          step++;
          renderStage();
        }
      });
    };
    renderStage();
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // Fallback for file/forensics/astucia challenges
  container.innerHTML = `
    <div class="p-3 rounded bg-dark text-light border border-secondary">
      <p class="small mb-2">${esc(reto.descripcion)}</p>
      ${
        reto.requiereArchivo
          ? `<a href="${esc(reto.requiereArchivo)}" target="_blank" rel="noopener" download class="btn btn-sm btn-outline-info mb-3"><i class="bi bi-download me-1"></i>Descargar Archivo del Reto</a>`
          : ''
      }
      <div class="small text-warning">
        ${reto.pistas.map((p) => `<div>💡 ${esc(p)}</div>`).join('')}
      </div>
    </div>
  `;
  return () => cleanupCallbacks.forEach((f) => f());
}
