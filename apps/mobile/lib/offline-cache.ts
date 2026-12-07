import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ProgressResponse } from '@/lib/api';
import type { PublicTrackExam } from '@/lib/exams';
import {
  examHasExposedAnswers,
  stripExamForClient,
  type TrackExamWithKeys,
} from '@/lib/exam-public';

const KEYS = {
  progress: '@codelab/v1/progress',
  tutorMessages: '@codelab/v1/tutor-messages',
  exerciseList: '@codelab/v1/exercise-list',
  lastSeedSql: '@codelab/v1/last-seed-sql',
  sqlQueue: '@codelab/v1/sql-offline-queue',
} as const;

export type SqlOfflineQueueItem = {
  id: string;
  sql: string;
  seedSql?: string;
  createdAt: string;
  localMessage?: string;
};

function examStorageKey(track: string): string {
  return `@codelab/v1/exam/${track.trim().toLowerCase()}`;
}

export function sanitizeExamForCache(exam: PublicTrackExam): PublicTrackExam {
  if (examHasExposedAnswers(exam as TrackExamWithKeys)) {
    return stripExamForClient(exam as TrackExamWithKeys);
  }
  return exam;
}

export type TutorCacheEntry = {
  key: string;
  messages: Array<{ id: string; role: 'user' | 'assistant'; text: string }>;
  updatedAt: string;
};

export async function readCachedProgress(): Promise<ProgressResponse | null> {
  const raw = await AsyncStorage.getItem(KEYS.progress);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ProgressResponse;
  } catch {
    return null;
  }
}

export async function writeCachedProgress(data: ProgressResponse): Promise<void> {
  await AsyncStorage.setItem(KEYS.progress, JSON.stringify(data));
}

export async function readTutorCache(
  key: string
): Promise<TutorCacheEntry['messages'] | null> {
  const raw = await AsyncStorage.getItem(KEYS.tutorMessages);
  if (!raw) return null;
  try {
    const all = JSON.parse(raw) as TutorCacheEntry[];
    const hit = all.find((e) => e.key === key);
    return hit?.messages ?? null;
  } catch {
    return null;
  }
}

export async function readCachedTrackExam(track: string): Promise<PublicTrackExam | null> {
  const raw = await AsyncStorage.getItem(examStorageKey(track));
  if (!raw) return null;
  try {
    return sanitizeExamForCache(JSON.parse(raw) as PublicTrackExam);
  } catch {
    return null;
  }
}

export async function writeCachedTrackExam(
  track: string,
  exam: PublicTrackExam
): Promise<void> {
  const safe = sanitizeExamForCache(exam);
  await AsyncStorage.setItem(examStorageKey(track), JSON.stringify(safe));
}

/** Last successful public exercise list from API (optional; EXERCISE agent may populate). */
export async function readCachedExerciseList<T = unknown>(): Promise<T[] | null> {
  const raw = await AsyncStorage.getItem(KEYS.exerciseList);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function writeCachedExerciseList<T>(items: T[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.exerciseList, JSON.stringify(items));
}

export async function writeTutorCache(
  key: string,
  messages: TutorCacheEntry['messages']
): Promise<void> {
  const raw = await AsyncStorage.getItem(KEYS.tutorMessages);
  let all: TutorCacheEntry[] = [];
  if (raw) {
    try {
      all = JSON.parse(raw) as TutorCacheEntry[];
    } catch {
      all = [];
    }
  }
  const entry: TutorCacheEntry = {
    key,
    messages,
    updatedAt: new Date().toISOString(),
  };
  const next = [entry, ...all.filter((e) => e.key !== key)].slice(0, 8);
  await AsyncStorage.setItem(KEYS.tutorMessages, JSON.stringify(next));
}

export async function writeCachedSeedSql(seedSql: string): Promise<void> {
  const trimmed = seedSql.trim();
  if (!trimmed) return;
  await AsyncStorage.setItem(KEYS.lastSeedSql, trimmed);
}

export async function readCachedSeedSql(): Promise<string | null> {
  const raw = await AsyncStorage.getItem(KEYS.lastSeedSql);
  return raw?.trim() || null;
}

export async function readSqlOfflineQueue(): Promise<SqlOfflineQueueItem[]> {
  const raw = await AsyncStorage.getItem(KEYS.sqlQueue);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as SqlOfflineQueueItem[];
  } catch {
    return [];
  }
}

export async function enqueueSqlOfflineQueue(
  item: Omit<SqlOfflineQueueItem, 'id' | 'createdAt'>
): Promise<void> {
  const entry: SqlOfflineQueueItem = {
    ...item,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    createdAt: new Date().toISOString(),
  };
  const prev = await readSqlOfflineQueue();
  const next = [entry, ...prev].slice(0, 20);
  await AsyncStorage.setItem(KEYS.sqlQueue, JSON.stringify(next));
}

export async function clearSqlOfflineQueue(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.sqlQueue);
}