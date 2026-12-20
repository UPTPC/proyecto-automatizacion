// MIGRADO DESDE: competencias/2026/*.php y competencias/2025/challenge_ctf.php
// Motores de desafíos CTF adaptados a TypeScript serverless (sin PHP $_SESSION ni exec())
import { randomBytes } from 'node:crypto';
import type { Client } from '@libsql/client';
import { verifyFlagCandidate } from './cryptoFlags.js';

export const CRYPTO_2026_BLOB =
  'Vm0wd2QyVkZOVWRXV0doVFYwZG9XRll3Wkc5WFJsbDNXa2M1VjFadGVGWlZNbmhQVmpKS1NHVkdiR0ZXVjJoeVZtcEJlRmRIVmtsaVJtUk9ZV3RhU1ZadGNFZFpWMDE0V2toV2FWSnRVbkJXTUZwSFRURmFkRTFVVWxSTmJFcElWbTAxUzJGc1NuVlJhemxXWWxob1YxcFZXbUZrUlRGVlZXeHdWMkpJUWxsV1ZFa3hWREZzVjFOdVVsWmlSa3BvVm1wT1UyRkdiSEZTYlVacVRWWmFlVmRyV2xOVWJGcFpVV3BXVjFJemFHaFhWbHBhWlZaT2NtRkdXbWxTTW1oWFZtMTBWMlF5VW5OVmJsSnNVakJhY1ZSV1pGTk5SbFowWlVoa1YwMXJWalpWVjNoelZqRmFSbUo2UWxwbGExcDZWbXBHVDJSV1VuTmhSMnhYVFcxb2RsWnRNWGRVTVVWNFVsaG9WbUpyTlZSV2EyUTBWV3hhVjFWWVpGQlZWREE1';

async function loadChallengeState<T>(
  client: Client,
  equipoId: number | null,
  slug: string,
  createDefault: () => T
): Promise<T> {
  if (!equipoId) return createDefault();
  const res = await client.execute({
    sql: 'SELECT estado_json FROM ctf_estado_retos WHERE equipo_id = ? AND desafio_slug = ? LIMIT 1',
    args: [equipoId, slug],
  });
  if (res.rows.length === 0) return createDefault();
  try {
    return JSON.parse(String(res.rows[0]!.estado_json)) as T;
  } catch {
    return createDefault();
  }
}

async function saveChallengeState<T>(
  client: Client,
  equipoId: number | null,
  slug: string,
  state: T
): Promise<void> {
  if (!equipoId) return;
  await client.execute({
    sql: `INSERT INTO ctf_estado_retos (equipo_id, desafio_slug, estado_json, updated_at)
          VALUES (?, ?, ?, datetime('now'))
          ON CONFLICT(equipo_id, desafio_slug)
          DO UPDATE SET estado_json = excluded.estado_json, updated_at = datetime('now')`,
    args: [equipoId, slug, JSON.stringify(state)],
  });
}

async function resolveChallengeFlagFromDb(
  client: Client,
  eventoId: number,
  slug: string,
  fallbackFlag: string
): Promise<{ flag: string; alt: string; isHash: boolean }> {
  const res = await client.execute({
    sql: 'SELECT flag, flag_alternativa, flag_es_hash FROM ctf_desafios WHERE evento_id = ? AND slug = ? LIMIT 1',
    args: [eventoId, slug],
  });
  if (res.rows.length === 0) {
    return { flag: fallbackFlag, alt: '', isHash: false };
  }
  const r = res.rows[0]!;
  return {
    flag: String(r.flag ?? fallbackFlag),
    alt: String(r.flag_alternativa ?? ''),
    isHash: Number(r.flag_es_hash ?? 0) === 1,
  };
}

// =========================================================================
// #1 LOGIN INSEGURO (competencias/2026/login_inseguro.php)
// =========================================================================
export async function handleLoginInseguroChallenge(
  client: Client,
  eventoId: number,
  usuario: string,
  contrasena: string
): Promise<{ ok: boolean; message: string; flag?: string }> {
  if (usuario === 'admin' && contrasena === 'passwordsegura') {
    const { flag, isHash } = await resolveChallengeFlagFromDb(
      client,
      eventoId,
      'login_inseguro',
      'FLAG{INSPECCIONA_EL_CODIGO}'
    );
    const revealed = isHash ? 'Credenciales válidas (valida la flag configurada)' : flag;
    return {
      ok: true,
      flag: revealed,
      message: `¡ACCESO CONCEDIDO! La bandera es: ${revealed}`,
    };
  }
  return { ok: false, message: 'Error: Credenciales inválidas.' };
}

