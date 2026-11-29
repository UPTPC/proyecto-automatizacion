import { createHash } from 'node:crypto';

export const DEFAULT_TURSO_URL = 'libsql://repositorio-repouptpc.aws-us-east-2.turso.io';

export interface ServerConfig {
  tursoUrl: string;
  tursoAuthToken: string | undefined;
  githubToken: string | undefined;
  githubClientId: string | undefined;
  githubClientSecret: string | undefined;
  githubWebhookSecret: string | undefined;
  sessionSecret: string;
  isProduction: boolean;
}

export function getServerConfig(): ServerConfig {
  const tursoUrl = (process.env.TURSO_DATABASE_URL || DEFAULT_TURSO_URL).trim();
  const tursoAuthToken = process.env.KEY_TURSO?.trim() || process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
  const githubToken =
    process.env.GITHUB_TOKEN?.trim() ||
    process.env.REPO_CREATOR_TOKEN?.trim() ||
    process.env.GH_TOKEN?.trim() ||
    undefined;
  const githubClientId = process.env.GITHUB_CLIENT_ID?.trim() || undefined;
  const githubClientSecret = process.env.GITHUB_CLIENT_SECRET?.trim() || undefined;
  const githubWebhookSecret = process.env.GITHUB_WEBHOOK_SECRET?.trim() || undefined;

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
    githubClientId,
    githubClientSecret,
    githubWebhookSecret,
    sessionSecret,
    isProduction: process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
  };
}
