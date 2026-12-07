export type ParsedApiError = {
  message: string;
  status: number;
  code?: string;
  details?: unknown;
  retryAfterSec?: number;
};

type HeaderLike = { get(name: string): string | null };

function readHeaderRetry(headers?: HeaderLike): number | undefined {
  if (!headers) return undefined;
  const raw = headers.get('Retry-After') ?? headers.get('retry-after');
  if (!raw) return undefined;
  const n = Number(raw);
  if (Number.isFinite(n) && n > 0) return Math.ceil(n);
  const date = Date.parse(raw);
  if (!Number.isNaN(date)) {
    const sec = Math.ceil((date - Date.now()) / 1000);
    return sec > 0 ? sec : undefined;
  }
  return undefined;
}

function readBodyRetry(data: unknown): number | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const o = data as Record<string, unknown>;
  const top = o.retryAfterSec;
  if (typeof top === 'number' && top > 0) return Math.ceil(top);
  const err = o.error;
  if (err && typeof err === 'object' && !Array.isArray(err)) {
    const nested = (err as { retryAfterSec?: unknown }).retryAfterSec;
    if (typeof nested === 'number' && nested > 0) return Math.ceil(nested);
  }
  return undefined;
}

export function parseRetryAfterSec(
  headers?: HeaderLike,
  body?: unknown
): number | undefined {
  return readHeaderRetry(headers) ?? readBodyRetry(body);
}

export function parseApiErrorPayload(
  data: unknown,
  status: number,
  headers?: HeaderLike
): ParsedApiError {
  const retryAfterSec = parseRetryAfterSec(headers, data);
  const err = data as {
    error?:
      | { code?: string; message?: string; details?: unknown; retryAfterSec?: number }
      | string;
    message?: string;
  };
  const errorObj = typeof err?.error === 'object' ? err.error : undefined;
  const message =
    errorObj?.message ||
    (typeof err?.error === 'string' && err.error) ||
    err?.message ||
    `HTTP ${status}`;
  const details = errorObj?.details;
  const code =
    typeof errorObj?.code === 'string' && errorObj.code.trim()
      ? errorObj.code.trim()
      : undefined;
  return { message, status, code, details, retryAfterSec };
}

export function formatRateLimitMessage(
  message: string,
  retryAfterSec?: number
): string {
  if (!retryAfterSec || retryAfterSec <= 0) return message;
  return `${message} (${retryAfterSec}s)`;
}