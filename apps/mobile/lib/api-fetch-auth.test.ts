import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const getSessionId = vi.fn();
const getAuthToken = vi.fn();
const getAuthUser = vi.fn();

vi.mock('@/lib/session', () => ({
  getSessionId,
  getAuthToken,
  getAuthUser,
}));

vi.mock('@/lib/config', () => ({
  appConfig: { apiUrl: 'http://test.local' },
}));

vi.mock('@/lib/observability', () => ({
  captureException: vi.fn(),
}));

describe('apiFetch auth headers', () => {
  beforeEach(() => {
    getSessionId.mockResolvedValue('guest-session-id');
    getAuthToken.mockResolvedValue(null);
    getAuthUser.mockResolvedValue(null);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        text: async () => '{"ok":true}',
        headers: new Headers(),
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('sends guest session cookie when anonymous', async () => {
    const { apiFetch } = await import('./api');
    await apiFetch('/api/progress');
    const [, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    const headers = new Headers(init.headers);
    expect(headers.get('Cookie')).toBe('codelab_session=guest-session-id');
    expect(headers.get('Authorization')).toBeNull();
  });

  it('sends Authorization Bearer when signed in', async () => {
    getAuthToken.mockResolvedValue('signed-token-abc');
    getAuthUser.mockResolvedValue({
      id: 'u1',
      email: 'user@test.local',
      displayName: 'User',
    });
    const { apiFetch } = await import('./api');
    await apiFetch('/api/progress');
    const [, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    const headers = new Headers(init.headers);
    expect(headers.get('Authorization')).toBe('Bearer signed-token-abc');
    expect(headers.get('x-codelab-session')).toBe('signed-token-abc');
    expect(headers.get('x-codelab-user')).toBe('user@test.local');
  });
});