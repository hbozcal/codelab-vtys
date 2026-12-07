import type { PublicExercise } from '@codelab/content-utils';
import exercisesData from '@/assets/data/exercises.json';
import { apiFetch } from '@/lib/api';
import {
  readCachedExerciseList,
  writeCachedExerciseList,
} from '@/lib/offline-cache';

export type { PublicExercise };

const fallbackList = exercisesData as PublicExercise[];

let memoryCache: PublicExercise[] | null = null;

export function listExercisesLocal(): PublicExercise[] {
  return fallbackList;
}

export function getExerciseLocal(id: string): PublicExercise | undefined {
  return fallbackList.find((e) => e.id === id);
}

export async function fetchExercises(): Promise<PublicExercise[]> {
  const data = await apiFetch<{ exercises: PublicExercise[] }>('/api/exercises');
  memoryCache = data.exercises;
  await writeCachedExerciseList(memoryCache);
  return memoryCache;
}

export async function listExercisesResilient(): Promise<{
  exercises: PublicExercise[];
  stale: boolean;
}> {
  try {
    const exercises = await fetchExercises();
    return { exercises, stale: false };
  } catch {
    const cached = await readCachedExerciseList<PublicExercise>();
    if (cached?.length) {
      return { exercises: cached, stale: true };
    }
    return { exercises: listExercisesLocal(), stale: true };
  }
}

export function getExerciseFromList(
  id: string,
  list: PublicExercise[]
): PublicExercise | undefined {
  return list.find((e) => e.id === id);
}

export type ExerciseGradeResult = {
  correct: boolean;
  score: number;
  message: string;
};

export async function gradeExerciseRemote(
  id: string,
  body: {
    selectedIndex?: number;
    answer?: string;
    sql?: string;
    resultRows?: Record<string, unknown>[];
  }
): Promise<ExerciseGradeResult> {
  return apiFetch<ExerciseGradeResult>(
    `/api/exercises/${encodeURIComponent(id)}/grade`,
    { method: 'POST', json: body }
  );
}