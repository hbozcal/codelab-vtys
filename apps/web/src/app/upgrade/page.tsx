import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholders/placeholder-page";

export const metadata: Metadata = { title: "Upgrade" };

export default function UpgradePage() {
  return (
    <PlaceholderPage
      title="Upgrade"
      description="Plus abonelik ve ödeme katmanı Faz 9’da eklenecek."
    />
  );
}
