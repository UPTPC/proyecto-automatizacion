// NUEVO: Generador determinista de los 20 ejercicios de IA (1..10 base CSV + 11..20 multiformato/multimodal)
import type { CtfDesafioTipo, CtfValidationMode, CtfValidationRules } from '../../shared/competenciasTypes.js';
import { serializeCsvRows } from '../../shared/csvValidation.js';
import { buildInspectionSheetPngToken, buildMotorNameplatePngToken } from './pngGenerator.js';

export interface SeedAiExerciseSpec {
  slug: string;
  nombre: string;
  descripcion: string;
  tipo: CtfDesafioTipo;
  modoValidacion: CtfValidationMode;
  validationRules: CtfValidationRules;
  flag: string;
  flagAlternativa?: string;
  solucionAdmin: string;
  pistas: string[];
  puntaje: number;
  orden: number;
  inputFilename: string;
  inputCsv: string;
  input2Filename?: string;
  input2Csv?: string;
  expectedFilename: string;
  expectedCsv: string;
}

function createPrng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)]!;
}

function messyCase(rng: () => number, word: string): string {
  const mode = Math.floor(rng() * 4);
  if (mode === 0) return word.toLowerCase();
  if (mode === 1) return word.toUpperCase();
  if (mode === 2) return `  ${word} `;
  return word;
}

