import Link from "next/link";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/tutorials/html", label: "Tutorials" },
  { href: "/exercises", label: "Exercises" },
  { href: "/db-lab", label: "DB Lab" },
];

export function TopNav() {
  return (
    <header
      data-testid="top-nav"
      className="sticky top-0 z-50 border-b border-[var(--md-sys-color-outline)] bg-[var(--sidebar)]"
    >
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-4 px-4">
        <Link
          href="/"
          data-testid="brand-link"
          className="shrink-0 text-lg font-bold tracking-tight text-[var(--md-sys-color-primary)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)] rounded"
          aria-label="CodeLab VTYS ana sayfa"
        >
          CodeLab VTYS
        </Link>
        <nav aria-label="Ana menü" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-2 text-sm text-white/90 hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild size="sm" variant="secondary" className="hidden sm:inline-flex">
            <Link href="/tutorials/sql">SQL Öğren</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/db-lab">DB Lab</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
