// MIGRADO DESDE: competencias/hackathon.sql + competencias/2026/conf/functions.php + competencias/2025/conf/functions.php
import type { Client } from '@libsql/client';
import type {
  CtfAudiosManifest,
  CtfDesafioTipo,
  CtfEventoEstado,
  CtfSolutionsBackupEntry,
  CtfSolutionsBackupPayload,
  CtfValidationMode,
  CtfValidationRules,
} from '../../shared/competenciasTypes.js';
import { getServerConfig } from '../config.js';
import { decryptSecretText, encryptSecretText } from '../crypto.js';
import { downloadObjectFromR2, uploadObjectToR2 } from '../r2.js';
import { HttpError } from '../validation.js';
import { buildAiMaintenanceExercises } from './aiExercisesSeed.js';

export const DEFAULT_COMPETENCIAS_R2_PUBLIC_URL = 'https://pub-e65d45697c344a7195adfe2e7e3910f2.r2.dev';
export const CTF_SOLUTIONS_BACKUP_OBJECT_KEY = 'competencias/private/ctf-solutions-backup.enc.json';

export function buildDefaultAudiosManifest(r2PublicUrl?: string, anio = 2026): CtfAudiosManifest {
  const base = (r2PublicUrl || DEFAULT_COMPETENCIAS_R2_PUBLIC_URL).replace(/\/+$/, '');
  const prefix = `${base}/competencias/${anio === 2025 ? '2025' : '2026'}/audios`;
  return {
    yayUrl: `${prefix}/yay.mp3`,
    noUrl: `${prefix}/no.mp3`,
    victoryUrl: `${prefix}/ganador.mp3`,
    bandera1: [
      `${prefix}/estamos_siendo_atacados.mp3`,
      `${prefix}/nos_han_encontrado_una_vulnerabilidad.mp3`,
      `${prefix}/una_defensa_a_sido_comprometida.mp3`,
      `${prefix}/pero_que_esta_pasando_varias_personas_han_logrado_pasar_nuestra_primera_defensa.mp3`,
      `${prefix}/alguien_a_tumbado_nuestra_primera_defensa.mp3`,
      `${prefix}/todos_los_atacantes_lograron_una_defensa,_debemos_subir_el_nivel.mp3`,
    ],
    bandera2: [
      `${prefix}/nuestras_defensas_estan_cayendo.mp3`,
      `${prefix}/lograron_pasar_la_segunda_defensa.mp3`,
      `${prefix}/${encodeURIComponent('nuestra_información_a_sido_revelada_con_la_caida_de_la_segunda_bandera.mp3')}`,
      `${prefix}/un_equipo_a_logrado_vulnerar_la_segunda_bandera.mp3`,
      `${prefix}/todos_los_usuarios_han_pasado_nuestra_segunda_bandera_pondremos_mas_defensas.mp3`,
    ],
    bandera3: [
      `${prefix}/tumbaron_la_mitad_de_nuestras_defensas.mp3`,
      `${prefix}/un_equipo_ya_va_por_la_mitad_del_camino_son_muy_buenos.mp3`,
      `${prefix}/la_mitad_de_nuestra_informacion_a_sido_comprometida.mp3`,
      `${prefix}/nuestras_defensas_han_caido_a_la_mitad.mp3`,
      `${prefix}/todos_los_atacantes_consiguieron_la_mitad_de_las_banderas.mp3`,
    ],
    bandera4: [
      `${prefix}/si_no_hacemos_algo_todo_se_vendra_abajo.mp3`,
      `${prefix}/estan_avanzando_muy_rapido_son_peligrosos.mp3`,
      `${prefix}/me_estan_empezando_a_poner_nerviosa_sera_que_lo_lograran.mp3`,
      `${prefix}/pongan_mas_defensas_suban_la_dificultad_no_permitire_que_ganen.mp3`,
      `${prefix}/yo_soy_la_defensa_mas_poderosa_nada_ni_nadie_puede_contra_mi_ustedes_no_podran_vencerme.mp3`,
      `${prefix}/todos_los_atacantes_pasaron_la_bandera_4.mp3`,
    ],
    bandera5: [
      `${prefix}/solo_nos_queda_una_defensa_que_no_avancen.mp3`,
      `${prefix}/pero_que_sucede_como_estan_avanzando_no_no_no.mp3`,
      `${prefix}/esto_no_puede_estar_pasando_me_van_a_derrotar.mp3`,
      `${prefix}/solo_queda_una_sola_defensa_estan_a_un_paso_de_la_victoria.mp3`,
      `${prefix}/detenganse_no_pueden_vencerme_soy_invencible_se_supone_que_nadie_deberia_llegar_tan_lejos.mp3`,
      `${prefix}/todos_los_atacantes_lograron_la_bandera_5_mi_derrota_se_avecina_el_primero_en_ganar_la_ultima_bandera_sera_el_vencedor.mp3`,
    ],
  };
}

