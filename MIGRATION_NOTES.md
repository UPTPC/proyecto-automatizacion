# Notas de Migración — Módulo Competencias (CTF Hackatón UPTPC)

**Fecha:** 2026-12-06  
**Origen legado:** `competencias/` (PHP 8.x + MySQL/MariaDB + Apache en red local, versiones `2025/` y `2026/`)  
**Destino productivo:** Stack nativo del sistema institucional UPTPC (**TypeScript + HTML/Bootstrap 5 + `esbuild` + Vercel Node Serverless + `@libsql/client` en Turso + Cloudflare R2**).

---

## 1. Adaptación al Stack Real del Repositorio (Decisión Arquitectónica)

El proyecto productivo en Vercel **no utiliza Next.js, Drizzle ORM, Tailwind CSS ni Vercel Blob**; opera con:
- Frontend estático compilado con `olimpiadas/scripts/build-static.ts` + clientes TypeScript empaquetados con `esbuild` (`olimpiadas/client/*.ts` → `olimpiadas/assets/*.js`) manteniendo Bootstrap 5 y la estética cyberpunk institucional (`olimpiadas/styles.css` + `olimpiadas/cyberpunk.css`).
- Un router TypeScript unificado serverless (`api/olimpiadas.ts` → `olimpiadas/server/router.ts`) conectado a **Turso (libSQL)** mediante `@libsql/client`.
- Almacenamiento de objetos ya configurado sobre **Cloudflare R2** (`olimpiadas/server/r2.ts`).

**Decisión:** Se integra Competencias **nativamente** en esta arquitectura en lugar de introducir un segundo framework (Next.js/Drizzle), lo que evita romper `/`, `/lista`, `/olimpiadas` y `/olimpiadas/admin`, mantiene el proyecto por debajo del límite de **12 Serverless Functions** de Vercel Hobby (solo 2 funciones en `api/`), y reutiliza la autenticación HMAC (`uptpc_olimpiadas_session`) de `SUPER_ADMIN`, `ADMIN` y `EVALUADOR`.

---

## 2. Inventario de Archivos PHP y Equivalente TypeScript

