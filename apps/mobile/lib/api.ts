import { appConfig } from '@/lib/config';
import {
  formatRateLimitMessage,
  parseApiErrorPayload,
  parseRetryAfterSec,
  type ParsedApiError,
} from '@/lib/api-errors';
import {
  enqueueSqlOfflineQueue,
  readCachedProgress,
  readCachedSeedSql,
  readCachedTrackExam,
  writeCachedProgress,
  writeCachedSeedSql,
  writeCachedTrackExam,
} from '@/lib/offline-cache';
import { runLocalSql } from '@/lib/local-sqlite';
import { captureException } from '@/lib/observability';
import type { SnippetSaveResponse, StoredSnippet } from '@/lib/playground/types';
import { getAuthToken, getAuthUser, getSessionId } from '@/lib/session';

export class ApiError extends Error {
  readonly retryAfterSec?: number;

  constructor(
    message: string,
    readonly status: number,
    readonly details?: unknown,
    retryAfterSec?: number,
    readonly code?: string
  ) {
    super(message);
    this.name = 'ApiError';
    this.retryAfterSec = retryAfterSec;
  }
}

export { formatRateLimitMessage, parseApiErrorPayload, parseRetryAfterSec };
export type { ParsedApiError };

export function apiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (err instanceof ApiError) {
    return err.status === 429
      ? formatRateLimitMessage(err.message, err.retryAfterSec)
      : err.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit & { json?: unknown }
): Promise<T> {
  const sessionId = await getSessionId();
  const authToken = await getAuthToken();
  const authUser = await getAuthUser();
  const headers = new Headers(init?.headers);
  if (init?.json !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Cookie', `codelab_session=${sessionId}`);
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
    headers.set('x-codelab-session', authToken);
    if (authUser?.email) {
      headers.set('x-codelab-user', authUser.email);
    }
  }

  const res = await fetch(`${appConfig.apiUrl}${path}`, {
    ...init,
    headers,
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }

  if (!res.ok) {
    const parsed = parseApiErrorPayload(data, res.status, res.headers);
    const message =
      parsed.status === 429
        ? formatRateLimitMessage(parsed.message, parsed.retryAfterSec)
        : parsed.message;
    const apiErr = new ApiError(
      message,
      parsed.status,
      parsed.details,
      parsed.retryAfterSec,
      parsed.code
    );
    captureException(apiErr, { path, status: parsed.status });
    throw apiErr;
  }

  return data as T;
}

export type ProgressItem = {
  track: string;
  slug: string;
  completedAt: string | null;
  updatedAt: string;
};

export type ProgressResponse = {
  items: ProgressItem[];
  continue: string | null;
};

export type ProgressFetchResult = {
  data: ProgressResponse;
  stale: boolean;
};

export async function fetchProgress(): Promise<ProgressResponse> {
  const data = await apiFetch<ProgressResponse>('/api/progress');
  await writeCachedProgress(data);
  return data;
}

export async function fetchProgressResilient(): Promise<ProgressFetchResult> {
  try {
    const data = await fetchProgress();
    return { data, stale: false };
  } catch {
    const cached = await readCachedProgress();
    if (cached) return { data: cached, stale: true };
    throw new Error('offline');
  }
}

export async function markLessonComplete(track: string, slug: string) {
  return apiFetch<{ track: string; slug: string }>('/api/progress', {
    method: 'POST',
    json: { track, slug, completed: true },
  });
}

export type SqlRunResult = {
  results: Array<{
    command: string;
    columns?: string[];
    rows?: unknown[][];
    rowCount?: number;
    error?: string;
  }>;
  message?: string;
};

export type SqlRunResponse = SqlRunResult & {
  offline?: boolean;
  queued?: boolean;
};

export async function runSql(sql: string, seedSql?: string): Promise<SqlRunResponse> {
  if (seedSql?.trim()) {
    await writeCachedSeedSql(seedSql);
  }

  const sessionId = await getSessionId();
  try {
    const res = await apiFetch<SqlRunResult>('/api/sql/run', {
      method: 'POST',
      json: { sql, sessionId, seedSql },
    });
    return res;
  } catch (apiErr) {
    const effectiveSeed = seedSql?.trim() || (await readCachedSeedSql()) || undefined;
    try {
      const local = await runLocalSql(sql, effectiveSeed);
      await enqueueSqlOfflineQueue({
        sql,
        seedSql: effectiveSeed,
        localMessage: local.message,
      });
      return { ...local, offline: true, queued: true };
    } catch (localErr) {
      if (apiErr instanceof ApiError) throw apiErr;
      const message =
        localErr instanceof Error ? localErr.message : 'Offline SQL unavailable';
      throw new Error(message);
    }
  }
}

export async function registerMobileProfile(payload: {
  displayName: string;
  email?: string;
}) {
  return apiFetch<MobileAuthResponse & { demoNote?: string }>(
    '/api/auth/mobile/register',
    {
      method: 'POST',
      json: payload,
    }
  );
}

export async function tutorChat(payload: {
  message: string;
  track?: string;
  slug?: string;
  codeSnippet?: string;
}) {
  return apiFetch<{ reply: string }>('/api/ai/tutor', {
    method: 'POST',
    json: payload,
  });
}

import type { PublicTrackExam } from '@/lib/exams';

export type TrackExamFetchResult = {
  data: PublicTrackExam;
  stale: boolean;
};

export async function fetchTrackExam(track: string) {
  const data = await apiFetch<PublicTrackExam>(
    `/api/certificates/exam/${encodeURIComponent(track)}`
  );
  await writeCachedTrackExam(track, data);
  return data;
}

export async function fetchTrackExamResilient(
  track: string
): Promise<TrackExamFetchResult> {
  try {
    const data = await fetchTrackExam(track);
    return { data, stale: false };
  } catch {
    const cached = await readCachedTrackExam(track);
    if (cached) return { data: cached, stale: true };
    throw new Error('offline');
  }
}

export async function submitCertificate(payload: {
  track: string;
  displayName: string;
  answers: Record<string, string>;
}) {
  return apiFetch<{ code: string; verifyUrl: string; score: number }>(
    '/api/certificates',
    { method: 'POST', json: payload }
  );
}

export type CertificateRecord = {
  id: string;
  code: string;
  track: string;
  displayName: string;
  score: number;
  createdAt: string;
};

export async function fetchCertificate(code: string) {
  return apiFetch<CertificateRecord>(
    `/api/certificates/${encodeURIComponent(code.trim())}`
  );
}

export type DbSchemaGraph = {
  tables: Array<{
    name: string;
    columns: Array<{
      name: string;
      type: string;
      pk?: boolean;
      fk?: { table: string; column: string };
    }>;
  }>;
  edges: Array<{
    fromTable: string;
    fromColumn: string;
    toTable: string;
    toColumn: string;
  }>;
};

export type DbGenerateResult = {
  tableName: string;
  ddl: string;
  dml: string;
  fullScript: string;
  previewRows?: Record<string, string | number | boolean>[];
  tables?: DbSchemaGraph['tables'];
  er?: DbSchemaGraph;
};

export async function generateDbSchema(payload: {
  tableName: string;
  numericCount: number;
  textCount: number;
  rowCount?: number;
}) {
  return apiFetch<DbGenerateResult>('/api/db/generate', { method: 'POST', json: payload });
}

export async function saveDbSchema(payload: {
  title: string;
  script: string;
  preview?: Record<string, unknown>[];
}) {
  return apiFetch<{ id: string; createdAt: string }>('/api/db/schemas', {
    method: 'POST',
    json: payload,
  });
}

export type StoredDbSchema = {
  id: string;
  title: string;
  script: string;
  tables: DbSchemaGraph['tables'];
  preview?: Record<string, unknown>[];
  er?: DbSchemaGraph;
  createdAt: string;
};

export async function loadDbSchema(id: string) {
  return apiFetch<StoredDbSchema>(`/api/db/schemas/${encodeURIComponent(id.trim())}`);
}

export async function healthCheck() {
  return apiFetch<{ ok?: boolean; status?: string }>('/api/health');
}

export type MobileAuthResponse = {
  user: { id: string; email: string; name: string };
  sessionToken: string;
};

export async function signInWithCredentials(email: string, password: string) {
  return apiFetch<MobileAuthResponse>('/api/auth/mobile', {
    method: 'POST',
    json: { email, password },
  });
}

export async function saveSnippet(payload: {
  title?: string;
  html: string;
  css: string;
  js: string;
  readOnly?: boolean;
}) {
  return apiFetch<SnippetSaveResponse>('/api/snippets', {
    method: 'POST',
    json: payload,
  });
}

export async function loadSnippet(id: string) {
  return apiFetch<StoredSnippet>(`/api/snippets/${encodeURIComponent(id.trim())}`);
}