export type SqlFnRef = {
  id: string;
  name: string;
  category: string;
  syntax: string;
  description: string;
  example: string;
  engines: { sqlite: string; postgres: string };
};

export const SQL_FUNCTIONS: SqlFnRef[] = [
  {
    id: "avg",
    name: "AVG",
    category: "Aggregate",
    syntax: "AVG(expression)",
    description: "Sayısal değerlerin ortalaması.",
    example: "SELECT AVG(unit_price) FROM products;",
    engines: { sqlite: "Desteklenir", postgres: "Desteklenir" },
  },
  {
    id: "count",
    name: "COUNT",
    category: "Aggregate",
    syntax: "COUNT(*) | COUNT(column)",
    description: "Satır veya dolu değer sayısı.",
    example: "SELECT COUNT(*) FROM customers;",
    engines: { sqlite: "Desteklenir", postgres: "Desteklenir" },
  },
  {
    id: "sum",
    name: "SUM",
    category: "Aggregate",
    syntax: "SUM(expression)",
    description: "Toplam.",
    example: "SELECT SUM(qty) FROM order_items;",
    engines: { sqlite: "Desteklenir", postgres: "Desteklenir" },
  },
  {
    id: "max-min",
    name: "MAX / MIN",
    category: "Aggregate",
    syntax: "MAX(expr) / MIN(expr)",
    description: "En büyük / en küçük değer.",
    example: "SELECT MAX(salary), MIN(salary) FROM employees;",
    engines: { sqlite: "Desteklenir", postgres: "Desteklenir" },
  },
  {
    id: "date",
    name: "DATE / CURRENT_DATE",
    category: "Date",
    syntax: "DATE('now') | CURRENT_DATE",
    description: "Tarih fonksiyonları motorlar arasında sözdizimi farkı gösterir.",
    example: "SELECT DATE('now'); -- SQLite\nSELECT CURRENT_DATE; -- PostgreSQL",
    engines: {
      sqlite: "DATE('now'), datetime()",
      postgres: "CURRENT_DATE, NOW()",
    },
  },
  {
    id: "coalesce",
    name: "COALESCE",
    category: "Null",
    syntax: "COALESCE(a, b, ...)",
    description: "İlk NULL olmayan değeri döndürür.",
    example: "SELECT COALESCE(country, 'Bilinmiyor') FROM customers;",
    engines: { sqlite: "Desteklenir", postgres: "Desteklenir" },
  },
  {
    id: "row-number",
    name: "ROW_NUMBER",
    category: "Window",
    syntax: "ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)",
    description: "Pencere içinde sıra numarası.",
    example:
      "SELECT name, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn FROM employees;",
    engines: {
      sqlite: "3.25+ window",
      postgres: "Desteklenir",
    },
  },
  {
    id: "like",
    name: "LIKE",
    category: "String",
    syntax: "column LIKE pattern",
    description: "Desen eşleştirme (% ve _).",
    example: "SELECT * FROM customers WHERE city LIKE 'An%';",
    engines: { sqlite: "Desteklenir", postgres: "Desteklenir (ILIKE var)" },
  },
];

export function getSqlFunction(id: string) {
  return SQL_FUNCTIONS.find((f) => f.id === id);
}
