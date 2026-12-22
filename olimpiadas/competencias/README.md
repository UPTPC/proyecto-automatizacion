# Módulo Competencias CTF (Hackatón UPTPC)

Subsistema CTF nativo integrado en el portal `/olimpiadas/` y consola administrativa `/olimpiadas/admin/`, migrado desde los proyectos PHP/MySQL `competencias/2025/` y `competencias/2026/`.

## Rutas principales

- **Portal público:** `/olimpiadas/competencias/` (hub), `/olimpiadas/competencias/<slug>/desafios`, `/olimpiadas/competencias/<slug>/ranking` (también `/competencias`)
- **Consola admin / evaluador:** `/olimpiadas/admin/competencias/` y secciones independientes `/ranking`, `/desafios`, `/equipos`, `/auditoria`, `/boveda` (o `/olimpiadas/admin/competencias/[<slug>/]<seccion>`)
- **API serverless:** `/olimpiadas/api/competencias/*`

## Arquitectura

- **Base de datos (Turso / libSQL):** Tablas `ctf_eventos` (incluyendo `flyer_url`), `ctf_desafios`, `ctf_desafio_datasets` (entrada #1/#2 + esperado + PNG `base64:`), `ctf_equipos`, `ctf_participantes` (`UNIQUE(evento_id, cedula)`), `ctf_desafios_completados`, `ctf_intentos_flag` (límite 10 intentos/minuto), `ctf_estado_retos` (estado persistente de laboratorios) y `ctf_desafios_log`.
- **Gestión administrativa de eventos y pruebas en caliente (`/olimpiadas/admin/competencias/`):** Modal **Nueva / Editar Olimpiada / Evento** con soporte para subir y mostrar **Flyer del Evento** (`flyer_url` en `ctf_eventos` vía Cloudflare R2 o fallback Turso) y eliminación directa de equipos de prueba desde **Ranking** o **Equipos** con limpieza atómica de participantes/cédulas (`DELETE /equipos/:id`).
- **Laboratorios interactivos (`olimpiadas/server/competencias/challenges.ts`):** Simulan en serverless TypeScript los retos #1 a #10 de `2026` (Login Inseguro, Crypto XOR/Hex/B64, Buffer Overflow simulado, Terminal Kali/SSH, API REST SQLi/CRUD, Esteganografía forense, Cabecera HTTP `X-Secret-Flag`, Patrón Biométrico Morse 3×3 con bloqueo 15s, Banco HACK CSRF hasta `$800k`, Código Dinámico con rotación Base64 cada 5 min) y `ctf_2025` (SQLi archivado de solo lectura).
- **Olimpiada IA (`olimpiada-ia-2026`, `aiExercisesSeed.ts` + `pngGenerator.ts` + `shared/csvValidation.ts`):** Semilla en borrador de **20 ejercicios variados** para Ingeniería en Mantenimiento Mecánico: 10 datasets de limpieza/cruce CSV de 1,000 registros (`ia_01`–`ia_10`) + 10 retos multimodales y multi-formato (`ia_11`–`ia_20`: cruce de 2 CSV, JSON→CSV, PNG rasterizados de placa de motor y tabla escaneada, bitácora `.txt`, manual técnico, cazador de alucinaciones `.csv`+`.txt`, catálogo EN/DE/PT, deducción lógica de taller y despacho integrador `.csv`+`.txt`). Incluye CRUD completo de archivos duales/binarios y selección múltiple con activación/desactivación masiva (`POST /retos/estado-masivo`) además del interruptor 1 a 1 en `/olimpiadas/admin/competencias/`.
- **Multimedia y Respaldo Cifrado (Cloudflare R2):**
  - Audios MP3 de la IA Narradora (`competencias/{2025,2026}/audios/*.mp3`) y entregables binarios/imágenes (`competencias/{2025,2026}/assets/*`) servidos desde `R2_PUBLIC_URL`.
  - Bóveda privada de soluciones y documentación histórica (`competencias/private/ctf-solutions-backup.enc.json`) cifrada con **AES-256-GCM**, accesible y sincronizable exclusivamente por `SUPER_ADMIN`.

## Comandos útiles

```bash
# Compilar tipos, bundles esbuild y dist/
npm run build

# Ejecutar pruebas automatizadas (core + competencias sobre libSQL in-memory)
npm test

# Subir audios, entregables y bóveda cifrada a Cloudflare R2 y actualizar rutas en Turso
npm run competencias:upload-assets

# Inicializar/migrar tablas en Turso remoto y verificar conexión en vivo
npm run db:init
npm run verify:live
```
