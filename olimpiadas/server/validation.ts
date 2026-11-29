export class HttpError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function requireNonEmptyString(value: unknown, fieldLabel: string, maxLength = 200): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new HttpError(400, `El campo "${fieldLabel}" es obligatorio.`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new HttpError(400, `El campo "${fieldLabel}" excede los ${maxLength} caracteres.`);
  }
  return trimmed;
}

export function optionalString(value: unknown, maxLength = 2000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function requireFiniteNumber(value: unknown, fieldLabel: string, min = -1000, max = 10000): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < min || num > max) {
    throw new HttpError(400, `El campo "${fieldLabel}" debe ser un número válido entre ${min} y ${max}.`);
  }
  return Math.round(num * 100) / 100;
}

export function parsePositiveInt(value: unknown, fieldLabel: string): number {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new HttpError(400, `El identificador "${fieldLabel}" no es válido.`);
  }
  return num;
}
