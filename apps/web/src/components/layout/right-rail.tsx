import Link from "next/link";
import { Button } from "@/components/ui/button";
import { featureFlags } from "@/lib/feature-flags";

export function RightRail({
  trackLabel,
  showDbLab,
}: {
  trackLabel: string;
  showDbLab?: boolean;
}) {
  return (
    <aside className="hidden space-y-4 p-4 lg:block" aria-label="İlgili içerik">
      <div className="sticky top-[7.5rem] space-y-4">
        {featureFlags.certificates ? (
          <div
            data-testid="cert-cta"
            className="rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] p-4 text-sm"
          >
            <p className="font-semibold">Get Certified</p>
            <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
              {trackLabel} sertifikası yakında. Şimdilik müfredatı tamamlayın.
            </p>
            <Button asChild size="sm" className="mt-3 w-full">
              <Link href="/certificates">Sertifikalar</Link>
            </Button>
          </div>
        ) : null}

        <div className="rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] p-4 text-sm">
          <p className="font-semibold">Önerilen</p>
          <ul className="mt-2 space-y-2 text-[var(--md-sys-color-on-surface-variant)]">
            <li>
              <Link href="/db-lab" className="hover:underline">
                DB Lab — otomatik şema
              </Link>
            </li>
            <li>
              <Link href="/exercises" className="hover:underline">
                Exercises
              </Link>
            </li>
            {featureFlags.spaces ? (
              <li>
                <Link href="/spaces" className="hover:underline">
                  Spaces (yakında)
                </Link>
              </li>
            ) : null}
          </ul>
          {showDbLab ? (
            <Button asChild size="sm" variant="outline" className="mt-3 w-full">
              <Link href="/db-lab">Auto-DB Lab</Link>
            </Button>
          ) : null}
        </div>

        <div className="rounded-xl border border-dashed border-[var(--md-sys-color-outline)] p-4 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          <p className="font-medium text-[var(--md-sys-color-on-surface)]">Yer tutucular</p>
          <p className="mt-1">Remove ads · Adventure Mode · mobil uygulama CTA (Faz 9)</p>
          <div className="mt-3 flex gap-3" aria-label="Sosyal">
            <a href="https://youtube.com" className="hover:underline">
              YT
            </a>
            <a href="https://linkedin.com" className="hover:underline">
              in
            </a>
            <a href="https://discord.com" className="hover:underline">
              DC
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
