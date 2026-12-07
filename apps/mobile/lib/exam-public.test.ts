import { describe, expect, it } from 'vitest';
import { examHasExposedAnswers, stripExamForClient } from './exam-public';

const sample = {
  track: 'sql',
  title: 'SQL Exam',
  passPercent: 80,
  questions: [
    {
      id: 'q1',
      prompt: 'Pick one',
      options: [{ id: 'a', text: 'A' }],
      correct: 'a',
    },
  ],
};

describe('stripExamForClient', () => {
  it('removes correct keys from questions', () => {
    const pub = stripExamForClient(sample);
    expect(pub.questions[0]).not.toHaveProperty('correct');
    expect(pub.questions[0].id).toBe('q1');
  });

  it('detects exposed answers', () => {
    expect(examHasExposedAnswers(sample)).toBe(true);
    const stripped = { ...sample, questions: [{ id: 'q1', prompt: 'Pick one', options: [{ id: 'a', text: 'A' }] }] };
    expect(examHasExposedAnswers(stripped)).toBe(false);
  });
});