# 00 - LEER PRIMERO (Mapa Rápido para IAs)

> **Objetivo:** Ahorrar tokens. Lee este archivo antes de explorar el repositorio. No hagas búsquedas globales innecesarias.

## Reglas Inquebrantables
1. **Integración visual unificada con raíz:**
   - `index.html`, `lista.html` y `lista/index.html` conservan intacta su lógica de Issues/Catálogo, comparten `/olimpiadas/styles.css` (efectos de brillo fugaz en botones, paleta `#FFFFFF` / `#0F4C81` / `#1D4ED8` / `#EFF6FF`, footer unificado) y enlazan a `/olimpiadas/`.
   - Logos oficiales locales en `img/`: `LOGO_UPTPC.png`, `cyt.png`, `educacion.png`, `mincyt.png`.
   - Mantener `lista.html` y `lista/index.html` sincronizados.
2. **Todo el subsistema de Olimpiadas vive aislado en `olimpiadas/`** (y su puente mínimo Vercel en `api/olimpiadas.ts` + `vercel.json`).
3. **100% TypeScript estricto + cero duplicación (DRY):**
   - Tipos y utilidades compartidas entre cliente y servidor en `olimpiadas/shared/`.
   - UI común (header, navegación, footer unificado, tabla de clasificación, modal de progreso/ramas/línea de tiempo) en `olimpiadas/client/shared/`.
4. **Seguridad y secretos:**
   - NUNCA exponer `KEY_TURSO`, `GITHUB_TOKEN`, `REPO_CREATOR_TOKEN` ni `SESSION_SECRET` en `olimpiadas/client/` ni HTML. Usar `.env` localmente (ignorado por Git).

## Orden de Lectura Recomendado
1. `intrucciones_ia/00_LEER_PRIMERO.md` (este archivo)
2. `intrucciones_ia/01_ESTADO_ACTUAL.md` (estado real, tests, pendientes de entorno)
3. `intrucciones_ia/02_ARQUITECTURA_Y_API.md` (solo si vas a tocar backend, BD o endpoints)
4. `intrucciones_ia/03_REGLAS_Y_PLANTILLAS.md` (solo si vas a tocar roles, reglas o `README.md`)

## Mapa Exacto de Archivos
- `package.json`, `tsconfig.json`, `vercel.json`: Config TS, build `esbuild` y rewrites `/olimpiadas/api/*` -> `api/olimpiadas.ts`.
- `api/olimpiadas.ts`: Puente serverless Vercel hacia `olimpiadas/server/handler.ts`.
- `olimpiadas/shared/types.ts`: Interfaces TS compartidas (roles, olimpiadas, equipos, rúbricas, logs).
- `olimpiadas/shared/utils.ts`: `slugify`, `sanitizeMembers`, `syncReadmeTemplateMembers`, `computeTotalScore`, permisos por rol, validadores.
- `olimpiadas/shared/readme.ts`: Plantilla oficial `DEFAULT_README_TEMPLATE` y `renderReadmeTemplate` (compartido entre servidor y vista previa del admin).
- `olimpiadas/server/config.ts`: Lectura de `KEY_TURSO`, `TURSO_DATABASE_URL`, `GITHUB_TOKEN`/`REPO_CREATOR_TOKEN`, `SESSION_SECRET` y credenciales Cloudflare R2 (`R2_*`).
- `olimpiadas/server/r2.ts`: Cliente AWS SigV4 sin dependencias externas para subir imágenes de eventos a Cloudflare R2.
- `olimpiadas/server/db.ts`: Cliente `@libsql/client`, DDL idempotente (7 tablas: 6 de olimpiadas + `institutional_repositories`) y semilla `CIENCIA_TECNOLOGIA`.
- `olimpiadas/server/crypto.ts`: `scrypt` + `timingSafeEqual`, firma HMAC-SHA256 de cookies/webhooks y cifrado AES-256-GCM para tokens OAuth en cookies.
- `olimpiadas/server/auth.ts`: Cookies `HttpOnly`, `resolveSessionUser`, `resolveParticipantSession`, `resolveParticipantOAuthToken`, `requireRole`.
- `olimpiadas/server/readme.ts`: Plantilla oficial `DEFAULT_README_TEMPLATE` y `renderReadmeTemplate`.
- `olimpiadas/server/github.ts`: API REST GitHub (`UPTPC` org, GPL-3.0, topics, README, colaboradores `push`, auto-aceptación de invitaciones OAuth, ramas/commits, freeze `main`).
- `olimpiadas/server/sync.ts`: Sincronización idempotente (`COMMIT`, `BRANCH`, `MERGE`) hacia Turso + webhooks.
- `olimpiadas/server/router.ts`: Enrutador de toda la API `/olimpiadas/api/*`.
- `olimpiadas/server/handler.ts` y `dev-server.ts`: Adaptador HTTP Vercel/Node y servidor local.
- `index.html` + `olimpiadas/client/institutional.ts`: Flujo OAuth `public_repo` + creación directa de repositorios institucionales (`UPTPC/<usuario>-<proyecto>`) en Turso/GitHub + subida directa navegador → `api.github.com`.
- `olimpiadas/index.html` + `olimpiadas/client/portal.ts`: Portal de participantes (registro, reglas/PDF en modal, avances, clasificación).
- `olimpiadas/admin/index.html` + `olimpiadas/client/admin.ts`: Consola `SUPER_ADMIN` / `ADMIN` / `EVALUADOR` con polling en vivo (10s).
- `olimpiadas/assets/`: JS compilado (`portal.js`, `admin.js`, `institutional.js`) generado por `npm run build`.
- `olimpiadas/tests/core.test.ts`: Suite de pruebas unitarias e integración (libSQL en memoria).

## Comandos Útiles
- `npm run typecheck` -> Verifica tipos TypeScript (`tsc --noEmit`).
- `npm run build` -> Typecheck + genera `olimpiadas/assets/{portal,admin}.js`.
- `npm test` -> Ejecuta pruebas unitarias/integración con `node --test` contra libSQL en memoria.
- `npm run db:init` -> Crea/migra tablas y semilla `CIENCIA_TECNOLOGIA` en Turso usando `.env`.
- `npm run verify:live` -> Verifica Turso real + `GITHUB_TOKEN` + assets locales usando `.env`.
- `npm run dev:local` -> Servidor local en `http://localhost:3000/olimpiadas/` (carga `.env`).
