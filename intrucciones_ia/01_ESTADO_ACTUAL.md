# 01 - ESTADO ACTUAL DEL PROYECTO

**Última actualización:** 2026-11-29
**Estado general:** Implementación completa, tablas SQL creadas en Turso remoto y verificado extremo a extremo.

## Qué está implementado y verificado
- [x] Integración visual unificada en `index.html`, `lista.html`, `lista/index.html`, `olimpiadas/index.html` y `olimpiadas/admin/index.html` con efectos de brillo fugaz en botones, enlaces directos a `/olimpiadas/` y logos locales (`LOGO_UPTPC.png`, `cyt.png`, `educacion.png`, `mincyt.png`).
- [x] En `/olimpiadas/`, si no hay olimpiadas `ACTIVE`, se oculta el formulario de inscripción y se muestran directamente los resultados de ediciones anteriores (`CLOSED`).
- [x] En `/olimpiadas/admin/`: categorización de olimpiadas (presets + personalizada), botones rápidos Abrir/Cerrar (`ACTIVE`/`CLOSED`) en 1 clic y duplicación intuitiva de ediciones (ej. 2026 → 2027) copiando plantilla y rúbricas.
- [x] Tablas SQL (`olimpiadas/sql/schema.sql`) creadas en Turso remoto (`libsql://repositorio-repouptpc.aws-us-east-2.turso.io`) y semilla `CIENCIA_TECNOLOGIA` verificada.
- [x] `npm run build`, `npm test` (13/13) y `npm run verify:live` (Turso + GitHub `UPTPC`) aprobados.

## Variables de Entorno Requeridas en Vercel (Producción)
1. `KEY_TURSO`: Token de acceso de Turso (obligatorio).
2. `TURSO_DATABASE_URL`: Opcional; por defecto `libsql://repositorio-repouptpc.aws-us-east-2.turso.io`.
3. `GITHUB_TOKEN` (o `REPO_CREATOR_TOKEN`): Token PAT con `Administration (Read/Write)` y `Contents (Read/Write)` en `UPTPC`.
4. `SESSION_SECRET`: Opcional; recomendado para firmar cookies de sesión.
5. `GITHUB_WEBHOOK_SECRET`: Opcional; valida `X-Hub-Signature-256` en `/olimpiadas/api/github-webhook`.
