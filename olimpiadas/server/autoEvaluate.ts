import type { OlympiadRubric } from '../shared/types.js';

export interface RepoInspectionSignals {
  hasLicense: boolean;
  readmeLength: number;
  readmeIsUntouchedTemplate?: boolean;
  totalFiles: number;
  codeFiles: number;
  testFiles: number;
  hasPackageOrManifest: boolean;
  modularDirsCount: number;
  hasDbOrSchema: boolean;
  hasDockerOrCi: boolean;
  hasGitignoreOrEnvExample: boolean;
  inspectionOk?: boolean;
  inspectionWarning?: string;
}

export interface ActivityEvalSignals {
  commits: number;
  branches: number;
  merges: number;
  uniqueAuthors: number;
  hasProduccionBranch?: boolean;
}

function roundToHalf(value: number, maxPoints: number): number {
  if (!Number.isFinite(maxPoints) || maxPoints <= 0) return 0;
  const clamped = Math.max(0, Math.min(maxPoints, value));
  return Math.round(clamped * 2) / 2;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/**
 * Computes a 100% deterministic, reproducible score for a single rubric criterion
 * based on repository structure, files, and Git activity signals.
 */
export function scoreRubricDeterministically(
  rubric: OlympiadRubric,
  repo: RepoInspectionSignals,
  activity: ActivityEvalSignals
): number {
  if (!Number.isFinite(rubric.maxPoints) || rubric.maxPoints <= 0) return 0;

  const text = `${rubric.title} ${rubric.description}`.toLowerCase();
  const hasCustomReadme = repo.readmeLength > 0 && !repo.readmeIsUntouchedTemplate;
  let ratio = 0;

  if (/licencia|gpl|propiedad intelectual|ética|etico|derechos de autor|secretos|credenciales/.test(text)) {
    ratio = (repo.hasLicense ? 0.65 : 0.15) + (repo.hasGitignoreOrEnvExample ? 0.35 : 0.05);
  } else if (/comentario|código\/api|codigo\/api/.test(text)) {
    if (repo.codeFiles === 0) {
      ratio = hasCustomReadme && repo.readmeLength >= 400 ? 0.25 : 0.1;
    } else {
      const docPart = hasCustomReadme && repo.readmeLength >= 500 ? 0.55 : repo.readmeLength >= 250 ? 0.35 : 0.15;
      const codePart = repo.codeFiles >= 4 ? 0.45 : 0.25;
      ratio = docPart + codePart;
    }
  } else if (/readme|documentaci|manual|guía|guia|especificaci/.test(text)) {
    if (repo.readmeIsUntouchedTemplate && repo.codeFiles === 0) {
      ratio = 0.25;
    } else if (repo.readmeLength >= 900) {
      ratio = 1.0;
    } else if (repo.readmeLength >= 400) {
      ratio = 0.75;
    } else if (repo.readmeLength >= 150) {
      ratio = 0.45;
    } else {
      ratio = 0.1;
    }
  } else if (/git|commit|rama|branch|merge|fusi|control de versiones|flujo|colaboraci/.test(text)) {
    const commitPart = activity.commits >= 15 ? 0.4 : activity.commits >= 5 ? 0.25 : activity.commits >= 1 ? 0.1 : 0;
    const branchPart = activity.branches >= 3 ? 0.25 : activity.branches >= 2 ? 0.15 : activity.branches >= 1 ? 0.08 : 0;
    const mergePart = activity.merges >= 2 ? 0.2 : activity.merges >= 1 ? 0.12 : 0;
    const authorPart = activity.uniqueAuthors >= 2 ? 0.15 : activity.uniqueAuthors >= 1 ? 0.08 : 0;
    ratio = commitPart + branchPart + mergePart + authorPart;
  } else if (/prueba|test|qa|auditor|validaci|calidad|caso borde|error/.test(text)) {
    if (repo.testFiles >= 3) ratio = 1.0;
    else if (repo.testFiles >= 1) ratio = 0.7;
    else ratio = repo.codeFiles >= 4 ? 0.25 : 0.1;
  } else if (/base de datos|bd|sql|persistencia|modelado|esquema|turso|sqlite|postgres|mysql/.test(text)) {
    ratio = repo.hasDbOrSchema ? 0.9 : repo.codeFiles >= 3 ? 0.25 : 0.1;
  } else if (/arquitectura|modular|capa|estructura|organizaci|patrón|patron/.test(text)) {
    const dirPart = repo.modularDirsCount >= 3 ? 0.65 : repo.modularDirsCount >= 2 ? 0.45 : repo.modularDirsCount >= 1 ? 0.25 : 0.1;
    const manifestPart = repo.hasPackageOrManifest ? 0.35 : 0.1;
    ratio = dirPart + manifestPart;
  } else if (/despliegue|producci|ci\/cd|docker|vercel|hosting/.test(text)) {
    const deployPart = repo.hasDockerOrCi ? 0.65 : activity.hasProduccionBranch ? 0.45 : 0.15;
    const mergePart = activity.merges >= 1 ? 0.35 : activity.hasProduccionBranch ? 0.2 : 0.1;
    ratio = deployPart + mergePart;
  } else {
    const codePart = repo.codeFiles >= 10 ? 0.35 : repo.codeFiles >= 4 ? 0.25 : repo.codeFiles >= 1 ? 0.15 : 0;
    const structurePart = repo.modularDirsCount >= 2 ? 0.25 : repo.modularDirsCount >= 1 ? 0.15 : 0.05;
    const manifestPart = repo.hasPackageOrManifest ? 0.15 : 0.05;
    const activityPart = activity.commits >= 8 ? 0.15 : activity.commits >= 2 ? 0.1 : 0;
    const docPart = (hasCustomReadme || repo.codeFiles > 0) && repo.readmeLength >= 250 ? 0.1 : 0;
    ratio = codePart + structurePart + manifestPart + activityPart + docPart;
  }

  return roundToHalf(clamp01(ratio) * rubric.maxPoints, rubric.maxPoints);
}
