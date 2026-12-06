import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { SignInForm } from "@/components/auth/sign-in-form";
import { isAuthConfigured } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign In" };

const DEMO_EMAIL =
  (process.env.AUTH_DEMO_EMAIL ?? "demo@codelab.local").trim();

export default function SignInPage() {
  const authConfigured = isAuthConfigured();

  return (
    <main className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-12">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold">Sign In</h1>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Demo kimlik bilgileri ile oturum açın veya misafir olarak derslere
          devam edin.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm">Form yükleniyor…</p>}>
        <SignInForm demoEmail={DEMO_EMAIL} authConfigured={authConfigured} />
      </Suspense>
      <p className="text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
        Hesabınız yok mu?{" "}
        <Link href="/signup" className="text-[var(--md-sys-color-primary)] underline">
          Kayıt olun
        </Link>{" "}
        (demo yalnızca giriş).
      </p>
    </main>
  );
}