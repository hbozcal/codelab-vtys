import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TutorialsMegaMenu } from "@/components/layout/tutorials-mega-menu";
import { MobileNav } from "@/components/layout/mobile-nav";
import { GlobalSearch } from "@/components/search/global-search";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const desktopLinks = [
  { href: "/references", label: "References" },
  { href: "/exercises", label: "Exercises" },
  { href: "/certificates", label: "Certificates" },
  { href: "/spaces", label: "Spaces" },
  { href: "/db-lab", label: "DB Lab" },
];

export function TopNav() {
  return (
    <header
      data-testid="top-nav"
      className="sticky top-0 z-50 border-b border-[var(--md-sys-color-outline)] bg-[var(--sidebar)]"
    >
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-2 px-3 sm:gap-3 sm:px-4">
        <MobileNav />
        <Link
          href="/"
          data-testid="brand-link"
          className="shrink-0 text-base font-bold tracking-tight text-[var(--md-sys-color-primary)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)] rounded sm:text-lg"
          aria-label="CodeLab VTYS ana sayfa"
        >
          CodeLab VTYS
        </Link>

        <nav aria-label="Ana menü" className="hidden items-center gap-0.5 md:flex">
          <TutorialsMegaMenu />
          {desktopLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-2 text-sm text-[var(--md-sys-color-on-surface)]/90 hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:block">
            <GlobalSearch />
          </div>
          <div className="sm:hidden">
            <GlobalSearch compact />
          </div>
          <ThemeToggle />
          <Button asChild size="sm" variant="secondary" className="hidden lg:inline-flex">
            <Link href="/upgrade">Upgrade</Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
            <Link href="/signin">Sign In</Link>
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/signup">Sign Up</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
