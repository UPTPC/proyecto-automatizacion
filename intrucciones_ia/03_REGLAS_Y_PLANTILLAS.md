# 03 - ROLES, REGLAS Y PLANTILLAS

## Matriz de Roles
- **`SUPER_ADMIN`** (semilla: `CIENCIA_TECNOLOGIA` / `CYT01012023`):
  - Crea/activa/edita olimpiadas y plantillas `README.md`.
  - Monitorea equipos y repositorios en tiempo real (polling 10s + refresco/sync inmediato).
  - Crea y gestiona cuentas `ADMIN` y `EVALUADOR`.
  - También puede gestionar rúbricas, calificar, congelar `main` y asignar bonos.
- **`ADMIN`**:
  - Edita `readme_template` de olimpiadas existentes.
  - Configura rúbricas, califica rúbricas por equipo y congela/descongela `main`.
  - NO puede crear `SUPER_ADMIN`, crear usuarios ni alterar `CIENCIA_TECNOLOGIA`.
- **`EVALUADOR`**:
  - Ve exclusivamente los proyectos participantes de la olimpiada.
  - Asigna `manual_bonus_score` y `evaluator_notes` (`Puntaje Total = Rúbrica + Manual`).
- **Participante / Equipo** (`/olimpiadas/`):
  - Selecciona olimpiada `ACTIVE`, registra proyecto/equipo e integrantes (1-4 usuarios GitHub).
  - Consulta su tabla de avances (`COMMIT`, `BRANCH`, `MERGE`) respaldada en Turso y la clasificación oficial.

## Variables de Plantilla `README.md` (`olimpiadas/server/readme.ts`)
- `{{NOMBRE_PROYECTO}}`, `{{NOMBRE_EQUIPO}}`, `{{DESCRIPCION_PROYECTO}}`
- `{{INTEGRANTE_1}}`, `{{INTEGRANTE_2}}`, `{{INTEGRANTE_3}}`, `{{INTEGRANTE_4}}` (si hay menos de 4 integrantes, se omiten automáticamente las líneas vacías `- {{INTEGRANTE_3}}` / `- {{INTEGRANTE_4}}`)
- `{{REPO_URL}}`, `{{REPO_SLUG}}`, `{{NOMBRE_OLIMPIADA}}`

## Reglas Oficiales que Deben Permanecer Visibles
1. Licencia obligatoria **GNU GPL v3.0**.
2. Prohibido usar audios, música, imágenes, tipografías o videos con derechos de autor de terceros (causal de descalificación).
3. Se evalúan commits, organización de ramas y limpieza/documentación de producción; **siempre se evalúa `main`**.
4. Ramas: `main` (entrega oficial evaluada), `avance` (opcional intermedia), `produccion` (despliegues en tiempo real).
5. Flujo simple por **HTTPS** (usuario + PAT o gestor del editor) y compatibilidad con SSH.
