# 02 - ARQUITECTURA, BASE DE DATOS Y API

## Enrutamiento en Vercel
- `vercel.json` configura `cleanUrls: true`, `buildCommand: "npm run build"`, `outputDirectory: "dist"` y reescribe `/olimpiadas/api/:path*` -> `/api/olimpiadas?route=:path*`.
- **Rutas independientes por sección (rewrites + `olimpiadas/shared/routeSections.ts` + `dev-server.ts`):**
  - Admin Competencias (`/olimpiadas/admin/competencias/index.html`): `/ranking`, `/desafios`, `/equipos`, `/auditoria`, `/boveda` y `/olimpiadas/admin/competencias/[<slug>/]{ranking|desafios|equipos|auditoria|boveda}`.
  - Portal Competencias (`/olimpiadas/competencias/index.html`): `/competencias`, `/olimpiadas/competencias/<slug>/desafios`, `/olimpiadas/competencias/<slug>/ranking`.
  - Admin Olimpiadas (`/olimpiadas/admin/index.html`): `/olimpiadas/admin/{monitoreo|olimpiadas|evaluacion|usuarios}` y `/monitoreo`, `/evaluacion`, `/rubricas`, `/usuarios`.
  - Portal Olimpiadas (`/olimpiadas/index.html`): `/olimpiadas/{registro|reglas|avances|clasificacion}` y `/registro`, `/reglas`, `/avances`, `/clasificacion` (con soporte en `sanitizeOAuthNextPath` para regresar a la sección tras OAuth).
- Una función serverless (`api/olimpiadas.ts` -> `olimpiadas/server/handler.ts` -> `router.ts`) centraliza los endpoints `/olimpiadas/api/*`, y `api/repo-stats.ts` atiende `/api/repo-stats` para el popover de estadísticas y tráfico en `/lista`.

## Tablas en Turso (`libsql://repositorio-repouptpc.aws-us-east-2.turso.io`)
Ver SQL completo en `olimpiadas/sql/schema.sql`.
1. `olympiad_users`: `id, username, password_hash, role ('SUPER_ADMIN'|'ADMIN'|'EVALUADOR'), display_name, is_active, created_at`
2. `olympiads`: `id, name, slug, github_topic, category, max_members, max_repos_per_captain, description, image_url, readme_template, status ('DRAFT'|'ACTIVE'|'CLOSED'), created_by, created_at`
3. `olympiad_rubrics`: `id, olympiad_id, title, description, max_points, sort_order`
4. `olympiad_teams`: `id, olympiad_id, project_name, team_name, team_slug, github_repo, github_url, members_json, description, rubric_score, manual_bonus_score, evaluator_notes, main_frozen, github_pages_url, vercel_url, last_synced_at, created_at`
5. `olympiad_team_scores`: `id, team_id, rubric_id, score, updated_by, updated_at`
6. `olympiad_activity_logs`: `id, team_id, github_username, activity_type ('COMMIT'|'BRANCH'|'MERGE'), event_subtype ('COMMIT'|'MERGE'|'CREATED'|'UPDATED'|'DELETED'|'MEMBER_CHANGE'), ref_name, summary, external_id, recorded_at`
7. `institutional_repositories`: `id, repo_name, repo_url, github_username, rol, programa, tipo_titulo, areas_json, authors_json, tutor_metodologico, tutor_empresarial, project_name, project_description, license_key ('gpl-3.0'), files_count, readme_committed, invitation_accepted, edition_branch ('edicion'), main_protected, created_at`
8. `ctf_eventos`: `id, slug, nombre, anio, descripcion, duracion_minutos, habilitado, iniciado, estado ('archivado'|'borrador'|'activo'|'finalizado'), tiempo_inicio_global, audios_manifest_json, flyer_url, created_at, updated_at`
9. `ctf_desafios`: `id, evento_id, slug, nombre, descripcion, tipo, flag, flag_alternativa, flag_es_hash, solucion_admin, pistas_json, puntaje, orden, activo, requiere_archivo, modo_validacion ('flag'|'dataset_csv'|'respuesta_corta'), validation_rules_json, created_at, updated_at`
10. `ctf_desafio_datasets`: `desafio_id (PK FK), input_filename, input_csv, input2_filename, input2_csv, expected_filename, expected_csv, updated_at` (almacena CSV/TXT/JSON y tokens `base64:<mime>;...` para imágenes PNG generadas/subidas sin depender de binarios nativos en Vercel).
11. `ctf_equipos`: `id, evento_id, nombre_equipo, codigo_equipo, repo_url, deployment_url, puntuacion_total, tiempo_inicio, inicio_tardio, estado, tiempo_acumulado, tiempo_finalizacion, desafios_completados, completado, created_at, updated_at`
12. `ctf_participantes`: `id, evento_id, equipo_id, nombre, cedula, created_at` (`UNIQUE(evento_id, cedula)`)
13. `ctf_desafios_completados`, `ctf_intentos_flag`, `ctf_estado_retos`, `ctf_desafios_log`: Progreso de banderas, auditoría/rate-limit, estado por equipo/reto (reemplazo serverless de `$_SESSION`) y bitácora.

