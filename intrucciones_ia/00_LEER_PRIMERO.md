# 00 - LEER PRIMERO (Mapa Rápido para IAs)

> **Objetivo:** Ahorrar tokens. Lee este archivo antes de explorar el repositorio. No hagas búsquedas globales innecesarias.

## Reglas Inquebrantables
1. **Integración visual unificada con raíz y tema Cyberpunk en `/olimpiadas/`:**
   - `index.html`, `lista.html` y `lista/index.html` conservan intacta su lógica de Issues/Catálogo, comparten `/olimpiadas/styles.css` (efectos de brillo fugaz en botones, paleta `#FFFFFF` / `#0F4C81` / `#1D4ED8` / `#EFF6FF`, footer unificado) y enlazan a `/olimpiadas/`.
   - El portal `/olimpiadas/` (`olimpiadas/index.html`) aplica el tema oscuro glassmorphism (`olimpiadas/cyberpunk.css` + `olimpiadas/cyberpunk-fx.js`) conservando compatibilidad con los tokens CSS institucionales; `/olimpiadas/admin/` mantiene la consola administrativa institucional.
   - Logos oficiales locales en `img/`: `LOGO_UPTPC.png`, `cyt.png`, `educacion.png`, `mincyt.png`.
   - Mantener `lista.html` y `lista/index.html` sincronizados.
2. **Todo el subsistema de Olimpiadas vive aislado en `olimpiadas/`** (y su puente mínimo Vercel en `api/olimpiadas.ts` + `vercel.json`).
3. **100% TypeScript estricto + cero duplicación (DRY):**
   - Tipos y utilidades compartidas entre cliente y servidor en `olimpiadas/shared/`.
   - UI común (header, navegación, footer unificado, tabla de clasificación, vistas de criterios de rúbrica, modal de progreso/ramas/línea de tiempo, editor de integrantes/roles/equipo) en `olimpiadas/client/shared/`.
4. **Seguridad y secretos:**
   - NUNCA exponer `KEY_TURSO`, `GITHUB_TOKEN`, `GITHUB_TOKEN_OLIMPIADAS`, `REPO_CREATOR_TOKEN` ni `SESSION_SECRET` en `olimpiadas/client/` ni HTML. Usar `.env` localmente (ignorado por Git).

## Orden de Lectura Recomendado
1. `intrucciones_ia/00_LEER_PRIMERO.md` (este archivo)
2. `intrucciones_ia/01_ESTADO_ACTUAL.md` (estado real, tests, pendientes de entorno)
3. `intrucciones_ia/02_ARQUITECTURA_Y_API.md` (solo si vas a tocar backend, BD o endpoints)
4. `intrucciones_ia/03_REGLAS_Y_PLANTILLAS.md` (solo si vas a tocar roles, reglas o `README.md`)