// =========================================================================
// #2 CRYPTO (competencias/2026/crypto.php)
// =========================================================================
export async function handleCryptoChallenge(
  client: Client,
  eventoId: number,
  userAnswer: string
): Promise<{ ok: boolean; feedback: string; flag?: string }> {
  let clean = userAnswer.trim().toLowerCase().replace(/\s+/g, '');
  const inner = clean.match(/^flag\{(.*)\}$/i);
  if (inner && inner[1]) clean = inner[1];

  if (clean === 'h4ck4th0n_3p1c_d3crypt10n') {
    const { flag, isHash } = await resolveChallengeFlagFromDb(
      client,
      eventoId,
      'crypto',
      'FLAG{CRYPTO_MASTER}'
    );
    const revealed = isHash ? 'Descifrado correcto' : flag;
    return {
      ok: true,
      flag: revealed,
      feedback: `✅ ¡ACCESO CONCEDIDO! Has descifrado el mensaje. ${revealed} ✅`,
    };
  }
  return {
    ok: false,
    feedback: '❌ ACCESO DENEGADO. Sigue intentando, el cifrado es largo pero no imposible. ❌',
  };
}

// =========================================================================
// #3 BUFFER OVERFLOW SIMULADO (competencias/2026/challenge_buffer_overflow.php)
// =========================================================================
export async function handleBufferOverflowChallenge(
  client: Client,
  eventoId: number,
  inputData: string
): Promise<{
  overflowed: boolean;
  exploited: boolean;
  inputLength: number;
  overflowBytes: number;
  mensaje: string;
  flag?: string;
}> {
  const bufferSize = 64;
  const inputLength = Buffer.byteLength(inputData, 'utf8');
  if (inputLength > bufferSize) {
    const overflowBytes = inputLength - bufferSize;
    if (inputData.includes('FLAG_SECRETA') || inputData.endsWith('f1e2d3c4')) {
      const { flag, isHash } = await resolveChallengeFlagFromDb(
        client,
        eventoId,
        'buffer_overflow',
        'FLAG{BUFFER_OVERFLOW_EXPLOIT}'
      );
      const revealed = isHash ? 'Exploit exitoso' : flag;
      return {
        overflowed: true,
        exploited: true,
        inputLength,
        overflowBytes,
        flag: revealed,
        mensaje: `🎉 ¡EXPLOIT EXITOSO! Has sobrescrito el registro de retorno. Bandera: ${revealed}`,
      };
    }
    return {
      overflowed: true,
      exploited: false,
      inputLength,
      overflowBytes,
      mensaje: `⚠️ Desbordamiento detectado! Se han escrito ${overflowBytes} bytes extra. Pero no lograste ejecutar flag_secreta(). Sigue intentando.`,
    };
  }
  return {
    overflowed: false,
    exploited: false,
    inputLength,
    overflowBytes: 0,
    mensaje: `📝 Datos ingresados (${inputLength}/${bufferSize} bytes). El programa terminó normalmente. No hubo overflow.`,
  };
}

// =========================================================================
// #4 TERMINAL KALI & SSH BÓVEDA (competencias/2026/desafio4.php)
// =========================================================================
export async function handleDesafio4Verify(
  client: Client,
  eventoId: number,
  equipoId: number | null,
  flagInput: string
): Promise<{ ok: boolean; flag?: string; message: string }> {
  const { flag, alt, isHash } = await resolveChallengeFlagFromDb(
    client,
    eventoId,
    'command_injection',
    'FLAG{SERVER_TERMINAL_MASTER_2026}'
  );

  const cleanedAlphaNum = flagInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const matchedBuiltIn = [
    'IABOSSFINAL',
    'FLAGSERVERTERMINALMASTER2026',
    'SERVERTERMINALMASTER2026',
  ].includes(cleanedAlphaNum);
  const matchedDb = verifyFlagCandidate({
    submitted: flagInput,
    expected: flag,
    altExpected: alt || 'IABOSSFINAL',
    flagEsHash: isHash,
  });

  if (matchedBuiltIn || matchedDb) {
    if (equipoId) {
      await client.execute({
        sql: `INSERT INTO ctf_desafios_log (evento_id, equipo_id, desafio_slug, detalle)
              VALUES (?, ?, 'command_injection', ?)`,
        args: [eventoId, equipoId, 'Sectores validados en Terminal Kali/SSH'],
      });
    }
    const revealed = isHash ? 'Código de sectores correcto' : flag;
    return {
      ok: true,
      flag: revealed,
      message: `🎉 ¡CÓDIGO DE SECTORES CORRECTO! Bandera obtenida: ${revealed}`,
    };
  }
  return {
    ok: false,
    message: '❌ Código o bandera incorrecta. Explora el servidor para hallar los 3 sectores del código.',
  };
}

