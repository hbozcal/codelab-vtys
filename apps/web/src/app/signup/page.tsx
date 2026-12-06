import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Sign Up" };

const DEMO_EMAIL =
  (process.env.AUTH_DEMO_EMAIL ?? "demo@codelab.local").trim();

export default function SignUpPage() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-12 text-center">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Sign Up</h1>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Demo only — kayıt kapalıdır.
        </p>
      </header>
      <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
        Bu ortamda yalnızca demo girişi vardır. Yeni hesap oluşturulamaz;{" "}
        <strong>demo kimlik bilgileri</strong> ile{" "}
        <Link href="/signin" className="text-[var(--md-sys-color-primary)] underline">
          oturum açın
        </Link>
        .
      </p>
      <div className="rounded-lg border border-dashed border-[var(--md-sys-color-outline)] p-4 text-left text-sm">
        <p className="font-medium">Demo hesap</p>
        <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
          E-posta: <code>{DEMO_EMAIL}</code>
        </p>
        <p className="text-[var(--md-sys-color-on-surface-variant)]">
          Şifre: sunucudaki <code>AUTH_DEMO_PASSWORD</code> (varsayılan demo1234)
        </p>
      </div>
      <Button asChild className="mx-auto w-full max-w-xs">
        <Link href="/signin">Sign In sayfasına git</Link>
      </Button>
    </main>
  );
}