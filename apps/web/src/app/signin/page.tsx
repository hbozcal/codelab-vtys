import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholders/placeholder-page";

export const metadata: Metadata = { title: "Sign In" };

export default function SignInPage() {
  return (
    <PlaceholderPage
      title="Sign In"
      description="Kimlik doğrulama Faz 5’te eklenecek. Misafir olarak tüm tutorial’ları kullanabilirsiniz."
    />
  );
}