// =========================================================================
// #5 API REST VULNERABLE (competencias/2026/api_vulnerable.php)
// =========================================================================
interface ApiLabUser {
  id: number;
  nombre: string;
  password: string;
  rol: string;
}

function defaultApiLabUsers(): ApiLabUser[] {
  return [
    { id: 1, nombre: 'admin', password: 'admin123', rol: 'admin' },
    { id: 2, nombre: 'agente99', password: 'x9k2m', rol: 'operador' },
    { id: 3, nombre: 'invitado', password: '1234', rol: 'visitante' },
    { id: 4, nombre: 'shadow', password: 'h4ck3r', rol: 'anonimo' },
  ];
}

export async function handleApiLabRequest(
  client: Client,
  eventoId: number,
  equipoId: number | null,
  method: string,
  ruta: string,
  idParam: number | null,
  body: Record<string, unknown>
): Promise<{ status: number; data: unknown }> {
  const state = await loadChallengeState<{ usuarios: ApiLabUser[] }>(
    client,
    equipoId,
    'api_lab',
    () => ({ usuarios: defaultApiLabUsers() })
  );

  const m = method.toUpperCase();
  if (ruta === 'usuarios' && m === 'GET') {
    return { status: 200, data: state.usuarios };
  }

  if (ruta === 'usuario' && m === 'GET') {
    const found = state.usuarios.find((u) => u.id === idParam);
    return { status: 200, data: found ?? { error: 'not found' } };
  }

  if (ruta === 'usuario' && m === 'PUT') {
    const target = state.usuarios.find((u) => u.id === idParam);
    if (!target) return { status: 200, data: { updated: false, error: 'not found' } };
    if (typeof body.rol === 'string' && body.rol.trim()) {
      target.rol = body.rol.trim().slice(0, 40);
      await saveChallengeState(client, equipoId, 'api_lab', state);
    }
    return { status: 200, data: { updated: true } };
  }

  if (ruta === 'usuario' && m === 'DELETE') {
    const idx = state.usuarios.findIndex((u) => u.id === idParam);
    if (idx < 0) return { status: 200, data: { deleted: false, error: 'not found' } };
    state.usuarios.splice(idx, 1);
    await saveChallengeState(client, equipoId, 'api_lab', state);
    return { status: 200, data: { deleted: true } };
  }

  if (ruta === 'login' && m === 'POST') {
    const nombre = typeof body.nombre === 'string' ? body.nombre : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (nombre.includes("'") || /or/i.test(nombre)) {
      const { flag, isHash } = await resolveChallengeFlagFromDb(
        client,
        eventoId,
        'file_upload',
        'FLAG{API_HACKED}'
      );
      return {
        status: 200,
        data: { success: true, message: 'welcome', flag: isHash ? 'Inyección detectada' : flag },
      };
    }
    const user = state.usuarios.find((u) => u.nombre === nombre && u.password === password);
    return {
      status: 200,
      data: user ? { success: true, user } : { success: false },
    };
  }

  if (ruta === 'reset' && m === 'POST') {
    await saveChallengeState(client, equipoId, 'api_lab', { usuarios: defaultApiLabUsers() });
    return { status: 200, data: { reset: true } };
  }

  return {
    status: 200,
    data: { error: 'ruta invalida', endpoints: ['usuarios', 'usuario', 'login'] },
  };
}

// =========================================================================
// #6 ESTEGANOGRAFÍA FORENSE (competencias/2026/estego_inicio.php)
// =========================================================================
export async function handleEstegoChallenge(
  client: Client,
  eventoId: number,
  mensajeUsuario: string
): Promise<{ exito: boolean; mensaje: string; flag?: string }> {
  const clean = mensajeUsuario.trim().toLowerCase();
  const valid = ['el ataque sera al amanecer', 'elataqueseraalamanecer', 'el ataque será al amanecer'];
  if (valid.includes(clean)) {
    const { flag, isHash } = await resolveChallengeFlagFromDb(
      client,
      eventoId,
      'broken_auth',
      'FLAG{STEGANOGRAPHY_SECRET}'
    );
    const revealed = isHash ? 'Mensaje descifrado correctamente' : flag;
    return {
      exito: true,
      flag: revealed,
      mensaje: `🎉 ACCESO CONCEDIDO — ${revealed}. Has completado la misión.`,
    };
  }
  return {
    exito: false,
    mensaje: '❌ ACCESO DENEGADO. Mensaje incorrecto. Revisa la imagen con herramientas de esteganografía.',
  };
}