## Endpoints `/olimpiadas/api/*` (y `/api/repo-stats`)
- `GET /api/repo-stats?repo=<nombre>&branch=<rama>`: Devuelve estadísticas de archivos, commits, ramas y visitas de los últimos 14 días (GitHub Traffic API) para `/lista`.
- `GET /health`: Verifica conexión e inicialización de esquema.
- `GET /auth/me`, `POST /auth/login`, `POST /auth/logout`: Sesión cookie `HttpOnly` (`uptpc_olimpiadas_session`).
- `PATCH /auth/password`: Cambio de contraseña propio para cualquier usuario autenticado (`SUPER_ADMIN`, `ADMIN`, `EVALUADOR`).
- `GET /auth/github/status`, `GET /auth/github/login` (`?next=/|/lista|/olimpiadas/&scope=public_repo`), `GET /auth/github/callback`, `POST /auth/github/logout`: Sesión de participante/usuario con GitHub OAuth (`uptpc_participant_session`, con token AES-256-GCM cifrado cuando se autoriza `public_repo`).
- `GET /institutional/repos` (`?scope=public` índice público sin cédulas para buscador `/lista`, o sesión usuario/`?scope=all` staff), `POST /institutional/repos/create`, `PATCH /institutional/repos/:id/files`: Registro en Turso y creación automática en `UPTPC/<usuario>-<proyecto>` con GNU GPL v3.0, GitHub About (`<=350` chars con Producción, Integrantes y Tutor sin cédulas), hasta 20 topics buscables, `README.md`, auto-aceptación de invitación, subida directa navegador → `api.github.com` y creación post-entrega de la rama `edicion` + Ruleset de protección sobre `main` (sin afectar a `/olimpiadas/`). Respalda `GITHUB_TOKEN` con `GITHUB_TOKEN_OLIMPIADAS` si el primero devuelve `401`/`403`.
- `GET /my-teams`: Equipos y conteo de commits/ramas/merges asociados al usuario participante autenticado.
- `GET /users`, `POST /users`, `PATCH /users/:id`, `DELETE /users/:id`: Solo `SUPER_ADMIN` (CRUD total de `ADMIN`/`EVALUADOR`, protege eliminación/alteración de `CIENCIA_TECNOLOGIA`).
- `GET /olympiads` (`?scope=all` si autenticado): Lista olimpiadas (incluye `category`).
- `GET /olympiads/default-template`: Devuelve borrador oficial (`SUPER_ADMIN`/`ADMIN`).
- `POST /olympiads`, `PATCH /olympiads/:id`, `DELETE /olympiads/:id`, `POST /olympiads/:id/duplicate`: CRUD completo (`SUPER_ADMIN`; `ADMIN` edita `readmeTemplate`, `maxMembers` y `maxReposPerCaptain`). Al cambiar a `CLOSED`, `PATCH /olympiads/:id` congela `main` y `produccion` en GitHub y devuelve `closureSummary`.
- `POST /olympiads/:id/auto-evaluate`: (`SUPER_ADMIN`/`ADMIN`) Sincroniza commits/ramas/merges por equipo (`syncSingleTeam`), inspecciona el árbol `HEAD`/`main` en GitHub (`inspectRepositoryForDeterministicEval`), calcula puntajes determinísticos (`scoreRubricDeterministically`), guarda en `olympiad_team_scores` vía batch SQL, recalcula `rubric_score`, actualiza notas `[Auto-Eval]` y devuelve `results` + `warnings`.
- `POST /uploads/olympiad-image`: Sube imagen o flyer de evento/olimpiada (PNG/JPG/WEBP/GIF <= 3 MB) a Cloudflare R2 vía SigV4 y devuelve `imageUrl` público (`SUPER_ADMIN`/`ADMIN`).
- `GET /resources/git-cheatsheet` (`?download=1` opcional): Sirve la Hoja de Referencia GitHub Git (PDF en Cloudflare R2 `docs/hoja-referencia-github-git.pdf`) en modo `inline` (para visor modal) o `attachment` (descarga directa).
- `GET /rubrics?olympiadId=`, `POST /rubrics`, `PATCH /rubrics/:id`, `DELETE /rubrics/:id`: Consulta pública de criterios (usada por `/olimpiadas/` y `/olimpiadas/admin/`) y gestión CRUD (`SUPER_ADMIN`/`ADMIN`).
- `GET /teams?olympiadId=`: Clasificación exclusiva de equipos participantes (`rubric_score + manual_bonus_score` descendente) + conteos `C/R/M` (excluye `MEMBER_CHANGE`).
- `PATCH /teams/:id`, `DELETE /teams/:id`: Edición (respetando `max_members`, preservando roles/capitanía y sincronizando colaboradores) y eliminación de equipos en Turso (`SUPER_ADMIN`).
- `PUT /teams/:id/members`: Permite al Capitán del equipo (`isTeamCaptain`), a `ADMIN` o a `SUPER_ADMIN` editar proyecto, descripción, nombre del equipo, nombre de repositorio (renombrado en GitHub con respaldo `GITHUB_TOKEN_OLIMPIADAS` → `GITHUB_TOKEN`), integrantes (hasta `max_members`), roles, capitanía y reenvío de invitaciones (`reinviteAll`), sincronizando colaboradores, regenerando/validando `README.md` y registrando bitácora `MEMBER_CHANGE`.
- `POST /teams/register`: Inscripción pública en olimpiada `ACTIVE` -> crea repo en `UPTPC/`, aplica GPL-3.0 + topics + `README.md`, invita colaboradores y guarda en Turso respetando `max_members` y `max_repos_per_captain`.
- `GET /teams/:id/scores`: Detalle de rúbricas y puntajes del equipo (staff).
- `PUT /teams/:id/rubric-scores`: Guarda puntajes de rúbrica y recalcula `rubric_score` (`SUPER_ADMIN`/`ADMIN`).
- `PATCH /teams/:id/bonus`: Actualiza `manual_bonus_score` y `evaluator_notes` (`SUPER_ADMIN`/`ADMIN`/`EVALUADOR`).
- `PATCH /teams/:id/freeze`: Congela/descongela `main` en Turso e intenta branch protection en GitHub (`SUPER_ADMIN`/`ADMIN`).
- `GET /teams/:id/pages`, `POST /teams/:id/pages`: Consulta o activa/actualiza GitHub Pages (`auto` detecta `.github/workflows` con `actions/deploy-pages` para modo `workflow` y ejecuta `workflow_dispatch`, o usa `legacy` en rama `produccion`/`main` carpeta `/`/`/docs` con creación automática de `produccion` desde `main`) usando `GITHUB_TOKEN_OLIMPIADAS` (con respaldo a `GITHUB_TOKEN`), y persiste `github_pages_url` en `olympiad_teams`. Accesible para integrantes registrados del equipo (`POST` bloqueado si la olimpiada está `CLOSED`) y staff (`SUPER_ADMIN`/`ADMIN`; `EVALUADOR` solo lectura en `GET`).
- `PATCH /teams/:id/deploy-url`: Guarda o limpia `vercel_url` (validado HTTPS público vía `normalizeDeployHttpUrl`) en `olympiad_teams` para mostrar el botón **Vercel** en la tabla de posiciones (`/olimpiadas/` y `/olimpiadas/admin/`). Accesible para integrantes registrados (`409` si la olimpiada está `CLOSED`) y `SUPER_ADMIN`/`ADMIN`.
- `GET /progress?olympiadId=&teamId=&githubUsername=`: Conteo individual de integrantes del equipo (`userSummaries`), ciclo de vida de ramas (`branchInsights` y `totals` filtrados por `teamId`), tabla resumen comparativa de todos los equipos de la olimpiada (`teamSummaries`) y `logs` para la línea de tiempo visual. Los participantes solo pueden consultar detalle (`teamId`) de su propio equipo (`403` si consultan otro), mientras el staff (`SUPER_ADMIN`, `ADMIN`, `EVALUADOR`) puede inspeccionar cualquier repositorio desde el modal en `/olimpiadas/admin/`.
- `POST /sync`: Sincroniza ramas, commits y merges desde GitHub API hacia Turso (`olympiadId`, opcional `teamId`).
- `POST /github-webhook`: Procesa eventos GitHub `push`, `create` y `delete` de repos participantes.

