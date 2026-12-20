// NUEVO: Generador determinista de los 10 ejercicios de IA (~1000 filas cada uno) para Ingeniería y Datos
import type { CtfDesafioTipo, CtfValidationMode, CtfValidationRules } from '../../shared/competenciasTypes.js';
import { serializeCsvRows } from '../../shared/csvValidation.js';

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
  ];
}