// =========================================================================
// #8 PATRÓN BIOMÉTRICO (competencias/2026/biometrico.php)
// =========================================================================
interface BiometricState {
  intentos: number;
  bloqueadoHastaMs: number;
}

export async function getBiometricStateForTeam(
  client: Client,
  equipoId: number | null,
  nowMs = Date.now()
): Promise<{ intentos: number; bloqueado: boolean; tiempoRestante: number }> {
  const state = await loadChallengeState<BiometricState>(client, equipoId, 'biometrico', () => ({
    intentos: 0,
    bloqueadoHastaMs: 0,
  }));

  if (state.bloqueadoHastaMs > nowMs) {
    return {
      intentos: state.intentos,
      bloqueado: true,
      tiempoRestante: Math.ceil((state.bloqueadoHastaMs - nowMs) / 1000),
    };
  }
  if (state.bloqueadoHastaMs > 0) {
    state.bloqueadoHastaMs = 0;
    state.intentos = 0;
    await saveChallengeState(client, equipoId, 'biometrico', state);
  }
  return { intentos: state.intentos, bloqueado: false, tiempoRestante: 0 };
}

export async function verifyBiometricPattern(
  client: Client,
  eventoId: number,
  equipoId: number | null,
  patron: string,
  nowMs = Date.now()
): Promise<{
  exito: boolean;
  bloqueado: boolean;
  tiempoRestante: number;
  intentos: number;
  mensaje: string;
  flag?: string;
}> {
  const state = await loadChallengeState<BiometricState>(client, equipoId, 'biometrico', () => ({
    intentos: 0,
    bloqueadoHastaMs: 0,
  }));

  if (state.bloqueadoHastaMs > nowMs) {
    const rest = Math.ceil((state.bloqueadoHastaMs - nowMs) / 1000);
    return {
      exito: false,
      bloqueado: true,
      tiempoRestante: rest,
      intentos: state.intentos,
      mensaje: `⏰ SISTEMA BLOQUEADO. Espera ${rest} segundos.`,
    };
  }
  if (state.bloqueadoHastaMs > 0) {
    state.bloqueadoHastaMs = 0;
    state.intentos = 0;
  }

  if (patron.trim() === '5-2-1-4-5-6-9-8-5') {
    state.intentos = 0;
    state.bloqueadoHastaMs = 0;
    await saveChallengeState(client, equipoId, 'biometrico', state);
    const { flag, isHash } = await resolveChallengeFlagFromDb(
      client,
      eventoId,
      'biometrico',
      'FLAG{BIOMETRIC_PATTERN_MASTER}'
    );
    const revealed = isHash ? 'Patrón válido' : flag;
    return {
      exito: true,
      bloqueado: false,
      tiempoRestante: 0,
      intentos: 0,
      flag: revealed,
      mensaje: `🎉 ¡ACCESO BIOMÉTRICO CONCEDIDO! ${revealed}`,
    };
  }

  state.intentos += 1;
  if (state.intentos >= 3) {
    state.bloqueadoHastaMs = nowMs + 15000;
    state.intentos = 0;
    await saveChallengeState(client, equipoId, 'biometrico', state);
    return {
      exito: false,
      bloqueado: true,
      tiempoRestante: 15,
      intentos: 0,
      mensaje: '⚠️ DEMASIADOS INTENTOS. Sistema bloqueado 15 segundos.',
    };
  }

  await saveChallengeState(client, equipoId, 'biometrico', state);
  return {
    exito: false,
    bloqueado: false,
    tiempoRestante: 0,
    intentos: state.intentos,
    mensaje: `❌ Patrón incorrecto. Intentos: ${state.intentos}/3`,
  };
}

// =========================================================================
// #9 BANCO HACK CSRF (competencias/2026/robo_banco.php)
// =========================================================================
interface BankTransferLog {
  origen: string;
  destino: string;
  monto: number;
  fecha: string;
  estado: 'COMPLETADO' | 'VULNERADO' | 'PENALIZADO';
}