interface SeedChallengeSpec {
  slug: string;
  nombre: string;
  descripcion: string;
  tipo: CtfDesafioTipo;
  modoValidacion?: CtfValidationMode;
  validationRules?: CtfValidationRules;
  flag: string;
  flagAlternativa?: string;
  solucionAdmin: string;
  pistas: string[];
  puntaje: number;
  orden: number;
  requiereArchivo?: string;
  inputFilename?: string;
  inputCsv?: string;
  input2Filename?: string;
  input2Csv?: string;
  expectedFilename?: string;
  expectedCsv?: string;
}

interface SeedEventSpec {
  slug: string;
  nombre: string;
  anio: number;
  descripcion: string;
  duracionMinutos: number;
  habilitado: number;
  iniciado: number;
  estado: CtfEventoEstado;
  challenges: SeedChallengeSpec[];
}

export function buildSeedEvents(r2PublicUrl?: string): SeedEventSpec[] {
  const base = (r2PublicUrl || DEFAULT_COMPETENCIAS_R2_PUBLIC_URL).replace(/\/+$/, '');
  return [
    {
      slug: 'hackathon-2025',
      nombre: 'Hackatón UPTPC 2025 (Archivo Histórico)',
      anio: 2025,
      descripcion:
        'Primera edición del CTF de Ciberseguridad UPTPC. Conservada en modo archivado de solo lectura con retos de SQLi, ingeniería inversa, criptografía, redirección URL y análisis forense EXIF.',
      duracionMinutos: 80,
      habilitado: 0,
      iniciado: 0,
      estado: 'archivado',
      challenges: [
        {
          slug: 'ctf',
          nombre: '1. Aplicación Web CTF (SQLi)',
          descripcion: 'Encuentra una vulnerabilidad de evasión en el formulario de acceso de empleados.',
          tipo: 'web',
          flag: 'FLAG{SQL_INYECCION_EXITOSA}',
          solucionAdmin:
            "Enviar payload SQLi `' OR '1'='1` o `' or 1=1 --` en usuario/contraseña, o usar credenciales `admin` / `passwordsegura` comentadas en HTML.",
          pistas: ['Prueba operadores lógicos OR en el campo usuario.', 'Revisa el código fuente del formulario.'],
          puntaje: 1,
          orden: 1,
        },
        {
          slug: 're',
          nombre: '2. Ingeniería Inversa (Binario ELF)',
          descripcion:
            'Descarga el binario comprimido reverse_challenge.zip, analízalo localmente y descubre la contraseña para revelar la bandera.',
          tipo: 'reversing',
          flag: 'FLAG{REVERSE_IS_FUN}',
          solucionAdmin:
            'Ejecutar `strings reverse_challenge` o desensamblar `main()`: la contraseña comparada por `strcmp` es `UniHacks2025`, que imprime `FLAG{REVERSE_IS_FUN}`.',
          pistas: ['Usa `strings`, `gdb` o `objdump` sobre el binario descargado.'],
          puntaje: 1,
          orden: 2,
          requiereArchivo: `${base}/competencias/2025/assets/reverse_challenge.zip`,
        },
        {
          slug: 'crypto',
          nombre: '3. Criptografía Clásica',
          descripcion:
            'Descifra el texto codificado presentado en el reto: RkxBR3tFTF9ERVNFTkNSSVBUQURPUl9NQVNURVJ9',
          tipo: 'crypto',
          flag: 'FLAG{EL_DESENCRIPTADOR_MASTER}',
          solucionAdmin: 'Decodificar de Base64 directamente `RkxBR3tFTF9ERVNFTkNSSVBUQURPUl9NQVNURVJ9`.',
          pistas: ['Observa el signo `=` al final del texto: es Base64 estándar.'],
          puntaje: 1,
          orden: 3,
        },
        {
          slug: 'url',
          nombre: '4. Puzzle de Redirección URL',
          descripcion: 'Navega por los 4 niveles observando los parámetros GET ocultos en cada salto.',
          tipo: 'web',
          flag: 'FLAG{URL_HACK}',
          solucionAdmin: 'Concatenar los parámetros `p1=FL`, `p2=AG`, `p3={URL`, `p4=_HACK}` de nivel4 a nivel4d.',
          pistas: ['Mira la barra de direcciones URL en cada etapa (p1, p2, p3, p4).'],
          puntaje: 1,
          orden: 4,
        },
        {
          slug: 'meta',
          nombre: '5. Análisis Forense EXIF',
          descripcion:
            'Descarga mystery_image.jpeg e inspecciona sus metadatos EXIF para localizar la bandera escondida.',
          tipo: 'forense',
          flag: 'FLAG{SOY_EINSTEIN_SIUUU}',
          solucionAdmin: 'Inspeccionar metadatos EXIF (`exiftool mystery_image.jpeg`) para leer `FLAG{SOY_EINSTEIN_SIUUU}`.',
          pistas: ['Usa `exiftool` o un visor de metadatos JPEG.'],
          puntaje: 1,
          orden: 5,
          requiereArchivo: `${base}/competencias/2025/assets/mystery_image.jpeg`,
        },
        {
          slug: 'promo',
          nombre: '6. Promoción Sospechosa',
          descripcion:
            'Descarga promocion_sospechosa.jpg del departamento de marketing e inspecciona sus capas o texto oculto.',
          tipo: 'estego',
          flag: 'FLAG{SALDO_INSUFICIENTE}',
          solucionAdmin: 'Analizar `promocion_sospechosa.jpg` con `strings` / metadatos / inspección visual para extraer `FLAG{SALDO_INSUFICIENTE}`.',
          pistas: ['Revisa cadenas ASCII (`strings`) o metadatos dentro de promocion_sospechosa.jpg.'],
          puntaje: 1,
          orden: 6,
          requiereArchivo: `${base}/competencias/2025/assets/promocion_sospechosa.jpg`,
        },
      ],
    },
    {
      slug: 'hackathon-2026',
      nombre: 'Hackatón Carabobo UPTPC 2026',
      anio: 2026,
      descripcion:
        'Segundo evento oficial de Ciberseguridad UPTPC. Incluye 10 retos de seguridad web, criptografía, simulación de Stack Buffer Overflow, terminal SSH Kali, API vulnerable, esteganografía LSB, inspección HTTP, bloqueo biométrico Morse, CSRF bancario y gateway rotativo.',
      duracionMinutos: 80,
      habilitado: 0,
      iniciado: 0,
      estado: 'borrador',
      challenges: [
        {
          slug: 'login_inseguro',
          nombre: '1. Login Inseguro (Ingeniería Social y HTML)',
          descripcion:
            'Audita el portal de acceso corporativo para descubrir credenciales filtradas en el código fuente.',
          tipo: 'web',
          flag: 'FLAG{INSPECCIONA_EL_CODIGO}',
          solucionAdmin:
            'Presionar F12 / Ctrl+U en el reto Login Inseguro para hallar usuario `admin` y contraseña `passwordsegura` en los comentarios HTML y enviar el formulario.',
          pistas: ['Abre DevTools → Elements o Ver Código Fuente para leer comentarios `<!-- ... -->`.'],
          puntaje: 1,
          orden: 1,
        },
        {
          slug: 'crypto',
          nombre: '2. Criptografía Multicapa (Base64 x10)',
          descripcion:
            'Descifra el blob SECURE_ENCRYPTION_BLOB en la consola cyberpunk para obtener la clave maestra.',
          tipo: 'crypto',
          flag: 'FLAG{CRYPTO_MASTER}',
          solucionAdmin:
            'Decodificar el texto cifrado 10 rondas sucesivas en Base64 para obtener `H4CK4TH0N_3P1C_D3CRYPT10N` y validarlo en el formulario del reto → entrega `FLAG{CRYPTO_MASTER}`.',
          pistas: ['CyberChef o un script de Python en bucle decodificando Base64 varias veces.'],
          puntaje: 1,
          orden: 2,
        },
        {
          slug: 'buffer_overflow',
          nombre: '3. Buffer Overflow x86 (Simulado)',
          descripcion:
            'Desborda el buffer de 64 bytes + 4 bytes de EBP para redirigir el flujo hacia flag_secreta() [0xf1e2d3c4].',
          tipo: 'buffer',
          flag: 'FLAG{BUFFER_OVERFLOW_EXPLOIT}',
          solucionAdmin:
            'Enviar más de 64 bytes (recomendado `"A".repeat(68) + "FLAG_SECRETA"` o sufijo `f1e2d3c4`) en el laboratorio de Buffer Overflow.',
          pistas: ['64 bytes buffer + 4 bytes EBP = 68 bytes de relleno antes de `FLAG_SECRETA` o `f1e2d3c4`.'],
          puntaje: 1,
          orden: 3,
        },
        {
          slug: 'command_injection',
          nombre: '4. Terminal Kali Linux & SSH Bóveda',
          descripcion:
            'Conéctate por SSH al servidor `server-hackaton.uptpc.edu.ve`, eleva privilegios con `sudo su` y reúne los 3 sectores.',
          tipo: 'terminal',
          flag: 'FLAG{SERVER_TERMINAL_MASTER_2026}',
          flagAlternativa: 'IABOSSFINAL',
          solucionAdmin:
            'Ejecutar `ssh invitado@server-hackaton.uptpc.edu.ve`, leer `/var/www/html/readme.txt` (`IA_`), `/home/invitado/notas.txt` (`BOSS_`), usar `sudo su` y leer `/etc/secret_vault/flag_confidencial.txt` (`FINAL`) → `IABOSSFINAL` desbloquea `FLAG{SERVER_TERMINAL_MASTER_2026}`.',
          pistas: ['Ejecuta `ssh invitado@server-hackaton.uptpc.edu.ve`, explora `/var/www/html`, `/home/invitado` y usa `sudo su` para `/etc/secret_vault`.'],
          puntaje: 1,
          orden: 4,
        },
        {
          slug: 'file_upload',
          nombre: '5. API REST Vulnerable (Auth Bypass JSON)',
          descripcion:
            'Explora los endpoints del laboratorio API REST y vulnera la autenticación JSON de `/login`.',
          tipo: 'api',
          flag: 'FLAG{API_HACKED}',
          solucionAdmin:
            'Enviar `POST` al endpoint `login` con JSON `{"nombre": "admin\' OR \'1\'=\'1", "password": ""}` → devuelve `FLAG{API_HACKED}`.',
          pistas: ['Prueba payloads lógicos con comilla simple `\'` y operador `OR` en el campo `nombre` de POST `/login`.'],
          puntaje: 1,
          orden: 5,
        },
        {
          slug: 'broken_auth',
          nombre: '6. Esteganografía Forense (LSB)',
          descripcion:
            'Descarga la imagen incautada `hacker.png`, extrae el mensaje oculto en LSB/metadatos y repórtalo en el dossier.',
          tipo: 'estego',
          flag: 'FLAG{STEGANOGRAPHY_SECRET}',
          solucionAdmin:
            'Extraer los bits LSB o cadenas de `hacker.png` (`el ataque sera al amanecer`) e ingresarlo en el verificador de esteganografía.',
          pistas: ['Descarga `hacker.png` y analiza canales RGB LSB (StegOnline / Python PIL) o cadenas de texto.'],
          puntaje: 1,
          orden: 6,
          requiereArchivo: `${base}/competencias/2026/assets/hacker.png`,
        },
        {
          slug: 'idor',
          nombre: '7. Astucia e Inspección HTTP (Dual)',
          descripcion:
            'Presta atención tanto a las cabeceras HTTP del servidor como a los elementos discretos en la pantalla de acceso.',
          tipo: 'astucia',
          flag: 'FLAG{LOGIN_CLICKABLE_SECRET}',
          flagAlternativa: 'FLAG{HTTP_HEADER_SECRET}',
          solucionAdmin:
            'Vía A: Inspeccionar cabecera `X-Secret-Flag: FLAG{HTTP_HEADER_SECRET}` en DevTools → Network. Vía B: Clic en `¿Olvidaste tu contraseña?` (`FLAG{LOGIN_CLICKABLE_SECRET}`). Ambas son aceptadas.',
          pistas: ['Revisa la pestaña Network (Response Headers) o interactúa con el enlace discreto bajo el acceso de equipo.'],
          puntaje: 1,
          orden: 7,
        },
        {
          slug: 'biometrico',
          nombre: '8. Cerradura Biométrica (Código Morse)',
          descripcion:
            'Decodifica la señal luminosa Morse oculta en la interfaz de seguridad para trazar el patrón de 9 nodos sin bloquear el sensor.',
          tipo: 'biometrico',
          flag: 'FLAG{BIOMETRIC_PATTERN_MASTER}',
          solucionAdmin:
            'Decodificar el código Morse visible en el banner (`..... ..--- .---- ....- ..... -.... ----. ---.. .....` = `5-2-1-4-5-6-9-8-5`) y trazar la secuencia exacta en la matriz 3×3.',
          pistas: ['Observa los puntos y rayas Morse sobre el panel biométrico: traducen directamente números del 1 al 9.'],
          puntaje: 1,
          orden: 8,
        },
        {
          slug: 'xxe',
          nombre: '9. Banco HACK (Manipulación Parámetros / CSRF)',
          descripcion:
            'Inicia sesión como `hacker`/`hack123` en Banco HACK e invierte los parámetros de confirmación sin disparar alertas antifraude ($160k máx. por envío hasta $800k).',
          tipo: 'csrf',
          flag: 'FLAG{VULNERABILIDAD_OBTENIDA_BANCO_HACK}',
          solucionAdmin:
            'Iniciar transferencia hacia `mrbeast` por `160000` (repetir 5 veces) y en la confirmación cambiar `origen=hacker&destino=mrbeast` a `origen=mrbeast&destino=hacker` hasta acumular `$800,000`.',
          pistas: ['Cada transferencia está topeada en $160,000; intercepta o modifica `origen` y `destino` en la confirmación.'],
          puntaje: 1,
          orden: 9,
        },
        {
          slug: 'race_condition',
          nombre: '10. Gran Desafío Final: Código Dinámico Rotativo',
          descripcion:
            'Descubre el Gateway secreto en las cabeceras HTTP, autentícate en el endpoint JSON, decodifica el token Base64 vigente antes de 5 minutos.',
          tipo: 'dinamico',
          flag: 'FLAG{DINAMIC_WEB_HACKER_2026}',
          solucionAdmin:
            'Leer header `X-Final-Challenge-Gateway: ?api_gateway=v2_token_endpoint&auth=UPTPC-2026-FINAL`, consultar ese endpoint JSON, decodificar `payload` de Base64 y enviarlo en los primeros 3 intentos antes de expirar.',
          pistas: ['Abre DevTools → Network, busca `X-Final-Challenge-Gateway`, consulta ese endpoint con `auth=UPTPC-2026-FINAL` y decodifica Base64.'],
          puntaje: 1,
          orden: 10,
        },
      ],
    },
    {
      slug: 'olimpiada-ia-2026',
      nombre: 'Olimpiada IA — Mantenimiento y Resolución con Datos 2026',
      anio: 2026,
      descripcion:
        'Competencia práctica de 20 retos variados de IA (limpieza CSV de 1,000 filas, cruce de 2 archivos, conversión JSON, visión multimodal en imágenes PNG, minería de bitácoras, comprensión de manuales, auditoría de alucinaciones, traducción técnica y lógica de taller) para Ingeniería en Mantenimiento Mecánico.',
      duracionMinutos: 90,
      habilitado: 0,
      iniciado: 0,
      estado: 'borrador',
      challenges: buildAiMaintenanceExercises(),
    },
  ];
}

