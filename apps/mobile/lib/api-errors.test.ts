import { describe, expect, it } from 'vitest';
import {
  formatRateLimitMessage,
  parseApiErrorPayload,
  parseRetryAfterSec,
} from './api-errors';

describe('parseRetryAfterSec', () => {
  it('reads Retry-After header', () => {
    const headers = { get: (k: string) => (k === 'Retry-After' ? '12' : null) };
    expect(parseRetryAfterSec(headers, {})).toBe(12);
  });

  it('reads retryAfterSec from JSON body', () => {
    expect(
      parseRetryAfterSec(undefined, {
        error: 'Too many requests',
        retryAfterSec: 30,
      })
    ).toBe(30);
  });
});

describe('parseApiErrorPayload', () => {
  it('parses string error', () => {
    const p = parseApiErrorPayload({ error: 'Bad request' }, 400);
    expect(p.message).toBe('Bad request');
    expect(p.status).toBe(400);
  });

  it('parses structured error with code', () => {
    const p = parseApiErrorPayload(
      { error: { code: 'INVALID_CREDENTIALS', message: 'Bad login' } },
      401
    );
    expect(p.code).toBe('INVALID_CREDENTIALS');
    expect(p.message).toBe('Bad login');
  });

  it('includes retryAfterSec on 429', () => {
    const headers = { get: () => '5' };
    const p = parseApiErrorPayload(
      { error: 'Rate limited', retryAfterSec: 5 },
      429,
      headers
    );
    expect(p.retryAfterSec).toBe(5);
  });
});

describe('formatRateLimitMessage', () => {
  it('appends seconds when provided', () => {
    expect(formatRateLimitMessage('Slow down', 8)).toBe('Slow down (8s)');
  });
});