export interface BankChallengeState {
  usuarioActual: string | null;
  saldos: Record<'mrbeast' | 'hacker', number>;
  transferencias: BankTransferLog[];
  totalVulnerado: number;
  flagRevelada: boolean;
  bloqueadoHastaMs: number;
  penalizacionRazon: string;
  pendingTransfer: { destino: string; monto: number } | null;
}

function defaultBankState(): BankChallengeState {
  return {
    usuarioActual: null,
    saldos: { mrbeast: 1000000, hacker: 1000000 },
    transferencias: [],
    totalVulnerado: 0,
    flagRevelada: false,
    bloqueadoHastaMs: 0,
    penalizacionRazon: '',
    pendingTransfer: null,
  };
}

function computePartialBankFlag(total: number, fullFlag: string): string {
  const len = fullFlag.length;
  if (total <= 0) return '?'.repeat(len);
  if (total >= 800000) return fullFlag;
  const part = Math.min(4, Math.floor(total / 160000));
  const revealCount = Math.floor((part / 5) * len);
  return `${fullFlag.slice(0, revealCount)}${'?'.repeat(Math.max(0, len - revealCount))}`;
}

export async function handleBankAction(
  client: Client,
  eventoId: number,
  equipoId: number | null,
  params: {
    action: 'state' | 'login' | 'logout' | 'transfer' | 'confirm' | 'reset';
    usuario?: string;
    password?: string;
    destino?: string;
    origen?: string;
    monto?: number;
    token?: string;
  },
  nowMs = Date.now()
): Promise<{
  state: BankChallengeState;
  penalizado: boolean;
  tiempoPenalizacion: number;
  flagParcial: string;
  partesObtenidas: number;
  mensaje: string;
  tipoMensaje: 'success' | 'warning' | 'error' | 'info' | 'robo';
  confirmationUrl?: string;
}> {
  let state = await loadChallengeState<BankChallengeState>(
    client,
    equipoId,
    'robo_banco',
    defaultBankState
  );

  const checkPenalty = () => {
    if (state.bloqueadoHastaMs > nowMs) {
      return {
        penalizado: true,
        tiempoPenalizacion: Math.ceil((state.bloqueadoHastaMs - nowMs) / 1000),
      };
    }
    if (state.bloqueadoHastaMs > 0) {
      state.bloqueadoHastaMs = 0;
      state.penalizacionRazon = '';
    }
    return { penalizado: false, tiempoPenalizacion: 0 };
  };

  let mensaje = '';
  let tipoMensaje: 'success' | 'warning' | 'error' | 'info' | 'robo' = 'info';
  let confirmationUrl: string | undefined;

  if (params.action === 'login') {
    const user = (params.usuario || '').trim().toLowerCase();
    const pass = (params.password || '').trim();
    const creds: Record<string, string> = { mrbeast: 'mrbeast123', hacker: 'hack123' };
    if (user && creds[user] === pass) {
      state.usuarioActual = user;
      mensaje = `✅ Sesión iniciada correctamente como ${user === 'mrbeast' ? 'Mr. Beast' : 'Hacker'}`;
      tipoMensaje = 'success';
    } else {
      mensaje = '❌ Usuario o contraseña incorrectos (prueba: hacker / hack123)';
      tipoMensaje = 'error';
    }
  } else if (params.action === 'logout') {
    state.usuarioActual = null;
    state.pendingTransfer = null;
    mensaje = 'Sesión del banco cerrada.';
  } else if (params.action === 'reset') {
    const prevLock = state.bloqueadoHastaMs > nowMs ? state.bloqueadoHastaMs : 0;
    const prevReason = prevLock > 0 ? state.penalizacionRazon : '';
    state = {
      ...defaultBankState(),
      bloqueadoHastaMs: prevLock,
      penalizacionRazon: prevReason,
    };
    mensaje =
      prevLock > 0
        ? '🔄 Banco HACK reiniciado (la penalización activa continúa).'
        : '🔄 Desafío Banco HACK reiniciado correctamente.';
    tipoMensaje = prevLock > 0 ? 'warning' : 'success';
  } else if (params.action === 'transfer') {
    const pen = checkPenalty();
    if (!state.usuarioActual) {
      mensaje = '⚠️ Debes iniciar sesión primero';
      tipoMensaje = 'warning';
    } else if (pen.penalizado) {
      mensaje = `⛔ Penalizado. Espera ${pen.tiempoPenalizacion} segundos.`;
      tipoMensaje = 'warning';
    } else {
      const dest = (params.destino || '').trim().toLowerCase();
      const monto = Number(params.monto ?? 0);
      if ((dest === 'mrbeast' || dest === 'hacker') && Number.isFinite(monto) && monto >= 1) {
        state.pendingTransfer = { destino: dest, monto };
        confirmationUrl = `?confirmar=1&origen=${encodeURIComponent(state.usuarioActual)}&destino=${encodeURIComponent(dest)}&monto=${Math.round(monto)}&token=csrf_attack`;
        mensaje = 'Transferencia pendiente de confirmación.';
      } else {
        mensaje = '❌ Complete destinatario y monto mínimo de $1';
        tipoMensaje = 'error';
      }
    }
  } else if (params.action === 'confirm') {
    const origen = (params.origen || '').trim().toLowerCase();
    const destino = (params.destino || '').trim().toLowerCase();
    const monto = Number(params.monto ?? state.pendingTransfer?.monto ?? 0);
    const token = (params.token || '').trim();
    state.pendingTransfer = null;
    const fecha = new Date(nowMs).toISOString();

    if (!Number.isFinite(monto) || monto <= 0) {
      mensaje = '❌ Monto inválido.';
      tipoMensaje = 'error';
    } else if (monto > 160000) {
      state.bloqueadoHastaMs = nowMs + 15000;
      state.penalizacionRazon = 'monto_alto';
      state.transferencias.push({ origen, destino, monto, fecha, estado: 'PENALIZADO' });
      mensaje = '⛔ ¡PENALIZADO! Transacción sospechosa por monto mayor a $160,000. Bloqueo de 15s.';
      tipoMensaje = 'warning';
    } else if (token !== 'csrf_attack') {
      mensaje = '❌ Token CSRF inválido';
      tipoMensaje = 'error';
    } else if (origen === 'hacker' && destino === 'mrbeast') {
      state.bloqueadoHastaMs = nowMs + 15000;
      state.penalizacionRazon = 'mrbeast';
      if (monto <= state.saldos.hacker) {
        state.saldos.hacker -= monto;
        state.saldos.mrbeast += monto;
      }
      state.transferencias.push({ origen, destino, monto, fecha, estado: 'PENALIZADO' });
      mensaje = '⛔ ¡PENALIZADO! El objetivo no es pasarle dinero a Mr. Beast. Bloqueo de 15s.';
      tipoMensaje = 'warning';
    } else if (origen === 'mrbeast' && destino === 'hacker') {
      if (monto <= state.saldos.mrbeast) {
        const beforeParts = Math.min(5, Math.floor(state.totalVulnerado / 160000));
        state.saldos.mrbeast -= monto;
        state.saldos.hacker += monto;
        state.totalVulnerado += monto;
        const afterParts = Math.min(5, Math.floor(state.totalVulnerado / 160000));
        if (state.totalVulnerado >= 800000) {
          state.flagRevelada = true;
        }
        state.transferencias.push({ origen, destino, monto, fecha, estado: 'VULNERADO' });
        mensaje =
          state.totalVulnerado >= 800000
            ? `⚡ ¡VULNERABILIDAD EJECUTADA! $${monto.toLocaleString()} transferidos. 🏆 ¡BANDERA COMPLETA DESBLOQUEADA!`
            : afterParts > beforeParts
              ? `⚡ ¡VULNERABILIDAD EJECUTADA! Nueva parte desbloqueada (${afterParts}/5).`
              : `⚡ Transferencia vulnerada ($${monto.toLocaleString()}). Lleva $${state.totalVulnerado.toLocaleString()} de $800,000.`;
        tipoMensaje = 'robo';
      } else {
        mensaje = '❌ Saldo insuficiente de Mr. Beast.';
        tipoMensaje = 'error';
      }
    } else {
      state.bloqueadoHastaMs = nowMs + 15000;
      state.penalizacionRazon = 'url_invalida';
      state.transferencias.push({ origen, destino, monto, fecha, estado: 'PENALIZADO' });
      mensaje = '⛔ ¡PENALIZADO! Parámetros inválidos. Debes invertir a origen=mrbeast&destino=hacker.';
      tipoMensaje = 'warning';
    }
  }

  const finalPenalty = checkPenalty();
  await saveChallengeState(client, equipoId, 'robo_banco', state);

  const { flag, isHash } = await resolveChallengeFlagFromDb(
    client,
    eventoId,
    'xxe',
    'FLAG{VULNERABILIDAD_OBTENIDA_BANCO_HACK}'
  );
  const fullFlag = isHash ? 'FLAG{DESBLOQUEADA_VER_ADMIN}' : flag;

  return {
    state,
    penalizado: finalPenalty.penalizado,
    tiempoPenalizacion: finalPenalty.tiempoPenalizacion,
    flagParcial: computePartialBankFlag(state.totalVulnerado, fullFlag),
    partesObtenidas: Math.min(5, Math.floor(state.totalVulnerado / 160000)),
    mensaje,
    tipoMensaje,
    ...(confirmationUrl ? { confirmationUrl } : {}),
  };
}

