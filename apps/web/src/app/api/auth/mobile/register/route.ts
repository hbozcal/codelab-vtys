import { randomUUID } from "node:crypto";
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
import { createMobileSessionToken } from "@/lib/auth/mobile-session";
import { apiError } from "@/lib/api/errors";

const bodySchema = z.object({
  displayName: z.string().min(1).max(128),
  email: z.string().email().max(256).optional(),
});

export async function POST(req: Request) {
  const cfg = getConfig();
  try {
    const guard = await guardApiRequest(req, {
      route: "/api/auth/mobile/register",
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
        route: "/api/auth/mobile/register",
        ip: guard.ip,
        detail: parsed.error.message,
      });
      return apiError(
        "INVALID_PAYLOAD",
        "Geçersiz kayıt bilgisi.",
        400,
        undefined,
        { headers: guard.headers }
      );
    }

    const displayName = parsed.data.displayName.trim();
    const id = `mobile:${randomUUID()}`;
    const email =
      parsed.data.email?.trim().toLowerCase() ?? `${id.replace(/:/g, "-")}@codelab.local`;

    const sessionToken = createMobileSessionToken({
      id,
      email,
      name: displayName,
    });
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
          id,
          email,
          name: displayName,
        },
        sessionToken,
        demoNote:
          "Demo ortamı: gerçek hesap oluşturulmaz; bu profil yalnızca mobil oturum ve sertifika adı içindir.",
      },
      { headers: guard.headers }
    );
  } catch (e) {
    captureException(e, { tags: { route: "/api/auth/mobile/register" } });
    return NextResponse.json(
      { error: "Kayıt işlemi başarısız." },
      { status: 500 }
    );
  }
}