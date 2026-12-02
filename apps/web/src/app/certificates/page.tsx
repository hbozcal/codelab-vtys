import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholders/placeholder-page";

export const metadata: Metadata = { title: "Certificates" };

export default function CertificatesPage() {
  return (
    <PlaceholderPage
      title="Certificates"
      description="Doğrulanabilir sertifikalar Faz 9’da sınav sistemine bağlanacak."
    />
  );
}
