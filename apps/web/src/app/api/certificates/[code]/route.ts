import { NextResponse } from "next/server";
import { getCertificateByCode } from "@/lib/certificates/certificate-store";
import { apiError } from "@/lib/api/errors";
import { featureFlags } from "@/lib/feature-flags";
import { guardApiRequest } from "@/lib/security/request-guard";
import { captureException } from "@/lib/observability/sentry";

type Ctx = { params: Promise<{ code: string }> };

export async function GET(req: Request, ctx: Ctx) {
  try {
    if (!featureFlags.certificates) {
      return apiError("NOT_FOUND", "Sertifikalar kapalı.", 404);
    }

    const guard = await guardApiRequest(req, {
      route: "/api/certificates/[code]",
      maxRequests: 120,
    });
    if (!guard.ok) return guard.response;

    const { code } = await ctx.params;
    const cert = await getCertificateByCode(code);
    if (!cert) {
      return apiError("NOT_FOUND", "Sertifika bulunamadı.", 404);
    }

    return NextResponse.json(cert, { headers: guard.headers });
  } catch (e) {
    captureException(e, { tags: { route: "/api/certificates/[code]" } });
    return apiError("INTERNAL", "Beklenmeyen hata.", 500);
  }
}
