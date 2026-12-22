// NUEVO: Mapeadores SQL → TypeScript para tablas ctf_* de Turso
import type { Row } from '@libsql/client';
import type {
  CtfAudiosManifest,
  CtfDesafioAdmin,
  CtfDesafioPublic,
  CtfDesafioTipo,
  CtfEquipo,
  CtfEvento,
  CtfEventoEstado,
  CtfIntentoFlag,
  CtfValidationMode,
  CtfValidationRules,
} from '../../shared/competenciasTypes.js';
import { detectDeployPlatform } from '../../shared/competenciasUtils.js';
import { normalizeCsvValidationRules } from '../../shared/csvValidation.js';

function safeJson<T>(raw: unknown, fallback: T): T {
  try {
    const parsed = JSON.parse(String(raw ?? ''));
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function mapCtfEventoRow(row: Row): CtfEvento {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    nombre: String(row.nombre),
    anio: Number(row.anio),
    descripcion: String(row.descripcion ?? ''),
    duracionMinutos: Number(row.duracion_minutos ?? 80),
    habilitado: Number(row.habilitado ?? 0) === 1,
    iniciado: Number(row.iniciado ?? 0) === 1,
    tiempoInicioGlobal: row.tiempo_inicio_global ? String(row.tiempo_inicio_global) : null,
    estado: String(row.estado ?? 'borrador') as CtfEventoEstado,
    audiosManifest: safeJson<CtfAudiosManifest>(row.audios_manifest_json, {}),
    flyerUrl: row.flyer_url ? String(row.flyer_url) : null,
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  };
}

export interface DesafioDatasetSummary {
  hasInputDataset: boolean;
  inputFilename: string;
  hasInput2Dataset?: boolean;
  input2Filename?: string;
  expectedFilename?: string;
  inputRowCount?: number;
  expectedRowCount?: number;
}

function normalizeModoValidacion(raw: unknown): CtfValidationMode {
  const s = String(raw ?? '').trim();
  if (s === 'dataset_csv' || s === 'respuesta_corta') return s;
  return 'flag';
}

export function mapCtfDesafioPublicRow(
  row: Row,
  completedIds?: ReadonlySet<number>,
  datasetSummary?: DesafioDatasetSummary
): CtfDesafioPublic {
  const id = Number(row.id);
  const rawPistas = safeJson<unknown>(row.pistas_json, []);
  const pistas = Array.isArray(rawPistas) ? rawPistas.map((p) => String(p)) : [];
  const rules = normalizeCsvValidationRules(safeJson<CtfValidationRules>(row.validation_rules_json, {}));
  return {
    id,
    eventoId: Number(row.evento_id),
    slug: String(row.slug),
    nombre: String(row.nombre),
    descripcion: String(row.descripcion ?? ''),
    tipo: String(row.tipo) as CtfDesafioTipo,
    modoValidacion: normalizeModoValidacion(row.modo_validacion),
    validationRules: rules,
    hasInputDataset: Boolean(datasetSummary?.hasInputDataset),
    inputFilename: datasetSummary?.inputFilename || `${String(row.slug || 'datos')}.csv`,
    hasInput2Dataset: Boolean(datasetSummary?.hasInput2Dataset),
    input2Filename: datasetSummary?.input2Filename || '',
    pistas,
    puntaje: Number(row.puntaje ?? 1),
    orden: Number(row.orden ?? 0),
    activo: Number(row.activo ?? 0) === 1,
    requiereArchivo: String(row.requiere_archivo ?? ''),
    ...(completedIds ? { completado: completedIds.has(id) } : {}),
  };
}

export function mapCtfDesafioAdminRow(
  row: Row,
  includePlaintextSolution: boolean,
  datasetSummary?: DesafioDatasetSummary
): CtfDesafioAdmin {
  return {
    ...mapCtfDesafioPublicRow(row, undefined, datasetSummary),
    flag: String(row.flag ?? ''),
    flagAlternativa: String(row.flag_alternativa ?? ''),
    flagEsHash: Number(row.flag_es_hash ?? 0) === 1,
    ...(includePlaintextSolution ? { solucionAdmin: String(row.solucion_admin ?? '') } : {}),
    ...(datasetSummary?.expectedFilename ? { expectedFilename: datasetSummary.expectedFilename } : {}),
    ...(datasetSummary?.inputRowCount !== undefined ? { inputRowCount: datasetSummary.inputRowCount } : {}),
    ...(datasetSummary?.expectedRowCount !== undefined ? { expectedRowCount: datasetSummary.expectedRowCount } : {}),
  };
}

export function mapCtfEquipoRow(
  row: Row,
  miembros?: Array<{ id: number; nombre: string }>
): CtfEquipo {
  const deploymentUrl = row.deployment_url ? String(row.deployment_url) : null;
  return {
    id: Number(row.id),
    eventoId: Number(row.evento_id),
    nombreEquipo: String(row.nombre_equipo),
    codigoEquipo: String(row.codigo_equipo),
    repoUrl: row.repo_url ? String(row.repo_url) : null,
    deploymentUrl,
    deploymentPlatform: detectDeployPlatform(deploymentUrl),
    tiempoInicio: row.tiempo_inicio ? String(row.tiempo_inicio) : null,
    tiempoAcumulado: Number(row.tiempo_acumulado ?? 0),
    tiempoFinalizacion: row.tiempo_finalizacion ? String(row.tiempo_finalizacion) : null,
    puntuacionTotal: Number(row.puntuacion_total ?? 0),
    desafiosCompletados: Number(row.desafios_completados ?? 0),
    inicioTardio: Number(row.inicio_tardio ?? 0) === 1,
    completado: Number(row.completado ?? 0) === 1,
    estado: Number(row.estado ?? 0),
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
    ...(miembros ? { miembros } : {}),
  };
}

export function mapCtfIntentoRow(row: Row): CtfIntentoFlag {
  return {
    id: Number(row.id),
    eventoId: Number(row.evento_id),
    equipoId: Number(row.equipo_id),
    ...(row.nombre_equipo ? { nombreEquipo: String(row.nombre_equipo) } : {}),
    desafioId: Number(row.desafio_id),
    ...(row.desafio_nombre ? { desafioNombre: String(row.desafio_nombre) } : {}),
    ...(row.desafio_slug ? { desafioSlug: String(row.desafio_slug) } : {}),
    flagIntentada: String(row.flag_intentada ?? ''),
    exitoso: Number(row.exitoso ?? 0) === 1,
    ip: String(row.ip ?? ''),
    createdAt: String(row.created_at ?? ''),
  };
}
