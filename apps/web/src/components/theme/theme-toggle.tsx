"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { useTheme } from "./theme-provider";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const t = useTranslations("theme");
  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      aria-label={theme === "dark" ? t("toLight") : t("toDark")}
      data-testid="theme-toggle"
      onClick={toggle}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4" aria-hidden />
      ) : (
        <Moon className="h-4 w-4" aria-hidden />
      )}
    </Button>
  );
}