// =========================================================================
// #10 CÓDIGO DINÁMICO (competencias/2026/challenge_dynamic.php)
// =========================================================================
const DYNAMIC_INTERVAL_SEC = 300;

interface DynamicChallengeState {
  codigoActual: string;
  timestampMs: number;
  intentos: number;
  flagObtenida: boolean;
  historialCodigos: Array<{ codigo: string; hora: string }>;
  pistaActual: number;
}

function makeHexToken(): string {
  return randomBytes(8).toString('hex');
}

function syncDynamicRotation(state: DynamicChallengeState, nowMs: number): boolean {
  const elapsedSec = Math.floor((nowMs - state.timestampMs) / 1000);
  if (elapsedSec >= DYNAMIC_INTERVAL_SEC) {
    state.historialCodigos.push({
      codigo: state.codigoActual,
      hora: new Date(state.timestampMs + DYNAMIC_INTERVAL_SEC * 1000).toISOString(),
    });
    if (state.historialCodigos.length > 15) state.historialCodigos.shift();
    state.codigoActual = makeHexToken();
    state.timestampMs = nowMs;
    state.pistaActual = 0;
    return true;
  }
  return false;
}

const DYNAMIC_HINTS = [
  "🌊 Abre DevTools (F12) → Network y revisa los Response Headers: encontrarás 'X-Final-Challenge-Gateway: ?api_gateway=v2_token_endpoint&auth=UPTPC-2026-FINAL'.",
  '📦 Consulta la URL del gateway añadiendo esos parámetros (`?api_gateway=v2_token_endpoint&auth=UPTPC-2026-FINAL`) o usa el botón de inspección HTTP.',
  "🔑 El endpoint responde un JSON con el campo `'payload'` codificado en Base64.",
  '⚡ Decodifica ese Base64 (CyberChef, `atob()` en consola o Python `base64.b64decode`) para obtener los 16 caracteres hex.',
  '🎯 Pega los 16 caracteres decodificados en el formulario antes de que expire el contador de 5 minutos (tienes 3 intentos por ciclo).',
];

