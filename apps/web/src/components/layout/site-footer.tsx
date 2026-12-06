import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { featureFlags } from "@/lib/feature-flags";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");

  const platformLinks = [
    { href: "/exercises", label: tNav("exercises") },
    { href: "/references", label: tNav("references") },
    ...(featureFlags.certificates
      ? [{ href: "/certificates", label: tNav("certificates") as string }]
      : []),
    ...(featureFlags.spaces ? [{ href: "/spaces", label: tNav("spaces") as string }] : []),
  ];

  const cols = [
    {
      title: t("learn"),
      links: [
        { href: "/tutorials/html", label: "HTML" },
        { href: "/tutorials/css", label: "CSS" },
        { href: "/tutorials/javascript", label: "JavaScript" },
        { href: "/tutorials/sql", label: "SQL" },
        { href: "/db-lab", label: tNav("dbLab") },
      ],
    },
    {
      title: t("platform"),
      links: platformLinks,
    },
    {
      title: t("policies"),
      links: [
        { href: "/legal/privacy", label: t("privacy") },
        { href: "/legal/terms", label: t("terms") },
        { href: "/legal/cookies", label: t("cookies") },
      ],
    },
  ];

  return (
    <footer
      data-testid="site-footer"
      className="mt-auto border-t border-[var(--md-sys-color-outline)] bg-[var(--sidebar)]"
    >
      <div className="mx-auto grid max-w-[1600px] gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-bold text-[var(--md-sys-color-primary)]">{tNav("brand")}</p>
          <p className="mt-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">
            {t("tagline")}
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <a
              href="https://github.com"
              className="underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)] rounded"
            >
              GitHub
            </a>
            <a
              href="https://youtube.com"
              className="underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)] rounded"
            >
              YouTube
            </a>
            <a
              href="https://linkedin.com"
              className="underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)] rounded"
            >
              LinkedIn
            </a>
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-semibold">{c.title}</p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)] rounded"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--md-sys-color-outline)] px-4 py-4">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          <p>© {new Date().getFullYear()} CodeLab VTYS</p>
          <LanguageSwitcher />
        </div>
      </div>
    </footer>
  );
}