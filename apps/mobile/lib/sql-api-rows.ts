/** Turn `/api/sql/run` matrix rows into objects for `gradeExercise` (sql-assert). */
export function matrixToObjects(
  columns: string[] | undefined,
  matrix: unknown[][] | undefined
): Record<string, unknown>[] {
  if (!columns?.length || !matrix?.length) return [];
  return matrix.map((row) => {
    const obj: Record<string, unknown> = {};
    columns.forEach((col, i) => {
      obj[col] = row[i] as string | number | null;
    });
    return obj;
  });
}