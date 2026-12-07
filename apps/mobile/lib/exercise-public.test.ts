import { describe, expect, it } from 'vitest';
import exercisesJson from '@/assets/data/exercises.json';
import { exerciseJsonHasSecrets } from './exercise-public';

describe('bundled exercises.json', () => {
  it('has no answer keys', () => {
    expect(exerciseJsonHasSecrets(JSON.stringify(exercisesJson))).toBe(false);
    for (const ex of exercisesJson) {
      expect(ex).not.toHaveProperty('correctIndex');
      expect(ex).not.toHaveProperty('answers');
      expect(ex).not.toHaveProperty('expectedRows');
      expect(ex).not.toHaveProperty('expectedAnswer');
    }
  });
});