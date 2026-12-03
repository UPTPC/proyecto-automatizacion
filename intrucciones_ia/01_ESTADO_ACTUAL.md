# 01 - ESTADO ACTUAL DEL PROYECTO

**Última actualización:** 2026-12-02
**Estado general:** Implementación completa, tablas SQL creadas en Turso remoto y verificado con `npm run build` + `npm test`.

## Qué está implementado y verificado
- [x] Integración visual unificada en `index.html`, `lista.html`, `lista/index.html`, `olimpiadas/index.html` y `olimpiadas/admin/index.html` con efectos de brillo fugaz en botones, enlaces directos a `/olimpiadas/` y logos locales (`LOGO_UPTPC.png`, `cyt.png`, `educacion.png`, `mincyt.png`).
- [x] Interfaz cyberpunk glassmorphism en `/olimpiadas/` (`olimpiadas/cyberpunk.css` + `olimpiadas/cyberpunk-fx.js`) con lienzo de fondo, efectos de brillo/tilt y controles de tema/audio en el HUD.
- [x] En `/olimpiadas/`, si no hay olimpiadas `ACTIVE`, se oculta el formulario de inscripción y se muestran directamente los resultados de ediciones anteriores (`CLOSED`) con medallas Oro, Plata y Bronce en el podio.
- [x] Botones de navegación unificados (`Portal Olimpiadas`, `Panel Admin / Evaluador`, `Catálogo` `/lista`, `Inicio` `/`) con `cleanUrls: true` en Vercel (`/lista` sin `.html`).
- [x] En `/lista` ("Repositorios UPTPC"): tarjetas KPI corregidas con contraste legible, carga completa paginada desde GitHub API, paginador frontend para > 30 proyectos y popover interactivo de estadísticas al pasar el mouse (incluyendo visitas de los últimos 14 días vía `api/repo-stats.ts`).
- [x] En `/olimpiadas/admin/`: CRUD total para `SUPER_ADMIN` (olimpiadas, usuarios, equipos, rúbricas con catálogo de 24 criterios sugeridos `RUBRIC_PRESET_CRITERIA`, cambio de contraseña propio con ojitos para mostrar/ocultar contraseñas) y acceso directo destacado para crear olimpiadas.
- [x] Visibilidad de criterios de rúbrica para usuarios en `/olimpiadas/`: los criterios configurados en `/olimpiadas/admin/` (`GET /rubrics?olympiadId=`) se muestran dinámicamente en las pestañas **Registrar / Editar Equipo** (resumen lateral), **Reglas, Rúbrica y Guía Git** (tabla completa de criterios y puntajes máximos) y **Clasificación y Puntos** (desglose oficial debajo de la tabla de posiciones).
- [x] Auto-evaluación determinística de rúbricas (`POST /olympiads/:id/auto-evaluate`, `autoEvaluate.ts`, `inspectRepositoryForDeterministicEval`): sincroniza primero la actividad de GitHub hacia Turso (`syncSingleTeam`), inspecciona el árbol de archivos (`HEAD` con fallback `main`), reconoce múltiples lenguajes/motores incluyendo Godot (`.gd`, `.gdshader`, `project.godot`), IoT (`.ino`), notebooks (`.ipynb`), móvil/C++, licencia, README y pruebas (excluyendo sidecars `.uid`/`.import`), actualiza puntajes por criterio en `olympiad_team_scores` vía batch SQL, recalcula `rubric_score`, muestra el resumen `[Auto-Eval]` en su propio banner diagnóstico (`#eval-auto-summary`) sin ensuciar el input `Observaciones del Evaluador` (`#eval-notes` separado mediante `splitEvaluatorNotes`), reporta advertencias GitHub si existen y refresca de inmediato los inputs de evaluación en `/olimpiadas/admin/`.
- [x] Al cerrar una olimpiada (`status = 'CLOSED'`), el servidor congela automáticamente las ramas `main` y `produccion` de los repositorios participantes en GitHub y devuelve un resumen de bloqueo.
- [x] Gestión de integrantes, roles (`TEAM_MEMBER_ROLES`), capitanía (`isCaptain`) y edición de equipo/proyecto/repositorio (`PATCH /teams/:id/members`) para `SUPER_ADMIN` y para el Capitán del equipo desde `/olimpiadas/` (editor inline en la pestaña de equipo y modal), con sincronización de colaboradores, renombrado en GitHub, regeneración/validación de `README.md` (`validateReadmeContainsTeamAndRepo`) y registro de bitácora `MEMBER_CHANGE` (excluido del conteo de ramas y autores).
- [x] Máximo de participantes por equipo (`max_members`) configurable por olimpiada desde `SUPER_ADMIN` (Crear, Editar, Duplicar) y aplicado dinámicamente en `/olimpiadas/`.
- [x] Portal `/olimpiadas/` bloqueado hasta iniciar sesión con GitHub (`#participant-login-gate`); al autenticarse desbloquea pestañas y muestra línea de tiempo visual de commits/merges, ramas creadas/actualizadas/eliminadas/más activa y conteo individual por usuario.
- [x] Cada olimpiada admite `description` e `imageUrl` (imagen del evento subida a Cloudflare R2 desde `/olimpiadas/admin/` y mostrada en `/olimpiadas/`).
- [x] En `/` (`index.html`): Login obligatorio con GitHub (`public_repo`), registro en Turso (`institutional_repositories`), creación automática en `UPTPC/<usuario>-<proyecto>` con licencia GNU GPL v3.0, generación de `README.md`, subida múltiple directa navegador → `api.github.com` sin límite de 3 MB de Vercel y **Opción A selectiva** (aplica a todo rol desde `/`: tras subir entrega inicial en `main`, crea rama `edicion` y aplica Ruleset en `main` bloqueando borrados, force-push y exigiendo Pull Request; los repositorios de `/olimpiadas/` mantienen `main` abierta).
- [x] Tablas SQL (`olimpiadas/sql/schema.sql`) creadas y migradas en Turso remoto (`libsql://repositorio-repouptpc.aws-us-east-2.turso.io`) y semilla `CIENCIA_TECNOLOGIA` verificada.
- [x] `npm run build` (`typecheck` + `esbuild` + `build:static`) y `npm test` (23 pruebas en 5 suites sobre libSQL en memoria) aprobados.

## Variables de Entorno Requeridas en Vercel (Producción)
1. `KEY_TURSO`: Token de acceso de Turso (obligatorio).
2. `TURSO_DATABASE_URL`: Opcional; por defecto `libsql://repositorio-repouptpc.aws-us-east-2.turso.io`.
3. `GITHUB_TOKEN` (o `REPO_CREATOR_TOKEN`): Token PAT con `Administration (Read/Write)` y `Contents (Read/Write)` en `UPTPC`.
4. `GITHUB_CLIENT_ID` y `GITHUB_CLIENT_SECRET`: Opcional; habilitan el botón "Iniciar sesión con GitHub" (OAuth) en `/olimpiadas/`. Callback: `https://repositorio.uptpc.edu.ve/olimpiadas/api/auth/github/callback`.
5. `SESSION_SECRET`: Opcional; recomendado para firmar cookies de sesión.
6. `GITHUB_WEBHOOK_SECRET`: Opcional; valida `X-Hub-Signature-256` en `/olimpiadas/api/github-webhook`.
7. Cloudflare R2 (para subir imágenes de eventos desde `/olimpiadas/admin/`): `R2_ACCOUNT_ID`, `R2_ENDPOINT`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_TOKEN`.