## Mapa Exacto de Archivos
- `package.json`, `tsconfig.json`, `vercel.json`: Config TS, build `esbuild`, `build:static` -> `dist/` y rewrites `/olimpiadas/api/*` -> `api/olimpiadas.ts`.
- `api/olimpiadas.ts`: Puente serverless Vercel hacia `olimpiadas/server/handler.ts`.
- `api/repo-stats.ts`: Endpoint Vercel para `/lista` (estadísticas de árbol de archivos, commits, ramas y visitas de últimos 14 días vía GitHub Traffic API).
- `olimpiadas/shared/types.ts`: Interfaces TS compartidas (roles, olimpiadas, equipos, `TeamMember` con `role`/`isCaptain`, `ActivitySubtype` con `MEMBER_CHANGE`, rúbricas, logs).
- `olimpiadas/shared/utils.ts`: `slugify`, `sanitizeMembers`, `getTeamCaptain`, `isTeamCaptain`, `TEAM_MEMBER_ROLES`, `RUBRIC_PRESET_CRITERIA` (24 criterios sugeridos), `syncReadmeTemplateMembers`, `computeTotalScore`, permisos por rol, validadores.
- `olimpiadas/shared/readme.ts`: Plantilla oficial `DEFAULT_README_TEMPLATE`, `renderReadmeTemplate` y `validateReadmeContainsTeamAndRepo` (compartido entre servidor y vista previa del admin).
- `olimpiadas/server/config.ts`: Lectura de `KEY_TURSO`, `TURSO_DATABASE_URL`, `GITHUB_TOKEN`/`REPO_CREATOR_TOKEN`, `GITHUB_TOKEN_OLIMPIADAS`, `SESSION_SECRET` y credenciales Cloudflare R2 (`R2_*`).
- `olimpiadas/server/r2.ts`: Cliente AWS SigV4 sin dependencias externas para subir imágenes de eventos a Cloudflare R2.
- `olimpiadas/server/db.ts`: Cliente `@libsql/client`, DDL idempotente (7 tablas: 6 de olimpiadas + `institutional_repositories`) y semilla `CIENCIA_TECNOLOGIA`.
- `olimpiadas/server/crypto.ts`: `scrypt` + `timingSafeEqual`, firma HMAC-SHA256 de cookies/webhooks y cifrado AES-256-GCM para tokens OAuth en cookies.
- `olimpiadas/server/auth.ts`: Cookies `HttpOnly`, `resolveSessionUser`, `resolveParticipantSession`, `resolveParticipantOAuthToken`, `requireRole`.
- `olimpiadas/server/readme.ts`: Reexportación de plantilla y renderizado oficial desde `olimpiadas/shared/readme.ts`.
- `olimpiadas/server/autoEvaluate.ts`: Motor determinístico sin IA (`scoreRubricDeterministically`) para calificar criterios de rúbrica usando señales del repo y actividad Git.
- `olimpiadas/server/github.ts`: API REST GitHub (`UPTPC` org, GPL-3.0, topics, README, colaboradores `push`, auto-aceptación de invitaciones OAuth, ramas/commits, renombrado de repos, freeze `main`/`produccion`, `inspectRepositoryForDeterministicEval`).
- `olimpiadas/server/sync.ts`: Sincronización idempotente (`COMMIT`, `BRANCH`, `MERGE`) hacia Turso (`syncSingleTeam`, `syncTeamsForOlympiad`) + webhooks.
- `olimpiadas/server/router.ts`: Enrutador de toda la API `/olimpiadas/api/*`.
- `olimpiadas/server/handler.ts` y `dev-server.ts`: Adaptador HTTP Vercel/Node y servidor local.
- `olimpiadas/scripts/build-static.ts`: Empaquetado estático hacia `dist/` para despliegue en Vercel (`outputDirectory: "dist"`).
- `index.html` + `olimpiadas/client/institutional.ts`: Flujo OAuth `public_repo` + creación directa de repositorios institucionales (`UPTPC/<usuario>-<proyecto>`) en Turso/GitHub + subida directa navegador → `api.github.com`.
- `olimpiadas/index.html` + `olimpiadas/client/portal.ts` + `olimpiadas/cyberpunk.css` + `olimpiadas/cyberpunk-fx.js`: Portal de participantes (registro, edición de equipo por Capitán, criterios de rúbrica configurados, reglas/PDF en modal, avances, clasificación con podio Oro/Plata/Bronce).
- `olimpiadas/admin/index.html` + `olimpiadas/client/admin.ts`: Consola `SUPER_ADMIN` / `ADMIN` / `EVALUADOR` con polling en vivo (10s), rúbricas sugeridas, auto-evaluación determinística y gestión de equipos/integrantes.
- `olimpiadas/client/shared/teamMembersModal.ts`: Editor/modal compartido de integrantes, roles, capitanía y renombrado de equipo/proyecto/repositorio.
- `olimpiadas/assets/`: JS compilado (`portal.js`, `admin.js`, `institutional.js`, `competencias.js`, `competenciasAdmin.js`) generado por `npm run build`.
- **Subsistema Competencias CTF y Olimpiada IA (`/olimpiadas/competencias/`, `/olimpiadas/admin/competencias/`):**
  - `olimpiadas/shared/competenciasTypes.ts`, `olimpiadas/shared/competenciasUtils.ts`, `olimpiadas/shared/csvValidation.ts`, `olimpiadas/shared/routeSections.ts`: Contratos TS, cálculo de podio/CSV ranking, motor de validación CSV y enrutamiento independiente por sección con `pushState`/`popstate`.
  - `olimpiadas/server/competencias/{router,seed,aiExercisesSeed,pngGenerator,challenges,mappers,cryptoFlags}.ts`: API CTF + semilla `olimpiada-ia-2026` (20 ejercicios `ia_01..ia_20` con backfill v1→v2), generador PNG puro en `node:zlib` sin dependencias nativas y bóveda AES-256-GCM en R2.
  - `olimpiadas/competencias/index.html`, `olimpiadas/admin/competencias/index.html`, `olimpiadas/client/competencias.ts`, `olimpiadas/client/competenciasAdmin.ts`, `olimpiadas/client/competencias/{challengeLabs,iaAvatar,deployBadge}.ts`.
  - `olimpiadas/sql/migrations/{0001_init_competencias,0002_ia_dataset_challenges,0003_ia_dataset_v2,0004_ctf_evento_flyer}.sql`: Migraciones DDL para competencias, datasets duales/multimodales y flyers de evento.
- `olimpiadas/tests/{core,competencias,contrast}.test.ts`: Suite de pruebas unitarias, integración (libSQL en memoria) y regresión visual WCAG AA.

## Comandos Útiles
- `npm run typecheck` -> Verifica tipos TypeScript (`tsc --noEmit`).
- `npm run build` -> Typecheck + genera `olimpiadas/assets/{portal,admin,institutional}.js` + prepara `dist/`.
- `npm test` -> Ejecuta pruebas unitarias/integración con `node --test` contra libSQL en memoria.
- `npm run db:init` -> Crea/migra tablas y semilla `CIENCIA_TECNOLOGIA` en Turso usando `.env`.
- `npm run verify:live` -> Verifica Turso real + `GITHUB_TOKEN`/`GITHUB_TOKEN_OLIMPIADAS` (incluida lectura de GitHub Pages) + assets locales usando `.env`.
- `npm run dev:local` -> Servidor local en `http://localhost:3000/olimpiadas/` (carga `.env`).
