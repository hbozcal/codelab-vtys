/**
 * Auth.js (NextAuth v5) — yalnızca demo kimlik bilgileri.
 * Üretimde OAuth / gerçek kullanıcı deposu kullanın; bu yapılandırma demo amaçlıdır.
 */
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { apiError } from "@/lib/api/errors";
import type { NextResponse } from "next/server";
import {
  validateDemoCredentials,
  demoEmail,
} from "@/lib/auth/demo-credentials";
import {
  extractMobileSessionToken,
  verifyMobileSessionToken,
} from "@/lib/auth/mobile-session";

/** Build / dev fallback — gerçek oturum yalnızca AUTH_SECRET varken etkindir. */
function authSecret(): string {
  return process.env.AUTH_SECRET?.trim() || "auth-disabled-build-placeholder";
}

export function isAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET?.trim());
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: authSecret(),
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/signin",
  },
  providers: [
    Credentials({
      name: "Demo",
      credentials: {
        email: { label: "E-posta", type: "email" },
        password: { label: "Şifre", type: "password" },
      },
      async authorize(credentials) {
        if (!isAuthConfigured()) return null;

        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        const user = await validateDemoCredentials(email, password);
        return user;
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      if (user?.email) token.email = user.email;
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.sub === "string" ? token.sub : "";
        if (typeof token.email === "string") {
          session.user.email = token.email;
        }
      }
      return session;
    },
  },
});

export type SessionUser = {
  userId: string;
  email: string;
};

/** Giriş yapmış kullanıcı; AUTH_SECRET yoksa veya oturum yoksa null. */
export async function getSessionUser(): Promise<SessionUser | null> {
  if (!isAuthConfigured()) return null;
  try {
    const session = await auth();
    if (!session?.user) return null;
    const userId = session.user.id?.trim();
    if (!userId) return null;
    return {
      userId,
      email: session.user.email?.trim() ?? userId,
    };
  } catch {
    return null;
  }
}

/** NextAuth çerezi veya mobil HMAC oturum jetonu (Bearer / x-codelab-session). */
export async function getSessionUserFromRequest(
  req: Request
): Promise<SessionUser | null> {
  const fromCookie = await getSessionUser();
  if (fromCookie) return fromCookie;

  const token = extractMobileSessionToken(req);
  if (!token) return null;

  const payload = verifyMobileSessionToken(token);
  if (!payload) return null;

  const headerUser = req.headers.get("x-codelab-user")?.trim().toLowerCase();
  if (headerUser && headerUser !== payload.email && headerUser !== payload.sub) {
    return null;
  }

  return {
    userId: payload.sub,
    email: payload.email,
  };
}

export { demoEmail };

export async function requireAuth(): Promise<
  { ok: true; user: SessionUser } | { ok: false; response: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      ok: false,
      response: apiError(
        "UNAUTHORIZED",
        "Bu işlem için oturum açmanız gerekir.",
        401
      ),
    };
  }
  return { ok: true, user };
}