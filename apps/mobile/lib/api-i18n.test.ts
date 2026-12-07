import { describe, expect, it, vi } from 'vitest';
import { tApiError } from './api-i18n';

const t = vi.fn((key: string) => key) as unknown as Parameters<typeof tApiError>[0];

function apiError(
  message: string,
  status: number,
  code?: string,
  retryAfterSec?: number
) {
  const err = new Error(message) as Error & {
    status: number;
    code?: string;
    retryAfterSec?: number;
  };
  err.name = 'ApiError';
  err.status = status;
  err.code = code;
  err.retryAfterSec = retryAfterSec;
  return err;
}

describe('tApiError', () => {
  it('maps AUTH_DISABLED code', () => {
    const msg = tApiError(t, apiError('raw', 503, 'AUTH_DISABLED'));
    expect(msg).toBe('errors.AUTH_DISABLED');
  });

  it('maps network failures', () => {
    expect(tApiError(t, new TypeError('Network request failed'))).toBe(
      'errors.NETWORK'
    );
    expect(tApiError(t, new Error('offline'))).toBe('errors.NETWORK');
  });

  it('appends retry seconds for 429', () => {
    const msg = tApiError(t, apiError('rate', 429, 'RATE_LIMITED', 9));
    expect(msg).toBe('errors.RATE_LIMITED (9s)');
  });
});