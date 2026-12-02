import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholders/placeholder-page";

export const metadata: Metadata = { title: "Spaces" };

export default function SpacesPage() {
  return (
    <PlaceholderPage
      title="Spaces"
      description="Bulut IDE ve hosting Faz 9’da gelecek. Try-it ve DB Lab ile şimdiden pratik yapabilirsiniz."
    />
  );
}
