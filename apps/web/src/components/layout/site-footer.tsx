import Link from "next/link";
import { featureFlags } from "@/lib/feature-flags";

const platformLinks = [
  { href: "/exercises", label: "Exercises" },
  { href: "/references", label: "References" },
  ...(featureFlags.certificates
    ? [{ href: "/certificates", label: "Certificates" as const }]
    : []),
  ...(featureFlags.spaces ? [{ href: "/spaces", label: "Spaces" as const }] : []),
];

const cols = [
  {
    title: "Öğren",
    links: [
      { href: "/tutorials/html", label: "HTML" },
      { href: "/tutorials/css", label: "CSS" },
      { href: "/tutorials/javascript", label: "JavaScript" },
      { href: "/tutorials/sql", label: "SQL" },
      { href: "/db-lab", label: "DB Lab" },
    ],
  },
  {
    title: "Platform",
    links: platformLinks,
  },
  {
    title: "Politikalar",
    links: [
      { href: "/legal/privacy", label: "Gizlilik" },
      { href: "/legal/terms", label: "Kullanım şartları" },
      { href: "/legal/cookies", label: "Çerezler" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer
      data-testid="site-footer"
      className="mt-auto border-t border-[var(--md-sys-color-outline)] bg-[var(--sidebar)]"
    >
      <div className="mx-auto grid max-w-[1600px] gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-bold text-[var(--md-sys-color-primary)]">CodeLab VTYS</p>
          <p className="mt-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">
            W3Schools benzeri öğrenme + VTYS otomatik veritabanı laboratuvarı.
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
          <label className="inline-flex items-center gap-2">
            <span>Dil</span>
            <select
              className="rounded border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] px-2 py-1 text-[var(--md-sys-color-on-surface)]"
              defaultValue="tr"
              aria-label="Dil seçici"
              disabled
            >
              <option value="tr">Türkçe</option>
              <option value="en">English (yakında)</option>
            </select>
          </label>
        </div>
      </div>
    </footer>
  );
}
