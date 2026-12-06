import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { TutorialsMegaMenu } from "@/components/layout/tutorials-mega-menu";
import { MobileNav } from "@/components/layout/mobile-nav";
import { GlobalSearch } from "@/components/search/global-search";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { headerDesktopNavLinks } from "@/lib/catalog/navigation";
import { featureFlags } from "@/lib/feature-flags";

const navKeyById: Record<string, "tutorials" | "references" | "exercises" | "certificates" | "spaces" | "dbLab"> = {
  tutorials: "tutorials",
  references: "references",
  exercises: "exercises",
  certificates: "certificates",
  spaces: "spaces",
  "db-lab": "dbLab",
};

export async function TopNav() {
  const t = await getTranslations("nav");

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
          aria-label={t("brandAria")}
        >
          {t("brand")}
        </Link>

        <nav aria-label={t("mainAria")} className="hidden items-center gap-0.5 md:flex">
          <TutorialsMegaMenu />
          {headerDesktopNavLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-2 text-sm text-[var(--md-sys-color-on-surface)]/90 hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]"
            >
              {t(navKeyById[l.id])}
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
          {featureFlags.upgrade ? (
            <Button asChild size="sm" variant="secondary" className="hidden lg:inline-flex">
              <Link href="/upgrade">{t("upgrade")}</Link>
            </Button>
          ) : null}
          {featureFlags.signin ? (
            <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
              <Link href="/signin">{t("signIn")}</Link>
            </Button>
          ) : null}
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/signup">{t("signUp")}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}