function toTitleCase(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

const APELLIDOS = [
  'Perez', 'Gomez', 'Rodriguez', 'Gonzalez', 'Martinez', 'Lopez', 'Hernandez', 'Garcia',
  'Sanchez', 'Ramirez', 'Torres', 'Flores', 'Rivera', 'Diaz', 'Cruz', 'Morales',
  'Reyes', 'Gutierrez', 'Ortiz', 'Chavez', 'Ruiz', 'Alvarez', 'Mendoza', 'Castillo',
  'Vargas', 'Jimenez', 'Moreno', 'Romero', 'Herrera', 'Medina', 'Aguilar', 'Suarez',
];

const NOMBRES_M = [
  'Carlos', 'Luis', 'Jose', 'Miguel', 'Alejandro', 'Rafael', 'Gabriel', 'Daniel',
  'Andres', 'Ricardo', 'Fernando', 'Javier', 'Eduardo', 'Diego', 'Hector', 'Manuel',
  'Victor', 'Oscar', 'Pedro', 'Jorge', 'Jesus', 'Francisco', 'Roberto', 'Alberto',
];

const NOMBRES_F = [
  'Maria', 'Ana', 'Carmen', 'Laura', 'Sofia', 'Valentina', 'Gabriela', 'Daniela',
  'Andrea', 'Paola', 'Carolina', 'Patricia', 'Lucia', 'Elena', 'Mariana', 'Veronica',
  'Natalia', 'Isabel', 'Beatriz', 'Claudia', 'Rosa', 'Yuliana', 'Mariangel', 'Camila',
];

const LETRAS_CEDULA = ['V', 'V', 'V', 'V', 'E', 'J', 'G', 'C'] as const;
const ESTADOS = ['Carabobo', 'Aragua', 'Miranda', 'Lara', 'Zulia', 'Distrito Capital', 'Anzoategui'];
const CALLES = ['Av. Bolivar', 'Calle Comercio', 'Av. Universidad', 'Urb. Prebo', 'Sector Centro', 'Av. Las Ferias'];
const SEDES = ['Valencia', 'Moron', 'Puerto Cabello', 'Guacara'];
const AREAS = ['Torneria', 'Soldadura', 'Calderas', 'Refrigeracion', 'Almacen', 'Mecanizado'];

function generateExercise1(): SeedAiExerciseSpec {
  const rng = createPrng(202601);
  const usedCed = new Set<string>();
  const inputRows: string[][] = [
    ['1er Apellido', '2do Apellido', '1er Nombre', '2do Nombre', 'Letra Cedula', 'Numero Cedula', 'Sexo', 'Estado', 'Direccion', 'Telefono'],
  ];
  const records: Array<{ cedula: string; nombre1: string; apellido1: string; fullName: string }> = [];

  for (let i = 0; i < 1000; i++) {
    const sexo = rng() > 0.45 ? 'M' : 'F';
    const nombreList = sexo === 'M' ? NOMBRES_M : NOMBRES_F;
    const ap1 = pick(rng, APELLIDOS);
    const ap2 = rng() > 0.12 ? pick(rng, APELLIDOS) : '';
    const nom1 = pick(rng, nombreList);
    const nom2 = rng() > 0.2 ? pick(rng, nombreList) : '';
    const letra = pick(rng, LETRAS_CEDULA);

    let num = '';
    let cedulaFull = '';
    do {
      num = String(5000000 + Math.floor(rng() * 27000000));
      cedulaFull = `${letra}-${num}`;
    } while (usedCed.has(cedulaFull));
    usedCed.add(cedulaFull);

    const estado = pick(rng, ESTADOS);
    const dir = `${pick(rng, CALLES)} Casa #${10 + (i % 180)}`;
    const tel = `041${(i % 6) + 2}-${1000000 + ((i * 7919) % 8999999)}`;

    inputRows.push([
      messyCase(rng, ap1),
      ap2 ? messyCase(rng, ap2) : '',
      messyCase(rng, nom1),
      nom2 ? messyCase(rng, nom2) : '',
      rng() > 0.3 ? letra : letra.toLowerCase(),
      ` ${num} `,
      sexo,
      estado,
      dir,
      tel,
    ]);

    const fullName = [ap1, ap2, nom1, nom2].filter(Boolean).map(toTitleCase).join(' ');
    records.push({ cedula: cedulaFull, nombre1: nom1.toLowerCase(), apellido1: ap1.toLowerCase(), fullName });
  }

  records.sort(
    (a, b) =>
      a.nombre1.localeCompare(b.nombre1, 'en') ||
      a.apellido1.localeCompare(b.apellido1, 'en') ||
      a.cedula.localeCompare(b.cedula, 'en')
  );

  const expectedRows: string[][] = [
    ['Cedula', 'Nombre Completo'],
    ...records.map((r) => [r.cedula, r.fullName]),
  ];

  return {
    slug: 'ia_01_padron_cedulas',
    nombre: '1. Padrón de Cédulas y Orden Alfabético (1,000 filas)',
    descripcion:
      'Descarga el archivo nomina_personal_1000.csv (10 columnas). Usa IA para generar un CSV de exactamente 2 columnas: (1) Cédula unificada en formato LETRA-NUMERO (ej. V-18452310) y (2) Nombre completo en orden "1er Apellido 2do Apellido 1er Nombre 2do Nombre" sin espacios dobles, organizado alfabéticamente A-Z por el 1er Nombre (desempate por 1er Apellido y Cédula).',
    tipo: 'formato_ia',
    modoValidacion: 'dataset_csv',
    validationRules: {
      acceptSemicolon: true,
      hasHeader: 'auto',
      caseSensitive: false,
      ignoreAccents: true,
      trimAndCollapseSpaces: true,
      strictOrder: true,
    },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin:
      'Combinar Letra Cedula + "-" + Numero Cedula (en mayúsculas), concatenar 1er Apellido + 2do Apellido + 1er Nombre + 2do Nombre eliminando espacios sobrantes y ordenar por 1er Nombre A-Z (luego 1er Apellido y Cedula).',
    pistas: [
      'Pide a tu IA: "Lee este CSV de 10 columnas, ignora Sexo/Estado/Dirección/Teléfono, une Letra Cedula y Numero Cedula con un guion (ej. V-12345678), construye el nombre como 1er Apellido 2do Apellido 1er Nombre 2do Nombre sin dobles espacios, y ordénalo por 1er Nombre A-Z (desempate 1er Apellido y Cédula). Devuelve solo 2 columnas CSV".',
      'Verifica que algunos registros no tienen 2do Nombre o 2do Apellido y no queden dobles espacios.',
    ],
    puntaje: 1,
    orden: 1,
    inputFilename: 'nomina_personal_1000.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: 'padron_personal_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise2(): SeedAiExerciseSpec {
  const rng = createPrng(202602);
  const ops = ['412', '414', '424', '416', '426'];
  const domains = ['uptpc.edu.ve', 'planta.ve', 'correo.com'];
  const inputRows: string[][] = [['ID_Registro', 'Nombre_Completo', 'Telefono_Raw', 'Correo_Raw', 'Area', 'Turno']];
  const expectedRows: string[][] = [['ID_Registro', 'Telefono_Normalizado', 'Correo_Limpio']];

  for (let i = 1; i <= 1000; i++) {
    const id = `REG-${String(i).padStart(4, '0')}`;
    const nom = pick(rng, NOMBRES_M);
    const ap = pick(rng, APELLIDOS);
    const op = pick(rng, ops);
    const mid = String(100 + Math.floor(rng() * 899));
    const end = String(1000 + Math.floor(rng() * 8999));
    const cleanPhone = `0${op}-${mid}${end}`;

    const phoneNoise = [
      `+58 ${op} ${mid}.${end}`,
      `(0${op}) ${mid}-${end}`,
      `0${op}${mid}${end}`,
      `${op} ${mid} ${end}`,
    ][i % 4]!;

    const dom = pick(rng, domains);
    const cleanEmail = `${nom.toLowerCase()}.${ap.toLowerCase()}${i}@${dom}`;
    const noisyEmail = `  ${nom.toUpperCase()}.${ap}${i}@${dom.toUpperCase()} `;

    inputRows.push([id, `${nom} ${ap}`, phoneNoise, noisyEmail, pick(rng, AREAS), i % 2 === 0 ? 'Diurno' : 'Nocturno']);
    expectedRows.push([id, cleanPhone, cleanEmail]);
  }

  return {
    slug: 'ia_02_limpieza_contactos',
    nombre: '2. Limpieza de Teléfonos Nacionales y Correos (1,000 filas)',
    descripcion:
      'Normaliza el directorio sucio a exactamente 3 columnas (ID_Registro, Telefono_Normalizado, Correo_Limpio): todos los teléfonos deben quedar en formato 04XX-XXXXXXX (11 dígitos con guion tras el prefijo 0412/0414/0424/0416/0426) y todos los correos en minúsculas sin espacios, manteniendo el orden por ID_Registro.',
    tipo: 'limpieza_datos',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: 'Extraer los últimos 10 dígitos de cada teléfono, anteponer 0, insertar guion tras 4 dígitos (04XX-XXXXXXX) y pasar correo a trim+lowercase.',
    pistas: ['Los teléfonos vienen con +58, paréntesis, puntos o sin el 0 inicial: pide a la IA normalizar todos a 04XX-XXXXXXX.'],
    puntaje: 1,
    orden: 2,
    inputFilename: 'directorio_sucio_1000.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: 'directorio_limpio_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise3(): SeedAiExerciseSpec {
  const rng = createPrng(202603);
  const mesesAbr = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const inputRows: string[][] = [['Ticket_ID', 'Fecha_Mixta', 'Area', 'Sede', 'Prioridad']];
  const parsed: Array<{ id: string; iso: string }> = [];

  for (let i = 1; i <= 1000; i++) {
    const id = `DOC-${String(i).padStart(4, '0')}`;
    const year = 2024 + Math.floor(rng() * 3);
    const month = 1 + Math.floor(rng() * 12);
    // Days 13..28 avoid DD/MM vs MM/DD ambiguity completely
    const day = 13 + Math.floor(rng() * 16);
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const iso = `${year}-${mm}-${dd}`;
    const mesNombre = mesesAbr[month - 1]!;

    const mixedDate = [
      `${dd}/${mm}/${year}`,
      `${year}.${mm}.${dd}`,
      `${dd}-${mesNombre}-${year}`,
      `${dd} ${mesNombre} ${year}`,
    ][i % 4]!;

    inputRows.push([id, mixedDate, pick(rng, AREAS), pick(rng, SEDES), i % 3 === 0 ? 'Alta' : 'Normal']);
    parsed.push({ id, iso });
  }

  parsed.sort((a, b) => a.iso.localeCompare(b.iso) || a.id.localeCompare(b.id));
  const expectedRows: string[][] = [['Ticket_ID', 'Fecha_ISO'], ...parsed.map((p) => [p.id, p.iso])];

  return {
    slug: 'ia_03_fechas_iso',
    nombre: '3. Estandarización Cronológica a Formato ISO (1,000 filas)',
    descripcion:
      'Convierte todas las fechas en formatos mixtos (DD/MM/YYYY, YYYY.MM.DD, DD-Mes-YYYY) al formato estándar YYYY-MM-DD en un CSV de 2 columnas (Ticket_ID, Fecha_ISO), ordenado cronológicamente de la más antigua a la más reciente (desempate por Ticket_ID).',
    tipo: 'limpieza_datos',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: 'Parsear los 4 formatos de fecha al estándar YYYY-MM-DD y ordenar ascendente por Fecha_ISO y Ticket_ID.',
    pistas: ['Ten cuidado con meses abreviados en español (Ene, Abr, Ago, Dic) al convertir a YYYY-MM-DD.'],
    puntaje: 1,
    orden: 3,
    inputFilename: 'bitacora_fechas_1000.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: 'fechas_iso_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise4(): SeedAiExerciseSpec {
  const rng = createPrng(202604);
  const tiposSociedad = ['SERVICIOS', 'SUMINISTROS', 'TECNICA', 'TALLER', 'EQUIPOS', 'INDUSTRIAL'];
  const bases: Array<{ rif: string; razon: string }> = [];
  const inputRows: string[][] = [['RIF_Codigo', 'Razon_Social', 'Ciudad', 'Telefono', 'Fecha_Alta', 'Contacto']];

  for (let i = 1; i <= 820; i++) {
    const rif = `J-${30000000 + i * 37}-${i % 9}`;
    const razon = `${pick(rng, tiposSociedad)} ${pick(rng, APELLIDOS).toUpperCase()} ${i} C.A.`;
    bases.push({ rif, razon });
    const month = 1 + (i % 12);
    const day = 10 + (i % 18);
    inputRows.push([
      rif,
      i % 3 === 0 ? ` ${razon.toLowerCase()} ` : razon,
      pick(rng, SEDES),
      `0241-${3000000 + i}`,
      `2025-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      `${pick(rng, NOMBRES_M)} ${pick(rng, APELLIDOS)}`,
    ]);
  }

  // Add 180 newer duplicate records for the first 180 RIFs (total = 1000 input rows)
  const expectedMap = new Map<string, { razon: string; date: string }>();
  for (let idx = 0; idx < bases.length; idx++) {
    const b = bases[idx]!;
    const month = 1 + ((idx + 1) % 12);
    const day = 10 + ((idx + 1) % 18);
    expectedMap.set(b.rif, {
      razon: b.razon,
      date: `2025-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    });
  }
  for (let d = 0; d < 180; d++) {
    const target = bases[d]!;
    const newerName = `${target.razon} ACTUALIZADO`;
    const newerDate = `2026-0${1 + (d % 9)}-${10 + (d % 15)}`;
    inputRows.push([
      ` ${target.rif} `,
      newerName,
      pick(rng, SEDES),
      `0241-${4000000 + d}`,
      newerDate,
      `${pick(rng, NOMBRES_F)} ${pick(rng, APELLIDOS)}`,
    ]);
    expectedMap.set(target.rif, { razon: newerName, date: newerDate });
  }

  const sorted = Array.from(expectedMap.entries()).sort((a, b) => a[0].localeCompare(b[0], 'en'));
  const expectedRows: string[][] = [['RIF_Codigo', 'Razon_Social'], ...sorted.map(([rif, v]) => [rif, v.razon])];

  return {
    slug: 'ia_04_deduplicacion_rif',
    nombre: '4. Deduplicación de Proveedores por Fecha Más Reciente (1,000 → 820)',
    descripcion:
      'El archivo contiene 1,000 filas con proveedores repetidos por RIF_Codigo. Elimina los duplicados conservando únicamente 1 registro por cada RIF_Codigo (el que tenga la Fecha_Alta más reciente), y entrega 2 columnas (RIF_Codigo, Razon_Social) limpias sin espacios extras y ordenadas A-Z por RIF_Codigo.',
    tipo: 'limpieza_datos',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: 'Ordenar por Fecha_Alta descendente antes de deduplicar por RIF_Codigo (limpiando espacios), luego ordenar A-Z por RIF_Codigo.',
    pistas: ['Asegúrate de conservar la razón social correspondiente a la fecha de actualización más reciente (2026 sobre 2025).'],
    puntaje: 1,
    orden: 4,
    inputFilename: 'proveedores_duplicados_1000.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: 'proveedores_unicos_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise5(): SeedAiExerciseSpec {
  const rng = createPrng(202605);
  const categorias = ['Mantenimiento', 'Compras', 'Seguridad', 'RRHH'];
  const estados = ['PENDIENTE', 'pendiente', 'En Proceso', 'Cerrado', 'Anulado'];
  const prioridades = ['ALTA', 'alta', 'Media', 'Baja'];
  const inputRows: string[][] = [['Codigo_Solicitud', 'Categoria', 'Estado', 'Prioridad', 'Sede', 'Responsable', 'Detalle']];
  const expectedRows: string[][] = [['Codigo_Solicitud', 'Sede', 'Responsable']];

  for (let i = 1; i <= 1000; i++) {
    const cod = `SOL-${String(i).padStart(4, '0')}`;
    const cat = pick(rng, categorias);
    const est = pick(rng, estados);
    const prio = pick(rng, prioridades);
    const sede = pick(rng, SEDES);
    const resp = `${pick(rng, NOMBRES_M)} ${pick(rng, APELLIDOS)}`;
    const catInput = i % 5 === 0 ? cat.toUpperCase() : cat;
    inputRows.push([cod, catInput, est, prio, sede, ` ${resp} `, `Requerimiento operativo #${i}`]);

    if (
      cat.toLowerCase() === 'mantenimiento' &&
      est.toLowerCase() === 'pendiente' &&
      prio.toLowerCase() === 'alta'
    ) {
      expectedRows.push([cod, sede, resp]);
    }
  }

  return {
    slug: 'ia_05_filtrado_multicriterio',
    nombre: '5. Filtrado Multicriterio de Solicitudes Críticas (1,000 filas)',
    descripcion:
      'Filtra del listado general únicamente las filas donde Categoria sea "Mantenimiento", Estado sea "Pendiente" y Prioridad sea "ALTA" (ignorando mayúsculas/minúsculas). Entrega 3 columnas (Codigo_Solicitud, Sede, Responsable) ordenadas ascendentemente por Codigo_Solicitud.',
    tipo: 'datos_ia',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: `Filtro normalizado (Categoria=mantenimiento && Estado=pendiente && Prioridad=alta): ${expectedRows.length - 1} filas.`,
    pistas: ['Tanto Categoria como Estado y Prioridad mezclan mayúsculas y minúsculas en el archivo original.'],
    puntaje: 1,
    orden: 5,
    inputFilename: 'solicitudes_planta_1000.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: 'solicitudes_filtradas_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise6(): SeedAiExerciseSpec {
  const rng = createPrng(202606);
  const items = ['Tornillo Hexagonal M10', 'Valvula Compuerta 2in', 'Correa Dentada HTD', 'Sello Mecanico 25mm', 'Filtro Hidraulico', 'Lubricante SAE 40'];
  const inputRows: string[][] = [['Item_Num', 'Cadena_Compuesta', 'Proveedor', 'Actualizado']];
  const expectedRows: string[][] = [['Item_Num', 'Codigo', 'Descripcion', 'Estante']];

  for (let i = 1; i <= 1000; i++) {
    const id = `ITM-${String(i).padStart(4, '0')}`;
    const cod = `REP-${String(1000 + i)}`;
    const desc = `${pick(rng, items)} Serie-${10 + (i % 50)}`;
    const estante = `${String.fromCharCode(65 + (i % 6))}-${String(1 + (i % 24)).padStart(2, '0')}`;
    const compuesto = `[COD:${cod}] | ${desc} | Estante:${estante} | Cant:${10 + (i % 90)}`;
    inputRows.push([id, compuesto, `PROV-${1 + (i % 20)}`, '2026-05-01']);
    expectedRows.push([id, cod, desc, estante]);
  }

  return {
    slug: 'ia_06_separacion_columnas',
    nombre: '6. Extracción de Campos de Texto Semi-Estructurado (1,000 filas)',
    descripcion:
      'La columna Cadena_Compuesta agrupa 4 datos separados por "|" (ej. "[COD:REP-1001] | Tornillo Hexagonal M10 | Estante:B-04 | Cant:12"). Separa y limpia los campos para entregar 4 columnas exactas (Item_Num, Codigo, Descripcion, Estante) sin prefijos ni corchetes, en orden por Item_Num.',
    tipo: 'formato_ia',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: 'Extraer tokens de Cadena_Compuesta eliminando [COD: ], Estante: y la parte Cant:.',
    pistas: ['Indica a la IA que quite "[COD:" / "]" y "Estante:" para dejar solo el valor limpio en cada columna.'],
    puntaje: 1,
    orden: 6,
    inputFilename: 'etiquetas_almacen_1000.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: 'etiquetas_separadas_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise7(): SeedAiExerciseSpec {
  const rng = createPrng(202607);
  const catalog: Record<string, { label: string; variants: string[] }> = {
    'E-01': { label: 'Electrico', variants: ['E-01', 'e-01', 'E01', 'E - 01'] },
    'M-02': { label: 'Mecanico', variants: ['M-02', 'm-02', 'M02', 'm 02'] },
    'H-03': { label: 'Hidraulico', variants: ['H-03', 'h-03', 'H03', 'H - 03'] },
    'N-04': { label: 'Neumatico', variants: ['N-04', 'n-04', 'N04', 'n 04'] },
    'S-05': { label: 'Seguridad Industrial', variants: ['S-05', 's-05', 'S05', 'S - 05'] },
    'L-06': { label: 'Lubricacion y Fluidos', variants: ['L-06', 'l-06', 'L06', 'L 06'] },
  };
  const keys = Object.keys(catalog);
  const inputRows: string[][] = [['Movimiento_ID', 'Codigo_Sucio', 'Responsable', 'Fecha', 'Nota']];
  const expectedRows: string[][] = [['Movimiento_ID', 'Categoria_Oficial']];

  for (let i = 1; i <= 1000; i++) {
    const id = `MOV-${String(i).padStart(4, '0')}`;
    const k = pick(rng, keys);
    const entry = catalog[k]!;
    inputRows.push([
      id,
      pick(rng, entry.variants),
      `${pick(rng, NOMBRES_F)} ${pick(rng, APELLIDOS)}`,
      `2026-04-${String(10 + (i % 18)).padStart(2, '0')}`,
      `Registro #${i}`,
    ]);
    expectedRows.push([id, entry.label]);
  }

  return {
    slug: 'ia_07_homologacion_codigos',
    nombre: '7. Cruce y Homologación de Códigos a Categoría Oficial (1,000 filas)',
    descripcion:
      'Traduce Codigo_Sucio usando la tabla maestra: E-01=Electrico, M-02=Mecanico, H-03=Hidraulico, N-04=Neumatico, S-05=Seguridad Industrial, L-06=Lubricacion y Fluidos (en el archivo vienen sucios como "e01", "M - 02", etc.). Entrega 2 columnas (Movimiento_ID, Categoria_Oficial) ordenadas por Movimiento_ID.',
    tipo: 'cruce_datos',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: 'Normalizar el código quitando guiones/espacios y mapear contra los 6 códigos maestros.',
    pistas: ['Primero limpia espacios/guiones de Codigo_Sucio para homologar E01 -> E-01 -> Electrico.'],
    puntaje: 1,
    orden: 7,
    inputFilename: 'movimientos_codigos_1000.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: 'movimientos_homologados_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise8(): SeedAiExerciseSpec {
  const rng = createPrng(202608);
  const zonas = ['Zona Centro', 'Zona Este', 'Zona Norte', 'Zona Sur'];
  const turnos = ['Manana', 'Noche', 'Tarde'];
  const noisyTurnos: Record<string, string[]> = {
    Manana: ['Mañana', 'MAÑANA', 'manana', ' Mañana '],
    Tarde: ['Tarde', 'TARDE', 'tarde', ' tarde '],
    Noche: ['Noche', 'NOCHE', 'noche', ' noche '],
  };

  const counts = new Map<string, number>();
  const inputRows: string[][] = [['ID_Registro', 'Zona', 'Turno', 'Area', 'Reportado_Por']];

  for (let i = 1; i <= 1000; i++) {
    const z = pick(rng, zonas);
    const t = pick(rng, turnos);
    const zNoisy = i % 3 === 0 ? z.toUpperCase() : i % 4 === 0 ? ` ${z.toLowerCase()} ` : z;
    const tNoisy = pick(rng, noisyTurnos[t]!);
    inputRows.push([`INC-${String(i).padStart(4, '0')}`, zNoisy, tNoisy, pick(rng, AREAS), pick(rng, APELLIDOS)]);
    const k = `${z}:::${t}`;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }

  const summaryRows: string[][] = [['Zona', 'Turno', 'Total_Registros']];
  for (const z of zonas.slice().sort()) {
    for (const t of turnos.slice().sort()) {
      const displayTurno = t === 'Manana' ? 'Mañana' : t;
      summaryRows.push([z, displayTurno, String(counts.get(`${z}:::${t}`) ?? 0)]);
    }
  }

  return {
    slug: 'ia_08_tabla_resumen_conteo',
    nombre: '8. Agrupación y Conteo por Zona y Turno (1,000 → 12 filas)',
    descripcion:
      'Limpia diferencias de mayúsculas, espacios y acentos en Zona y Turno, agrupa las 1,000 filas contando cuántos registros hay por cada par (Zona, Turno) y entrega un resumen de 3 columnas (Zona, Turno, Total_Registros) ordenado alfabéticamente por Zona y Turno.',
    tipo: 'datos_ia',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: 'Agrupar normalizando Zona + Turno tras trim/tildes: genera 12 filas resumen ordenadas A-Z.',
    pistas: ['Con ignoreAccents activo se valida tanto "Mañana" como "Manana", pero el orden alfabético sigue el estándar A-Z (Mañana, Noche, Tarde).'],
    puntaje: 1,
    orden: 8,
    inputFilename: 'incidentes_turnos_1000.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: 'resumen_sede_turno_esperado.csv',
    expectedCsv: serializeCsvRows(summaryRows),
  };
}

function generateExercise9(): SeedAiExerciseSpec {
  const rng = createPrng(202609);
  const targetIdx = 743;
  const targetId = `ALT-${String(targetIdx).padStart(4, '0')}`;
  const inputRows: string[][] = [['Alerta_ID', 'Sede', 'Area', 'Nivel', 'Responsable', 'Detalle']];

  for (let i = 1; i <= 1000; i++) {
    const id = `ALT-${String(i).padStart(4, '0')}`;
    const isTarget = i === targetIdx;
    const nivel = isTarget ? 'CRITICO_SIN_ATENDER' : pick(rng, ['NORMAL', 'BAJO', 'MEDIO', 'ATENDIDO']);
    const area = isTarget ? 'Calderas' : pick(rng, AREAS);
    inputRows.push([id, pick(rng, SEDES), area, nivel, `${pick(rng, NOMBRES_M)} ${pick(rng, APELLIDOS)}`, `Evento de bitácora ${i}`]);
  }

  return {
    slug: 'ia_09_auditoria_anomalia',
    nombre: '9. Detección de Anomalía Única en Bitácora (Respuesta Corta)',
    descripcion:
      'Descarga registro_alertas_1000.csv y pídele a tu IA analizar las 1,000 filas para hallar el único código Alerta_ID cuyo Nivel sea exactamente "CRITICO_SIN_ATENDER". Escribe ese Alerta_ID como respuesta directa.',
    tipo: 'datos_ia',
    modoValidacion: 'respuesta_corta',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true, numericTolerance: 0 },
    flag: targetId,
    flagAlternativa: String(targetIdx),
    solucionAdmin: `Solo una fila tiene Nivel = CRITICO_SIN_ATENDER: ${targetId}.`,
    pistas: ['Pregunta a tu IA: "Busca en el archivo la única fila donde la columna Nivel es CRITICO_SIN_ATENDER e indícame el Alerta_ID".'],
    puntaje: 1,
    orden: 9,
    inputFilename: 'registro_alertas_1000.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: '',
    expectedCsv: '',
  };
}

function generateExercise10(): SeedAiExerciseSpec {
  const rng = createPrng(202610);
  // Build 40 distinct employees and assign strictly unique completed counts in 2026 to guarantee unique Top 15 ranking
  const staff = Array.from({ length: 40 }, (_, idx) => {
    const letra = idx % 7 === 0 ? 'E' : 'V';
    const num = String(14000000 + idx * 31337);
    const nombre = `${APELLIDOS[idx % APELLIDOS.length]} ${NOMBRES_M[idx % NOMBRES_M.length]}`;
    return { letra, num, cedula: `${letra}-${num}`, nombre, idx };
  });

  // Top 15 will be staff indices 0..14 with strictly descending completed counts (35 down to 21)
  const recordsToPush: string[][] = [];
  let actSeq = 1;
  for (let i = 0; i < 40; i++) {
    const person = staff[i]!;
    const completed2026 = i < 15 ? 35 - i : 1 + (i % 14);
    for (let c = 0; c < completed2026; c++) {
      recordsToPush.push([
        `ACT-${String(actSeq++).padStart(4, '0')}`,
        person.letra,
        person.num,
        i % 3 === 0 ? ` ${person.nombre.toUpperCase()} ` : person.nombre,
        c % 2 === 0 ? 'COMPLETADA' : 'completada',
        '2026',
        'Cierre conforme',
      ]);
    }
  }
  // Fill remainder up to 1000 rows with 2025 or non-COMPLETADA noise
  while (recordsToPush.length < 1000) {
    const person = pick(rng, staff);
    const status = pick(rng, ['En Espera', 'Cancelada', 'COMPLETADA']);
    const year = status === 'COMPLETADA' ? '2025' : pick(rng, ['2025', '2026']);
    recordsToPush.push([
      `ACT-${String(actSeq++).padStart(4, '0')}`,
      person.letra,
      person.num,
      person.nombre,
      status,
      year,
      'Registro excluible',
    ]);
  }
  // Deterministic shuffle of input rows
  for (let i = recordsToPush.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [recordsToPush[i], recordsToPush[j]] = [recordsToPush[j]!, recordsToPush[i]!];
  }

  const inputRows: string[][] = [
    ['Actividad_ID', 'Cedula_Letra', 'Cedula_Numero', 'Nombre_Responsable', 'Estado', 'Anio', 'Observacion'],
    ...recordsToPush,
  ];
  const expectedRows: string[][] = [
    ['Cedula', 'Responsable', 'Actividades_Completadas'],
    ...staff.slice(0, 15).map((p, idx) => [p.cedula, p.nombre, String(35 - idx)]),
  ];

  return {
    slug: 'ia_10_top15_consolidado',
    nombre: '10. Gran Reto Final: Consolidado Top 15 Completadas 2026 (1,000 → 15)',
    descripcion:
      'Del historial de 1,000 registros: (1) filtra únicamente Estado = COMPLETADA y Anio = 2026, (2) unifica Cédula en formato LETRA-NUMERO y limpia espacios/mayúsculas de Responsable, (3) cuenta cuántas actividades completó cada persona y entrega SOLO las 15 personas con más actividades completadas (mayor a menor) en 3 columnas: (Cedula, Responsable, Actividades_Completadas).',
    tipo: 'cruce_datos',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: 'Filtrar Estado==completada && Anio==2026, agrupar por Cedula normalizada, contar y tomar TOP 15 descendente.',
    pistas: ['Excluye las filas del año 2025 y las que digan "En Espera" o "Cancelada" antes de agrupar y quedarte solo con el Top 15.'],
    puntaje: 1,
    orden: 10,
    inputFilename: 'historial_actividades_1000.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: 'top15_completadas_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise11(): SeedAiExerciseSpec {
  const rng = createPrng(202611);
  const items = [
    'Rodamiento Rigido Bola', 'Sello Mecanico Carburo', 'Correa Trapezoidal B',
    'Valvula Retencion Bronce', 'Filtro Hidraulico 10um', 'Empaque Brida Grafito',
  ];
  const catRows: string[][] = [['Codigo_Repuesto', 'Descripcion', 'Stock_Inicial', 'Stock_Minimo']];
  const stockMap = new Map<string, { min: number; stock: number }>();

  for (let i = 1; i <= 200; i++) {
    const code = `REP-${String(i).padStart(3, '0')}`;
    const desc = `${pick(rng, items)} Mod-${i}`;
    const stockIni = 25 + Math.floor(rng() * 35);
    const min = 18 + Math.floor(rng() * 20);
    catRows.push([code, desc, String(stockIni), String(min)]);
    stockMap.set(code, { min, stock: stockIni });
  }

  const movRows: string[][] = [['Mov_ID', 'Codigo_Repuesto', 'Tipo', 'Cantidad', 'Fecha']];
  for (let m = 1; m <= 1000; m++) {
    const idx = 1 + ((m * 17) % 200);
    const code = `REP-${String(idx).padStart(3, '0')}`;
    const entry = stockMap.get(code)!;
    // Alternate ENTRADA and bounded SALIDA so stock stays >= 0
    const isSalida = m % 2 === 0 && entry.stock >= 6;
    const qty = isSalida ? 1 + Math.floor(rng() * 5) : 1 + Math.floor(rng() * 4);
    if (isSalida) entry.stock -= qty;
    else entry.stock += qty;
    movRows.push([
      `MOV-${String(m).padStart(4, '0')}`,
      code,
      isSalida ? 'SALIDA' : 'ENTRADA',
      String(qty),
      `2026-${String(1 + (m % 6)).padStart(2, '0')}-${String(10 + (m % 18)).padStart(2, '0')}`,
    ]);
  }

  const expectedRows: string[][] = [['Codigo_Repuesto', 'Stock_Final', 'Faltante_Para_Minimo']];
  for (const code of Array.from(stockMap.keys()).sort()) {
    const info = stockMap.get(code)!;
    if (info.stock < info.min) {
      expectedRows.push([code, String(info.stock), String(info.min - info.stock)]);
    }
  }

  return {
    slug: 'ia_11_cruce_inventario',
    nombre: '11. Cruce de Dos Archivos: Alerta de Stock Mínimo (2 archivos)',
    descripcion:
      'Descarga catalogo_stock_minimo.csv y movimientos_almacen_1000.csv. Cruza ambos archivos calculando Stock_Final = Stock_Inicial + ENTRADAS - SALIDAS para cada repuesto. Entrega en CSV de 3 columnas (Codigo_Repuesto, Stock_Final, Faltante_Para_Minimo) ÚNICAMENTE los repuestos donde Stock_Final < Stock_Minimo, ordenados A-Z por Codigo_Repuesto.',
    tipo: 'cruce_datos',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: `Cruzar 200 ítems vs 1,000 movimientos: ${expectedRows.length - 1} repuestos bajo mínimo.`,
    pistas: ['Entrega ambos CSV a la IA aclarando que sume las ENTRADA, reste las SALIDA al Stock_Inicial y filtre solo Stock_Final < Stock_Minimo.'],
    puntaje: 1,
    orden: 11,
    inputFilename: 'catalogo_stock_minimo.csv',
    inputCsv: serializeCsvRows(catRows),
    input2Filename: 'movimientos_almacen_1000.csv',
    input2Csv: serializeCsvRows(movRows),
    expectedFilename: 'stock_bajo_minimo_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise12(): SeedAiExerciseSpec {
  const rng = createPrng(202612);
  const areasList = ['Calderas', 'Compresion', 'Bombas', 'Torneria'];
  const marcas = ['SIEMENS', 'ABB', 'WEG', 'FLOWSERVE', 'ATLAS COPCO', 'SKF'];
  const nombresEq = ['Bomba Centrifuga', 'Compresor Tornillo', 'Ventilador Inducido', 'Torno Paralelo', 'Intercambiador'];

  const jsonObj = {
    planta: 'UPTPC Industrial',
    exportado: '2026-06-01',
    areas: areasList.map((area) => ({
      nombre_area: area,
      equipos: Array.from({ length: 35 }, (_, k) => {
        const tag = `${area.slice(0, 3).toUpperCase()}-${String(101 + k)}`;
        const nombre = `${pick(rng, nombresEq)} ${k + 1}`;
        const fabricante = rng() > 0.15 ? pick(rng, marcas) : null;
        const critico = k % 4 === 0;
        return { tag, nombre, fabricante, anio: 2015 + (k % 10), critico };
      }),
    })),
  };

  const criticalFlat: Array<{ area: string; tag: string; nombre: string; fab: string }> = [];
  for (const ar of jsonObj.areas) {
    for (const eq of ar.equipos) {
      if (eq.critico) {
        criticalFlat.push({
          area: ar.nombre_area,
          tag: eq.tag,
          nombre: eq.nombre,
          fab: eq.fabricante || 'SIN DATO',
        });
      }
    }
  }
  criticalFlat.sort((a, b) => a.tag.localeCompare(b.tag, 'en'));

  const expectedRows: string[][] = [
    ['Area', 'Tag_Equipo', 'Nombre_Equipo', 'Fabricante'],
    ...criticalFlat.map((r) => [r.area, r.tag, r.nombre, r.fab]),
  ];

  return {
    slug: 'ia_12_json_anidado_csv',
    nombre: '12. Conversión de JSON Anidado a Tabla CSV Plana',
    descripcion:
      'Convierte el archivo sistema_anterior_activos.json (estructura jerárquica áreas → equipos) en una tabla CSV plana de 4 columnas (Area, Tag_Equipo, Nombre_Equipo, Fabricante), incluyendo ÚNICAMENTE equipos con critico = true (si fabricante es null usa "SIN DATO"), ordenados alfabéticamente por Tag_Equipo.',
    tipo: 'formato_ia',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: `Aplanar equipos critico=true del JSON: ${criticalFlat.length} filas.`,
    pistas: ['Pide a la IA filtrar critico === true dentro de cada área y reemplazar valores null de fabricante por "SIN DATO".'],
    puntaje: 1,
    orden: 12,
    inputFilename: 'sistema_anterior_activos.json',
    inputCsv: JSON.stringify(jsonObj, null, 2),
    expectedFilename: 'activos_criticos_json_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise13(): SeedAiExerciseSpec {
  return {
    slug: 'ia_13_vision_placa_motor',
    nombre: '13. Visión IA: Lectura de Placa de Motor Eléctrico (Imagen PNG)',
    descripcion:
      'Descarga o observa la imagen placa_motor_m204.png y pídele a una IA multimodal (con visión) extraer los datos de la placa. Responde únicamente en el formato exacto POTENCIA-RPM-ROD_DELANTERO (sin espacios, ej. 15HP-1450-6205).',
    tipo: 'multimodal_ia',
    modoValidacion: 'respuesta_corta',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true, numericTolerance: 0 },
    flag: '25HP-1765-6309-2Z',
    flagAlternativa: '25 HP-1765-6309-2Z',
    solucionAdmin: 'Lectura de placa PNG: POTENCIA=25 HP, RPM=1765, ROD. DEL=6309-2Z -> 25HP-1765-6309-2Z.',
    pistas: ['Sube la imagen placa_motor_m204.png a ChatGPT o Gemini y pregunta por Potencia (HP), RPM y Rodamiento Delantero (ROD. DEL).'],
    puntaje: 1,
    orden: 13,
    inputFilename: 'placa_motor_m204.png',
    inputCsv: buildMotorNameplatePngToken(),
    expectedFilename: '',
    expectedCsv: '',
  };
}

function generateExercise14(): SeedAiExerciseSpec {
  const sheetRows = [
    { tag: 'BOM-01', temp: '54', vib: '1.8', estado: 'NORMAL' as const },
    { tag: 'BOM-02', temp: '96', vib: '7.4', estado: 'FUERA DE RANGO' as const },
    { tag: 'BOM-05', temp: '58', vib: '2.1', estado: 'NORMAL' as const },
    { tag: 'CAL-03', temp: '61', vib: '1.4', estado: 'NORMAL' as const },
    { tag: 'CAL-07', temp: '112', vib: '6.9', estado: 'FUERA DE RANGO' as const },
    { tag: 'CMP-01', temp: '65', vib: '2.3', estado: 'NORMAL' as const },
    { tag: 'CMP-04', temp: '98', vib: '8.2', estado: 'FUERA DE RANGO' as const },
    { tag: 'CMP-09', temp: '62', vib: '2.0', estado: 'NORMAL' as const },
    { tag: 'EXT-02', temp: '49', vib: '1.2', estado: 'NORMAL' as const },
    { tag: 'RED-06', temp: '71', vib: '2.8', estado: 'NORMAL' as const },
    { tag: 'TUR-03', temp: '68', vib: '1.9', estado: 'NORMAL' as const },
    { tag: 'TUR-11', temp: '105', vib: '9.1', estado: 'FUERA DE RANGO' as const },
    { tag: 'VEN-04', temp: '45', vib: '1.5', estado: 'NORMAL' as const },
    { tag: 'VEN-15', temp: '91', vib: '6.5', estado: 'FUERA DE RANGO' as const },
  ];

  const outRows = sheetRows
    .filter((r) => r.estado === 'FUERA DE RANGO')
    .sort((a, b) => a.tag.localeCompare(b.tag, 'en'))
    .map((r) => [r.tag, r.temp, r.estado]);

  return {
    slug: 'ia_14_vision_tabla_inspeccion',
    nombre: '14. Visión / OCR: Digitalizar Hoja Escaneada de Inspección (PNG → CSV)',
    descripcion:
      'Sube la imagen hoja_inspeccion_escaneada.png a tu IA con visión para transcribir la tabla impresa sin hacerlo a mano. Entrega un CSV de 3 columnas (TAG_EQUIPO, TEMP_C, ESTADO) con SOLO los equipos cuyo ESTADO sea "FUERA DE RANGO", ordenados A-Z por TAG_EQUIPO.',
    tipo: 'multimodal_ia',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: '5 equipos FUERA DE RANGO en hoja PNG: BOM-02 (96), CAL-07 (112), CMP-04 (98), TUR-11 (105), VEN-15 (91).',
    pistas: ['Pide a la IA: "Extrae de esta imagen únicamente las filas cuyo ESTADO sea FUERA DE RANGO en formato CSV con columnas TAG_EQUIPO,TEMP_C,ESTADO ordenadas por TAG_EQUIPO".'],
    puntaje: 1,
    orden: 14,
    inputFilename: 'hoja_inspeccion_escaneada.png',
    inputCsv: buildInspectionSheetPngToken(sheetRows),
    expectedFilename: 'equipos_fuera_rango_esperado.csv',
    expectedCsv: serializeCsvRows([['TAG_EQUIPO', 'TEMP_C', 'ESTADO'], ...outRows]),
  };
}

function generateExercise15(): SeedAiExerciseSpec {
  const rng = createPrng(202615);
  const fallas = [
    'Fuga de Sello Mecanico', 'Alta Temperatura en Cojinete', 'Falla de Arranque Electrico',
    'Desalineacion de Acoplamiento', 'Vibracion Excesiva', 'Rotura de Correa',
  ];
  const otrosEstados = ['OPERATIVO', 'NORMALIZADO', 'EN OBSERVACION'];
  const detenidoIndices = new Set([4, 9, 15, 22, 27, 31, 38, 44, 51, 56, 62, 68, 73, 79]);

  const paragraphs: string[] = [
    'BITACORA NARRATIVA DE GUARDIA - MANTENIMIENTO PLANTA CARABOBO (MES DE MAYO 2026)',
    '===================================================================================',
  ];
  const extracted: Array<{ eq: string; falla: string; tec: string }> = [];

  for (let i = 1; i <= 80; i++) {
    const eq = `${pick(rng, ['BOM', 'CMP', 'CAL', 'VEN', 'RED'])}-${String(100 + i)}`;
    const falla = pick(rng, fallas);
    const tec = `${pick(rng, NOMBRES_M)} ${pick(rng, APELLIDOS)}`;
    const isDetenido = detenidoIndices.has(i);
    const est = isDetenido ? 'DETENIDO' : pick(rng, otrosEstados);
    const turno = pick(rng, ['diurno', 'vespertino', 'nocturno']);
    const dia = 1 + (i % 28);

    paragraphs.push(
      `[Reporte #${String(i).padStart(3, '0')}] En el turno ${turno} del dia ${dia}, el equipo ${eq} presento una novedad clasificada como: ${falla}. La atencion en sitio fue realizada por el tecnico ${tec}, dejando el equipo con estado final: ${est}.`
    );
    if (isDetenido) {
      extracted.push({ eq, falla, tec });
    }
  }

  extracted.sort((a, b) => a.eq.localeCompare(b.eq, 'en'));

  return {
    slug: 'ia_15_bitacora_narrativa_txt',
    nombre: '15. Minería de Texto Libre: Bitácora Narrativa de Guardia (.txt → CSV)',
    descripcion:
      'Descarga bitacora_guardia_mes.txt (80 reportes redactados en prosa). Pide a tu IA identificar ÚNICAMENTE los reportes que quedaron con estado final DETENIDO y extraerlos a un CSV de 3 columnas (Codigo_Equipo, Tipo_Falla, Tecnico), ordenado A-Z por Codigo_Equipo.',
    tipo: 'texto_ia',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: `Extraer los ${extracted.length} reportes con "estado final: DETENIDO" ordenados por Codigo_Equipo.`,
    pistas: ['Indica a tu IA ignorar los reportes OPERATIVO, NORMALIZADO o EN OBSERVACION y conservar solo estado final DETENIDO.'],
    puntaje: 1,
    orden: 15,
    inputFilename: 'bitacora_guardia_mes.txt',
    inputCsv: paragraphs.join('\n\n'),
    expectedFilename: 'equipos_detenidos_esperado.csv',
    expectedCsv: serializeCsvRows([['Codigo_Equipo', 'Tipo_Falla', 'Tecnico'], ...extracted.map((x) => [x.eq, x.falla, x.tec])]),
  };
}

function generateExercise16(): SeedAiExerciseSpec {
  const sections: string[] = [
    'MANUAL CORPORATIVO DE LUBRICACION Y FLUIDOS - PLANTA INDUSTRIAL UPTPC (REV. 2026)',
    '=================================================================================',
    'Seccion 1 - Principios Generales: Toda seleccion de lubricante depende del tipo de mecanismo, temperatura ambiente y nivel de carga.',
    'Seccion 2 - Motores Electricos: Utilizar grasa base poliurea NLGI-2 en rodamientos sellados o relubricables.',
    'Seccion 3 - Bombas Centrifugas Estándar: Aceite mineral ISO-VG-68 en caja de cojinetes cuando opera entre 20C y 55C.',
    'Seccion 4 - Compresores Alternativos: Aceite mineral ISO-VG-100 en cilindros con descarga menor a 140C.',
    'Seccion 5 - Compresores de Tornillo Rotativo: Lubricante sintetico PAO ISO-VG-46 con intervalos de 4000 horas.',
    'Seccion 6 - Turbinas de Vapor Auxiliares: Aceite de turbina inhibido R&O grado ISO-VG-32.',
    'Seccion 7 - Ventiladores y Sopladores: Grasa complejo de litio EP-2 hasta 65C ambiente.',
    'Seccion 8 - Cajas Reductoras Estandar (Tabla General): Para Cajas Reductoras Helicoidales en condiciones normales o secas (< 60C), usar ISO-VG-220. Para temperaturas entre 60C y 70C en zona seca usar ISO-VG-320.',
    'Seccion 9 - Cadenas y Transmisiones Abiertas: Fluido adhesivo con aditivos EP base mineral ISO-VG-150.',
    'Seccion 10 - Sistemas Hidraulicos de Prensas: Fluido antidesgaste AW grado ISO-VG-46 o ISO-VG-68 segun bomba.',
    'Seccion 11 - Equipos en Zona Costera Salina: Agregar aditivo anticorrosivo grado marino antes de puesta en marcha.',
    'Seccion 12 - Criterios de Filtracion: Todo trasiego debe pasar por filtro absoluto de 10 micrones.',
    'Seccion 13 - Toma de Muestras de Aceite: Realizar analisis fisico-quimico trimestral en activos criticos.',
    'Seccion 14 - EXCEPCIONES CRITICAS DE OPERACION:',
    '  * Excepcion 14.1: Bombas sumergibles en pozos profundos requieren fluido biodegradable grado alimenticio FG-VG-32.',
    '  * Excepcion 14.2: Compresores operando por debajo de 5C requieren lubricante grado ISO-VG-32 sintético.',
    '  * Excepcion 14.3: Toda Caja Reductora Helicoidal operando por encima de 70C ambiente en zona humeda y con carga de impacto alta NO debe usar ISO-VG-220 ni ISO-VG-320; debe asignarse obligatoriamente el codigo oficial ISO-VG-460-SYN.',
    'Seccion 15 - Registro en Almacen: Reportar siempre el codigo completo con guiones al solicitar despacho.',
  ];

  // Add padding technical glossary entries so manual feels rich and requires AI search
  for (let n = 16; n <= 45; n++) {
    sections.push(`Anexo ${n} - Referencia Interna Lote #${100 + n}: Procedimiento de control de temperatura de almacenamiento bajo techo (< 35C) y rotacion FIFO en tambores sellados.`);
  }

  return {
    slug: 'ia_16_manual_tecnico_reglas',
    nombre: '16. Comprensión de Manual Técnico y Excepciones (.txt → Respuesta)',
    descripcion:
      'Descarga manual_lubricacion_planta.txt. Usando tu IA, cruza las tablas generales con las excepciones del documento para responder: ¿Qué código oficial exacto debe asignarse a una "Caja Reductora Helicoidal trabajando a 78°C ambiente en zona húmeda con carga de impacto alta"? Escribe solo el código.',
    tipo: 'analisis_ia',
    modoValidacion: 'respuesta_corta',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true, numericTolerance: 0 },
    flag: 'ISO-VG-460-SYN',
    flagAlternativa: 'VG-460-SYN',
    solucionAdmin: 'Sección 14 Excepción 14.3 aplica por (>70°C + zona húmeda + impacto alto) -> ISO-VG-460-SYN.',
    pistas: ['Advierte a la IA que revise tanto la Sección 8 (tabla estándar) como la Sección 14 de excepciones críticas antes de contestar.'],
    puntaje: 1,
    orden: 16,
    inputFilename: 'manual_lubricacion_planta.txt',
    inputCsv: sections.join('\n\n'),
    expectedFilename: '',
    expectedCsv: '',
  };
}

function generateExercise17(): SeedAiExerciseSpec {
  const rng = createPrng(202617);
  const realRows: string[][] = [['Codigo', 'Descripcion', 'Precio_Unitario', 'Cantidad_Requerida', 'Proveedor']];
  const draftLines: string[] = [
    'INFORME EJECUTIVO GENERADO POR ASISTENTE IA (PENDIENTE DE AUDITORIA)',
    'Resumen de 25 repuestos prioritarios vs base cotizaciones_reales.csv:',
    '---------------------------------------------------------------------',
  ];
  const planted = new Map<number, 'PRECIO' | 'CANTIDAD'>([
    [12, 'PRECIO'],
    [45, 'CANTIDAD'],
    [118, 'PRECIO'],
  ]);
  const discrepancies: Array<{ code: string; tipo: string }> = [];

  for (let i = 1; i <= 300; i++) {
    const code = `COT-${String(i).padStart(3, '0')}`;
    const desc = `Componente Industrial #${i}`;
    const price = 25 + ((i * 19) % 450);
    const qty = 2 + (i % 15);
    const prov = pick(rng, ['SUMINISTROS VE', 'TECNIPARTES', 'FERREINDUSTRIAL']);
    realRows.push([code, desc, String(price), String(qty), prov]);

    if (i <= 210 && i % 10 === 0 || planted.has(i)) {
      const bug = planted.get(i);
      const shownPrice = bug === 'PRECIO' ? price + 45 : price;
      const shownQty = bug === 'CANTIDAD' ? qty + 7 : qty;
      draftLines.push(`- ${code} | ${desc} | Precio: $${shownPrice} | Cantidad: ${shownQty} | Proveedor: ${prov}`);
      if (bug) {
        discrepancies.push({ code, tipo: bug });
      }
    }
  }
  // Inject 1 completely hallucinated code that does not exist in cotizaciones_reales.csv
  draftLines.push(`- COT-999 | Valvula Criogenica Fantasma | Precio: $320 | Cantidad: 4 | Proveedor: SUMINISTROS VE`);
  discrepancies.push({ code: 'COT-999', tipo: 'INEXISTENTE' });
  discrepancies.sort((a, b) => a.code.localeCompare(b.code, 'en'));

  return {
    slug: 'ia_17_cazador_alucinaciones',
    nombre: '17. Auditoría Crítica: Caza los 4 Errores / Alucinaciones del Borrador IA',
    descripcion:
      'Una IA redactó borrador_generado_por_ia.txt resumiendo 25 ítems desde cotizaciones_reales.csv, pero cometió exactamente 4 errores (precios alterados, cantidades modificadas o códigos inventados). Contrasta ambos archivos con tu IA y entrega CSV de 2 columnas (Codigo, Tipo_Discrepancia) usando solo PRECIO, CANTIDAD o INEXISTENTE, ordenado por Codigo A-Z.',
    tipo: 'auditoria_ia',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: 'COT-012 (PRECIO), COT-045 (CANTIDAD), COT-118 (PRECIO), COT-999 (INEXISTENTE).',
    pistas: ['Entrega ambos archivos a la IA y pide comparar línea por línea cada código, precio y cantidad del borrador contra cotizaciones_reales.csv.'],
    puntaje: 1,
    orden: 17,
    inputFilename: 'cotizaciones_reales.csv',
    inputCsv: serializeCsvRows(realRows),
    input2Filename: 'borrador_generado_por_ia.txt',
    input2Csv: draftLines.join('\n'),
    expectedFilename: 'discrepancias_auditoria_esperado.csv',
    expectedCsv: serializeCsvRows([['Codigo', 'Tipo_Discrepancia'], ...discrepancies.map((d) => [d.code, d.tipo])]),
  };
}

function generateExercise18(): SeedAiExerciseSpec {
  const rng = createPrng(202618);
  const templates: Array<{ familia: string; samples: string[]; origin: string }> = [
    { familia: 'Rodamiento', samples: ['Ball Bearing 6205-2RS', 'Kugellager 6308 ZZ', 'Rolamento de Esferas 6210', 'Roller Bearing NU-206'], origin: 'DE/UK/BR' },
    { familia: 'Sello Mecanico', samples: ['Mechanical Seal 25mm SiC', 'Gleitringdichtung 35mm', 'Selo Mecanico 40mm Viton', 'Cartridge Mechanical Seal 50mm'], origin: 'DE/US/PT' },
    { familia: 'Correa', samples: ['V-Belt B-54 Heavy Duty', 'Keilriemen SPA-1400', 'Correia em V C-68', 'Timing Belt HTD-8M'], origin: 'DE/US/BR' },
    { familia: 'Valvula', samples: ['Solenoid Valve 24VDC', 'Magnetventil 2/2 110VAC', 'Valvula Solenoide G1/2', 'Gate Valve DN50 PN16'], origin: 'DE/US/PT' },
  ];

  const inputRows: string[][] = [['Item_ID', 'Descripcion_Original', 'Origen', 'Lote']];
  const expectedRows: string[][] = [['Item_ID', 'Familia_Estandar']];

  for (let i = 1; i <= 300; i++) {
    const id = `CAT-${String(i).padStart(3, '0')}`;
    const cat = pick(rng, templates);
    const desc = `${pick(rng, cat.samples)} Ref-${10 + (i % 90)}`;
    inputRows.push([id, desc, cat.origin, `L-${2026}-${(i % 12) + 1}`]);
    expectedRows.push([id, cat.familia]);
  }

  return {
    slug: 'ia_18_catalogo_multiidioma',
    nombre: '18. Catálogo Técnico Multi-idioma (EN / DE / PT → Estándar Español)',
    descripcion:
      'Traduce y clasifica los 300 ítems de catalogo_importado_300.csv (en inglés, alemán y portugués) a exactamente 2 columnas (Item_ID, Familia_Estandar), asignando a cada registro únicamente una de estas 4 categorías oficiales: Rodamiento, Sello Mecanico, Correa o Valvula, ordenadas ascendentemente por Item_ID.',
    tipo: 'cruce_datos',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: 'Mapear Ball Bearing/Kugellager/Rolamento->Rodamiento, Gleitringdichtung/Seal->Sello Mecanico, Keilriemen/Belt/Correia->Correa, Magnetventil/Valve->Valvula.',
    pistas: ['Indica explícitamente a la IA la lista cerrada de 4 familias en español para evitar traducciones libres como "Empaque" o "Balero".'],
    puntaje: 1,
    orden: 18,
    inputFilename: 'catalogo_importado_300.csv',
    inputCsv: serializeCsvRows(inputRows),
    expectedFilename: 'catalogo_clasificado_esperado.csv',
    expectedCsv: serializeCsvRows(expectedRows),
  };
}

function generateExercise19(): SeedAiExerciseSpec {
  const txt = [
    'ROMPECABEZAS DE PLANIFICACION DE TALLER - PARADA DE 5 MAQUINAS (M1 A M5)',
    '======================================================================',
    'Debes asignar exactamente 1 tecnico diferente a cada maquina (M1, M2, M3, M4, M5).',
    'Los 5 tecnicos disponibles son: ANA, CARLOS, ELENA, LUIS y ROSA.',
    '',
    'Reglas obligatorias:',
    '1. ANA debe trabajar exactamente en la maquina inmediatamente anterior a la de ROSA (por ejemplo, si ANA estuviera en M1, ROSA estaria en M2).',
    '2. CARLOS solo esta certificado para maquinas impares (M1, M3 o M5), pero por conflicto de guardia NO puede atender M5.',
    '3. ELENA debe atender una maquina con numero mayor que la maquina de ROSA, pero ELENA NO puede atender M5.',
    '4. ANA requiere el puente grua fijo que solo alcanza las maquinas pares (M2 o M4), pero su certificacion NO cubre M4.',
    '5. Ningun tecnico puede repetirse y las 5 maquinas deben quedar asignadas.',
    '',
    'Formato de respuesta esperado:',
    'Entrega los nombres asignados desde M1 hasta M5 en mayusculas separados por guion (ejemplo ilustrativo: LUIS-ELENA-ANA-ROSA-CARLOS).',
  ].join('\n');

  return {
    slug: 'ia_19_planificacion_turnos_logica',
    nombre: '19. Planificación Lógica de Taller con Restricciones (.txt → Secuencia)',
    descripcion:
      'Descarga reglas_parada_taller.txt y utiliza IA razonadora para asignar de forma única a los 5 técnicos (ANA, CARLOS, ELENA, LUIS, ROSA) a las máquinas M1..M5 sin violar ninguna regla. Escribe la secuencia M1-M2-M3-M4-M5 separada por guiones.',
    tipo: 'razonamiento_ia',
    modoValidacion: 'respuesta_corta',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true, numericTolerance: 0 },
    flag: 'CARLOS-ANA-ROSA-ELENA-LUIS',
    solucionAdmin: 'Regla 4->ANA=M2; Regla 1->ROSA=M3; Regla 3->ELENA=M4; Regla 2->CARLOS=M1; restante LUIS=M5.',
    pistas: ['Pide a la IA que demuestre paso a paso qué máquina le toca a ANA por la regla 4 y luego deduzca ROSA, ELENA, CARLOS y LUIS.'],
    puntaje: 1,
    orden: 19,
    inputFilename: 'reglas_parada_taller.txt',
    inputCsv: txt,
    expectedFilename: '',
    expectedCsv: '',
  };
}

function generateExercise20(): SeedAiExerciseSpec {
  const rng = createPrng(202620);
  const prefixes = ['BOM', 'CMP', 'CAL', 'TUR', 'VEN'];
  const prios = ['BAJA', 'MEDIA', 'ALTA', 'CRITICA'];
  const states = ['PROGRAMADA', 'PROGRAMADA', 'PROGRAMADA', 'BLOQUEADO', 'CANCELADO'];
  const zones = ['Norte', 'Centro', 'Este', 'Sur'];

  const baseRows: string[][] = [['Orden_ID', 'Equipo', 'Prioridad', 'Estado', 'Zona']];
  const finalRows: Array<[string, string, string]> = [];

  for (let i = 1; i <= 500; i++) {
    const id = `OT-${String(i).padStart(4, '0')}`;
    const eq = `${pick(rng, prefixes)}-${10 + (i % 80)}`;
    const prio = pick(rng, prios);
    const est = pick(rng, states);
    const zona = pick(rng, zones);
    baseRows.push([id, eq, prio, est, zona]);

    const excludedZone = zona === 'Sur';
    const excludedState = est === 'BLOQUEADO' || est === 'CANCELADO';
    if (excludedZone || excludedState) continue;

    const escalated = eq.startsWith('CAL-') || eq.startsWith('TUR-');
    const effPrio = escalated ? 'CRITICA' : prio;
    if (effPrio === 'CRITICA') {
      finalRows.push([id, eq, zona]);
    }
  }

  finalRows.sort((a, b) => a[0].localeCompare(b[0], 'en'));

  const memoTxt = [
    'COMUNICADO URGENTE DE GERENCIA DE OPERACIONES - MODIFICACION PLAN DIARIO',
    'De: Gerencia de Planta | Para: Planificacion de Mantenimiento',
    '======================================================================',
    'Antes de emitir el despacho final desde despacho_base_500.csv, aplica obligatoriamente estas 4 directrices:',
    '1. CANCELACION POR ZONA: Queda suspendida cualquier orden cuya Zona sea "Sur" (no debe incluirse en el despacho).',
    '2. FILTRO DE ESTADO: Excluye toda orden cuyo Estado sea "BLOQUEADO" o "CANCELADO".',
    '3. RECLASIFICACION DE CRITICIDAD: Todo equipo cuyo codigo comience por "CAL-" o "TUR-" (en ordenes no excluidas) sube automaticamente a Prioridad "CRITICA".',
    '4. ENTREGABLE FINAL: Genera un CSV de 3 columnas (Orden_ID, Equipo, Zona) con UNICAMENTE las ordenes resultantes de Prioridad CRITICA, ordenadas ascendentemente por Orden_ID.',
  ].join('\n');

  return {
    slug: 'ia_20_integrador_multiformato',
    nombre: '20. Gran Reto Integrador: Comunicado Gerencia (.txt) + Plan Base (.csv)',
    descripcion:
      'Combina ambos archivos: aplica al pie de la letra las 4 directrices del memorando comunicado_gerencia.txt sobre despacho_base_500.csv (exclusiones por Zona/Estado + escalamiento de prefijos CAL-/TUR-) y sube el CSV final de 3 columnas (Orden_ID, Equipo, Zona) solo con órdenes CRITICAS ordenadas por Orden_ID.',
    tipo: 'analisis_ia',
    modoValidacion: 'dataset_csv',
    validationRules: { acceptSemicolon: true, hasHeader: 'auto', caseSensitive: false, ignoreAccents: true, strictOrder: true },
    flag: 'DATASET_CSV_VALIDATED',
    solucionAdmin: `Cruzar comunicado .txt + 500 filas CSV: ${finalRows.length} órdenes críticas resultantes.`,
    pistas: ['Asegúrate de descartar Zona Sur y estados BLOQUEADO/CANCELADO ANTES de filtrar las críticas (incluyendo CAL-* y TUR-*).'],
    puntaje: 1,
    orden: 20,
    inputFilename: 'despacho_base_500.csv',
    inputCsv: serializeCsvRows(baseRows),
    input2Filename: 'comunicado_gerencia.txt',
    input2Csv: memoTxt,
    expectedFilename: 'despacho_critico_final_esperado.csv',
    expectedCsv: serializeCsvRows([['Orden_ID', 'Equipo', 'Zona'], ...finalRows]),
  };
}

export function buildAiMaintenanceExercises(): SeedAiExerciseSpec[] {
  return [
    generateExercise1(),
    generateExercise2(),
    generateExercise3(),
    generateExercise4(),
    generateExercise5(),
    generateExercise6(),
    generateExercise7(),
    generateExercise8(),
    generateExercise9(),
    generateExercise10(),
    generateExercise11(),
    generateExercise12(),
    generateExercise13(),
    generateExercise14(),
    generateExercise15(),
    generateExercise16(),
    generateExercise17(),
    generateExercise18(),
    generateExercise19(),
    generateExercise20(),
  ];
}
