import { createHash, createHmac, randomBytes } from 'node:crypto';
import type { R2Config } from './config.js';
import { slugify } from '../shared/utils.js';
import { HttpError } from './validation.js';

export const MAX_EVENT_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export interface ValidatedImagePayload {
  buffer: Buffer;
  contentType: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif';
  extension: string;
}

export interface SignedS3Request {
  url: string;
  headers: {
    'Content-Type': string;
    'Cache-Control': string;
    'x-amz-content-sha256': string;
    'x-amz-date': string;
    Authorization: string;
  };
}

export interface R2UploadResult {
  key: string;
  url: string;
  contentType: string;
  sizeBytes: number;
}

function sha256Hex(data: Buffer | string): string {
  return createHash('sha256').update(data).digest('hex');
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac('sha256', key).update(data).digest();
}

function hasMagicBytes(buffer: Buffer, contentType: ValidatedImagePayload['contentType']): boolean {
  if (buffer.length < 12) return false;
  switch (contentType) {
    case 'image/png':
      return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    case 'image/jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/gif':
      return (
        buffer[0] === 0x47 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x38 &&
        (buffer[4] === 0x37 || buffer[4] === 0x39) &&
        buffer[5] === 0x61
      );
    case 'image/webp':
      return (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
  }
}

export function validateImageUploadPayload(input: {
  base64Data: string;
  contentType?: string;
}): ValidatedImagePayload {
  let rawBase64 = input.base64Data.trim();
  let declaredMime = (input.contentType || '').trim().toLowerCase();

  const dataUrlMatch = rawBase64.match(/^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i);
  if (dataUrlMatch && dataUrlMatch[1] && dataUrlMatch[2]) {
    if (!declaredMime) {
      declaredMime = dataUrlMatch[1].toLowerCase();
    }
    rawBase64 = dataUrlMatch[2].trim();
  }

  const normalizedMime = declaredMime === 'image/jpg' ? 'image/jpeg' : declaredMime;
  const extension = MIME_TO_EXTENSION[normalizedMime];
  if (!extension) {
    throw new HttpError(400, 'Formato de imagen no soportado. Usa PNG, JPG, WEBP o GIF.');
  }

  if (!rawBase64 || !/^[A-Za-z0-9+/=\s]+$/.test(rawBase64)) {
    throw new HttpError(400, 'El contenido base64 de la imagen es inválido.');
  }

  const buffer = Buffer.from(rawBase64.replace(/\s+/g, ''), 'base64');
  if (buffer.length < 12) {
    throw new HttpError(400, 'La imagen está vacía o dañada.');
  }
  if (buffer.length > MAX_EVENT_IMAGE_BYTES) {
    throw new HttpError(413, 'La imagen supera el límite máximo permitido de 3 MB.');
  }

  const canonicalType = normalizedMime as ValidatedImagePayload['contentType'];
  if (!hasMagicBytes(buffer, canonicalType)) {
    throw new HttpError(400, 'El archivo no coincide con una imagen PNG, JPG, WEBP o GIF válida.');
  }

  return {
    buffer,
    contentType: canonicalType,
    extension,
  };
}

export function buildOlympiadImageKey(prefixSlug: string | undefined, extension: string): string {
  const safePrefix = slugify(prefixSlug || 'olimpiada').slice(0, 48) || 'olimpiada';
  const suffix = randomBytes(4).toString('hex');
  return `events/${safePrefix}-${Date.now()}-${suffix}.${extension}`;
}

export function signS3Request(params: {
  method: 'GET' | 'PUT';
  config: R2Config;
  objectKey: string;
  body?: Buffer;
  contentType?: string;
  cacheControl?: string;
  now?: Date;
}): SignedS3Request {
  const now = params.now ?? new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const endpointUrl = new URL(params.config.endpoint);
  const host = endpointUrl.host;
  const encodedKey = params.objectKey
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const canonicalUri = `/${encodeURIComponent(params.config.bucketName)}/${encodedKey}`;
  const payloadHash = sha256Hex(params.body ?? Buffer.alloc(0));
  const cacheControl = params.cacheControl ?? 'public, max-age=31536000, immutable';
  const contentType = params.contentType ?? 'application/octet-stream';

  const signedHeaderMap: Record<string, string> =
    params.method === 'PUT'
      ? {
          'cache-control': cacheControl,
          'content-type': contentType,
          host,
          'x-amz-content-sha256': payloadHash,
          'x-amz-date': amzDate,
        }
      : {
          host,
          'x-amz-content-sha256': payloadHash,
          'x-amz-date': amzDate,
        };
  const headerKeys = Object.keys(signedHeaderMap).sort();
  const canonicalHeaders = headerKeys.map((k) => `${k}:${signedHeaderMap[k]}\n`).join('');
  const signedHeaders = headerKeys.join(';');

  const canonicalRequest = [
    params.method,
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/auto/s3/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${params.config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, 'auto');
  const kService = hmacSha256(kRegion, 's3');
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  const authorization = `AWS4-HMAC-SHA256 Credential=${params.config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    url: `${params.config.endpoint}${canonicalUri}`,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      Authorization: authorization,
    },
  };
}

export function signS3PutRequest(params: {
  config: R2Config;
  objectKey: string;
  body: Buffer;
  contentType: string;
  cacheControl?: string;
  now?: Date;
}): SignedS3Request {
  return signS3Request({ ...params, method: 'PUT' });
}

export async function uploadObjectToR2(
  config: R2Config,
  params: {
    objectKey: string;
    body: Buffer;
    contentType: string;
    cacheControl?: string;
  }
): Promise<R2UploadResult> {
  const cleanKey = params.objectKey.replace(/^\/+/, '');
  const signed = signS3PutRequest({
    config,
    objectKey: cleanKey,
    body: params.body,
    contentType: params.contentType,
    cacheControl: params.cacheControl,
  });

  const response = await fetch(signed.url, {
    method: 'PUT',
    headers: signed.headers,
    body: new Uint8Array(params.body),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new HttpError(
      502,
      `No se pudo subir el objeto "${cleanKey}" a Cloudflare R2 (HTTP ${response.status}).`,
      errorText || undefined
    );
  }

  return {
    key: cleanKey,
    url: `${config.publicUrl}/${cleanKey}`,
    contentType: params.contentType,
    sizeBytes: params.body.length,
  };
}

export async function downloadObjectFromR2(config: R2Config, objectKey: string): Promise<Buffer | null> {
  const cleanKey = objectKey.replace(/^\/+/, '');
  const signed = signS3Request({
    method: 'GET',
    config,
    objectKey: cleanKey,
  });

  const response = await fetch(signed.url, {
    method: 'GET',
    headers: {
      'x-amz-content-sha256': signed.headers['x-amz-content-sha256'],
      'x-amz-date': signed.headers['x-amz-date'],
      Authorization: signed.headers.Authorization,
    },
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new HttpError(
      502,
      `No se pudo leer el objeto "${cleanKey}" desde Cloudflare R2 (HTTP ${response.status}).`,
      errorText || undefined
    );
  }

  return Buffer.from(await response.arrayBuffer());
}

export async function uploadImageToR2(
  config: R2Config,
  payload: { base64Data: string; contentType?: string; slugHint?: string },
): Promise<R2UploadResult> {
  const validated = validateImageUploadPayload(payload);
  const key = buildOlympiadImageKey(payload.slugHint, validated.extension);
  return uploadObjectToR2(config, {
    objectKey: key,
    body: validated.buffer,
    contentType: validated.contentType,
  });
}
