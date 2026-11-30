import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { UserRole } from '../shared/types.js';

const scryptAsync = promisify(scrypt);
const SCRYPT_KEYLEN = 64;
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface SessionPayload {
  uid: number;
  username: string;
  role: UserRole;
  displayName: string;
  exp: number;
}

/**
 * Hashes a plain password using Node crypto.scrypt with a 16-byte random salt.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scryptAsync(password, salt, SCRYPT_KEYLEN)) as Buffer;
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

/**
 * Verifies a password against a stored `scrypt$salt$hash` string in constant time.
 */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexDigest] = parts;
  if (!salt || !hexDigest) return false;

  const expected = Buffer.from(hexDigest, 'hex');
  const derived = (await scryptAsync(password, salt, expected.length)) as Buffer;
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

/**
 * Generic HMAC-SHA256 signed payload signer with expiration.
 */
export function signSignedPayload<T extends Record<string, unknown>>(
  payload: T,
  secret: string,
  ttlSeconds = SESSION_TTL_SECONDS
): string {
  const wrapped = { ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
  const encoded = Buffer.from(JSON.stringify(wrapped), 'utf8').toString('base64url');
  const signature = createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

/**
 * Verifies generic HMAC-SHA256 signature and expiration.
 */
export function verifySignedPayload<T extends Record<string, unknown>>(
  token: string,
  secret: string
): (T & { exp: number }) | null {
  const dotIndex = token.indexOf('.');
  if (dotIndex <= 0) return null;

  const encoded = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);
  if (!encoded || !providedSig) return null;

  const expectedSig = createHmac('sha256', secret).update(encoded).digest('base64url');
  const bufProvided = Buffer.from(providedSig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');
  if (bufProvided.length !== bufExpected.length || !timingSafeEqual(bufProvided, bufExpected)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T & { exp: number };
    if (!parsed || typeof parsed.exp !== 'number') return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Signs a staff session payload into `<base64url>.<hmac-sha256-base64url>`.
 */
export function signSessionToken(
  user: { id: number; username: string; role: UserRole; displayName: string },
  secret: string,
  ttlSeconds = SESSION_TTL_SECONDS
): string {
  return signSignedPayload(
    {
      uid: user.id,
      username: user.username,
      role: user.role,
      displayName: user.displayName,
    },
    secret,
    ttlSeconds
  );
}

/**
 * Verifies signature and expiration of a staff session token.
 */
export function verifySessionToken(token: string, secret: string): SessionPayload | null {
  const parsed = verifySignedPayload<Omit<SessionPayload, 'exp'>>(token, secret);
  if (!parsed || typeof parsed.uid !== 'number') return null;
  return parsed;
}

/**
 * Verifies GitHub X-Hub-Signature-256 header against raw request body.
 */
export function verifyGitHubWebhookSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  secret: string
): boolean {
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) return false;
  const expected = `sha256=${createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex')}`;
  const a = Buffer.from(signatureHeader, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Encrypts short sensitive strings (such as temporary OAuth access tokens inside HttpOnly cookies)
 * using AES-256-GCM derived from server session secret.
 */
export function encryptSecretText(plainText: string, secret: string): string {
  const key = createHash('sha256').update(`uptpc-aes-v1:${secret}`).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

export function decryptSecretText(cipherPayload: string, secret: string): string | null {
  const parts = cipherPayload.split('.');
  if (parts.length !== 3) return null;
  const [ivB64, tagB64, encB64] = parts;
  if (!ivB64 || !tagB64 || !encB64) return null;
  try {
    const key = createHash('sha256').update(`uptpc-aes-v1:${secret}`).digest();
    const iv = Buffer.from(ivB64, 'base64url');
    const tag = Buffer.from(tagB64, 'base64url');
    const encrypted = Buffer.from(encB64, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}
