import sqlRef from '@/assets/data/sql-reference.json';

export type SqlFnRef = {
  id: string;
  name: string;
  category: string;
  syntax: string;
  description: string;
  example: string;
  engines: { sqlite: string; postgres: string };
};

const fns = sqlRef as SqlFnRef[];

export function listSqlFunctions(): SqlFnRef[] {
  return fns;
}

export function getSqlFunction(id: string): SqlFnRef | undefined {
  return fns.find((f) => f.id === id);
}

export function sqlCategories(): string[] {
  return [...new Set(fns.map((f) => f.category))];
}