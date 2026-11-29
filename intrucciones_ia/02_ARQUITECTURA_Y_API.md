# 02 - ARQUITECTURA, BASE DE DATOS Y API

## Enrutamiento en Vercel
- `vercel.json` reescribe `/olimpiadas/api/:path*` -> `/api/olimpiadas?route=:path*`.
- Bloquea acceso estático directo a `/olimpiadas/(server|client|shared|tests)/*` redirigiendo a `__forbidden` (404 JSON).
- Una única función serverless (`api/olimpiadas.ts` -> `olimpiadas/server/handler.ts` -> `router.ts`) centraliza todos los endpoints.

## Tablas en Turso (`libsql://repositorio-repouptpc.aws-us-east-2.turso.io`)
Ver SQL completo en `olimpiadas/sql/schema.sql`.
1. `olympiad_users`: `id, username, password_hash, role ('SUPER_ADMIN'|'ADMIN'|'EVALUADOR'), display_name, is_active, created_at`
2. `olympiads`: `id, name, slug, github_topic, category, readme_template, status ('DRAFT'|'ACTIVE'|'CLOSED'), created_by, created_at`
3. `olympiad_rubrics`: `id, olympiad_id, title, description, max_points, sort_order`
4. `olympiad_teams`: `id, olympiad_id, project_name, team_name, team_slug, github_repo, github_url, members_json, description, rubric_score, manual_bonus_score, evaluator_notes, main_frozen, last_synced_at, created_at`
5. `olympiad_team_scores`: `id, team_id, rubric_id, score, updated_by, updated_at`
6. `olympiad_activity_logs`: `id, team_id, github_username, activity_type ('COMMIT'|'BRANCH'|'MERGE'), ref_name, summary, external_id, recorded_at`

## Endpoints `/olimpiadas/api/*`
- `GET /health`: Verifica conexión e inicialización de esquema.
- `GET /auth/me`, `POST /auth/login`, `POST /auth/logout`: Sesión cookie `HttpOnly` (`uptpc_olimpiadas_session`).
- `GET /users`, `POST /users`, `PATCH /users/:id`: Solo `SUPER_ADMIN` (crea/edita `ADMIN` y `EVALUADOR`, protege `CIENCIA_TECNOLOGIA`).
- `GET /olympiads` (`?scope=all` si autenticado): Lista olimpiadas (incluye `category`).
- `GET /olympiads/default-template`: Devuelve borrador oficial (`SUPER_ADMIN`/`ADMIN`).
- `POST /olympiads`: Crea olimpiada con categoría (`SUPER_ADMIN`).
- `POST /olympiads/:id/duplicate`: Duplica olimpiada (ej. 2026 → 2027) incluyendo plantilla `README.md` y rúbricas (`SUPER_ADMIN`).
- `PATCH /olympiads/:id`: `SUPER_ADMIN` edita todo (`status`, `category`, etc.); `ADMIN` solo `readmeTemplate`.
- `GET /rubrics?olympiadId=`, `POST /rubrics`, `PATCH /rubrics/:id`, `DELETE /rubrics/:id`: Gestión de rúbricas (`SUPER_ADMIN`/`ADMIN`).
- `GET /teams?olympiadId=`: Clasificación exclusiva de equipos participantes (`rubric_score + manual_bonus_score` descendente) + conteos `C/R/M`.
- `POST /teams/register`: Inscripción pública en olimpiada `ACTIVE` -> crea repo en `UPTPC/`, aplica GPL-3.0 + topics + `README.md`, invita colaboradores y guarda en Turso.
- `GET /teams/:id/scores`: Detalle de rúbricas y puntajes del equipo (staff).
- `PUT /teams/:id/rubric-scores`: Guarda puntajes de rúbrica y recalcula `rubric_score` (`SUPER_ADMIN`/`ADMIN`).
- `PATCH /teams/:id/bonus`: Actualiza `manual_bonus_score` y `evaluator_notes` (`SUPER_ADMIN`/`ADMIN`/`EVALUADOR`).
- `PATCH /teams/:id/freeze`: Congela/descongela `main` en Turso e intenta branch protection en GitHub (`SUPER_ADMIN`/`ADMIN`).
- `GET /progress?olympiadId=&teamId=&githubUsername=`: Resumen por usuario/equipo + logs recientes desde Turso.
- `POST /sync`: Sincroniza ramas, commits y merges desde GitHub API hacia Turso (`olympiadId`, opcional `teamId`).
- `POST /github-webhook`: Procesa eventos GitHub `push` y `create` de repos participantes.
