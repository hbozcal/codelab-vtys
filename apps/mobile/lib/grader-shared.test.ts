import { describe, expect, it } from 'vitest';
import { gradeExercise } from '@codelab/content-utils';

describe('gradeExercise (content-utils)', () => {
  const mcq = {
    id: '1',
    title: 't',
    track: 'html',
    type: 'multiple-choice' as const,
    question: '2+2?',
    options: ['3', '4'],
    correctIndex: 1,
  };

  it('grades multiple choice correctly', () => {
    const ok = gradeExercise(mcq, { kind: 'multiple-choice', selectedIndex: 1 });
    const bad = gradeExercise(mcq, { kind: 'multiple-choice', selectedIndex: 0 });
    expect(ok.correct).toBe(true);
    expect(bad.correct).toBe(false);
  });

  const fill = {
    id: '2',
    title: 't',
    track: 'js',
    type: 'fill-blank' as const,
    prompt: 'const answer = ?',
    answers: ['42', 'forty-two'],
  };

  it('grades fill-blank case-insensitively', () => {
    const r = gradeExercise(fill, { kind: 'fill-blank', answer: ' 42 ' });
    expect(r.correct).toBe(true);
  });
});