export async function seedCompetenciasIfEmpty(client: Client): Promise<void> {
  const cfg = getServerConfig();
  const r2Url = cfg.r2?.publicUrl || DEFAULT_COMPETENCIAS_R2_PUBLIC_URL;
  const seedEvents = buildSeedEvents(r2Url);

  for (const ev of seedEvents) {
    const existingRes = await client.execute({
      sql: 'SELECT id FROM ctf_eventos WHERE slug = ? LIMIT 1',
      args: [ev.slug],
    });

    let eventoId: number;
    if (existingRes.rows.length === 0) {
      const manifestJson = JSON.stringify(buildDefaultAudiosManifest(r2Url, ev.anio));
      const ins = await client.execute({
        sql: `INSERT INTO ctf_eventos
              (slug, nombre, anio, descripcion, duracion_minutos, habilitado, iniciado, estado, audios_manifest_json)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          ev.slug,
          ev.nombre,
          ev.anio,
          ev.descripcion,
          ev.duracionMinutos,
          ev.habilitado,
          ev.iniciado,
          ev.estado,
          manifestJson,
        ],
      });
      eventoId = Number(ins.lastInsertRowid);
    } else {
      eventoId = Number(existingRes.rows[0]!.id);
    }

    const existingChallengesRes = await client.execute({
      sql: 'SELECT slug FROM ctf_desafios WHERE evento_id = ?',
      args: [eventoId],
    });
    const existingSlugs = new Set(existingChallengesRes.rows.map((r) => String(r.slug)));
    const needsV2AiBackfill =
      ev.slug === 'olimpiada-ia-2026' &&
      existingSlugs.size > 0 &&
      !Array.from(existingSlugs).some((s) => /^ia_(1[1-9]|20)_/.test(s));

    if (existingSlugs.size === 0 || needsV2AiBackfill) {
      for (const ch of ev.challenges) {
        if (existingSlugs.has(ch.slug)) continue;
        const chIns = await client.execute({
          sql: `INSERT INTO ctf_desafios
                (evento_id, slug, nombre, descripcion, tipo, flag, flag_alternativa, flag_es_hash,
                 solucion_admin, pistas_json, puntaje, orden, activo, requiere_archivo,
                 modo_validacion, validation_rules_json)
                VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, 1, ?, ?, ?)`,
          args: [
            eventoId,
            ch.slug,
            ch.nombre,
            ch.descripcion,
            ch.tipo,
            ch.flag,
            ch.flagAlternativa || '',
            ch.solucionAdmin,
            JSON.stringify(ch.pistas),
            ch.puntaje,
            ch.orden,
            ch.requiereArchivo || '',
            ch.modoValidacion || 'flag',
            JSON.stringify(ch.validationRules || {}),
          ],
        });
        if (ch.inputCsv || ch.input2Csv || ch.expectedCsv) {
          await client.execute({
            sql: `INSERT OR REPLACE INTO ctf_desafio_datasets
                  (desafio_id, input_filename, input_csv, input2_filename, input2_csv, expected_filename, expected_csv, updated_at)
                  VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
            args: [
              Number(chIns.lastInsertRowid),
              ch.inputFilename || `${ch.slug}_entrada.csv`,
              ch.inputCsv || '',
              ch.input2Filename || '',
              ch.input2Csv || '',
              ch.expectedFilename || `${ch.slug}_esperado.csv`,
              ch.expectedCsv || '',
            ],
          });
        }
      }
    }
  }
}

