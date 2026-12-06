/**
 * Navigasyon kataloğu — yeni track eklemek = buraya satır eklemek.
 * available:false → "Yakında" rozeti, link /coming-soon/[id]
 */

import { featureFlags } from "@/lib/feature-flags";

export type NavTopic = {
  id: string;
  label: string;
  href: string;
  available: boolean;
  accent?: string;
};

export type MegaCategory = {
  id: string;
  title: string;
  topics: NavTopic[];
};

export const megaMenuCategories: MegaCategory[] = [
  {
    id: "web",
    title: "Web",
    topics: [
      { id: "html", label: "HTML", href: "/tutorials/html", available: true, accent: "#E44D26" },
      { id: "css", label: "CSS", href: "/tutorials/css", available: true, accent: "#264DE4" },
      { id: "javascript", label: "JavaScript", href: "/tutorials/javascript", available: true, accent: "#F7DF1E" },
      { id: "bootstrap", label: "Bootstrap", href: "/coming-soon/bootstrap", available: false },
      { id: "react", label: "React", href: "/coming-soon/react", available: false },
      { id: "node", label: "Node.js", href: "/coming-soon/node", available: false },
    ],
  },
  {
    id: "data",
    title: "Veri / VTYS",
    topics: [
      { id: "sql", label: "SQL", href: "/tutorials/sql", available: true, accent: "#04AA6D" },
      { id: "db-lab", label: "DB Lab", href: "/db-lab", available: true, accent: "#04AA6D" },
      { id: "mysql", label: "MySQL", href: "/tutorials/mysql", available: true, accent: "#4479A1" },
      {
        id: "postgresql",
        label: "PostgreSQL",
        href: "/tutorials/postgresql",
        available: true,
        accent: "#336791",
      },
      { id: "mongodb", label: "MongoDB", href: "/tutorials/mongodb", available: true, accent: "#47A248" },
    ],
  },
  {
    id: "languages",
    title: "Diller",
    topics: [
      { id: "python", label: "Python", href: "/coming-soon/python", available: false },
      { id: "java", label: "Java", href: "/coming-soon/java", available: false },
      { id: "php", label: "PHP", href: "/coming-soon/php", available: false },
      { id: "c", label: "C", href: "/coming-soon/c", available: false },
      { id: "cpp", label: "C++", href: "/coming-soon/cpp", available: false },
      { id: "csharp", label: "C#", href: "/coming-soon/csharp", available: false },
      { id: "typescript", label: "TypeScript", href: "/coming-soon/typescript", available: false },
    ],
  },
  {
    id: "tools",
    title: "Araçlar",
    topics: [
      { id: "git", label: "Git", href: "/coming-soon/git", available: false },
      { id: "bash", label: "Bash", href: "/coming-soon/bash", available: false },
      { id: "dsa", label: "DSA", href: "/coming-soon/dsa", available: false },
    ],
  },
];

/** Topic bar sırası (uzun şerit) */
export const topicBarItems: NavTopic[] = [
  { id: "html", label: "HTML", href: "/tutorials/html", available: true },
  { id: "css", label: "CSS", href: "/tutorials/css", available: true },
  { id: "javascript", label: "JAVASCRIPT", href: "/tutorials/javascript", available: true },
  { id: "sql", label: "SQL", href: "/tutorials/sql", available: true },
  { id: "mysql", label: "MYSQL", href: "/tutorials/mysql", available: true },
  { id: "postgresql", label: "POSTGRESQL", href: "/tutorials/postgresql", available: true },
  { id: "mongodb", label: "MONGODB", href: "/tutorials/mongodb", available: true },
  { id: "python", label: "PYTHON", href: "/coming-soon/python", available: false },
  { id: "java", label: "JAVA", href: "/coming-soon/java", available: false },
  { id: "php", label: "PHP", href: "/coming-soon/php", available: false },
  { id: "c", label: "C", href: "/coming-soon/c", available: false },
  { id: "cpp", label: "C++", href: "/coming-soon/cpp", available: false },
  { id: "csharp", label: "C#", href: "/coming-soon/csharp", available: false },
  { id: "bootstrap", label: "BOOTSTRAP", href: "/coming-soon/bootstrap", available: false },
  { id: "react", label: "REACT", href: "/coming-soon/react", available: false },
  { id: "node", label: "NODE", href: "/coming-soon/node", available: false },
  { id: "typescript", label: "TYPESCRIPT", href: "/coming-soon/typescript", available: false },
  { id: "git", label: "GIT", href: "/coming-soon/git", available: false },
];

const allMainNavLinks = [
  { id: "tutorials", label: "Tutorials", href: "/tutorials/html", mega: true },
  { id: "references", label: "References", href: "/references" },
  { id: "exercises", label: "Exercises", href: "/exercises" },
  { id: "certificates", label: "Certificates", href: "/certificates", placeholder: true },
  { id: "spaces", label: "Spaces", href: "/spaces", placeholder: true },
  { id: "db-lab", label: "DB Lab", href: "/db-lab" },
] as const;

/** Mega menü dışı üst çubuk / mobil ana linkler — feature flag ile filtrelenir. */
export const mainNavLinks = allMainNavLinks.filter((link) => {
  if (link.id === "certificates") return featureFlags.certificates;
  if (link.id === "spaces") return featureFlags.spaces;
  return true;
});

export const headerDesktopNavLinks = mainNavLinks.filter(
  (link) => !("mega" in link && link.mega)
);
