import type { PublicExercise } from '@codelab/content-utils';
import type { Exercise } from '@codelab/content-utils';

export function stripExerciseForClient(exercise: Exercise): PublicExercise {
  switch (exercise.type) {
    case 'multiple-choice': {
      const { correctIndex: _c, ...rest } = exercise;
      return rest;
    }
    case 'fill-blank': {
      const { answers: _a, ...rest } = exercise;
      return rest;
    }
    case 'sql-assert': {
      const { expectedRows: _r, expectedAnswer: _e, ...rest } = exercise;
      return rest;
    }
  }
}

export function exerciseJsonHasSecrets(raw: string): boolean {
  return (
    /"correctIndex"\s*:/.test(raw) ||
    /"expectedRows"\s*:/.test(raw) ||
    /"expectedAnswer"\s*:/.test(raw) ||
    /"answers"\s*:\s*\[/.test(raw)
  );
}