export async function buildSolutionsBackupPayload(
  client: Client,
  updatedBy: string,
  extraDocs?: { legacyDocumentationHtml?: string; legacySkillsSummary?: string },
  eventoSlug?: string
): Promise<CtfSolutionsBackupPayload> {
  const cleanFilter = (eventoSlug || '').trim();
  const res = await client.execute(
    cleanFilter
      ? {
          sql: `SELECT e.slug as evento_slug, e.anio as evento_anio,
                       d.slug as desafio_slug, d.nombre as desafio_nombre, d.tipo,
                       d.flag, d.flag_alternativa, d.flag_es_hash, d.solucion_admin
                FROM ctf_desafios d
                JOIN ctf_eventos e ON e.id = d.evento_id
                WHERE LOWER(e.slug) = LOWER(?)
                ORDER BY e.anio ASC, d.orden ASC, d.id ASC`,
          args: [cleanFilter],
        }
      : {
          sql: `SELECT e.slug as evento_slug, e.anio as evento_anio,
                       d.slug as desafio_slug, d.nombre as desafio_nombre, d.tipo,
                       d.flag, d.flag_alternativa, d.flag_es_hash, d.solucion_admin
                FROM ctf_desafios d
                JOIN ctf_eventos e ON e.id = d.evento_id
                ORDER BY e.anio ASC, d.orden ASC, d.id ASC`,
          args: [],
        }
  );

  const entries: CtfSolutionsBackupEntry[] = res.rows.map((r) => ({
    eventoSlug: String(r.evento_slug),
    eventoAnio: Number(r.evento_anio),
    desafioSlug: String(r.desafio_slug),
    desafioNombre: String(r.desafio_nombre),
    tipo: String(r.tipo),
    flag: String(r.flag),
    flagAlternativa: String(r.flag_alternativa ?? ''),
    flagEsHash: Number(r.flag_es_hash ?? 0) === 1,
    solucionAdmin: String(r.solucion_admin ?? ''),
  }));

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    updatedBy,
    entries,
    ...(extraDocs?.legacyDocumentationHtml
      ? { legacyDocumentationHtml: extraDocs.legacyDocumentationHtml }
      : {}),
    ...(extraDocs?.legacySkillsSummary ? { legacySkillsSummary: extraDocs.legacySkillsSummary } : {}),
  };
}