| Origen PHP / SQL (`competencias/`) | Destino TypeScript / HTML / R2 | Estado |
|---|---|---|
| `hackathon.sql` / `sql/hackathon.sql` | `olimpiadas/sql/migrations/0001_init_competencias.sql`, `olimpiadas/sql/schema.sql`, `olimpiadas/server/db.ts` | Migrado (solo esquema + seed 2025/2026, sin equipos de prueba) |
| `2026/conf/db.php` | `olimpiadas/server/db.ts` (`TURSO_DATABASE_URL` + `KEY_TURSO`) | Migrado (credenciales hardcodeadas `root/01012023` eliminadas) |
| `2026/conf/functions.php` | `olimpiadas/shared/competenciasUtils.ts`, `olimpiadas/server/competencias/router.ts`, `challenges.ts` | Migrado y modularizado |
| `2026/conf/header.php` y `footer.php` | `olimpiadas/client/shared/layout.ts` (cabecera general intacta: Inicio, Portal Olimpiadas, Catálogo) | Reutilizado |
| `2026/conf/sync_sys.php` + tabla `sys_cfg` | **Eliminado** (no aplica integridad por archivo PHP en Vercel) | Descartado / Reemplazado por RBAC, rate limiting e `ctf_intentos_flag` |
| `2026/index.php` y `2026/unirse_equipo.php` | `olimpiadas/competencias/index.html`, `olimpiadas/client/competencias.ts`, `POST /competencias/:slug/equipos*` | Migrado con cookie firmada `uptpc_ctf_session` |
| `2026/verificar_bandera.php` | `POST /competencias/:slug/retos/:id/flag` (`router.ts`) | Migrado + transacción atómica + rate limit `10 req/min` + registro en `ctf_intentos_flag` |
| `2026/iniciar_tiempo.php`, `actualizar_estado_hackathon.php`, `estado_hackathon.php` | `POST /competencias/:slug/iniciar`, `/detener`, `/reiniciar`, `GET /competencias/:slug/tiempo` | Migrado |
| `2026/equipos.php` | `olimpiadas/admin/competencias/index.html`, `olimpiadas/client/competenciasAdmin.ts`, endpoints `/admin` | Migrado + export CSV + columna `Ver Despliegue` |
| `2026/obtener_actualizaciones_*.php`, `obtener_ranking_actual.php`, `obtener_nuevos_equipos.php`, `obtener_estado_*.php` | `GET /competencias/:slug/ranking`, `/tiempo`, `/mi-equipo`, `/lab/biometrico/estado` | Consolidado con cálculo local de reloj + refresco cada 12–30 s |
| `2026/conf/desafios.log` | Tabla Turso `ctf_desafios_log` (Vercel serverless es de solo lectura) | Migrado a BD |
| `2026/conf/ia_avatar.js` y `ia_avatar.css` | `olimpiadas/client/competencias/iaAvatar.ts` + estilos en `competencias/index.html` | Replicado (TTS/WebSpeech + MP3 desde R2 por hitos de banderas) |
| `2026/audios/*.mp3` y `2025/audios/*.mp3` (`~2.4 MB` total) | `olimpiadas/scripts/upload-competencias-assets.ts` → **Cloudflare R2** (`R2_PUBLIC_URL/competencias/...`) | Alojado fuera del bundle serverless |
| `2026/hacker.png`, `2025/reverse_challenge.zip`, `2025/mystery_image.jpeg`, `2025/promocion_sospechosa.jpg`, `2025/secret_files.zip` | **Cloudflare R2** (`R2_PUBLIC_URL/competencias/...`) | Descarga estática desde CDN/R2 |
| `2026/documentacion_desafios.php` y soluciones en claro | Turso (`ctf_desafios.solucion_admin`) + respaldo cifrado AES-256-GCM en **Cloudflare R2** (`competencias/private/ctf-solutions-backup.enc.json`) | Protegido; solo visible y editable para **`SUPER_ADMIN`** |
| `2026/Inscripción individual trayectos - DeepSeek.html` | Página guardada de DeepSeek Chat sin lógica institucional | Descartado |

---

## 3. Decisiones por Desafío CTF (2026 Canónico y 2025 Archivado)

### Edición 2026 (10 Desafíos Canónicos)
Al inspeccionar el código real en `competencias/2026/`, **ningún reto de 2026 invoca `exec()` ni requiere compilación C en tiempo de ejecución ni hardware biométrico real**:

