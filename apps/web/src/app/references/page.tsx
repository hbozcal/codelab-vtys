import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholders/placeholder-page";

export const metadata: Metadata = { title: "References" };

export default function ReferencesPage() {
  return (
    <PlaceholderPage
      title="References"
      description="HTML/CSS/JS/SQL referans sayfaları Faz 8’de veri şemasından üretilecek. Şimdilik yer tutucu."
    />
  );
}
