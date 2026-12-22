// NUEVO: Tipos compartidos para el módulo Competencias (CTF Hackatón UPTPC)

export type CtfEventoEstado = 'archivado' | 'borrador' | 'activo' | 'finalizado';

export type CtfDesafioTipo =
  | 'web'
  | 'crypto'
  | 'buffer'
  | 'terminal'
  | 'api'
  | 'estego'
  | 'astucia'
  | 'biometrico'
  | 'csrf'
  | 'dinamico'
  | 'reversing'
  | 'forense'
  | 'datos_ia'
  | 'limpieza_datos'
  | 'cruce_datos'
  | 'formato_ia'
  | 'multimodal_ia'
  | 'texto_ia'
  | 'auditoria_ia'
  | 'razonamiento_ia'
  | 'analisis_ia';

export type CtfValidationMode = 'flag' | 'dataset_csv' | 'respuesta_corta';

export interface CtfValidationRules {
  acceptSemicolon?: boolean;
  hasHeader?: 'auto' | 'required' | 'none';
  caseSensitive?: boolean;
  ignoreAccents?: boolean;
  trimAndCollapseSpaces?: boolean;
  strictOrder?: boolean;
  numericTolerance?: number;
}

export type CtfDeployPlatform = 'github-pages' | 'vercel' | 'other';

export interface CtfAudiosManifest {
  yayUrl?: string;
  noUrl?: string;
  victoryUrl?: string;
  bandera1?: string[];
  bandera2?: string[];
  bandera3?: string[];
  bandera4?: string[];
  bandera5?: string[];
}

export interface CtfEvento {
  id: number;
  slug: string;
  nombre: string;
  anio: number;
  descripcion: string;
  duracionMinutos: number;
  habilitado: boolean;
  iniciado: boolean;
  tiempoInicioGlobal: string | null;
  estado: CtfEventoEstado;
  audiosManifest: CtfAudiosManifest;
  flyerUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CtfDesafioPublic {
  id: number;
  eventoId: number;
  slug: string;
  nombre: string;
  descripcion: string;
  tipo: CtfDesafioTipo;
  modoValidacion: CtfValidationMode;
  validationRules: CtfValidationRules;
  hasInputDataset: boolean;
  inputFilename: string;
  hasInput2Dataset: boolean;
  input2Filename: string;
  pistas: string[];
  puntaje: number;
  orden: number;
  activo: boolean;
  requiereArchivo: string;
  completado?: boolean;
}

export interface CtfDesafioAdmin extends CtfDesafioPublic {
  flag: string;
  flagAlternativa: string;
  flagEsHash: boolean;
  solucionAdmin?: string;
  expectedFilename?: string;
  inputRowCount?: number;
  expectedRowCount?: number;
}

export interface CtfDesafioDatasetAdminPayload {
  desafioId: number;
  inputFilename: string;
  inputCsv: string;
  input2Filename: string;
  input2Csv: string;
  expectedFilename: string;
  expectedCsv: string;
}

export interface CtfCsvValidationReport {
  accepted: boolean;
  message: string;
  expectedRows: number;
  submittedRows: number;
  expectedCols: number;
  submittedCols: number;
  errorsSample: string[];
}

export interface CtfParticipante {
  id: number;
  eventoId: number;
  equipoId: number;
  nombre: string;
  cedula: string;
  createdAt: string;
}

export interface CtfEquipo {
  id: number;
  eventoId: number;
  nombreEquipo: string;
  codigoEquipo: string;
  repoUrl: string | null;
  deploymentUrl: string | null;
  deploymentPlatform: CtfDeployPlatform | null;
  tiempoInicio: string | null;
  tiempoAcumulado: number;
  tiempoFinalizacion: string | null;
  puntuacionTotal: number;
  desafiosCompletados: number;
  inicioTardio: boolean;
  completado: boolean;
  estado: number;
  createdAt: string;
  updatedAt: string;
  miembros?: Array<{ id: number; nombre: string }>;
}

export interface CtfIntentoFlag {
  id: number;
  eventoId: number;
  equipoId: number;
  nombreEquipo?: string;
  desafioId: number;
  desafioNombre?: string;
  desafioSlug?: string;
  flagIntentada: string;
  exitoso: boolean;
  ip: string;
  createdAt: string;
}

export interface CtfTeamSession {
  eventoId: number;
  eventoSlug: string;
  equipoId: number;
  nombreEquipo: string;
  codigoEquipo: string;
  participanteNombre: string;
  cedula: string;
}

export interface CtfSolutionsBackupEntry {
  eventoSlug: string;
  eventoAnio: number;
  desafioSlug: string;
  desafioNombre: string;
  tipo: string;
  flag: string;
  flagAlternativa: string;
  flagEsHash: boolean;
  solucionAdmin: string;
}

export interface CtfSolutionsBackupPayload {
  version: number;
  updatedAt: string;
  updatedBy: string;
  entries: CtfSolutionsBackupEntry[];
  legacyDocumentationHtml?: string;
  legacySkillsSummary?: string;
}