1. **`login_inseguro` (`login_inseguro.php` → Integrado):** Mantiene la pista en comentario HTML, mensajes burlones de consola y verificación en backend (`POST /competencias/:slug/lab/login-inseguro`) → **Migrado al 100 %**.
2. **`crypto` (`crypto.php` → Integrado):** Bloque Base64 × 10 etapas (`H4CK4TH0N_3P1C_D3CRYPT10N` → `FLAG{CRYPTO_MASTER}`) validado en `POST /competencias/:slug/lab/crypto` → **Migrado al 100 %**.
3. **`buffer_overflow` (`challenge_buffer_overflow.php` → Integrado):** Al revisar [`functions.php`](competencias/2026/conf/functions.php) se comprobó que es una **simulación en servidor** (`strlen(input) > 64` con `FLAG_SECRETA` o sufijo `f1e2d3c4`), sin llamadas `exec()`. Se replica exactamente en `POST /competencias/:slug/lab/buffer-overflow` + visualizador interactivo de stack x86 → **Migrado al 100 %**.
4. **`command_injection` / Terminal Kali SSH (`desafio4.php` → Integrado):** Emulador de terminal Kali + SSH ficticia hacia `server-hackaton.uptpc.edu.ve` en cliente TS (`local/remote/sudo su`) + validación de sectores (`IABOSSFINAL` / `FLAG{SERVER_TERMINAL_MASTER_2026}`) y auditoría en `ctf_desafios_log` → **Migrado al 100 %**.
5. **`file_upload` / API REST Vulnerable (`api_vulnerable.php` + `api_lab.php` → Integrado):** Laboratorio HTTP (`GET /usuarios`, `GET|PUT|DELETE /usuario?id=`, `POST /login` con inyección `' OR '1'='1` → `FLAG{API_HACKED}`). Estado aislado por equipo en `ctf_estado_retos` sin tocar la BD institucional real → **Migrado con aislamiento**.
6. **`broken_auth` / Esteganografía (`estego_inicio.php` + `hacker.png` → Integrado):** Imagen `hacker.png` alojada en Cloudflare R2 (contiene el texto LSB `el ataque sera al amanecer`) + verificación en `POST /competencias/:slug/lab/estego`. No requiere `sharp`/`jimp` en runtime → **Migrado al 100 %**.
7. **`idor` / Astucia (`index.php` → Integrado):** Acepta tanto `FLAG{HTTP_HEADER_SECRET}` (inyectada en respuesta HTTP `X-Secret-Flag` de `/competencias/:slug` y `/api/competencias/:slug/estado`) como `FLAG{LOGIN_CLICKABLE_SECRET}` (elemento interactivo oculto `¿Olvidaste tu contraseña?`) → **Migrado al 100 %**.
8. **`biometrico` (`biometrico.php` → Integrado):** No depende de hardware; es un patrón 3×3 con código Morse en pantalla (`5-2-1-4-5-6-9-8-5`) y bloqueo temporal de 15 s tras 3 intentos fallidos. En lugar de `$_SESSION`, el contador y bloqueo se persisten en Turso (`ctf_estado_retos`) → **Migrado sin `$_SESSION`**.
9. **`xxe` / Banco Hack CSRF (`robo_banco.php` → Integrado):** Simulación bancaria (`mrbeast` y `hacker` con `$1,000,000` iniciales, transferencia limitada a `$160,000` por paso hasta acumular `$800,000` mediante manipulación GET/parámetros `origen=mrbeast&destino=hacker`, penalización persistente de 15 s ante abuso). En Vercel serverless el estado completo del banco y penalizaciones se persiste en `ctf_estado_retos` → **Adaptado de `$_SESSION` a Turso**.
10. **`race_condition` / Código Dinámico (`challenge_dynamic.php` → Integrado):** Reto en 3 etapas: header HTTP `X-Final-Challenge-Gateway: ?api_gateway=v2_token_endpoint&auth=UPTPC-2026-FINAL`, rotación de token cada 300 s, payload Base64 y límite de 3 intentos antes de regenerar código. Persistido por equipo en `ctf_estado_retos` en Turso → **Adaptado de `$_SESSION` a Turso**.

### Edición 2025 (Evento Archivado de Referencia)
Sembrada con `estado = 'archivado'` y `habilitado = 0` hasta que un administrador la habilite para consulta:
1. **`ctf` (`2025/challenge_ctf.php`):** Login SQLi simulado (`FLAG{SQL_INYECCION_EXITOSA}`).
2. **`re` (`2025/reverse_challenge.zip`):** Binario ELF descargable desde R2 (`2.7 KB`) para análisis local con `strings`/`ghidra`/`gdb` (`UniHacks2025` → `FLAG{REVERSE_IS_FUN}`).
3. **`crypto`:** Cadena Base64 `RkxBR3tFTF9ERVNFTkNSSVBUQURPUl9NQVNURVJ9` → `FLAG{EL_DESENCRIPTADOR_MASTER}`.
4. **`url` (`nivel4.php` → `nivel4d.php`):** Puzzle por parámetros GET (`p1=FL`, `p2=AG`, `p3={URL`, `p4=_HACK}`) → `FLAG{URL_HACK}`.
5. **`meta` (`mystery_image.jpeg`):** Análisis EXIF local descargable desde R2 (`FLAG{SOY_EINSTEIN_SIUUU}`).
6. **`promo` (`promocion_sospechosa.jpg`):** Análisis visual/imagen descargable desde R2 (`FLAG{SALDO_INSUFICIENTE}`).

---

