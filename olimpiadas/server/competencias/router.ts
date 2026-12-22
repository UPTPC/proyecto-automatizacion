// NUEVO: Router modular del módulo Competencias CTF integrado al servidor serverless
import { createHash } from 'node:crypto';
import type { Client } from '@libsql/client';
import type { CtfEventoEstado, CtfValidationMode, CtfValidationRules } from '../../shared/competenciasTypes.js';
import {
  buildCtfRankingCsv,
  computeGlobalRemainingSeconds,
  generateRandomTeamCode,
  isValidCedulaDigits,
  parseUtcTimestampMs,
} from '../../shared/competenciasUtils.js';
import {
  evaluateShortAnswer,
  normalizeCsvValidationRules,
  parseDelimitedCsv,
  validateSubmittedCsv,
} from '../../shared/csvValidation.js';
import { normalizeDeployHttpUrl, slugify } from '../../shared/utils.js';
import { requireRole, resolveSessionUser } from '../auth.js';
import { getServerConfig } from '../config.js';
import { ensureDatabaseReady } from '../db.js';
import type { InternalRequest, InternalResponse } from '../router.js';
import { HttpError, optionalString, parsePositiveInt, requireNonEmptyString } from '../validation.js';
import { buildClearCtfSessionCookie, buildCtfSessionCookie, resolveCtfSession } from './auth.js';
import {
  CRYPTO_2026_BLOB,
  handle2025CtfSqli,
  handleApiLabRequest,
  handleBankAction,
  handleBufferOverflowChallenge,
  handleCryptoChallenge,
  handleDesafio4Verify,
  handleDynamicAction,
  handleEstegoChallenge,
  handleLoginInseguroChallenge,
  getBiometricStateForTeam,
  verifyBiometricPattern,
} from './challenges.js';
import { hashNormalizedFlagSha256, verifyFlagCandidate } from './cryptoFlags.js';
import {
  type DesafioDatasetSummary,
  mapCtfDesafioAdminRow,
  mapCtfDesafioPublicRow,
  mapCtfEquipoRow,
  mapCtfEventoRow,
  mapCtfIntentoRow,
} from './mappers.js';
import {
  buildDefaultAudiosManifest,
  buildSolutionsBackupPayload,
  readSolutionsBackupFromR2,
  syncSolutionsBackupToR2,
} from './seed.js';

const RATE_LIMIT_MAX_ATTEMPTS_PER_MINUTE = 10;

function ok(data: unknown, status = 200, headers: Record<string, string> = {}): InternalResponse {
  return {
    status,
    headers,
    body: { ok: true, data },
  };
}

function parseBody(rawBody: string): Record<string, unknown> {
  if (!rawBody.trim()) return {};
  try {
    const parsed = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new HttpError(400, 'El cuerpo JSON debe ser un objeto.');
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, 'JSON inválido en la solicitud.');
  }
}

function extractClientIp(headers: Record<string, string | undefined>): string {
  const fwd = headers['x-forwarded-for'] || headers['x-real-ip'] || '';
  const first = fwd.split(',')[0]?.trim();
  return (first || 'unknown').slice(0, 64);
}

function parseUrlSegments(route: string): string[] {
  return route
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean);
}

async function resolveEventoBySlug(client: Client, slug: string) {
  const res = await client.execute({
    sql: 'SELECT * FROM ctf_eventos WHERE LOWER(slug) = LOWER(?) LIMIT 1',
    args: [slug],
  });
  const row = res.rows[0];
  if (!row) {
    throw new HttpError(404, `Hackatón "${slug}" no encontrado.`);
  }
  return mapCtfEventoRow(row);
}

async function fetchMembersMapForEvent(
  client: Client,
  eventoId: number
): Promise<Map<number, Array<{ id: number; nombre: string }>>> {
  const res = await client.execute({
    sql: 'SELECT id, equipo_id, nombre FROM ctf_participantes WHERE evento_id = ? ORDER BY id ASC',
    args: [eventoId],
  });
  const map = new Map<number, Array<{ id: number; nombre: string }>>();
  for (const row of res.rows) {
    const eqId = Number(row.equipo_id);
    const list = map.get(eqId) ?? [];
    list.push({ id: Number(row.id), nombre: String(row.nombre) });
    map.set(eqId, list);
  }
  return map;
}

async function fetchCompletedIdsForTeam(client: Client, equipoId: number): Promise<Set<number>> {
  const res = await client.execute({
    sql: 'SELECT desafio_id FROM ctf_desafios_completados WHERE equipo_id = ?',
    args: [equipoId],
  });
  return new Set(res.rows.map((r) => Number(r.desafio_id)));
}

const MAX_DATASET_CSV_CHARS = 1_800_000;
const MAX_FLYER_DATA_URL_CHARS = 1_400_000;

function sanitizeEventoFlyerUrl(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== 'string') {
    throw new HttpError(400, 'La URL del flyer debe ser texto.');
  }
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    if (trimmed.length > MAX_FLYER_DATA_URL_CHARS) {
      throw new HttpError(413, 'El flyer supera el tamaño máximo permitido sin almacenamiento R2 (~1 MB).');
    }
    return trimmed;
  }
  if (trimmed.length > 1000) {
    throw new HttpError(400, 'La URL del flyer es demasiado larga.');
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new HttpError(400, 'La URL del flyer no es válida (usa https://... o sube una imagen).');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new HttpError(400, 'La URL del flyer debe comenzar por https:// o http://.');
  }
  return trimmed;
}

function sanitizeCsvFilename(raw: unknown, fallback: string): string {
  const clean = String(raw ?? '')
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '_');
  if (!clean) return fallback;
  if (/\.(csv|txt|json|md|png|jpg|jpeg|webp|pdf)$/i.test(clean)) {
    return clean.slice(0, 120);
  }
  return `${clean.slice(0, 115)}.csv`;
}

function countDatasetEntries(rawContent: string, filename: string): number {
  const trimmed = rawContent.trim();
  if (!trimmed) return 0;
  if (trimmed.startsWith('base64:')) return 1;
  if (/\.(txt|json|md)$/i.test(filename)) {
    return trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
  }
  return parseDelimitedCsv(trimmed).rows.length;
}