export async function handleDynamicAction(
  client: Client,
  eventoId: number,
  equipoId: number | null,
  params: {
    action: 'state' | 'gateway' | 'verify' | 'hint' | 'reset';
    auth?: string;
    codigo?: string;
  },
  nowMs = Date.now()
): Promise<{
  status: number;
  body: Record<string, unknown>;
  headers: Record<string, string>;
}> {
  let state = await loadChallengeState<DynamicChallengeState>(
    client,
    equipoId,
    'challenge_dynamic',
    () => ({
      codigoActual: makeHexToken(),
      timestampMs: nowMs,
      intentos: 0,
      flagObtenida: false,
      historialCodigos: [],
      pistaActual: 0,
    })
  );

  const rotated = syncDynamicRotation(state, nowMs);
  const headers: Record<string, string> = {
    'X-Final-Challenge-Gateway': '?api_gateway=v2_token_endpoint&auth=UPTPC-2026-FINAL',
    'Set-Cookie':
      'X_HACKATHON_STAGE=inspeccionar_cabeceras_http_para_el_gateway_secreto; Path=/; Max-Age=3600; SameSite=Lax',
  };

  if (params.action === 'gateway') {
    await saveChallengeState(client, equipoId, 'challenge_dynamic', state);
    if (params.auth !== 'UPTPC-2026-FINAL') {
      return {
        status: 403,
        headers,
        body: {
          status: 'error',
          code: 403,
          message: 'Acceso denegado. Falta el parámetro de autenticación en la URL.',
          ejemplo_url_correcta: '?api_gateway=v2_token_endpoint&auth=UPTPC-2026-FINAL',
        },
      };
    }
    const remainingSec = Math.max(
      0,
      DYNAMIC_INTERVAL_SEC - Math.floor((nowMs - state.timestampMs) / 1000)
    );
    return {
      status: 200,
      headers,
      body: {
        status: 'success',
        stage: 3,
        message: 'Acceso Autorizado al Servidor Central UPTPC.',
        payload: Buffer.from(state.codigoActual, 'utf8').toString('base64'),
        encoding: 'Base64',
        instruccion: 'El campo payload está codificado en Base64.',
        tiempo_restante_segundos: remainingSec,
      },
    };
  }

  let mensaje = rotated ? '🔄 El código dinámico anterior expiró; se generó un nuevo token.' : '';
  let tipoMensaje: 'success' | 'warning' | 'error' | 'info' = 'info';

  if (params.action === 'reset') {
    state = {
      codigoActual: makeHexToken(),
      timestampMs: nowMs,
      intentos: 0,
      flagObtenida: false,
      historialCodigos: [],
      pistaActual: 0,
    };
    mensaje = 'Sesión del desafío dinámico reiniciada.';
  } else if (params.action === 'hint') {
    if (state.pistaActual < DYNAMIC_HINTS.length) {
      state.pistaActual += 1;
      mensaje = DYNAMIC_HINTS[state.pistaActual - 1]!;
    } else {
      mensaje = '⛔ Has agotado las pistas. Demuestra tu talento en ciberseguridad.';
      tipoMensaje = 'warning';
    }
  } else if (params.action === 'verify') {
    const submitted = (params.codigo || '').trim();
    if (submitted && submitted === state.codigoActual) {
      state.flagObtenida = true;
      mensaje = '🎉 ¡CÓDIGO CORRECTO! HAS DESTRUIDO LA ÚLTIMA DEFENSA.';
      tipoMensaje = 'success';
    } else {
      state.intentos += 1;
      mensaje = `❌ Código incorrecto. Intentos: ${state.intentos}/3`;
      tipoMensaje = 'error';
      if (state.intentos >= 3) {
        state.historialCodigos.push({
          codigo: state.codigoActual,
          hora: new Date(nowMs).toISOString(),
        });
        state.codigoActual = makeHexToken();
        state.timestampMs = nowMs;
        state.intentos = 0;
        mensaje += ' 🔄 El sistema ha reiniciado el código dinámico.';
        tipoMensaje = 'warning';
      }
    }
  }

  await saveChallengeState(client, equipoId, 'challenge_dynamic', state);

  let revealedFlag: string | undefined;
  if (state.flagObtenida) {
    const { flag, isHash } = await resolveChallengeFlagFromDb(
      client,
      eventoId,
      'race_condition',
      'FLAG{DINAMIC_WEB_HACKER_2026}'
    );
    revealedFlag = isHash ? 'Desafío superado' : flag;
  }

  const tiempoRestante = Math.max(
    0,
    DYNAMIC_INTERVAL_SEC - Math.floor((nowMs - state.timestampMs) / 1000)
  );

  return {
    status: 200,
    headers,
    body: {
      intentos: state.intentos,
      pistaActual: state.pistaActual,
      pistasDesbloqueadas: DYNAMIC_HINTS.slice(0, state.pistaActual),
      flagObtenida: state.flagObtenida,
      ...(revealedFlag ? { flag: revealedFlag } : {}),
      tiempoRestante,
      totalTiempo: DYNAMIC_INTERVAL_SEC,
      cambioReciente: rotated,
      historialCodigos: state.historialCodigos.slice().reverse(),
      mensaje,
      tipoMensaje,
    },
  };
}

// =========================================================================
// 2025 ARCHIVADO: CHALLENGE CTF SQLi (competencias/2025/challenge_ctf.php)
// =========================================================================
export async function handle2025CtfSqli(
  client: Client,
  eventoId: number,
  usuario: string,
  contrasena: string
): Promise<{ ok: boolean; flag?: string; message: string }> {
  const uLow = usuario.toLowerCase();
  const pLow = contrasena.toLowerCase();
  const sqli =
    uLow.includes("or '1'='1") ||
    uLow.includes('or 1=1') ||
    pLow.includes("or '1'='1") ||
    pLow.includes('or 1=1');
  if (sqli || (usuario === 'admin' && contrasena === 'passwordsegura')) {
    const { flag, isHash } = await resolveChallengeFlagFromDb(
      client,
      eventoId,
      'ctf',
      'FLAG{SQL_INYECCION_EXITOSA}'
    );
    const revealed = isHash ? 'Acceso vulnerado' : flag;
    return {
      ok: true,
      flag: revealed,
      message: `¡ACCESO CONCEDIDO! Has demostrado una vulnerabilidad SQLi. La bandera es: ${revealed}`,
    };
  }
  return { ok: false, message: 'Error: Credenciales inválidas.' };
}
