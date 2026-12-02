import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholders/placeholder-page";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug };
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  return (
    <PlaceholderPage
      title={slug}
      description="Yasal metin taslağı. KVKK/GDPR uçları Faz 5’te genişletilecek."
    />
  );
}
