import { describe, expect, it } from 'vitest';
import { gradeExercise } from '@codelab/content-utils';
import type { SqlAssertExercise } from '@codelab/content-utils';
import { matrixToObjects } from './sql-api-rows';

describe('sql-assert grading from API row shape', () => {
  const exercise: SqlAssertExercise = {
    id: 'test-sql',
    track: 'sql',
    title: 'Count',
    type: 'sql-assert',
    prompt: 'Count rows',
    setupSql: 'CREATE TABLE t (id INT);',
    starterSql: 'SELECT COUNT(*) AS n FROM t;',
    expectedRows: [{ n: 0 }],
  };

  it('grades matrix rows from /api/sql/run', () => {
    const apiBody = {
      columns: ['n'],
      rows: [[0]],
    };
    const rows = matrixToObjects(apiBody.columns, apiBody.rows);
    const r = gradeExercise(exercise, {
      kind: 'sql-assert',
      rows,
      sqlText: exercise.starterSql ?? '',
    });
    expect(r.correct).toBe(true);
  });
});