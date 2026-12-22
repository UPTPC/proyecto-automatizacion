import type { IncomingMessage, ServerResponse } from 'node:http';
import { routeRequest } from './router.js';

function normalizeHeaders(raw: IncomingMessage['headers']): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(raw)) {
    out[k.toLowerCase()] = Array.isArray(v) ? v.join(', ') : v;
  }
  return out;
}

async function readRawBody(req: IncomingMessage & { body?: unknown }): Promise<string> {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (req.body && typeof req.body === 'object') {
    return JSON.stringify(req.body);
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

function extractRouteAndQuery(
  req: IncomingMessage & { query?: Record<string, string | string[] | undefined> }
): { route: string; query: Record<string, string | undefined> } {
  const host = req.headers.host || 'localhost';
  const parsedUrl = new URL(req.url || '/', `http://${host}`);

  const query: Record<string, string | undefined> = {};
  for (const [k, v] of parsedUrl.searchParams.entries()) {
    if (k !== 'route') query[k] = v;
  }
  if (req.query) {
    for (const [k, v] of Object.entries(req.query)) {
      if (k !== 'route') {
        query[k] = Array.isArray(v) ? v[0] : v;
      }
    }
  }

  // Prefer explicit ?route=... from vercel.json rewrite, fallback to pathname stripping
  const queryRoute = req.query?.route ?? parsedUrl.searchParams.get('route');
  let routeStr = Array.isArray(queryRoute) ? queryRoute.join('/') : queryRoute || '';
  if (!routeStr) {
    routeStr = parsedUrl.pathname
      .replace(/^\/olimpiadas\/api/, '')
      .replace(/^\/api\/olimpiadas/, '');
  }

  return { route: routeStr || '/', query };
}

/**
 * Shared Node/Vercel HTTP handler bridge used by `api/olimpiadas.ts` and local dev server.
 */
export async function handleOlimpiadasHttp(
  req: IncomingMessage & { query?: Record<string, string | string[] | undefined>; body?: unknown },
  res: ServerResponse
): Promise<void> {
  const headers = normalizeHeaders(req.headers);
  const { route, query } = extractRouteAndQuery(req);
  const rawBody = req.method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase())
    ? await readRawBody(req)
    : '';

  const isHttps = headers['x-forwarded-proto'] === 'https';
  const host = headers['x-forwarded-host'] || headers.host || 'localhost:3000';
  const origin = `${isHttps ? 'https' : 'http'}://${host}`;

  const result = await routeRequest({
    method: req.method || 'GET',
    route,
    query,
    headers,
    rawBody,
    isHttps,
    origin,
  });

  res.statusCode = result.status;
  for (const [k, v] of Object.entries(result.headers)) {
    res.setHeader(k, v);
  }
  if (result.redirectLocation) {
    res.setHeader('Location', result.redirectLocation);
    res.end();
    return;
  }
  if (result.rawBuffer) {
    if (!result.headers['Content-Length']) {
      res.setHeader('Content-Length', String(result.rawBuffer.length));
    }
    res.end(result.rawBuffer);
    return;
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(result.body));
}
