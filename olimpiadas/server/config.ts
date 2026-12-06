import { createHash } from 'node:crypto';

export const DEFAULT_TURSO_URL = 'libsql://repositorio-repouptpc.aws-us-east-2.turso.io';

export interface R2Config {
  accountId: string | undefined;
  endpoint: string;
  bucketName: string;
  publicUrl: string;
  accessKeyId: string;
  secretAccessKey: string;
  token: string | undefined;
}

export interface ServerConfig {
  tursoUrl: string;
  tursoAuthToken: string | undefined;
  /** Token general para operaciones GitHub (p. ej. repositorios institucionales en `/`). */
  githubToken: string | undefined;
  /** Lista priorizada para operaciones institucionales (respalda con `GITHUB_TOKEN_OLIMPIADAS` si `GITHUB_TOKEN` falla). */
  githubTokens: string[];
  /** Token dedicado para Olimpiadas (`GITHUB_TOKEN_OLIMPIADAS` con respaldo en `GITHUB_TOKEN`). */
  olympiadsGithubToken: string | undefined;
  /** Lista priorizada de tokens para Olimpiadas: primero `GITHUB_TOKEN_OLIMPIADAS`, luego `GITHUB_TOKEN` si es distinto. */
  olympiadsGithubTokens: string[];
  githubClientId: string | undefined;
  githubClientSecret: string | undefined;
  githubWebhookSecret: string | undefined;
  sessionSecret: string;
  r2: R2Config | null;
  isProduction: boolean;
}

export function getServerConfig(): ServerConfig {
  const tursoUrl = (process.env.TURSO_DATABASE_URL || DEFAULT_TURSO_URL).trim();
  const tursoAuthToken = process.env.KEY_TURSO?.trim() || process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
  const baseGithubToken =
    process.env.GITHUB_TOKEN?.trim() ||
    process.env.REPO_CREATOR_TOKEN?.trim() ||
    process.env.GH_TOKEN?.trim() ||
    undefined;
  const olympiadsGithubToken =
    process.env.GITHUB_TOKEN_OLIMPIADAS?.trim() || baseGithubToken;
  const githubToken = baseGithubToken || olympiadsGithubToken;
  const githubTokens = Array.from(
    new Set([baseGithubToken, olympiadsGithubToken].filter((t): t is string => Boolean(t)))
  );
  const olympiadsGithubTokens = Array.from(
    new Set([olympiadsGithubToken, baseGithubToken].filter((t): t is string => Boolean(t)))
  );
  const githubClientId = process.env.GITHUB_CLIENT_ID?.trim() || undefined;
  const githubClientSecret = process.env.GITHUB_CLIENT_SECRET?.trim() || undefined;
  const githubWebhookSecret = process.env.GITHUB_WEBHOOK_SECRET?.trim() || undefined;

  const r2AccountId = process.env.R2_ACCOUNT_ID?.trim() || undefined;
  const r2EndpointRaw =
    process.env.R2_ENDPOINT?.trim() ||
    (r2AccountId ? `https://${r2AccountId}.r2.cloudflarestorage.com` : '');
  const r2Endpoint = r2EndpointRaw.replace(/\/+$/, '');
  const r2BucketName = process.env.R2_BUCKET_NAME?.trim() || 'olimpiadas';
  const r2PublicUrl = (process.env.R2_PUBLIC_URL?.trim() || '').replace(/\/+$/, '');
  const r2AccessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() || '';
  const r2SecretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() || '';
  const r2Token = process.env.R2_TOKEN?.trim() || undefined;

  const r2: R2Config | null =
    r2Endpoint && r2PublicUrl && r2AccessKeyId && r2SecretAccessKey && r2BucketName
      ? {
          accountId: r2AccountId,
          endpoint: r2Endpoint,
          bucketName: r2BucketName,
          publicUrl: r2PublicUrl,
          accessKeyId: r2AccessKeyId,
          secretAccessKey: r2SecretAccessKey,
          token: r2Token,
        }
      : null;

  // Derive a deterministic fallback HMAC key from KEY_TURSO if SESSION_SECRET is unset
  // so signed cookies remain verifiable across serverless cold starts without exposing KEY_TURSO.
  const rawSessionSecret = process.env.SESSION_SECRET?.trim();
  const sessionSecret = rawSessionSecret
    ? rawSessionSecret
    : createHash('sha256')
        .update(`uptpc-olimpiadas-session-v1:${tursoAuthToken ?? 'local-dev-secret'}`)
        .digest('hex');

  return {
    tursoUrl,
    tursoAuthToken,
    githubToken,
    githubTokens,
    olympiadsGithubToken,
    olympiadsGithubTokens,
    githubClientId,
    githubClientSecret,
    githubWebhookSecret,
    sessionSecret,
    r2,
    isProduction: process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
  };
}