## 4. Replicación de la IA Narradora
En PHP el comportamiento estaba dividido entre `conf/ia_avatar.js` (widget flotante interactivo con pistas sarcásticas, burlas por nivel de enojo 1–4, síntesis TTS y `window.speechSynthesis`) y `equipos.php` (reproducción de ~30 archivos `.mp3` en `audios/` al detectar cambios en puntuación y banderas).

En TypeScript se consolidó en `olimpiadas/client/competencias/iaAvatar.ts`:
- Conserva el widget flotante cyberpunk con los niveles de enojo `1..4` calculados por avance del equipo, silenciamiento (`🔇`/`🔊`), pistas específicas por desafío y burlas reactivas.
- Usa `HTMLAudioElement` con las URLs alojadas en **Cloudflare R2** (`audios_manifest_json`) para los eventos de éxito (`yay.mp3`), error (`no.mp3`), victoria (`ganador.mp3`) y alertas de banderas 1..5 en el monitor del evento y en la vista de sala; con respaldo automático en Web Audio API / `speechSynthesis` si el navegador restringe autoplay.

---

## 5. Seguridad, Extensiones de Esquema y Almacenamiento en R2

### Seguridad frente al código legado
1. **Flags y soluciones nunca van al bundle público ni a `dist/`:** `competencias/*.php` no se copia a `dist/` ni se sirve estáticamente. Los endpoints públicos (`GET /competencias/:slug`, `GET /competencias/:slug/retos`) filtran completamente `flag`, `flag_alternativa` y `solucion_admin`.
2. **Respaldo cifrado en Cloudflare R2 (`SUPER_ADMIN` exclusivo):** Las soluciones oficiales y el respaldo documental histórico (incluida la guía original de 2025/2026) se serializan en JSON, se cifran con **AES-256-GCM** (`encryptSecretText`) y se guardan en R2 (`competencias/private/ctf-solutions-backup.enc.json`). Únicamente usuarios autenticados con rol **`SUPER_ADMIN`** pueden consultar, editar o sincronizar dicho respaldo desde `/olimpiadas/admin/competencias/`.
3. **Unicidad de cédula por evento:** A diferencia del dump MySQL original (`UNIQUE(cedula)` global), `ctf_participantes` usa **`UNIQUE(evento_id, cedula)`** para que un participante histórico de 2025 pueda inscribirse en 2026 sin conflictos.
4. **Rate limiting serverless:** `POST /competencias/:slug/retos/:id/flag` consulta `ctf_intentos_flag` en los últimos 60 segundos y bloquea con HTTP `429` al superar **10 intentos por minuto** por equipo o IP.
5. **Reemplazo de `$_SESSION` administrativo:** En lugar de la clave fija `'robotica'` / `'cienciaytecnologia'` de `index.php`, la gestión administrativa usa las cuentas y cookies `HttpOnly` de `olympiad_users` (`SUPER_ADMIN` / `ADMIN` / `EVALUADOR`).

---

## 6. Supuestos Documentados y Riesgos Residuales
- **Supuesto de plataforma sin SSE:** Debido al límite de ejecución por petición en Vercel Hobby (10 s–60 s), los streams SSE largos pueden cortarse abruptamente. Se implementó sincronización híbrida (reloj local determinístico a 1 s + refresco ligero de ranking/estado cada 12 s).
- **Supuesto de almacenamiento R2:** Si las variables `R2_*` no están configuradas en un entorno de desarrollo local, las vistas públicas funcionan normalmente sin audios ni descargas remotas hasta ejecutar `npm run competencias:upload-assets`.
- **Riesgo residual de contenido público anterior:** Si el directorio fuente `competencias/` (PHP legado) existiera en un repositorio Git público, cualquier persona podría leer las flags originales de 2026 en texto plano. Para eventos en vivo futuros se recomienda rotar las flags y soluciones desde `/olimpiadas/admin/competencias/` (panel `SUPER_ADMIN`, opcionalmente marcando `flagEsHash = 1` para guardar solo SHA-256) y respaldar la bóveda cifrada en R2.
