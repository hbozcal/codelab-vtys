import type { TFunction } from 'i18next';
import { formatRateLimitMessage } from '@/lib/api-errors';

type ApiErrorShape = Error & {
  status: number;
  code?: string;
  retryAfterSec?: number;
};

function isApiError(err: unknown): err is ApiErrorShape {
  return (
    err instanceof Error &&
    err.name === 'ApiError' &&
    typeof (err as ApiErrorShape).status === 'number'
  );
}

const ERROR_I18N_KEYS: Record<string, string> = {
  AUTH_DISABLED: 'errors.AUTH_DISABLED',
  INVALID_CREDENTIALS: 'errors.INVALID_CREDENTIALS',
  INVALID_PAYLOAD: 'errors.INVALID_PAYLOAD',
  NOT_FOUND: 'errors.NOT_FOUND',
  EXAM_NOT_FOUND: 'errors.EXAM_NOT_FOUND',
  EXAM_NOT_PASSED: 'errors.EXAM_NOT_PASSED',
  RATE_LIMITED: 'errors.RATE_LIMITED',
  SAVE_QUOTA_EXCEEDED: 'errors.RATE_LIMITED',
  UNAUTHORIZED: 'errors.UNAUTHORIZED',
  INTERNAL: 'errors.INTERNAL',
  CERTIFICATE_FAILED: 'errors.CERTIFICATE_FAILED',
  TUTOR_FAILED: 'errors.TUTOR_FAILED',
  GENERATE_FAILED: 'errors.GENERATE_FAILED',
  SNIPPET_SAVE_FAILED: 'errors.SNIPPET_SAVE_FAILED',
};

const RATE_LIMIT_CODES = new Set([
  'RATE_LIMITED',
  'SAVE_QUOTA_EXCEEDED',
]);

function isNetworkError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    err.name === 'TypeError' ||
    msg === 'offline' ||
    msg.includes('network request failed') ||
    msg.includes('failed to fetch') ||
    msg.includes('network error')
  );
}

export function tApiError(
  t: TFunction,
  err: unknown,
  fallbackKey: string = 'common.error'
): string {
  if (isNetworkError(err)) {
    return t('errors.NETWORK');
  }

  if (isApiError(err)) {
    const key = err.code ? ERROR_I18N_KEYS[err.code] : undefined;
    let text = key ? t(key) : err.message || t(fallbackKey);

    if (err.status === 429 || (err.code && RATE_LIMIT_CODES.has(err.code))) {
      text = formatRateLimitMessage(text, err.retryAfterSec);
    }
    return text;
  }

  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }

  return t(fallbackKey);
}