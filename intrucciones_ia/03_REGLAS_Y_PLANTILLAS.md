# 03 - ROLES, REGLAS Y PLANTILLAS

## Matriz de Roles
- **`SUPER_ADMIN`** (semilla: `CIENCIA_TECNOLOGIA` / `CYT01012023`):
  - Crea/activa/edita/cierra olimpiadas (al cerrar congela `main` y `produccion` en GitHub) y plantillas `README.md`.
  - Monitorea equipos y repositorios en tiempo real (polling 10s + refresco/sync inmediato).
  - Crea y gestiona cuentas `ADMIN` y `EVALUADOR`.
  - Gestiona equipos, integrantes/roles, rúbricas (`RUBRIC_PRESET_CRITERIA` o personalizadas), ejecuta auto-evaluación determinística, califica, congela `main` y asigna bonos.
- **`ADMIN`**:
  - Edita `readme_template`, `max_members` (máximo de participantes por equipo) y `max_repos_per_captain` (cantidad máxima de repositorios por capitán) de la olimpiada seleccionada.
  - Gestiona integrantes, roles y repositorios de equipos (`PUT /teams/:id/members`), configura rúbricas, ejecuta auto-evaluación determinística (`POST /olympiads/:id/auto-evaluate`), califica rúbricas por equipo y congela/descongela `main`.
  - NO puede crear `SUPER_ADMIN`, crear usuarios, eliminar equipos ni alterar `CIENCIA_TECNOLOGIA`.
- **`EVALUADOR`**:
  - Ve exclusivamente los proyectos participantes de la olimpiada.
  - Asigna `manual_bonus_score` y `evaluator_notes` (`Puntaje Total = Rúbrica + Manual`).
- **Participante / Equipo y Capitán** (`/olimpiadas/`):
  - Selecciona olimpiada `ACTIVE`, registra proyecto/equipo e integrantes con roles (`TEAM_MEMBER_ROLES`, 1-20 según `max_members`, respetando el cupo `max_repos_per_captain` configurado en la olimpiada; el primer integrante o marcado `isCaptain` es el **Capitán**).
  - El **Capitán** puede editar proyecto, nombre del equipo, nombre del repositorio, integrantes, roles y capitanía (`PUT /teams/:id/members`), lo que sincroniza colaboradores, renombra en GitHub si aplica, actualiza/valida `README.md` y deja bitácora `MEMBER_CHANGE`.
  - Consulta los criterios de rúbrica configurados para la olimpiada (pestañas Registrar/Editar Equipo, Reglas/Rúbrica y Clasificación), su tabla de avances (`COMMIT`, `BRANCH`, `MERGE`) respaldada en Turso y la clasificación oficial.

## Variables de Plantilla `README.md` (`olimpiadas/shared/readme.ts`)
- `{{NOMBRE_PROYECTO}}`, `{{NOMBRE_EQUIPO}}`, `{{DESCRIPCION_PROYECTO}}`
- `{{INTEGRANTE_1}}`, `{{INTEGRANTE_2}}`, `{{INTEGRANTE_3}}`, `{{INTEGRANTE_4}}` (incluyen `(Capitán)` y `[Rol]` cuando aplican; si hay menos integrantes se omiten automáticamente las líneas vacías `- {{INTEGRANTE_K}}`; `{{INTEGRANTES}}` también está soportado).
- `{{REPO_URL}}`, `{{REPO_SLUG}}`, `{{NOMBRE_OLIMPIADA}}`
- `validateReadmeContainsTeamAndRepo` asegura que el `README.md` actualizado contenga explícitamente el nombre del equipo y el slug del repositorio.

## Reglas Oficiales que Deben Permanecer Visibles
1. Licencia obligatoria **GNU GPL v3.0**.
2. Prohibido usar audios, música, imágenes, tipografías o videos con derechos de autor de terceros (causal de descalificación).
3. Se evalúan commits, organización de ramas y limpieza/documentación de producción según las rúbricas configuradas en `/olimpiadas/admin`; **siempre se evalúa `main`**.
4. Ramas: `main` (entrega oficial evaluada), `avance` (opcional intermedia), `produccion` (despliegues en tiempo real).
5. Flujo simple por **HTTPS** (usuario + PAT o gestor del editor) y compatibilidad con SSH.
6. Publicación web gratuita: **GitHub Pages** se activa en 1 clic desde `/olimpiadas/` (`POST /teams/:id/pages` con `GITHUB_TOKEN_OLIMPIADAS`, pues los estudiantes tienen rol Write y no ven `Settings -> Pages`), y **Vercel Hobby** se publica vía CLI local (`npx vercel login && npx vercel --prod`) al bloquear la importación web de repositorios de organizaciones (`UPTPC`).
