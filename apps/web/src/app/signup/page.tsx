import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholders/placeholder-page";

export const metadata: Metadata = { title: "Sign Up" };

export default function SignUpPage() {
  return (
    <PlaceholderPage
      title="Sign Up"
      description="Hesap oluşturma Faz 5’te eklenecek."
    />
  );
}
