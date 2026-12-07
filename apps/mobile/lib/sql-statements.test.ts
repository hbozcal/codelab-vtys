import { describe, expect, it } from 'vitest';
import { splitSqlStatements } from '@/lib/sql-statements';

describe('splitSqlStatements', () => {
  it('splits semicolon-separated statements', () => {
    expect(splitSqlStatements('SELECT 1; SELECT 2')).toEqual(['SELECT 1', 'SELECT 2']);
  });

  it('ignores empty fragments', () => {
    expect(splitSqlStatements('SELECT 1;;\n;')).toEqual(['SELECT 1']);
  });
});