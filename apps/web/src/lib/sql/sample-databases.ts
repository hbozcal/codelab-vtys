/**
 * Hazır örnek veritabanı setleri (özgün TR veri; W3 Northwind benzeri yapı).
 */

export type SampleDatabase = {
  id: string;
  title: string;
  description: string;
  script: string;
  starterQuery: string;
};

export const SAMPLE_DATABASES: SampleDatabase[] = [
  {
    id: "shop",
    title: "Mağaza (Shop)",
    description:
      "customers, employees, products, suppliers, orders, order_items — klasik ilişkisel örnek.",
    starterQuery: `SELECT c.name, o.id AS order_id, p.name AS product, oi.qty
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
ORDER BY o.id;`,
    script: `
PRAGMA foreign_keys = ON;

CREATE TABLE suppliers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT
);
CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  title TEXT
);
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT,
  country TEXT
);
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  supplier_id INTEGER REFERENCES suppliers(id),
  unit_price REAL NOT NULL,
  units_in_stock INTEGER NOT NULL
);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  employee_id INTEGER REFERENCES employees(id),
  order_date TEXT NOT NULL
);
CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  qty INTEGER NOT NULL,
  unit_price REAL NOT NULL
);

INSERT INTO suppliers VALUES
 (1,'Ege Baharat','İzmir'),
 (2,'Anadolu Tekstil','Bursa'),
 (3,'Karadeniz Balık','Trabzon');

INSERT INTO employees VALUES
 (1,'Zeynep Kaya','Satış'),
 (2,'Mert Demir','Depo'),
 (3,'Elif Şahin','Muhasebe');

INSERT INTO customers VALUES
 (1,'Ali Yılmaz','Ankara','Türkiye'),
 (2,'Ayşe Koç','İzmir','Türkiye'),
 (3,'Can Öztürk','İstanbul','Türkiye'),
 (4,'Nora Berg','Oslo','Norveç'),
 (5,'Luis García','Madrid','İspanya');

INSERT INTO products VALUES
 (1,'Zeytinyağı 1L',1,285.5,40),
 (2,'Pamuk Tişört',2,199.0,120),
 (3,'Hamsi Füme',3,95.0,30),
 (4,'Keten Masa Örtüsü',2,340.0,25),
 (5,'Kekik Kavanoz',1,48.0,200);

INSERT INTO orders VALUES
 (1,1,1,'2026-01-10'),
 (2,2,1,'2026-01-12'),
 (3,3,2,'2026-02-01'),
 (4,1,3,'2026-02-15'),
 (5,5,1,'2026-03-03');

INSERT INTO order_items VALUES
 (1,1,1,2,285.5),
 (2,1,5,3,48.0),
 (3,2,2,1,199.0),
 (4,3,3,5,95.0),
 (5,4,4,1,340.0),
 (6,5,2,2,199.0),
 (7,5,1,1,285.5);
`.trim(),
  },
  {
    id: "hr",
    title: "İK (HR)",
    description: "departments + employees — GROUP BY / pencere fonksiyonları için.",
    starterQuery: `SELECT d.name AS dept, COUNT(*) AS n, ROUND(AVG(e.salary),1) AS avg_salary
FROM employees e
JOIN departments d ON d.id = e.department_id
GROUP BY d.name
HAVING COUNT(*) >= 2;`,
    script: `
CREATE TABLE departments (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);
CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  department_id INTEGER NOT NULL REFERENCES departments(id),
  salary INTEGER NOT NULL,
  hired_at TEXT NOT NULL
);

INSERT INTO departments VALUES
 (1,'Mühendislik'),(2,'Satış'),(3,'İK');

INSERT INTO employees VALUES
 (1,'Ada',1,52000,'2022-03-01'),
 (2,'Bora',1,48000,'2023-06-15'),
 (3,'Cem',2,41000,'2021-11-20'),
 (4,'Deniz',2,45000,'2024-01-08'),
 (5,'Ece',3,39000,'2020-09-12'),
 (6,'Fırat',1,61000,'2019-04-01');
`.trim(),
  },
];

export function getSampleDatabase(id: string): SampleDatabase | undefined {
  return SAMPLE_DATABASES.find((d) => d.id === id);
}