export async function syncSolutionsBackupToR2(
  client: Client,
  updatedBy: string,
  extraDocs?: { legacyDocumentationHtml?: string; legacySkillsSummary?: string }
): Promise<{ key: string; sizeBytes: number; entriesCount: number; updatedAt: string }> {
  const cfg = getServerConfig();
  if (!cfg.r2) {
    throw new HttpError(
      503,
      'Cloudflare R2 no está configurado en las variables de entorno para respaldar las soluciones.'
    );
  }

  let preservedDocs = extraDocs;
  if (!preservedDocs) {
    try {
      const prev = await readSolutionsBackupFromR2();
      if (prev) {
        preservedDocs = {
          legacyDocumentationHtml: prev.legacyDocumentationHtml,
          legacySkillsSummary: prev.legacySkillsSummary,
        };
      }
    } catch {
      // Ignorar si no existía respaldo previo
    }
  }

  const payload = await buildSolutionsBackupPayload(client, updatedBy, preservedDocs);
  const cipherText = encryptSecretText(JSON.stringify(payload), cfg.sessionSecret);
  const body = Buffer.from(cipherText, 'utf8');

  const uploaded = await uploadObjectToR2(cfg.r2, {
    objectKey: CTF_SOLUTIONS_BACKUP_OBJECT_KEY,
    body,
    contentType: 'application/octet-stream',
    cacheControl: 'no-store',
  });

  return {
    key: uploaded.key,
    sizeBytes: uploaded.sizeBytes,
    entriesCount: payload.entries.length,
    updatedAt: payload.updatedAt,
  };
}

export async function readSolutionsBackupFromR2(): Promise<CtfSolutionsBackupPayload | null> {
  const cfg = getServerConfig();
  if (!cfg.r2) {
    return null;
  }

  const rawBuffer = await downloadObjectFromR2(cfg.r2, CTF_SOLUTIONS_BACKUP_OBJECT_KEY);
  if (!rawBuffer) return null;

  const decrypted = decryptSecretText(rawBuffer.toString('utf8').trim(), cfg.sessionSecret);
  if (!decrypted) {
    throw new HttpError(
      500,
      'No se pudo descifrar el respaldo de soluciones en R2 (verifica SESSION_SECRET / KEY_TURSO).'
    );
  }

  try {
    return JSON.parse(decrypted) as CtfSolutionsBackupPayload;
  } catch {
    throw new HttpError(500, 'El respaldo descifrado de R2 no contiene JSON válido.');
  }
}
