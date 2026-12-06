// MIGRADO DESDE: competencias/2026/*.php y competencias/2025/challenge_ctf.php
// Renderizador interactivo de laboratorios CTF dentro de modal unificado
import type { CtfDesafioPublic } from '../../shared/competenciasTypes.js';
import { formatClockSeconds } from '../../shared/competenciasUtils.js';
import { apiRequest } from '../shared/api.js';
import { esc } from '../shared/dom.js';

export interface LabOpenContext {
  eventoSlug: string;
  reto: CtfDesafioPublic;
  onFlagSolvedOrFound?: (flagValue: string) => void;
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
        <div class="fw-bold mb-2 text-center bg-success text-dark rounded py-1">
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
      content?: string;
      children?: Record<string, FsNode>;
    }
    const serverFS: Record<string, FsNode> = {
      '/': {
        type: 'dir',
        children: { var: { type: 'dir' }, home: { type: 'dir' }, etc: { type: 'dir' }, tmp: { type: 'dir' }, root: { type: 'dir', restricted: true } },
      },
      '/var': { type: 'dir', children: { www: { type: 'dir' }, log: { type: 'dir' } } },
      '/var/www': { type: 'dir', children: { html: { type: 'dir' } } },
      '/var/www/html': {
        type: 'dir',
        children: {
          'index.php': { type: 'file', content: '<?php echo "Bienvenido al servidor del Hackathon!";' },
          'readme.txt': { type: 'file', content: 'BIENVENIDO AL SERVIDOR UPTPC\n\n[ CODIGO SECTOR 1 ]: IA_' },
        },
      },
      '/home': { type: 'dir', children: { invitado: { type: 'dir' }, admin: { type: 'dir', restricted: true } } },
      '/home/invitado': {
        type: 'dir',
        children: {
          'notas.txt': { type: 'file', content: 'NOTAS DE AUDITORIA — invitado\n\n[ CODIGO SECTOR 2 ]: BOSS_' },
          '.bash_history': { type: 'file', content: 'ls\ncat /var/www/html/readme.txt\ncat /home/invitado/notas.txt\nsudo su' },
        },
      },
      '/etc': {
        type: 'dir',
        children: {
          hostname: { type: 'file', content: 'server-hackaton.uptpc.edu.ve' },
          secret_vault: { type: 'dir', restricted: true },
        },
      },
      '/etc/secret_vault': {
        type: 'dir',
        restricted: true,
        children: {
          'flag_confidencial.txt': {
            type: 'file',
            restricted: true,
            content: 'BOVEDA CENTRAL ROOT\n\n[ CODIGO SECTOR 3 ]: FINAL',
          },
          'instrucciones_admin.txt': {
            type: 'file',
            restricted: true,
            content: 'Une los 3 sectores de código para obtener el código final.',
          },
        },
      },
      '/tmp': { type: 'dir', children: { 'system.log': { type: 'file', content: 'sshd listening port 22' } } },
      '/root': { type: 'dir', restricted: true, children: { '.bashrc': { type: 'file', content: 'alias ll="ls -la"' } } },
    };

    const st = { fase: 'local' as 'local' | 'remote', dirSSH: '/var/www/html', esRoot: false };

    const normPath = (raw: string): string => {
      let full = raw.startsWith('/') ? raw : `${st.dirSSH === '/' ? '' : st.dirSSH}/${raw}`;
      if (raw === '~') full = st.esRoot ? '/root' : '/home/invitado';
      const parts: string[] = [];
      for (const seg of full.split('/')) {
        if (!seg || seg === '.') continue;
        if (seg === '..') parts.pop();
        else parts.push(seg);
      }
      return `/${parts.join('/')}`;
    };

    container.innerHTML = `
      <div class="p-3 rounded bg-dark text-light border border-success font-monospace">
        <div class="small text-info mb-2">
          Conéctate por SSH: <code>ssh invitado@server-hackaton.uptpc.edu.ve</code> • Comandos: <code>help</code>, <code>ls</code>, <code>ls -la</code>, <code>cd</code>, <code>cat</code>, <code>sudo su</code>, <code>pwd</code>, <code>exit</code>.
        </div>
        <div id="lab-kali-screen" class="p-3 rounded bg-black border border-secondary small mb-2" style="height:260px;overflow-y:auto;">
          <div class="text-success">🐉 Kali GNU/Linux Rolling — Hackathon UPTPC 2026 (Terminal aislada)</div>
          <div class="text-secondary">Escribe <code>help</code> o <code>ssh invitado@server-hackaton.uptpc.edu.ve</code></div>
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
      if (st.fase === 'local') promptEl.textContent = 'hacker@kali:~$';
      else promptEl.textContent = st.esRoot ? `root@server-hackaton:${st.dirSSH}#` : `invitado@server-hackaton:${st.dirSSH}$`;
    };

    cmdInput.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const raw = cmdInput.value.trim();
      cmdInput.value = '';
      if (!raw) return;
      appendOut(`${promptEl.textContent} ${raw}`, 'text-secondary');

      const [cmd, ...rest] = raw.split(/\s+/);
      const arg = rest.join(' ');

      if (cmd === 'clear') {
        screen.innerHTML = '';
        return;
      }
      if (cmd === 'help') {
        appendOut('Comandos: ssh invitado@server-hackaton.uptpc.edu.ve, ls, ls -la, cd <dir>, cat <archivo>, pwd, sudo su, whoami, clear, exit', 'text-info');
        return;
      }
      if (st.fase === 'local') {
        if (cmd === 'ssh' && arg.includes('server-hackaton.uptpc.edu.ve')) {
          st.fase = 'remote';
          st.dirSSH = '/var/www/html';
          st.esRoot = false;
          appendOut('Conectado por SSH a invitado@server-hackaton.uptpc.edu.ve', 'text-success');
          refreshPrompt();
        } else if (cmd === 'whoami') {
          appendOut('hacker');
        } else if (cmd === 'ls') {
          appendOut('wordlists/  exploits/  notes.txt');
        } else {
          appendOut(`Conéctate primero con: ssh invitado@server-hackaton.uptpc.edu.ve`, 'text-warning');
        }
        return;
      }

      // Remote SSH phase
      if (cmd === 'exit') {
        if (st.esRoot) {
          st.esRoot = false;
          appendOut('Cerrada sesión root.', 'text-warning');
        } else {
          st.fase = 'local';
          appendOut('Conexión SSH cerrada.', 'text-warning');
        }
        refreshPrompt();
        return;
      }
      if (cmd === 'whoami') {
        appendOut(st.esRoot ? 'root' : 'invitado');
        return;
      }
      if (cmd === 'pwd') {
        appendOut(st.dirSSH);
        return;
      }
      if (cmd === 'rm' || cmd === 'cp') {
        appendOut(`Permiso denegado: ${cmd} deshabilitado por política del Hackatón.`, 'text-danger');
        return;
      }
      if (raw === 'sudo su' || raw === 'sudo -s' || raw === 'su root') {
        st.esRoot = true;
        appendOut('🔓 Privilegios elevados a root.', 'text-success');
        refreshPrompt();
        return;
      }
      if (cmd === 'cd') {
        const target = normPath(arg || '~');
        const node = serverFS[target];
        if (!node || node.type !== 'dir') {
          appendOut(`bash: cd: ${arg}: No existe el directorio`, 'text-danger');
          return;
        }
        if (node.restricted && !st.esRoot) {
          appendOut(`bash: cd: ${target}: Permiso denegado (requiere root: sudo su)`, 'text-danger');
          return;
        }
        st.dirSSH = target;
        refreshPrompt();
        return;
      }
      if (cmd === 'ls') {
        const showHidden = raw.includes('-a') || raw.includes('-la');
        const dirNode = serverFS[st.dirSSH];
        const items = Object.keys(dirNode?.children ?? {}).filter((k) => showHidden || !k.startsWith('.'));
        appendOut(items.join('   ') || '(vacío)', 'text-info');
        return;
      }
      if (cmd === 'cat') {
        if (!arg) {
          appendOut('Uso: cat <archivo>', 'text-warning');
          return;
        }
        const full = normPath(arg);
        const lastSlash = full.lastIndexOf('/');
        const parent = full.slice(0, lastSlash) || '/';
        const fileName = full.slice(lastSlash + 1);
        const dirNode = serverFS[parent];
        const fileNode = dirNode?.children?.[fileName];
        if (!fileNode || fileNode.type !== 'file') {
          appendOut(`cat: ${arg}: Archivo no encontrado`, 'text-danger');
          return;
        }
        if ((fileNode.restricted || dirNode?.restricted) && !st.esRoot) {
          appendOut(`cat: ${arg}: Permiso denegado (usa sudo su)`, 'text-danger');
          return;
        }
        appendOut(fileNode.content || '', 'text-warning');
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
        <div class="small mb-2 text-info">Base URL: <code>${esc(endpointBase)}?ruta=</code></div>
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
        </div>
        <div class="small text-secondary">
          Pista: El parámetro JSON <code>nombre</code> en <code>POST /login</code> no filtra comillas simples ni condiciones lógicas booleanas.
        </div>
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
    container.innerHTML = `
      <div class="p-3 rounded bg-dark text-light border border-info text-center font-monospace">
        <div class="small p-2 rounded bg-black border border-warning text-warning mb-3" style="letter-spacing:3px;">
          ..... ..--- .---- ....- ..... -.... ----. ---.. .....
        </div>
        <div class="d-grid gap-2 mx-auto mb-3" style="grid-template-columns: repeat(3, 1fr); max-width: 240px;">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9]
            .map(
              (n) => `<button type="button" class="btn btn-outline-info fw-bold py-3 js-bio-node" data-n="${n}">${n}</button>`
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
        <div id="lab-bio-result"></div>
      </div>
    `;

    const seqEl = document.getElementById('lab-bio-seq')!;
    const statusEl = document.getElementById('lab-bio-status')!;
    const resEl = document.getElementById('lab-bio-result')!;
    const submitBtn = document.getElementById('lab-bio-submit') as HTMLButtonElement;

    const renderSeq = () => {
      seqEl.textContent = seq.length > 0 ? seq.join(' → ') : 'Toca los nodos en orden (1-9)';
    };

    const syncLockStatus = async () => {
      try {
        const st = await apiRequest<{ intentos: number; bloqueado: boolean; tiempoRestante: number }>(
          `${apiLabBase}/biometrico/estado`
        );
        submitBtn.disabled = st.bloqueado;
        statusEl.textContent = st.bloqueado
          ? `🔒 Sistema bloqueado (${st.tiempoRestante}s restantes)`
          : `Intentos fallidos: ${st.intentos}/3`;
      } catch {}
    };

    container.querySelectorAll<HTMLButtonElement>('.js-bio-node').forEach((b) => {
      b.addEventListener('click', () => {
        if (seq.length < 20) {
          seq.push(Number(b.dataset.n));
          renderSeq();
        }
      });
    });
    document.getElementById('lab-bio-undo')?.addEventListener('click', () => {
      seq.pop();
      renderSeq();
    });
    document.getElementById('lab-bio-clear')?.addEventListener('click', () => {
      seq.length = 0;
      renderSeq();
    });
    submitBtn.addEventListener('click', async () => {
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
    });

    void syncLockStatus();
    const lockPoll = window.setInterval(() => void syncLockStatus(), 3000);
    registerCleanup(() => window.clearInterval(lockPoll));
    return () => cleanupCallbacks.forEach((f) => f());
  }

  // -----------------------------------------------------------------------
  // #9 BANCO HACK CSRF (2026)
  // -----------------------------------------------------------------------
  if (slug === 'xxe') {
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
      const s = payload.state;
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

      container.innerHTML = `
        <div class="p-3 rounded bg-white text-dark border">
          <div class="d-flex justify-content-between align-items-center p-2 rounded text-white mb-3" style="background:#002147;">
            <strong>🏦 BANCO HACK</strong>
            <span class="small">Progreso vulnerado: <strong>$${s.totalVulnerado.toLocaleString()} / $800,000</strong> (${payload.partesObtenidas}/5)</span>
          </div>
          <div class="alert alert-dark font-monospace small text-center mb-3">
            Bandera progresiva: <strong>${esc(payload.flagParcial)}</strong>
          </div>
          ${payload.mensaje ? `<div class="alert alert-${msgCls} small mb-3">${esc(payload.mensaje)}</div>` : ''}
          ${
            payload.penalizado
              ? `<div class="alert alert-danger fw-bold text-center mb-3">⛔ CUENTA BLOQUEADA POR ${payload.tiempoPenalizacion}s</div>`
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
                         <option value="mrbeast">Mr. Beast (@mrbeast)</option>
                       </select>
                     </div>
                     <div class="col-sm-4"><input type="number" id="lab-bank-monto" class="form-control form-control-sm" min="1" value="160000" required></div>
                     <div class="col-sm-3"><button type="submit" class="btn btn-sm btn-primary w-100" ${payload.penalizado ? 'disabled' : ''}>Preparar GET</button></div>
                   </div>
                 </form>`
          }
          <div class="d-flex justify-content-between">
            ${s.usuarioActual ? `<button type="button" id="lab-bank-logout" class="btn btn-xs btn-outline-secondary">Cerrar sesión banco</button>` : '<span></span>'}
            <button type="button" id="lab-bank-reset" class="btn btn-xs btn-outline-danger">Reiniciar Desafío (-15s)</button>
          </div>
        </div>
      `;

      if (s.flagRevelada && payload.flagParcial.startsWith('FLAG{')) {
        ctx.onFlagSolvedOrFound?.(payload.flagParcial);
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
      document.getElementById('lab-bank-reset')?.addEventListener('click', async () => {
        renderBankView(await apiRequest(`${apiLabBase}/robo-banco`, { method: 'POST', body: { action: 'reset' } }));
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
      mensaje: string;
      tipoMensaje: string;
    }) => {
      if (timerHandle !== null) window.clearInterval(timerHandle);
      let rem = data.tiempoRestante;
      container.innerHTML = `
        <div class="p-3 rounded bg-dark text-light border border-info font-monospace">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="fw-bold text-info">🔥 GRAN DESAFÍO FINAL — TOKEN ROTATIVO</span>
            <span id="lab-dyn-clock" class="badge bg-info text-dark fs-6">${formatClockSeconds(rem)}</span>
          </div>
          <div class="small text-secondary mb-3">
            Intentos: <strong>${data.intentos}/3</strong> • Pistas: <strong>${data.pistaActual}/5</strong> •
            Endpoint directo: <code>/olimpiadas/api${esc(apiLabBase)}/dynamic?api_gateway=v2_token_endpoint&amp;auth=...</code>
          </div>
          ${data.mensaje ? `<div class="alert alert-${data.tipoMensaje === 'error' ? 'danger' : data.tipoMensaje === 'warning' ? 'warning' : 'success'} small mb-3">${esc(data.mensaje)}</div>` : ''}
          ${data.flag ? `<div class="alert alert-success text-center fw-bold mb-3">🏆 ${esc(data.flag)}</div>` : ''}
          <form id="lab-dyn-form" class="mb-3">
            <div class="input-group input-group-sm">
              <input type="text" id="lab-dyn-code" class="form-control bg-black text-info border-info" placeholder="Código hex de 16 caracteres..." required>
              <button type="submit" class="btn btn-info fw-bold">Desbloquear Núcleo</button>
            </div>
          </form>
          <div class="d-flex flex-wrap gap-2 mb-3">
            <button type="button" id="lab-dyn-hint" class="btn btn-xs btn-outline-warning" ${data.pistaActual >= 5 ? 'disabled' : ''}>💡 Solicitar Pista (${data.pistaActual}/5)</button>
            <button type="button" id="lab-dyn-gw" class="btn btn-xs btn-outline-info">📡 Probar Gateway HTTP</button>
            <button type="button" id="lab-dyn-reset" class="btn btn-xs btn-outline-secondary">🔄 Reiniciar</button>
          </div>
          <div id="lab-dyn-gw-out"></div>
          ${
            data.pistasDesbloqueadas.length > 0
              ? `<div class="p-2 rounded bg-black border border-warning-subtle small text-warning">${data.pistasDesbloqueadas.map((p) => `<div class="mb-1">${esc(p)}</div>`).join('')}</div>`
              : ''
          }
        </div>
      `;

      if (data.flag?.startsWith('FLAG{')) ctx.onFlagSolvedOrFound?.(data.flag);

      timerHandle = window.setInterval(() => {
        rem = Math.max(0, rem - 1);
        const clk = document.getElementById('lab-dyn-clock');
        if (clk) clk.textContent = formatClockSeconds(rem);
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