function buildDatasetFileResponse(
  filename: string,
  rawContent: string,
  asAttachment: boolean
): InternalResponse {
  const disposition = asAttachment ? 'attachment' : 'inline';
  const trimmed = rawContent.trim();
  if (trimmed.startsWith('base64:')) {
    const semiIdx = trimmed.indexOf(';');
    if (semiIdx > 7) {
      const mime = trimmed.slice(7, semiIdx).trim() || 'application/octet-stream';
      const b64 = trimmed.slice(semiIdx + 1).trim();
      return {
        status: 200,
        headers: {
          'Content-Type': mime,
          'Content-Disposition': `${disposition}; filename="${filename}"`,
          'Cache-Control': 'no-store',
        },
        body: null,
        rawBuffer: Buffer.from(b64, 'base64'),
      };
    }
  }

  const lowerName = filename.toLowerCase();
  if (lowerName.endsWith('.json')) {
    return {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `${disposition}; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
      body: null,
      rawBuffer: Buffer.from(rawContent, 'utf8'),
    };
  }
  if (lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
    return {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `${disposition}; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
      body: null,
      rawBuffer: Buffer.from(rawContent, 'utf8'),
    };
  }
  return {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `${disposition}; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
    body: null,
    rawBuffer: Buffer.from(`\uFEFF${rawContent}`, 'utf8'),
  };
}

async function fetchDatasetSummariesMapForEvent(
  client: Client,
  eventoId: number
): Promise<Map<number, DesafioDatasetSummary>> {
  const res = await client.execute({
    sql: `SELECT ds.desafio_id, ds.input_filename, ds.input2_filename, ds.expected_filename,
                 ds.input_csv, ds.input2_csv, ds.expected_csv
          FROM ctf_desafio_datasets ds
          JOIN ctf_desafios d ON d.id = ds.desafio_id
          WHERE d.evento_id = ?`,
    args: [eventoId],
  });
  const map = new Map<number, DesafioDatasetSummary>();
  for (const r of res.rows) {
    const inCsv = String(r.input_csv ?? '');
    const in2Csv = String(r.input2_csv ?? '');
    const expCsv = String(r.expected_csv ?? '');
    const inName = String(r.input_filename || 'datos_entrada.csv');
    const in2Name = String(r.input2_filename || '');
    const expName = String(r.expected_filename || 'datos_esperados.csv');
    map.set(Number(r.desafio_id), {
      hasInputDataset: inCsv.trim().length > 0,
      inputFilename: inName,
      hasInput2Dataset: in2Csv.trim().length > 0,
      input2Filename: in2Name,
      expectedFilename: expName,
      inputRowCount: countDatasetEntries(inCsv, inName),
      expectedRowCount: countDatasetEntries(expCsv, expName),
    });
  }
  return map;
}

async function fetchActiveGlobalTeamProgress(client: Client, eventoId: number): Promise<{
  maxDesafiosEquipo: number;
  totalEquiposCompitiendo: number;
  maxPuntuacionGlobal: number;
}> {
  const res = await client.execute({
    sql: `SELECT
            COALESCE(MAX(desafios_completados), 0) as max_desafios,
            COALESCE(MAX(puntuacion_total), 0) as max_pts,
            COUNT(*) as total_equipos
          FROM ctf_equipos
          WHERE evento_id = ?`,
    args: [eventoId],
  });
  const r = res.rows[0];
  return {
    maxDesafiosEquipo: Number(r?.max_desafios ?? 0),
    maxPuntuacionGlobal: Number(r?.max_pts ?? 0),
    totalEquiposCompitiendo: Number(r?.total_equipos ?? 0),
  };
}

async function ensureTeamStartedIfEventActive(
  client: Client,
  evento: ReturnType<typeof mapCtfEventoRow>,
  equipoRow: Record<string, unknown>
): Promise<boolean> {
  const remaining = computeGlobalRemainingSeconds(evento);
  if (!evento.iniciado || remaining <= 0) return false;
  if (Number(equipoRow.estado ?? 0) === 1 && equipoRow.tiempo_inicio) return true;

  await client.execute({
    sql: `UPDATE ctf_equipos
          SET tiempo_inicio = COALESCE(tiempo_inicio, datetime('now')),
              inicio_tardio = CASE WHEN tiempo_inicio IS NULL THEN 1 ELSE inicio_tardio END,
              estado = 1,
              updated_at = datetime('now')
          WHERE id = ?`,
    args: [Number(equipoRow.id)],
  });
  return true;
}

export async function handleCompetenciasRoute(req: InternalRequest): Promise<InternalResponse> {
  const client = await ensureDatabaseReady();
  const method = req.method.toUpperCase();
  const cookieHeader = req.headers.cookie;
  const segments = parseUrlSegments(req.route);
  // Expect segments[0] === 'competencias'
  const sub = segments.slice(1);

  // -----------------------------------------------------------------------
  // 1. /competencias -> list / create events
  // -----------------------------------------------------------------------
  if (sub.length === 0) {
    if (method === 'GET') {
      const staff = await resolveSessionUser(client, cookieHeader);
      const showAll = req.query.scope === 'all' && Boolean(staff);
      const res = await client.execute(
        showAll
          ? 'SELECT * FROM ctf_eventos ORDER BY anio DESC, id DESC'
          : 'SELECT * FROM ctf_eventos WHERE habilitado = 1 ORDER BY anio DESC, id DESC'
      );
      return ok({ eventos: res.rows.map(mapCtfEventoRow) });
    }

    if (method === 'POST') {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const body = parseBody(req.rawBody);
      const nombre = requireNonEmptyString(body.nombre, 'nombre del hackatón', 120);
      const anioRaw = Number(body.anio ?? new Date().getFullYear());
      if (!Number.isInteger(anioRaw) || anioRaw < 2020 || anioRaw > 2100) {
        throw new HttpError(400, 'El año debe estar entre 2020 y 2100.');
      }
      const rawSlug = optionalString(body.slug, 80) || nombre;
      const slug = slugify(rawSlug, 60);
      if (!slug) {
        throw new HttpError(400, 'Slug inválido para el hackatón.');
      }
      const descripcion = optionalString(body.descripcion, 2000);
      const duracionMinutos = Math.trunc(Number(body.duracionMinutos ?? 80));
      if (!Number.isFinite(duracionMinutos) || duracionMinutos < 1 || duracionMinutos > 480) {
        throw new HttpError(400, 'La duración debe estar entre 1 y 480 minutos.');
      }
      const estadoRaw = String(body.estado ?? 'borrador') as CtfEventoEstado;
      if (!['archivado', 'borrador', 'activo', 'finalizado'].includes(estadoRaw)) {
        throw new HttpError(400, 'Estado inválido.');
      }
      const habilitado = body.habilitado === true ? 1 : 0;
      const flyerUrl = sanitizeEventoFlyerUrl(body.flyerUrl ?? body.flyer_url);

      const dup = await client.execute({
        sql: 'SELECT id FROM ctf_eventos WHERE slug = ? LIMIT 1',
        args: [slug],
      });
      if (dup.rows.length > 0) {
        throw new HttpError(409, `Ya existe un hackatón con slug "${slug}".`);
      }

      const cfg = getServerConfig();
      const manifest = JSON.stringify(buildDefaultAudiosManifest(cfg.r2?.publicUrl, anioRaw));
      const ins = await client.execute({
        sql: `INSERT INTO ctf_eventos
              (slug, nombre, anio, descripcion, duracion_minutos, habilitado, iniciado, estado, audios_manifest_json, flyer_url)
              VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
        args: [slug, nombre, anioRaw, descripcion, duracionMinutos, habilitado, estadoRaw, manifest, flyerUrl],
      });
      const createdRes = await client.execute({
        sql: 'SELECT * FROM ctf_eventos WHERE id = ? LIMIT 1',
        args: [Number(ins.lastInsertRowid)],
      });
      return ok({ evento: mapCtfEventoRow(createdRes.rows[0]!) }, 201);
    }

    throw new HttpError(405, `Método ${method} no soportado en /competencias.`);
  }

  // -----------------------------------------------------------------------
  // 2. /competencias/admin/solutions-backup -> SUPER_ADMIN ONLY encrypted R2 vault
  // -----------------------------------------------------------------------
  if (sub[0] === 'admin' && sub[1] === 'solutions-backup' && sub.length === 2) {
    const superAdmin = await requireRole(client, cookieHeader, ['SUPER_ADMIN']);
    if (method === 'GET') {
      const filterEvento = optionalString(req.query.evento, 80);
      const r2Backup = await readSolutionsBackupFromR2();
      if (r2Backup) {
        if (filterEvento) {
          const filteredEntries = r2Backup.entries.filter(
            (e) => e.eventoSlug.toLowerCase() === filterEvento.toLowerCase()
          );
          if (filteredEntries.length > 0) {
            return ok({
              source: 'r2_encrypted',
              backup: { ...r2Backup, entries: filteredEntries },
            });
          }
          const liveEventPayload = await buildSolutionsBackupPayload(
            client,
            superAdmin.username,
            undefined,
            filterEvento
          );
          return ok({ source: 'turso_live', backup: liveEventPayload });
        }
        return ok({ source: 'r2_encrypted', backup: r2Backup });
      }
      const livePayload = await buildSolutionsBackupPayload(
        client,
        superAdmin.username,
        undefined,
        filterEvento || undefined
      );
      return ok({ source: 'turso_live', backup: livePayload });
    }
    if (method === 'POST') {
      const body = parseBody(req.rawBody);
      const legacyDocumentationHtml = optionalString(body.legacyDocumentationHtml, 100000);
      const legacySkillsSummary = optionalString(body.legacySkillsSummary, 50000);
      const synced = await syncSolutionsBackupToR2(
        client,
        superAdmin.username,
        legacyDocumentationHtml || legacySkillsSummary
          ? { legacyDocumentationHtml, legacySkillsSummary }
          : undefined
      );
      return ok({ synced });
    }
    throw new HttpError(405, `Método ${method} no soportado en /competencias/admin/solutions-backup.`);
  }

  // -----------------------------------------------------------------------
  // 3. All remaining routes start with /:slug
  // -----------------------------------------------------------------------
  const slug = decodeURIComponent(sub[0] || '').trim();
  const evento = await resolveEventoBySlug(client, slug);
  const tail = sub.slice(1);

  // GET|PATCH /competencias/:slug
  if (tail.length === 0) {
    if (method === 'GET') {
      const staff = await resolveSessionUser(client, cookieHeader);
      if (!evento.habilitado && !staff) {
        throw new HttpError(404, 'Este evento aún no está habilitado públicamente.');
      }

      const ctfSession = resolveCtfSession(cookieHeader);
      let miEquipo = null;
      let completedIds = new Set<number>();

      if (ctfSession && ctfSession.eventoId === evento.id) {
        const eqRes = await client.execute({
          sql: 'SELECT * FROM ctf_equipos WHERE id = ? AND evento_id = ? LIMIT 1',
          args: [ctfSession.equipoId, evento.id],
        });
        if (eqRes.rows[0]) {
          await ensureTeamStartedIfEventActive(client, evento, eqRes.rows[0] as Record<string, unknown>);
          const refreshed = await client.execute({
            sql: 'SELECT * FROM ctf_equipos WHERE id = ? LIMIT 1',
            args: [ctfSession.equipoId],
          });
          const membersRes = await client.execute({
            sql: 'SELECT id, nombre FROM ctf_participantes WHERE equipo_id = ? ORDER BY id ASC',
            args: [ctfSession.equipoId],
          });
          const members = membersRes.rows.map((m) => ({
            id: Number(m.id),
            nombre: String(m.nombre),
          }));
          completedIds = await fetchCompletedIdsForTeam(client, ctfSession.equipoId);
          if (refreshed.rows[0]) {
            miEquipo = mapCtfEquipoRow(refreshed.rows[0], members);
          }
        }
      }

      const [chRes, dsSummaryMap] = await Promise.all([
        client.execute({
          sql: `SELECT * FROM ctf_desafios
                WHERE evento_id = ? AND activo = 1
                ORDER BY orden ASC, id ASC`,
          args: [evento.id],
        }),
        fetchDatasetSummariesMapForEvent(client, evento.id),
      ]);
      const retos = chRes.rows.map((r) =>
        mapCtfDesafioPublicRow(r, completedIds, dsSummaryMap.get(Number(r.id)))
      );
      const tiempoRestante = computeGlobalRemainingSeconds(evento);
      const hackathonActivo = evento.iniciado && tiempoRestante > 0;
      const globalProgress = await fetchActiveGlobalTeamProgress(client, evento.id);

      return ok(
        {
          evento,
          retos,
          tiempoRestante,
          hackathonActivo,
          miEquipo,
          participanteActual:
            ctfSession && ctfSession.eventoId === evento.id
              ? { nombre: ctfSession.participanteNombre, cedula: ctfSession.cedula }
              : null,
          globalProgress,
        },
        200,
        {
          'X-Secret-Flag': 'FLAG{HTTP_HEADER_SECRET}',
          'X-Final-Challenge-Gateway': '?api_gateway=v2_token_endpoint&auth=UPTPC-2026-FINAL',
        }
      );
    }

    if (method === 'PATCH') {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const body = parseBody(req.rawBody);
      const nombre = body.nombre !== undefined ? requireNonEmptyString(body.nombre, 'nombre', 120) : evento.nombre;
      const descripcion =
        body.descripcion !== undefined ? optionalString(body.descripcion, 2000) : evento.descripcion;
      const anio = body.anio !== undefined ? Number(body.anio) : evento.anio;
      if (!Number.isInteger(anio) || anio < 2020 || anio > 2100) {
        throw new HttpError(400, 'El año debe estar entre 2020 y 2100.');
      }
      const duracionMinutos =
        body.duracionMinutos !== undefined ? Math.trunc(Number(body.duracionMinutos)) : evento.duracionMinutos;
      if (!Number.isFinite(duracionMinutos) || duracionMinutos < 1 || duracionMinutos > 480) {
        throw new HttpError(400, 'La duración debe estar entre 1 y 480 minutos.');
      }
      const estado =
        body.estado !== undefined ? (String(body.estado) as CtfEventoEstado) : evento.estado;
      if (!['archivado', 'borrador', 'activo', 'finalizado'].includes(estado)) {
        throw new HttpError(400, 'Estado inválido.');
      }
      const habilitado = body.habilitado !== undefined ? (body.habilitado ? 1 : 0) : evento.habilitado ? 1 : 0;
      const flyerUrl =
        body.flyerUrl !== undefined || body.flyer_url !== undefined
          ? sanitizeEventoFlyerUrl(body.flyerUrl ?? body.flyer_url)
          : evento.flyerUrl;

      await client.execute({
        sql: `UPDATE ctf_eventos
              SET nombre = ?, anio = ?, descripcion = ?, duracion_minutos = ?,
                  estado = ?, habilitado = ?, flyer_url = ?, updated_at = datetime('now')
              WHERE id = ?`,
        args: [nombre, anio, descripcion, duracionMinutos, estado, habilitado, flyerUrl, evento.id],
      });
      const updated = await resolveEventoBySlug(client, evento.slug);
      return ok({ evento: updated });
    }

    throw new HttpError(405, `Método ${method} no soportado en /competencias/${evento.slug}.`);
  }

  // POST /competencias/:slug/habilitar
  if (tail[0] === 'habilitar' && tail.length === 1 && method === 'POST') {
    await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
    const body = parseBody(req.rawBody);
    const nextHabilitado =
      typeof body.habilitado === 'boolean' ? (body.habilitado ? 1 : 0) : evento.habilitado ? 0 : 1;
    await client.execute({
      sql: `UPDATE ctf_eventos SET habilitado = ?, updated_at = datetime('now') WHERE id = ?`,
      args: [nextHabilitado, evento.id],
    });
    return ok({ evento: await resolveEventoBySlug(client, evento.slug) });
  }

  // POST /competencias/:slug/iniciar
  if (tail[0] === 'iniciar' && tail.length === 1 && method === 'POST') {
    await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
    if (evento.estado === 'archivado') {
      throw new HttpError(409, 'Un evento archivado es de solo lectura y no puede iniciarse como en vivo.');
    }
    const startedIso = new Date().toISOString();
    await client.execute({
      sql: `UPDATE ctf_eventos
            SET iniciado = 1, habilitado = 1, estado = 'activo',
                tiempo_inicio_global = ?, updated_at = datetime('now')
            WHERE id = ?`,
      args: [startedIso, evento.id],
    });
    await client.execute({
      sql: `UPDATE ctf_equipos
            SET tiempo_inicio = ?, inicio_tardio = 0, estado = 1, updated_at = datetime('now')
            WHERE evento_id = ?`,
      args: [startedIso, evento.id],
    });
    const updated = await resolveEventoBySlug(client, evento.slug);
    return ok({ evento: updated, tiempoRestante: computeGlobalRemainingSeconds(updated) });
  }

  // POST /competencias/:slug/detener
  if (tail[0] === 'detener' && tail.length === 1 && method === 'POST') {
    await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
    const body = parseBody(req.rawBody);
    const nextEstado: CtfEventoEstado = body.finalizar === true ? 'finalizado' : evento.estado === 'activo' ? 'borrador' : evento.estado;
    await client.execute({
      sql: `UPDATE ctf_eventos
            SET iniciado = 0, estado = ?, updated_at = datetime('now')
            WHERE id = ?`,
      args: [nextEstado, evento.id],
    });
    return ok({ evento: await resolveEventoBySlug(client, evento.slug) });
  }

  // POST /competencias/:slug/reiniciar
  if (tail[0] === 'reiniciar' && tail.length === 1 && method === 'POST') {
    await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
    await client.execute({
      sql: `UPDATE ctf_eventos
            SET iniciado = 0, tiempo_inicio_global = NULL,
                estado = CASE WHEN estado = 'archivado' THEN 'archivado' ELSE 'borrador' END,
                updated_at = datetime('now')
            WHERE id = ?`,
      args: [evento.id],
    });
    await client.execute({
      sql: `UPDATE ctf_equipos
            SET puntuacion_total = 0, tiempo_inicio = NULL, inicio_tardio = 0, estado = 0,
                tiempo_acumulado = 0, tiempo_finalizacion = NULL, desafios_completados = 0,
                completado = 0, updated_at = datetime('now')
            WHERE evento_id = ?`,
      args: [evento.id],
    });
    await client.execute({
      sql: 'DELETE FROM ctf_desafios_completados WHERE equipo_id IN (SELECT id FROM ctf_equipos WHERE evento_id = ?)',
      args: [evento.id],
    });
    await client.execute({
      sql: 'DELETE FROM ctf_intentos_flag WHERE evento_id = ?',
      args: [evento.id],
    });
    await client.execute({
      sql: 'DELETE FROM ctf_estado_retos WHERE equipo_id IN (SELECT id FROM ctf_equipos WHERE evento_id = ?)',
      args: [evento.id],
    });
    return ok({ evento: await resolveEventoBySlug(client, evento.slug) });
  }

  // GET /competencias/:slug/tiempo
  if (tail[0] === 'tiempo' && tail.length === 1 && method === 'GET') {
    const tiempoRestante = computeGlobalRemainingSeconds(evento);
    return ok(
      {
        eventoSlug: evento.slug,
        hackathonIniciado: evento.iniciado,
        hackathonActivo: evento.iniciado && tiempoRestante > 0,
        tiempoInicioGlobal: evento.tiempoInicioGlobal,
        duracionMinutos: evento.duracionMinutos,
        tiempoRestante,
        estado: evento.estado,
        serverTimestamp: new Date().toISOString(),
      },
      200,
      { 'X-Secret-Flag': 'FLAG{HTTP_HEADER_SECRET}' }
    );
  }

  // GET /competencias/:slug/ranking or /ranking/csv
  if (tail[0] === 'ranking') {
    if (tail.length === 2 && tail[1] === 'csv' && method === 'GET') {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN', 'EVALUADOR']);
      const rows = await client.execute({
        sql: `SELECT * FROM ctf_equipos
              WHERE evento_id = ?
              ORDER BY completado DESC, puntuacion_total DESC, tiempo_acumulado ASC, created_at ASC`,
        args: [evento.id],
      });
      const ranking = rows.rows.map((r) => mapCtfEquipoRow(r));
      const csv = buildCtfRankingCsv(evento.nombre, ranking);
      return {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${evento.slug}-ranking.csv"`,
          'Cache-Control': 'no-store',
        },
        body: null,
        rawBuffer: Buffer.from(csv, 'utf8'),
      };
    }

    if (tail.length === 1 && method === 'GET') {
      const staff = await resolveSessionUser(client, cookieHeader);
      if (!evento.habilitado && !staff) {
        throw new HttpError(404, 'Este evento aún no está habilitado.');
      }
      const rows = await client.execute({
        sql: `SELECT * FROM ctf_equipos
              WHERE evento_id = ?
              ORDER BY completado DESC, puntuacion_total DESC, tiempo_acumulado ASC, created_at ASC`,
        args: [evento.id],
      });
      const membersMap = await fetchMembersMapForEvent(client, evento.id);
      const ranking = rows.rows.map((r) => mapCtfEquipoRow(r, membersMap.get(Number(r.id)) ?? []));
      const tiempoRestante = computeGlobalRemainingSeconds(evento);
      const globalProgress = await fetchActiveGlobalTeamProgress(client, evento.id);

      return ok({
        eventoSlug: evento.slug,
        hackathonActivo: evento.iniciado && tiempoRestante > 0,
        tiempoRestante,
        ranking,
        globalProgress,
      });
    }
  }

  // POST /competencias/:slug/logout
  if (tail[0] === 'logout' && tail.length === 1 && method === 'POST') {
    return ok({ loggedOut: true }, 200, {
      'Set-Cookie': buildClearCtfSessionCookie(req.isHttps),
    });
  }

  // GET /competencias/:slug/mi-equipo
  if (tail[0] === 'mi-equipo' && tail.length === 1 && method === 'GET') {
    const ctfSession = resolveCtfSession(cookieHeader);
    if (!ctfSession || ctfSession.eventoId !== evento.id) {
      return ok({ equipo: null, participante: null, completados: [] });
    }
    const eqRes = await client.execute({
      sql: 'SELECT * FROM ctf_equipos WHERE id = ? AND evento_id = ? LIMIT 1',
      args: [ctfSession.equipoId, evento.id],
    });
    if (eqRes.rows.length === 0) {
      return ok({ equipo: null, participante: null, completados: [] }, 200, {
        'Set-Cookie': buildClearCtfSessionCookie(req.isHttps),
      });
    }
    await ensureTeamStartedIfEventActive(client, evento, eqRes.rows[0] as Record<string, unknown>);
    const refreshed = await client.execute({
      sql: 'SELECT * FROM ctf_equipos WHERE id = ? LIMIT 1',
      args: [ctfSession.equipoId],
    });
    const membersRes = await client.execute({
      sql: 'SELECT id, nombre FROM ctf_participantes WHERE equipo_id = ? ORDER BY id ASC',
      args: [ctfSession.equipoId],
    });
    const completedIds = await fetchCompletedIdsForTeam(client, ctfSession.equipoId);
    const chRes = await client.execute({
      sql: 'SELECT id, slug FROM ctf_desafios WHERE evento_id = ?',
      args: [evento.id],
    });
    const completedSlugs = chRes.rows
      .filter((r) => completedIds.has(Number(r.id)))
      .map((r) => String(r.slug));
    const tiempoRestante = computeGlobalRemainingSeconds(evento);
    return ok({
      equipo: mapCtfEquipoRow(
        refreshed.rows[0]!,
        membersRes.rows.map((m) => ({ id: Number(m.id), nombre: String(m.nombre) }))
      ),
      participante: { nombre: ctfSession.participanteNombre, cedula: ctfSession.cedula },
      completadosIds: Array.from(completedIds),
      completados: completedSlugs,
      tiempoRestante,
      hackathonActivo: evento.iniciado && tiempoRestante > 0,
    });
  }

  // -----------------------------------------------------------------------
  // 4. Equipos endpoints (/equipos, /equipos/acceso, /equipos/unirse, /equipos/:id)
  // -----------------------------------------------------------------------
  if (tail[0] === 'equipos') {
    if (tail.length === 2 && tail[1] === 'acceso' && method === 'POST') {
      if (!evento.habilitado) {
        throw new HttpError(403, 'Este evento aún no está habilitado para acceso.');
      }
      const body = parseBody(req.rawBody);
      const cedula = requireNonEmptyString(body.cedula, 'cédula', 20);
      if (!isValidCedulaDigits(cedula)) {
        throw new HttpError(400, 'La cédula solo debe contener números (máximo 20 dígitos).');
      }
      const pRes = await client.execute({
        sql: `SELECT p.nombre, p.cedula, e.*
              FROM ctf_participantes p
              JOIN ctf_equipos e ON e.id = p.equipo_id
              WHERE p.evento_id = ? AND p.cedula = ?
              LIMIT 1`,
        args: [evento.id, cedula],
      });
      if (pRes.rows.length === 0) {
        throw new HttpError(404, 'No se encontró ningún equipo registrado con esa cédula en este evento.');
      }
      const row = pRes.rows[0]!;
      const equipoId = Number(row.id);
      await ensureTeamStartedIfEventActive(client, evento, row as Record<string, unknown>);
      const refreshed = await client.execute({
        sql: 'SELECT * FROM ctf_equipos WHERE id = ? LIMIT 1',
        args: [equipoId],
      });
      const cookie = buildCtfSessionCookie(
        {
          eventoId: evento.id,
          eventoSlug: evento.slug,
          equipoId,
          nombreEquipo: String(row.nombre_equipo),
          codigoEquipo: String(row.codigo_equipo),
          participanteNombre: String(row.nombre),
          cedula,
        },
        req.isHttps
      );
      return ok(
        {
          equipo: mapCtfEquipoRow(refreshed.rows[0]!),
          participante: { nombre: String(row.nombre), cedula },
        },
        200,
        { 'Set-Cookie': cookie }
      );
    }

    // POST /competencias/:slug/equipos/unirse or /competencias/:slug/equipos/:id/unirse
    if (
      method === 'POST' &&
      ((tail.length === 2 && tail[1] === 'unirse') || (tail.length === 3 && tail[2] === 'unirse'))
    ) {
      if (!evento.habilitado || evento.estado === 'archivado') {
        throw new HttpError(403, 'Este evento no admite nuevas inscripciones.');
      }
      const body = parseBody(req.rawBody);
      const codigoEquipo = requireNonEmptyString(body.codigoEquipo ?? body.codigo_equipo, 'código de equipo', 12)
        .toUpperCase()
        .trim();
      const nombre = requireNonEmptyString(body.nombre, 'nombre completo', 100);
      const cedula = requireNonEmptyString(body.cedula, 'cédula', 20);
      if (!isValidCedulaDigits(cedula)) {
        throw new HttpError(400, 'La cédula solo debe contener números (máximo 20 dígitos).');
      }

      const eqRes = await client.execute({
        sql: 'SELECT * FROM ctf_equipos WHERE evento_id = ? AND UPPER(codigo_equipo) = ? LIMIT 1',
        args: [evento.id, codigoEquipo],
      });
      if (eqRes.rows.length === 0) {
        throw new HttpError(404, 'El código de equipo no existe en este evento.');
      }
      const equipoRow = eqRes.rows[0]!;
      const equipoId = Number(equipoRow.id);
      if (tail.length === 3) {
        const expectedId = parsePositiveInt(tail[1], 'equipoId');
        if (expectedId !== equipoId) {
          throw new HttpError(400, 'El código ingresado no corresponde al equipo seleccionado.');
        }
      }

      const dupCedula = await client.execute({
        sql: 'SELECT id FROM ctf_participantes WHERE evento_id = ? AND cedula = ? LIMIT 1',
        args: [evento.id, cedula],
      });
      if (dupCedula.rows.length > 0) {
        throw new HttpError(409, 'Esta cédula ya está registrada en un equipo del evento.');
      }

      const countRes = await client.execute({
        sql: 'SELECT COUNT(*) as total FROM ctf_participantes WHERE equipo_id = ?',
        args: [equipoId],
      });
      if (Number(countRes.rows[0]?.total ?? 0) >= 4) {
        throw new HttpError(409, 'El equipo ya alcanzó el máximo de 4 integrantes.');
      }

      await client.execute({
        sql: 'INSERT INTO ctf_participantes (evento_id, equipo_id, nombre, cedula) VALUES (?, ?, ?, ?)',
        args: [evento.id, equipoId, nombre, cedula],
      });

      await ensureTeamStartedIfEventActive(client, evento, equipoRow as Record<string, unknown>);
      const refreshed = await client.execute({
        sql: 'SELECT * FROM ctf_equipos WHERE id = ? LIMIT 1',
        args: [equipoId],
      });
      const cookie = buildCtfSessionCookie(
        {
          eventoId: evento.id,
          eventoSlug: evento.slug,
          equipoId,
          nombreEquipo: String(equipoRow.nombre_equipo),
          codigoEquipo: String(equipoRow.codigo_equipo),
          participanteNombre: nombre,
          cedula,
        },
        req.isHttps
      );

      return ok(
        {
          equipo: mapCtfEquipoRow(refreshed.rows[0]!),
          participante: { nombre, cedula },
        },
        201,
        { 'Set-Cookie': cookie }
      );
    }

    if (tail.length === 1 && method === 'GET') {
      const staff = await resolveSessionUser(client, cookieHeader);
      if (!evento.habilitado && !staff) {
        throw new HttpError(404, 'Este evento aún no está habilitado.');
      }
      const rows = await client.execute({
        sql: 'SELECT * FROM ctf_equipos WHERE evento_id = ? ORDER BY id DESC',
        args: [evento.id],
      });
      const membersMap = await fetchMembersMapForEvent(client, evento.id);
      const equipos = rows.rows.map((r) => mapCtfEquipoRow(r, membersMap.get(Number(r.id)) ?? []));
      return ok({ equipos });
    }

    if (tail.length === 1 && method === 'POST') {
      const staff = await resolveSessionUser(client, cookieHeader);
      if ((!evento.habilitado || evento.estado === 'archivado') && !staff) {
        throw new HttpError(403, 'Este evento no admite inscripciones en este momento.');
      }

      const body = parseBody(req.rawBody);
      const nombreEquipo = requireNonEmptyString(
        body.nombreEquipo ?? body.nombre_equipo,
        'nombre del equipo',
        100
      );

      const rawMembers = Array.isArray(body.participantes) ? body.participantes : [];
      if (rawMembers.length > 4) {
        throw new HttpError(400, 'El equipo admite máximo 4 integrantes.');
      }

      const parsedMembers: Array<{ nombre: string; cedula: string }> = [];
      const seenCedulas = new Set<string>();
      for (let idx = 0; idx < rawMembers.length; idx++) {
        const item = rawMembers[idx];
        if (!item || typeof item !== 'object') continue;
        const m = item as Record<string, unknown>;
        const rawNombre = String(m.nombre ?? '').trim();
        const rawCedula = String(m.cedula ?? '').trim();

        if (!rawNombre && !rawCedula) {
          continue;
        }
        if (rawNombre && !rawCedula) {
          throw new HttpError(400, `El miembro ${idx + 1} tiene nombre pero falta la cédula.`);
        }
        if (!rawNombre && rawCedula) {
          throw new HttpError(400, `El miembro ${idx + 1} tiene cédula pero falta el nombre.`);
        }

        const nombre = requireNonEmptyString(rawNombre, `nombre del integrante ${idx + 1}`, 100);
        const cedula = requireNonEmptyString(rawCedula, `cédula del integrante ${idx + 1}`, 20);
        if (!isValidCedulaDigits(cedula)) {
          throw new HttpError(400, `La cédula del miembro ${idx + 1} ("${nombre}") solo debe contener números.`);
        }
        if (seenCedulas.has(cedula)) {
          throw new HttpError(400, `Cédula duplicada (${cedula}) en el formulario.`);
        }
        seenCedulas.add(cedula);
        parsedMembers.push({ nombre, cedula });
      }
      if (parsedMembers.length < 3) {
        throw new HttpError(400, 'Debes registrar al menos 3 miembros completos para el equipo.');
      }
      if (parsedMembers.length > 4) {
        throw new HttpError(400, 'El equipo admite máximo 4 integrantes.');
      }

      const dupTeam = await client.execute({
        sql: 'SELECT id FROM ctf_equipos WHERE evento_id = ? AND LOWER(nombre_equipo) = LOWER(?) LIMIT 1',
        args: [evento.id, nombreEquipo],
      });
      if (dupTeam.rows.length > 0) {
        throw new HttpError(409, `Ya existe un equipo llamado "${nombreEquipo}" en este evento.`);
      }

      for (const mem of parsedMembers) {
        const dupP = await client.execute({
          sql: 'SELECT id FROM ctf_participantes WHERE evento_id = ? AND cedula = ? LIMIT 1',
          args: [evento.id, mem.cedula],
        });
        if (dupP.rows.length > 0) {
          throw new HttpError(409, `La cédula ${mem.cedula} ya está registrada en otro equipo.`);
        }
      }

      let deploymentUrl: string | null = null;
      if (body.deploymentUrl !== undefined && String(body.deploymentUrl || '').trim()) {
        const check = normalizeDeployHttpUrl(body.deploymentUrl);
        if (!check.ok) throw new HttpError(400, check.error);
        deploymentUrl = check.url;
      }
      const repoUrl = optionalString(body.repoUrl ?? body.repo_url, 300) || null;

      let codigoEquipo = generateRandomTeamCode();
      for (let i = 0; i < 6; i++) {
        const chk = await client.execute({
          sql: 'SELECT id FROM ctf_equipos WHERE codigo_equipo = ? LIMIT 1',
          args: [codigoEquipo],
        });
        if (chk.rows.length === 0) break;
        codigoEquipo = generateRandomTeamCode();
      }

      const remaining = computeGlobalRemainingSeconds(evento);
      const isLive = evento.iniciado && remaining > 0;
      const tiempoInicio = isLive ? new Date().toISOString() : null;

      const ins = await client.execute({
        sql: `INSERT INTO ctf_equipos
              (evento_id, nombre_equipo, codigo_equipo, repo_url, deployment_url,
               tiempo_inicio, inicio_tardio, estado)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          evento.id,
          nombreEquipo,
          codigoEquipo,
          repoUrl,
          deploymentUrl,
          tiempoInicio,
          isLive ? 1 : 0,
          isLive ? 1 : 0,
        ],
      });
      const equipoId = Number(ins.lastInsertRowid);

      for (const mem of parsedMembers) {
        await client.execute({
          sql: 'INSERT INTO ctf_participantes (evento_id, equipo_id, nombre, cedula) VALUES (?, ?, ?, ?)',
          args: [evento.id, equipoId, mem.nombre, mem.cedula],
        });
      }

      const eqRowRes = await client.execute({
        sql: 'SELECT * FROM ctf_equipos WHERE id = ? LIMIT 1',
        args: [equipoId],
      });
      const memRowsRes = await client.execute({
        sql: 'SELECT id, nombre FROM ctf_participantes WHERE equipo_id = ? ORDER BY id ASC',
        args: [equipoId],
      });
      const captain = parsedMembers[0]!;
      const cookie = buildCtfSessionCookie(
        {
          eventoId: evento.id,
          eventoSlug: evento.slug,
          equipoId,
          nombreEquipo,
          codigoEquipo,
          participanteNombre: captain.nombre,
          cedula: captain.cedula,
        },
        req.isHttps
      );

      return ok(
        {
          equipo: mapCtfEquipoRow(
            eqRowRes.rows[0]!,
            memRowsRes.rows.map((m) => ({ id: Number(m.id), nombre: String(m.nombre) }))
          ),
        },
        201,
        { 'Set-Cookie': cookie }
      );
    }

    // PATCH or DELETE /competencias/:slug/equipos/:id
    if (tail.length === 2) {
      const equipoId = parsePositiveInt(tail[1], 'equipoId');
      const eqRes = await client.execute({
        sql: 'SELECT * FROM ctf_equipos WHERE id = ? AND evento_id = ? LIMIT 1',
        args: [equipoId, evento.id],
      });
      if (eqRes.rows.length === 0) {
        throw new HttpError(404, 'Equipo no encontrado en este evento.');
      }

      if (method === 'DELETE') {
        await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
        await client.batch(
          [
            { sql: 'DELETE FROM ctf_desafios_log WHERE equipo_id = ?', args: [equipoId] },
            { sql: 'DELETE FROM ctf_estado_retos WHERE equipo_id = ?', args: [equipoId] },
            { sql: 'DELETE FROM ctf_intentos_flag WHERE equipo_id = ?', args: [equipoId] },
            { sql: 'DELETE FROM ctf_desafios_completados WHERE equipo_id = ?', args: [equipoId] },
            { sql: 'DELETE FROM ctf_participantes WHERE equipo_id = ?', args: [equipoId] },
            { sql: 'DELETE FROM ctf_equipos WHERE id = ?', args: [equipoId] },
          ],
          'write'
        );
        return ok({ deletedId: equipoId });
      }

      if (method === 'PATCH') {
        const staff = await resolveSessionUser(client, cookieHeader);
        const ctfSession = resolveCtfSession(cookieHeader);
        const isTeamMember = Boolean(ctfSession && ctfSession.equipoId === equipoId && ctfSession.eventoId === evento.id);
        const canEditAsStaff = Boolean(staff && (staff.role === 'SUPER_ADMIN' || staff.role === 'ADMIN'));
        if (!canEditAsStaff && !isTeamMember) {
          throw new HttpError(403, 'Solo administradores o integrantes de este equipo pueden editarlo.');
        }

        const existing = eqRes.rows[0]!;
        const body = parseBody(req.rawBody);

        let nextDeploymentUrl = existing.deployment_url ? String(existing.deployment_url) : null;
        if (body.deploymentUrl !== undefined || body.deployment_url !== undefined) {
          const check = normalizeDeployHttpUrl(body.deploymentUrl ?? body.deployment_url);
          if (!check.ok) throw new HttpError(400, check.error);
          nextDeploymentUrl = check.url;
        }

        let nextRepoUrl = existing.repo_url ? String(existing.repo_url) : null;
        if (body.repoUrl !== undefined || body.repo_url !== undefined) {
          nextRepoUrl = optionalString(body.repoUrl ?? body.repo_url, 300) || null;
        }

        let nextNombreEquipo = String(existing.nombre_equipo);
        if (canEditAsStaff && body.nombreEquipo !== undefined) {
          nextNombreEquipo = requireNonEmptyString(body.nombreEquipo, 'nombre del equipo', 100);
          const dupRename = await client.execute({
            sql: 'SELECT id FROM ctf_equipos WHERE evento_id = ? AND LOWER(nombre_equipo) = LOWER(?) AND id != ? LIMIT 1',
            args: [evento.id, nextNombreEquipo, equipoId],
          });
          if (dupRename.rows.length > 0) {
            throw new HttpError(409, `Ya existe un equipo llamado "${nextNombreEquipo}" en este evento.`);
          }
        }

        await client.execute({
          sql: `UPDATE ctf_equipos
                SET nombre_equipo = ?, repo_url = ?, deployment_url = ?, updated_at = datetime('now')
                WHERE id = ?`,
          args: [nextNombreEquipo, nextRepoUrl, nextDeploymentUrl, equipoId],
        });

        const updatedRes = await client.execute({
          sql: 'SELECT * FROM ctf_equipos WHERE id = ? LIMIT 1',
          args: [equipoId],
        });
        return ok({ equipo: mapCtfEquipoRow(updatedRes.rows[0]!) });
      }
    }
  }

  // -----------------------------------------------------------------------
  // 5. Admin challenges list including flags & SUPER_ADMIN plaintext solutions
  // GET /competencias/:slug/admin/retos
  // -----------------------------------------------------------------------
  if (tail[0] === 'admin' && tail[1] === 'retos' && tail.length === 2 && method === 'GET') {
    const staff = await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN', 'EVALUADOR']);
    const [chRes, dsSummaryMap] = await Promise.all([
      client.execute({
        sql: 'SELECT * FROM ctf_desafios WHERE evento_id = ? ORDER BY orden ASC, id ASC',
        args: [evento.id],
      }),
      fetchDatasetSummariesMapForEvent(client, evento.id),
    ]);
    const isSuperAdmin = staff.role === 'SUPER_ADMIN';
    return ok({
      retos: chRes.rows.map((r) => mapCtfDesafioAdminRow(r, isSuperAdmin, dsSummaryMap.get(Number(r.id)))),
      canEditSolutions: isSuperAdmin,
    });
  }

  // -----------------------------------------------------------------------
  // 6. Challenges CRUD + Public list + Flag / CSV submission
  // -----------------------------------------------------------------------
  if (tail[0] === 'retos') {
    if (tail.length === 1 && method === 'GET') {
      const staff = await resolveSessionUser(client, cookieHeader);
      if (!evento.habilitado && !staff) {
        throw new HttpError(404, 'Este evento aún no está habilitado.');
      }
      const ctfSession = resolveCtfSession(cookieHeader);
      const completedIds =
        ctfSession && ctfSession.eventoId === evento.id
          ? await fetchCompletedIdsForTeam(client, ctfSession.equipoId)
          : new Set<number>();

      const [chRes, dsSummaryMap] = await Promise.all([
        client.execute({
          sql: 'SELECT * FROM ctf_desafios WHERE evento_id = ? AND activo = 1 ORDER BY orden ASC, id ASC',
          args: [evento.id],
        }),
        fetchDatasetSummariesMapForEvent(client, evento.id),
      ]);
      return ok({
        retos: chRes.rows.map((r) => mapCtfDesafioPublicRow(r, completedIds, dsSummaryMap.get(Number(r.id)))),
      });
    }

    // POST /competencias/:slug/retos/estado-masivo -> activar o desactivar múltiples ejercicios seleccionados
    if (tail.length === 2 && tail[1] === 'estado-masivo' && method === 'POST') {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const body = parseBody(req.rawBody);
      if (typeof body.activo !== 'boolean') {
        throw new HttpError(400, 'Debes indicar "activo" (true o false).');
      }
      const rawIds = Array.isArray(body.ids) ? body.ids : [];
      const ids = Array.from(
        new Set(rawIds.map((v) => Number(v)).filter((n) => Number.isInteger(n) && n > 0))
      ).slice(0, 200);
      if (ids.length === 0) {
        throw new HttpError(400, 'Selecciona al menos un ejercicio válido para actualizar.');
      }
      const placeholders = ids.map(() => '?').join(', ');
      const upd = await client.execute({
        sql: `UPDATE ctf_desafios
              SET activo = ?
              WHERE evento_id = ? AND id IN (${placeholders})`,
        args: [body.activo ? 1 : 0, evento.id, ...ids],
      });
      return ok({
        updatedCount: Number(upd.rowsAffected ?? ids.length),
        activo: body.activo,
        ids,
      });
    }

    if (tail.length === 1 && method === 'POST') {
      const staff = await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const body = parseBody(req.rawBody);
      const nombre = requireNonEmptyString(body.nombre, 'nombre del reto', 150);
      const slugVal = slugify(optionalString(body.slug, 80) || nombre, 60);
      if (!slugVal) throw new HttpError(400, 'Slug inválido para el reto.');

      const dupSlug = await client.execute({
        sql: 'SELECT id FROM ctf_desafios WHERE evento_id = ? AND LOWER(slug) = LOWER(?) LIMIT 1',
        args: [evento.id, slugVal],
      });
      if (dupSlug.rows.length > 0) {
        throw new HttpError(409, `Ya existe un ejercicio con el slug "${slugVal}" en este evento.`);
      }

      const descripcion = optionalString(body.descripcion, 2000);
      const tipo = requireNonEmptyString(body.tipo, 'tipo de reto', 40);
      const rawModo = String(body.modoValidacion ?? 'flag').trim();
      const modoValidacion: CtfValidationMode =
        rawModo === 'dataset_csv' || rawModo === 'respuesta_corta' ? rawModo : 'flag';
      const validationRules = normalizeCsvValidationRules(
        body.validationRules && typeof body.validationRules === 'object'
          ? (body.validationRules as CtfValidationRules)
          : {}
      );

      let storedFlag = '';
      if (modoValidacion === 'dataset_csv') {
        const providedExpected = typeof body.expectedCsv === 'string' ? body.expectedCsv : '';
        const parsedExpected = parseDelimitedCsv(providedExpected, { acceptSemicolon: true });
        if (parsedExpected.rows.length === 0 || parsedExpected.rows[0]!.length === 0) {
          throw new HttpError(400, 'Para validación por CSV debes proporcionar un CSV esperado con al menos 1 fila y 1 columna.');
        }
        if (providedExpected.length > MAX_DATASET_CSV_CHARS) {
          throw new HttpError(413, 'El CSV esperado excede el límite máximo (1.8 MB).');
        }
        storedFlag = optionalString(body.flag, 200) || 'DATASET_CSV_VALIDATED';
      } else {
        const rawFlag = requireNonEmptyString(body.flag, 'respuesta/flag esperada', 200);
        const flagEsHash = modoValidacion === 'flag' && body.flagEsHash === true ? 1 : 0;
        storedFlag =
          flagEsHash === 1 && !/^[a-f0-9]{64}$/i.test(rawFlag)
            ? hashNormalizedFlagSha256(rawFlag)
            : rawFlag;
      }

      const flagEsHash = modoValidacion === 'flag' && body.flagEsHash === true ? 1 : 0;
      const flagAlternativa = optionalString(body.flagAlternativa, 200);
      const solucionAdmin = staff.role === 'SUPER_ADMIN' ? optionalString(body.solucionAdmin, 4000) : '';
      const pistas = Array.isArray(body.pistas)
        ? body.pistas.map((p) => String(p).trim()).filter(Boolean).slice(0, 10)
        : [];
      const puntaje = Math.max(1, Math.trunc(Number(body.puntaje ?? 1)));
      const orden = Math.max(0, Math.trunc(Number(body.orden ?? 0)));
      const activo = body.activo === false ? 0 : 1;
      const requiereArchivo = optionalString(body.requiereArchivo, 400);

      const inputCsvRaw = typeof body.inputCsv === 'string' ? body.inputCsv : '';
      const input2CsvRaw = typeof body.input2Csv === 'string' ? body.input2Csv : '';
      const expectedCsvRaw = typeof body.expectedCsv === 'string' ? body.expectedCsv : '';
      if (
        inputCsvRaw.length > MAX_DATASET_CSV_CHARS ||
        input2CsvRaw.length > MAX_DATASET_CSV_CHARS ||
        expectedCsvRaw.length > MAX_DATASET_CSV_CHARS
      ) {
        throw new HttpError(413, 'El tamaño de los archivos supera el límite permitido (1.8 MB).');
      }

      const ins = await client.execute({
        sql: `INSERT INTO ctf_desafios
              (evento_id, slug, nombre, descripcion, tipo, flag, flag_alternativa, flag_es_hash,
               solucion_admin, pistas_json, puntaje, orden, activo, requiere_archivo,
               modo_validacion, validation_rules_json)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          evento.id,
          slugVal,
          nombre,
          descripcion,
          tipo,
          storedFlag,
          flagAlternativa,
          flagEsHash,
          solucionAdmin,
          JSON.stringify(pistas),
          puntaje,
          orden,
          activo,
          requiereArchivo,
          modoValidacion,
          JSON.stringify(validationRules),
        ],
      });
      const desafioId = Number(ins.lastInsertRowid);

      if (inputCsvRaw.trim() || input2CsvRaw.trim() || expectedCsvRaw.trim()) {
        await client.execute({
          sql: `INSERT INTO ctf_desafio_datasets
                (desafio_id, input_filename, input_csv, input2_filename, input2_csv, expected_filename, expected_csv, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
          args: [
            desafioId,
            sanitizeCsvFilename(body.inputFilename, `${slugVal}_entrada.csv`),
            inputCsvRaw,
            input2CsvRaw.trim() || body.input2Filename ? sanitizeCsvFilename(body.input2Filename, `${slugVal}_entrada_2.csv`) : '',
            input2CsvRaw,
            sanitizeCsvFilename(body.expectedFilename, `${slugVal}_esperado.csv`),
            expectedCsvRaw,
          ],
        });
      }

      const [createdRes, dsSummaryMap] = await Promise.all([
        client.execute({ sql: 'SELECT * FROM ctf_desafios WHERE id = ? LIMIT 1', args: [desafioId] }),
        fetchDatasetSummariesMapForEvent(client, evento.id),
      ]);
      return ok(
        { reto: mapCtfDesafioAdminRow(createdRes.rows[0]!, staff.role === 'SUPER_ADMIN', dsSummaryMap.get(desafioId)) },
        201
      );
    }

    // PATCH or DELETE /competencias/:slug/retos/:id
    if (tail.length === 2) {
      const staff = await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const desafioId = parsePositiveInt(tail[1], 'desafioId');
      const exRes = await client.execute({
        sql: 'SELECT * FROM ctf_desafios WHERE id = ? AND evento_id = ? LIMIT 1',
        args: [desafioId, evento.id],
      });
      if (exRes.rows.length === 0) {
        throw new HttpError(404, 'Desafío no encontrado en este evento.');
      }
      const existing = exRes.rows[0]!;

      if (method === 'DELETE') {
        await client.execute({ sql: 'DELETE FROM ctf_desafios WHERE id = ?', args: [desafioId] });
        return ok({ deletedId: desafioId });
      }

      if (method === 'PATCH') {
        const body = parseBody(req.rawBody);
        const nombre = body.nombre !== undefined ? requireNonEmptyString(body.nombre, 'nombre', 150) : String(existing.nombre);
        const descripcion = body.descripcion !== undefined ? optionalString(body.descripcion, 2000) : String(existing.descripcion ?? '');
        const tipo = body.tipo !== undefined ? requireNonEmptyString(body.tipo, 'tipo', 40) : String(existing.tipo);

        const rawModo = body.modoValidacion !== undefined ? String(body.modoValidacion) : String(existing.modo_validacion ?? 'flag');
        const modoValidacion: CtfValidationMode =
          rawModo === 'dataset_csv' || rawModo === 'respuesta_corta' ? rawModo : 'flag';

        let existingRules: CtfValidationRules = {};
        try {
          existingRules = JSON.parse(String(existing.validation_rules_json ?? '{}')) as CtfValidationRules;
        } catch {}
        const validationRules =
          body.validationRules !== undefined && typeof body.validationRules === 'object'
            ? normalizeCsvValidationRules(body.validationRules as CtfValidationRules)
            : normalizeCsvValidationRules(existingRules);

        const flagEsHash =
          modoValidacion === 'flag'
            ? body.flagEsHash !== undefined
              ? body.flagEsHash
                ? 1
                : 0
              : Number(existing.flag_es_hash ?? 0)
            : 0;

        let flag = String(existing.flag ?? 'DATASET_CSV_VALIDATED');
        if (modoValidacion === 'dataset_csv') {
          flag = body.flag !== undefined ? optionalString(body.flag, 200) || 'DATASET_CSV_VALIDATED' : flag || 'DATASET_CSV_VALIDATED';
        } else {
          flag = body.flag !== undefined ? requireNonEmptyString(body.flag, 'respuesta/flag esperada', 200) : String(existing.flag);
          if (flagEsHash === 1 && !/^[a-f0-9]{64}$/i.test(flag)) {
            flag = hashNormalizedFlagSha256(flag);
          }
        }

        const flagAlternativa =
          body.flagAlternativa !== undefined ? optionalString(body.flagAlternativa, 200) : String(existing.flag_alternativa ?? '');
        const solucionAdmin =
          staff.role === 'SUPER_ADMIN' && body.solucionAdmin !== undefined
            ? optionalString(body.solucionAdmin, 4000)
            : String(existing.solucion_admin ?? '');
        const pistasJson =
          Array.isArray(body.pistas)
            ? JSON.stringify(body.pistas.map((p) => String(p).trim()).filter(Boolean).slice(0, 10))
            : String(existing.pistas_json ?? '[]');
        const puntaje = body.puntaje !== undefined ? Math.max(1, Math.trunc(Number(body.puntaje))) : Number(existing.puntaje ?? 1);
        const orden = body.orden !== undefined ? Math.max(0, Math.trunc(Number(body.orden))) : Number(existing.orden ?? 0);
        const activo = body.activo !== undefined ? (body.activo ? 1 : 0) : Number(existing.activo ?? 1);
        const requiereArchivo =
          body.requiereArchivo !== undefined ? optionalString(body.requiereArchivo, 400) : String(existing.requiere_archivo ?? '');

        const hasDatasetUpdate =
          body.inputCsv !== undefined ||
          body.input2Csv !== undefined ||
          body.expectedCsv !== undefined ||
          body.inputFilename !== undefined ||
          body.input2Filename !== undefined ||
          body.expectedFilename !== undefined;

        if (hasDatasetUpdate || modoValidacion === 'dataset_csv') {
          const curDsRes = await client.execute({
            sql: 'SELECT * FROM ctf_desafio_datasets WHERE desafio_id = ? LIMIT 1',
            args: [desafioId],
          });
          const curDs = curDsRes.rows[0];
          const nextInputCsv = typeof body.inputCsv === 'string' ? body.inputCsv : String(curDs?.input_csv ?? '');
          const nextInput2Csv = typeof body.input2Csv === 'string' ? body.input2Csv : String(curDs?.input2_csv ?? '');
          const nextExpectedCsv = typeof body.expectedCsv === 'string' ? body.expectedCsv : String(curDs?.expected_csv ?? '');
          if (
            nextInputCsv.length > MAX_DATASET_CSV_CHARS ||
            nextInput2Csv.length > MAX_DATASET_CSV_CHARS ||
            nextExpectedCsv.length > MAX_DATASET_CSV_CHARS
          ) {
            throw new HttpError(413, 'El tamaño del archivo supera el límite permitido (1.8 MB).');
          }
          if (modoValidacion === 'dataset_csv') {
            const parsedExp = parseDelimitedCsv(nextExpectedCsv, { acceptSemicolon: true });
            if (parsedExp.rows.length === 0 || parsedExp.rows[0]!.length === 0) {
              throw new HttpError(400, 'Este ejercicio requiere un CSV esperado válido.');
            }
          }
          if (hasDatasetUpdate) {
            if (nextInputCsv.trim() || nextInput2Csv.trim() || nextExpectedCsv.trim()) {
              const nextIn2Filename =
                body.input2Filename !== undefined
                  ? String(body.input2Filename || '').trim()
                    ? sanitizeCsvFilename(body.input2Filename, `${String(existing.slug)}_entrada_2.csv`)
                    : ''
                  : String(curDs?.input2_filename ?? '');
              await client.execute({
                sql: `INSERT INTO ctf_desafio_datasets
                      (desafio_id, input_filename, input_csv, input2_filename, input2_csv, expected_filename, expected_csv, updated_at)
                      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
                      ON CONFLICT(desafio_id) DO UPDATE SET
                        input_filename = excluded.input_filename,
                        input_csv = excluded.input_csv,
                        input2_filename = excluded.input2_filename,
                        input2_csv = excluded.input2_csv,
                        expected_filename = excluded.expected_filename,
                        expected_csv = excluded.expected_csv,
                        updated_at = datetime('now')`,
                args: [
                  desafioId,
                  body.inputFilename !== undefined
                    ? sanitizeCsvFilename(body.inputFilename, `${String(existing.slug)}_entrada.csv`)
                    : String(curDs?.input_filename ?? `${String(existing.slug)}_entrada.csv`),
                  nextInputCsv,
                  nextIn2Filename,
                  nextInput2Csv,
                  body.expectedFilename !== undefined
                    ? sanitizeCsvFilename(body.expectedFilename, `${String(existing.slug)}_esperado.csv`)
                    : String(curDs?.expected_filename ?? `${String(existing.slug)}_esperado.csv`),
                  nextExpectedCsv,
                ],
              });
            } else {
              await client.execute({
                sql: 'DELETE FROM ctf_desafio_datasets WHERE desafio_id = ?',
                args: [desafioId],
              });
            }
          }
        }

        await client.execute({
          sql: `UPDATE ctf_desafios
                SET nombre = ?, descripcion = ?, tipo = ?, flag = ?, flag_alternativa = ?,
                    flag_es_hash = ?, solucion_admin = ?, pistas_json = ?, puntaje = ?,
                    orden = ?, activo = ?, requiere_archivo = ?,
                    modo_validacion = ?, validation_rules_json = ?
                WHERE id = ?`,
          args: [
            nombre,
            descripcion,
            tipo,
            flag,
            flagAlternativa,
            flagEsHash,
            solucionAdmin,
            pistasJson,
            puntaje,
            orden,
            activo,
            requiereArchivo,
            modoValidacion,
            JSON.stringify(validationRules),
            desafioId,
          ],
        });
        const [updated, dsSummaryMap] = await Promise.all([
          client.execute({ sql: 'SELECT * FROM ctf_desafios WHERE id = ? LIMIT 1', args: [desafioId] }),
          fetchDatasetSummariesMapForEvent(client, evento.id),
        ]);
        return ok({
          reto: mapCtfDesafioAdminRow(updated.rows[0]!, staff.role === 'SUPER_ADMIN', dsSummaryMap.get(desafioId)),
        });
      }
    }

    // GET /competencias/:slug/retos/:id/dataset -> Admin-only full inputs + expected CSVs for CRUD editing
    if (tail.length === 3 && tail[2] === 'dataset' && method === 'GET') {
      await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      const desafioId = parsePositiveInt(tail[1], 'desafioId');
      const exRes = await client.execute({
        sql: 'SELECT id, slug FROM ctf_desafios WHERE id = ? AND evento_id = ? LIMIT 1',
        args: [desafioId, evento.id],
      });
      if (exRes.rows.length === 0) {
        throw new HttpError(404, 'Desafío no encontrado en este evento.');
      }
      const slugFallback = String(exRes.rows[0]!.slug);
      const dsRes = await client.execute({
        sql: 'SELECT * FROM ctf_desafio_datasets WHERE desafio_id = ? LIMIT 1',
        args: [desafioId],
      });
      const ds = dsRes.rows[0];
      return ok({
        desafioId,
        inputFilename: String(ds?.input_filename ?? `${slugFallback}_entrada.csv`),
        inputCsv: String(ds?.input_csv ?? ''),
        input2Filename: String(ds?.input2_filename ?? ''),
        input2Csv: String(ds?.input2_csv ?? ''),
        expectedFilename: String(ds?.expected_filename ?? `${slugFallback}_esperado.csv`),
        expectedCsv: String(ds?.expected_csv ?? ''),
      });
    }

    // GET /competencias/:slug/retos/:id/dataset/input | input2 | expected
    if (tail.length === 4 && tail[2] === 'dataset' && method === 'GET') {
      const desafioId = parsePositiveInt(tail[1], 'desafioId');
      const kind = tail[3];
      if (kind !== 'input' && kind !== 'input2' && kind !== 'expected') {
        throw new HttpError(404, 'Tipo de dataset no válido.');
      }

      const staff = await resolveSessionUser(client, cookieHeader);
      if (kind === 'expected') {
        await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN']);
      } else {
        if (!evento.habilitado && !staff) {
          throw new HttpError(404, 'Este evento aún no está habilitado.');
        }
        const ctfSession = resolveCtfSession(cookieHeader);
        const hasTeamSession = Boolean(ctfSession && ctfSession.eventoId === evento.id);
        if (!staff && evento.estado !== 'archivado' && !hasTeamSession) {
          throw new HttpError(401, 'Inicia sesión con tu equipo para descargar el archivo de datos.');
        }
      }

      const dsRes = await client.execute({
        sql: `SELECT d.activo, ds.desafio_id as ds_id, ds.input_filename, ds.input_csv,
                     ds.input2_filename, ds.input2_csv, ds.expected_filename, ds.expected_csv
              FROM ctf_desafios d
              LEFT JOIN ctf_desafio_datasets ds ON ds.desafio_id = d.id
              WHERE d.id = ? AND d.evento_id = ?
              LIMIT 1`,
        args: [desafioId, evento.id],
      });
      if (dsRes.rows.length === 0) {
        throw new HttpError(404, 'Desafío no encontrado en este evento.');
      }
      const row = dsRes.rows[0]!;
      if (kind !== 'expected' && Number(row.activo ?? 0) !== 1 && !staff) {
        throw new HttpError(403, 'Este ejercicio está desactivado actualmente.');
      }
      if (row.ds_id === null || row.ds_id === undefined) {
        throw new HttpError(404, 'No hay archivo adjunto para este ejercicio.');
      }
      const rawContent =
        kind === 'input'
          ? String(row.input_csv ?? '')
          : kind === 'input2'
            ? String(row.input2_csv ?? '')
            : String(row.expected_csv ?? '');
      if (!rawContent.trim()) {
        throw new HttpError(404, 'El archivo solicitado está vacío.');
      }
      const filename =
        kind === 'input'
          ? String(row.input_filename || 'datos_entrada.csv')
          : kind === 'input2'
            ? String(row.input2_filename || 'datos_entrada_2.csv')
            : String(row.expected_filename || 'datos_esperados.csv');

      const asAttachment = req.query.download === '1' || (!/\.(png|jpg|jpeg|webp)$/i.test(filename) && !rawContent.startsWith('base64:image/'));
      return buildDatasetFileResponse(filename, rawContent, asAttachment);
    }

    // POST /competencias/:slug/retos/:id/flag -> submit & verify flag, CSV dataset, or short answer
    if (tail.length === 3 && tail[2] === 'flag' && method === 'POST') {
      const ctfSession = resolveCtfSession(cookieHeader);
      if (!ctfSession || ctfSession.eventoId !== evento.id) {
        throw new HttpError(401, 'Inicia sesión con tu equipo antes de enviar banderas.');
      }
      if (evento.estado === 'archivado') {
        throw new HttpError(403, 'Este evento es un archivo histórico de solo lectura.');
      }

      const remaining = computeGlobalRemainingSeconds(evento);
      if (!evento.iniciado || remaining <= 0) {
        throw new HttpError(
          409,
          evento.iniciado
            ? 'El tiempo del hackatón ha terminado.'
            : 'El hackatón aún no ha iniciado. Espera a que el administrador lo active.'
        );
      }

      const eqRes = await client.execute({
        sql: 'SELECT * FROM ctf_equipos WHERE id = ? AND evento_id = ? LIMIT 1',
        args: [ctfSession.equipoId, evento.id],
      });
      if (eqRes.rows.length === 0) {
        throw new HttpError(401, 'Tu equipo no se encuentra registrado en este evento.');
      }
      const equipoRow = eqRes.rows[0]!;
      await ensureTeamStartedIfEventActive(client, evento, equipoRow as Record<string, unknown>);

      const desafioId = parsePositiveInt(tail[1], 'desafioId');
      const challengeRes = await client.execute({
        sql: 'SELECT * FROM ctf_desafios WHERE id = ? AND evento_id = ? AND activo = 1 LIMIT 1',
        args: [desafioId, evento.id],
      });
      if (challengeRes.rows.length === 0) {
        throw new HttpError(404, 'Desafío no encontrado o inactivo.');
      }
      const chRow = challengeRes.rows[0]!;

      const dupCompleted = await client.execute({
        sql: 'SELECT id FROM ctf_desafios_completados WHERE equipo_id = ? AND desafio_id = ? LIMIT 1',
        args: [ctfSession.equipoId, desafioId],
      });
      if (dupCompleted.rows.length > 0) {
        throw new HttpError(409, 'Este desafío ya fue completado por tu equipo.');
      }

      // Rate limit check (max 10 attempts per 60 seconds by team or IP)
      const ip = extractClientIp(req.headers);
      const rlRes = await client.execute({
        sql: `SELECT COUNT(*) as intentos_minuto
              FROM ctf_intentos_flag
              WHERE evento_id = ?
                AND created_at >= datetime('now', '-60 seconds')
                AND (equipo_id = ? OR (ip != '' AND ip != 'unknown' AND ip = ?))`,
        args: [evento.id, ctfSession.equipoId, ip],
      });
      if (Number(rlRes.rows[0]?.intentos_minuto ?? 0) >= RATE_LIMIT_MAX_ATTEMPTS_PER_MINUTE) {
        throw new HttpError(
          429,
          'Límite de velocidad excedido (máx. 10 intentos/minuto). Espera unos segundos antes de volver a intentar.'
        );
      }

      const body = parseBody(req.rawBody);
      const modoRaw = String(chRow.modo_validacion ?? 'flag');
      let parsedRules: CtfValidationRules = {};
      try {
        parsedRules = JSON.parse(String(chRow.validation_rules_json ?? '{}')) as CtfValidationRules;
      } catch {}
      const rules = normalizeCsvValidationRules(parsedRules);

      let matched = false;
      let auditText = '';
      let failMessage = 'Bandera incorrecta.';
      let successMessage = '¡Bandera correcta!';
      let validationReport: ReturnType<typeof validateSubmittedCsv> | undefined;

      if (modoRaw === 'dataset_csv') {
        const csvPayload = String(body.csvText ?? body.csv ?? body.flag ?? body.bandera ?? '');
        if (!csvPayload.trim()) {
          throw new HttpError(400, 'Debes subir o pegar el contenido de tu archivo CSV.');
        }
        if (csvPayload.length > MAX_DATASET_CSV_CHARS) {
          throw new HttpError(413, 'El archivo CSV enviado excede el límite permitido (1.8 MB).');
        }
        const dsRes = await client.execute({
          sql: 'SELECT expected_csv FROM ctf_desafio_datasets WHERE desafio_id = ? LIMIT 1',
          args: [desafioId],
        });
        const expectedCsv = String(dsRes.rows[0]?.expected_csv ?? '');
        if (!expectedCsv.trim()) {
          throw new HttpError(500, 'El ejercicio no tiene un CSV esperado configurado.');
        }

        validationReport = validateSubmittedCsv({ expectedCsv, submittedCsv: csvPayload, rules });
        const sha8 = createHash('sha256').update(csvPayload).digest('hex').slice(0, 8);
        auditText = `[CSV ${validationReport.submittedRows}x${validationReport.submittedCols} sha:${sha8}] ${validationReport.accepted ? 'ACEPTADO' : 'RECHAZADO'}`;
        matched = validationReport.accepted;
        failMessage = validationReport.message;
        successMessage = validationReport.message;
      } else {
        const submittedFlag = requireNonEmptyString(
          body.flag ?? body.bandera ?? body.respuesta,
          modoRaw === 'respuesta_corta' ? 'respuesta' : 'bandera',
          250
        );
        auditText = submittedFlag;
        if (modoRaw === 'respuesta_corta') {
          matched = evaluateShortAnswer({
            submitted: submittedFlag,
            expected: String(chRow.flag ?? ''),
            altExpected: String(chRow.flag_alternativa ?? ''),
            rules,
          });
          failMessage = 'Respuesta incorrecta. Verifica el análisis con IA y el formato solicitado.';
          successMessage = '¡Respuesta correcta!';
        } else {
          matched = verifyFlagCandidate({
            submitted: submittedFlag,
            expected: String(chRow.flag ?? ''),
            altExpected: String(chRow.flag_alternativa ?? ''),
            flagEsHash: Number(chRow.flag_es_hash ?? 0) === 1,
          });
        }
      }

      await client.execute({
        sql: `INSERT INTO ctf_intentos_flag
              (evento_id, equipo_id, desafio_id, flag_intentada, exitoso, ip)
              VALUES (?, ?, ?, ?, ?, ?)`,
        args: [evento.id, ctfSession.equipoId, desafioId, auditText, matched ? 1 : 0, ip],
      });

      if (!matched) {
        return ok({
          correct: false,
          message: failMessage,
          ...(validationReport ? { validationReport } : {}),
        });
      }

      const puntos = Number(chRow.puntaje ?? 1);
      await client.execute({
        sql: 'INSERT INTO ctf_desafios_completados (equipo_id, desafio_id) VALUES (?, ?)',
        args: [ctfSession.equipoId, desafioId],
      });

      const startMs = parseUtcTimestampMs(String(equipoRow.tiempo_inicio ?? evento.tiempoInicioGlobal ?? ''));
      const elapsedSec = startMs !== null ? Math.max(0, Math.floor((Date.now() - startMs) / 1000)) : 0;

      const countDoneRes = await client.execute({
        sql: 'SELECT COUNT(*) as total FROM ctf_desafios_completados WHERE equipo_id = ?',
        args: [ctfSession.equipoId],
      });
      const doneCount = Number(countDoneRes.rows[0]?.total ?? 0);

      const totalActiveRes = await client.execute({
        sql: 'SELECT COUNT(*) as total FROM ctf_desafios WHERE evento_id = ? AND activo = 1',
        args: [evento.id],
      });
      const totalActive = Number(totalActiveRes.rows[0]?.total ?? 0);
      const isCompletedAll = totalActive > 0 && doneCount >= totalActive ? 1 : 0;

      await client.execute({
        sql: `UPDATE ctf_equipos
              SET puntuacion_total = puntuacion_total + ?,
                  desafios_completados = ?,
                  tiempo_acumulado = ?,
                  completado = CASE WHEN ? = 1 THEN 1 ELSE completado END,
                  tiempo_finalizacion = CASE WHEN ? = 1 AND tiempo_finalizacion IS NULL THEN datetime('now') ELSE tiempo_finalizacion END,
                  estado = 1,
                  updated_at = datetime('now')
              WHERE id = ?`,
        args: [puntos, doneCount, elapsedSec, isCompletedAll, isCompletedAll, ctfSession.equipoId],
      });

      const updatedEqRes = await client.execute({
        sql: 'SELECT * FROM ctf_equipos WHERE id = ? LIMIT 1',
        args: [ctfSession.equipoId],
      });
      const globalProgress = await fetchActiveGlobalTeamProgress(client, evento.id);

      return ok({
        correct: true,
        message: successMessage,
        ...(validationReport ? { validationReport } : {}),
        puntos,
        puntuacionTotal: Number(updatedEqRes.rows[0]?.puntuacion_total ?? puntos),
        desafiosCompletados: doneCount,
        completadoTodo: isCompletedAll === 1,
        globalProgress,
      });
    }
  }

  // -----------------------------------------------------------------------
  // 7. Admin flag attempts audit log: GET /competencias/:slug/intentos
  // -----------------------------------------------------------------------
  if (tail[0] === 'intentos' && tail.length === 1 && method === 'GET') {
    await requireRole(client, cookieHeader, ['SUPER_ADMIN', 'ADMIN', 'EVALUADOR']);
    const res = await client.execute({
      sql: `SELECT i.*, e.nombre_equipo, d.nombre as desafio_nombre, d.slug as desafio_slug
            FROM ctf_intentos_flag i
            JOIN ctf_equipos e ON e.id = i.equipo_id
            JOIN ctf_desafios d ON d.id = i.desafio_id
            WHERE i.evento_id = ?
            ORDER BY i.id DESC
            LIMIT 250`,
      args: [evento.id],
    });
    return ok({ intentos: res.rows.map(mapCtfIntentoRow) });
  }

  // -----------------------------------------------------------------------
  // 8. Interactive CTF Challenge Labs (/competencias/:slug/lab/*)
  // -----------------------------------------------------------------------
  if (tail[0] === 'lab' && tail.length >= 2) {
    const staff = await resolveSessionUser(client, cookieHeader);
    if (!evento.habilitado && !staff) {
      throw new HttpError(404, 'Este evento aún no está habilitado.');
    }
    const ctfSession = resolveCtfSession(cookieHeader);
    const equipoId = ctfSession && ctfSession.eventoId === evento.id ? ctfSession.equipoId : null;
    if (!equipoId && !staff && evento.estado !== 'archivado') {
      throw new HttpError(401, 'Inicia sesión con tu equipo para interactuar con los laboratorios CTF.');
    }

    const labName = tail[1];

    if (labName === 'login-inseguro' && method === 'POST') {
      const body = parseBody(req.rawBody);
      return ok(
        await handleLoginInseguroChallenge(
          client,
          evento.id,
          String(body.usuario ?? ''),
          String(body.contrasena ?? '')
        )
      );
    }

    if (labName === 'crypto') {
      if (method === 'GET') {
        return ok({ encryptedText: CRYPTO_2026_BLOB });
      }
      if (method === 'POST') {
        const body = parseBody(req.rawBody);
        return ok(await handleCryptoChallenge(client, evento.id, String(body.answer ?? '')));
      }
    }

    if (labName === 'buffer-overflow' && method === 'POST') {
      const body = parseBody(req.rawBody);
      return ok(await handleBufferOverflowChallenge(client, evento.id, String(body.inputData ?? body.input_data ?? '')));
    }

    if (labName === 'desafio4' && method === 'POST') {
      const body = parseBody(req.rawBody);
      return ok(await handleDesafio4Verify(client, evento.id, equipoId, String(body.flagInput ?? body.flag_input ?? '')));
    }

    if (labName === 'api-vulnerable') {
      const ruta = String(req.query.ruta ?? '');
      const idParam = req.query.id ? Number(req.query.id) : null;
      const body = ['POST', 'PUT', 'PATCH'].includes(method) ? parseBody(req.rawBody) : {};
      const res = await handleApiLabRequest(client, evento.id, equipoId, method, ruta, idParam, body);
      return ok(res.data, res.status);
    }

    if (labName === 'estego' && method === 'POST') {
      const body = parseBody(req.rawBody);
      return ok(await handleEstegoChallenge(client, evento.id, String(body.mensaje ?? '')));
    }

    if (labName === 'biometrico') {
      if (tail[2] === 'estado' && method === 'GET') {
        return ok(await getBiometricStateForTeam(client, equipoId));
      }
      if (method === 'POST') {
        const body = parseBody(req.rawBody);
        return ok(await verifyBiometricPattern(client, evento.id, equipoId, String(body.patron ?? '')));
      }
    }

    if (labName === 'robo-banco') {
      if (method === 'GET' && req.query.confirmar === '1') {
        return ok(
          await handleBankAction(client, evento.id, equipoId, {
            action: 'confirm',
            origen: req.query.origen,
            destino: req.query.destino,
            monto: req.query.monto ? Number(req.query.monto) : undefined,
            token: req.query.token,
          })
        );
      }
      if (method === 'GET') {
        return ok(await handleBankAction(client, evento.id, equipoId, { action: 'state' }));
      }
      if (method === 'POST') {
        const body = parseBody(req.rawBody);
        const action = (String(body.action ?? 'state') as 'login' | 'logout' | 'transfer' | 'confirm' | 'reset');
        return ok(
          await handleBankAction(client, evento.id, equipoId, {
            action,
            usuario: optionalString(body.usuario, 60),
            password: optionalString(body.password, 60),
            destino: optionalString(body.destino, 60),
            origen: optionalString(body.origen, 60),
            monto: body.monto !== undefined ? Number(body.monto) : undefined,
            token: optionalString(body.token, 60),
          })
        );
      }
    }

    if (labName === 'dynamic') {
      if (method === 'GET' && req.query.api_gateway === 'v2_token_endpoint') {
        const headerAuth = req.headers['x-hackathon-auth'];
        const res = await handleDynamicAction(client, evento.id, equipoId, {
          action: 'gateway',
          auth: req.query.auth || headerAuth,
        });
        return ok(res.body, res.status, res.headers);
      }
      if (method === 'GET') {
        const res = await handleDynamicAction(client, evento.id, equipoId, { action: 'state' });
        return ok(res.body, res.status, res.headers);
      }
      if (method === 'POST') {
        const body = parseBody(req.rawBody);
        const action = (String(body.action ?? 'state') as 'verify' | 'hint' | 'reset' | 'state');
        const res = await handleDynamicAction(client, evento.id, equipoId, {
          action,
          codigo: optionalString(body.codigo, 80),
        });
        return ok(res.body, res.status, res.headers);
      }
    }

    if (labName === 'ctf-2025' && method === 'POST') {
      const body = parseBody(req.rawBody);
      return ok(
        await handle2025CtfSqli(client, evento.id, String(body.usuario ?? ''), String(body.contrasena ?? ''))
      );
    }
  }

  throw new HttpError(404, `Ruta no encontrada en competencias: ${method} ${req.route}`);
}
