import { NextResponse } from "next/server";
import { z } from "zod";
import { getConfig } from "@/lib/config";
import {
  guardApiRequest,
  readJsonLimited,
} from "@/lib/security/request-guard";
import { logAbuse } from "@/lib/security/abuse-log";
import { captureException } from "@/lib/observability/sentry";
import { isAuthConfigured } from "@/lib/auth";
import { validateDemoCredentials } from "@/lib/auth/demo-credentials";
import { createMobileSessionToken } from "@/lib/auth/mobile-session";
import { apiError } from "@/lib/api/errors";

const bodySchema = z.object({
  email: z.string().email().max(256),
  password: z.string().min(1).max(256),
});

export async function POST(req: Request) {
  const cfg = getConfig();
  try {
    const guard = await guardApiRequest(req, {
      route: "/api/auth/mobile",
      maxRequests: cfg.RATE_LIMIT_MAX,
    });
    if (!guard.ok) return guard.response;

    if (!isAuthConfigured()) {
      return apiError(
        "AUTH_DISABLED",
        "Sunucuda oturum açma yapılandırılmamış (AUTH_SECRET).",
        503,
        undefined,
        { headers: guard.headers }
      );
    }

    const peeked = await readJsonLimited<unknown>(req);
    if (!peeked.ok) return peeked.response;

    const parsed = bodySchema.safeParse(peeked.data);
    if (!parsed.success) {
      logAbuse({
        kind: "invalid_payload",
        route: "/api/auth/mobile",
        ip: guard.ip,
        detail: parsed.error.message,
      });
      return apiError(
        "INVALID_PAYLOAD",
        "Geçersiz e-posta veya şifre.",
        400,
        undefined,
        { headers: guard.headers }
      );
    }

    const user = await validateDemoCredentials(
      parsed.data.email,
      parsed.data.password
    );
    if (!user) {
      return apiError(
        "INVALID_CREDENTIALS",
        "E-posta veya şifre hatalı.",
        401,
        undefined,
        { headers: guard.headers }
      );
    }

    const sessionToken = createMobileSessionToken(user);
    if (!sessionToken) {
      return apiError(
        "AUTH_DISABLED",
        "Oturum jetonu oluşturulamadı.",
        503,
        undefined,
        { headers: guard.headers }
      );
    }

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        sessionToken,
      },
      { headers: guard.headers }
    );
  } catch (e) {
    captureException(e, { tags: { route: "/api/auth/mobile" } });
    return NextResponse.json(
      { error: "Giriş işlemi başarısız." },
      { status: 500 }
    );
  }
}