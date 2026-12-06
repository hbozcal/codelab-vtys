"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { mainNavLinks, megaMenuCategories } from "@/lib/catalog/navigation";
import { featureFlags } from "@/lib/feature-flags";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="md:hidden"
        aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
        aria-expanded={open}
        data-testid="mobile-menu-button"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {open ? (
        <div
          className="fixed inset-0 z-[70] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobil menü"
          data-testid="mobile-drawer"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Menüyü kapat"
            onClick={() => setOpen(false)}
          />
          <nav className="absolute inset-y-0 left-0 flex w-[min(100%,320px)] flex-col overflow-y-auto border-r border-[var(--md-sys-color-outline)] bg-[var(--sidebar)] p-4 shadow-xl">
            <p className="mb-3 text-sm font-bold text-[var(--md-sys-color-primary)]">
              CodeLab VTYS
            </p>
            <ul className="space-y-1">
              {mainNavLinks.map((l) => (
                <li key={l.id}>
                  <Link
                    href={l.href}
                    className="block rounded-md px-3 py-2 text-sm hover:bg-[var(--md-sys-color-surface-container-high)]"
                    onClick={() => setOpen(false)}
                  >
                    {l.label}
                    {"placeholder" in l && l.placeholder ? (
                      <Badge variant="secondary" className="ml-2 text-[10px]">
                        Yakında
                      </Badge>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mb-2 mt-6 text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
              Tutorials
            </p>
            {megaMenuCategories.map((cat) => (
              <div key={cat.id} className="mb-3">
                <p className="px-3 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  {cat.title}
                </p>
                <ul>
                  {cat.topics.map((t) => (
                    <li key={t.id}>
                      <Link
                        href={t.href}
                        className="flex items-center justify-between rounded-md px-3 py-1.5 text-sm hover:bg-[var(--md-sys-color-surface-container-high)]"
                        onClick={() => setOpen(false)}
                      >
                        {t.label}
                        {!t.available ? (
                          <Badge variant="secondary" className="text-[10px]">
                            Yakında
                          </Badge>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="mt-auto space-y-2 border-t border-[var(--md-sys-color-outline)] pt-4">
              <Button asChild className="w-full" onClick={() => setOpen(false)}>
                <Link href="/signup">Sign Up</Link>
              </Button>
              {featureFlags.signin ? (
                <Button asChild variant="outline" className="w-full" onClick={() => setOpen(false)}>
                  <Link href="/signin">Sign In</Link>
                </Button>
              ) : null}
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}
