"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { localeCookieName, type AppLocale } from "@/i18n/config";

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("footer");
  const router = useRouter();

  const onChange = (next: string) => {
    document.cookie = `${localeCookieName}=${next};path=/;max-age=31536000;samesite=lax`;
    router.refresh();
  };

  return (
    <label className={className ?? "inline-flex items-center gap-2"}>
      <span>{t("language")}</span>
      <select
        className="rounded border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] px-2 py-1 text-[var(--md-sys-color-on-surface)]"
        value={locale}
        aria-label={t("languageAria")}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="tr">{t("localeTr")}</option>
        <option value="en">{t("localeEn")}</option>
      </select>
    </label>
  );
}