### Subsistema Competencias CTF (`/competencias/*`)
- `GET /competencias` (`?scope=all` staff), `POST /competencias`, `GET /competencias/:slug`, `PATCH /competencias/:slug`: Gestión de hackatones CTF.
- `POST /competencias/:slug/habilitar`, `iniciar`, `detener`, `reiniciar`, `GET /tiempo` (emite cabecera `X-Secret-Flag`), `GET /ranking` y `GET /ranking/csv`.
- `GET/POST /competencias/:slug/equipos`, `POST /equipos/unirse`, `POST /equipos/acceso` (cédula), `PATCH/DELETE /equipos/:id`, `GET /mi-equipo`, `POST /logout` (`uptpc_ctf_session` HMAC cookie).
- `GET /competencias/:slug/retos` (nunca expone flags ni respuestas esperadas), `GET /admin/retos` (`solucionAdmin` exclusivo `SUPER_ADMIN`), `POST/PATCH/DELETE /retos`, `POST /retos/estado-masivo` (`{ ids, activo }`, activación/desactivación por lote solo `ADMIN`/`SUPER_ADMIN`), `POST /retos/:id/flag` (valida banderas, CSV vía `csvValidation.ts` o respuesta corta; límite 429: 10/min), `GET /intentos`.
- `GET /competencias/:slug/retos/:id/dataset` (`ADMIN`/`SUPER_ADMIN`, devuelve entradas y esperado para edición CRUD) y `GET /competencias/:slug/retos/:id/dataset/{input|input2|expected}` (`?download=1` opcional; `input`/`input2` accesibles a equipos inscritos y staff tras autenticación; `expected` exclusivo `ADMIN`/`SUPER_ADMIN`). Sirve PNG binarios (`base64:image/png;...`), JSON, TXT/MD o CSV con BOM según extensión.
- `GET/POST /competencias/:slug/lab/*`: Laboratorios serverless (`login-inseguro`, `crypto`, `buffer-overflow`, `desafio4`, `api-vulnerable`, `estego`, `biometrico`, `robo-banco`, `dynamic`, `ctf-2025`).
- `GET/POST /competencias/admin/solutions-backup` (`?evento=<slug>` opcional para filtrar estrictamente al evento consultado con fallback a Turso si el archivo R2 aún no incluye eventos recientes): Bóveda cifrada AES-256-GCM en Cloudflare R2 (`competencias/private/ctf-solutions-backup.enc.json`), exclusiva de `SUPER_ADMIN`.
