// NUEVO: Comparación segura de banderas CTF (texto normalizado o SHA-256)
import { createHash, timingSafeEqual } from 'node:crypto';
import { normalizeFlagText } from '../../shared/competenciasUtils.js';

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function hashNormalizedFlagSha256(flagText: string): string {
  return createHash('sha256').update(normalizeFlagText(flagText), 'utf8').digest('hex');
}

export function verifyFlagCandidate(params: {
  submitted: string;
  expected: string;
  altExpected?: string;
  flagEsHash: boolean;
}): boolean {
  const normSubmitted = normalizeFlagText(params.submitted);
  if (!normSubmitted) return false;

  const targets = [params.expected, params.altExpected || ''].map((t) => t.trim()).filter(Boolean);
  if (params.flagEsHash) {
    const submittedHash = createHash('sha256').update(normSubmitted, 'utf8').digest('hex');
    return targets.some((targetHash) => constantTimeEquals(submittedHash, targetHash.toLowerCase()));
  }

  return targets.some((target) => {
    const normTarget = normalizeFlagText(target);
    return normTarget.length > 0 && constantTimeEquals(normSubmitted, normTarget);
  });
}
