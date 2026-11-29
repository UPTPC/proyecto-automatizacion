import type { ApiPayload } from '../../shared/types.js';

const API_BASE = '/olimpiadas/api';

export class ApiClientError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? 'GET',
    credentials: 'same-origin',
    headers: options.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  let payload: ApiPayload<T>;
  try {
    payload = (await res.json()) as ApiPayload<T>;
  } catch {
    throw new ApiClientError(res.status, `Respuesta inválida del servidor (HTTP ${res.status}).`);
  }

  if (!res.ok || !payload.ok) {
    const errMsg = !payload.ok ? payload.error : `Error HTTP ${res.status}`;
    throw new ApiClientError(res.status, errMsg);
  }

  return payload.data;
}
