/**
 * Cron / admin uçları için yetkilendirme.
 * Prod'da CRON_SECRET zorunlu; local/test için ALLOW_INSECURE_CRON=true.
 */
export type CronAuthResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string };

export function assertCronAuthorized(input: {
  authorizationHeader: string | null;
  cronSecret: string | undefined;
  nodeEnv: string;
  allowInsecureCron: boolean;
}): CronAuthResult {
  const secret = input.cronSecret?.trim();
  const allowInsecure =
    input.allowInsecureCron && input.nodeEnv !== "production";

  if (!secret) {
    if (!allowInsecure) {
      return {
        ok: false,
        status: 503,
        error:
          "CRON_SECRET tanımlı değil. Üretimde zorunlu; lokal için ALLOW_INSECURE_CRON=true.",
      };
    }
    return { ok: true };
  }

  if (input.authorizationHeader !== `Bearer ${secret}`) {
    return { ok: false, status: 401, error: "Yetkisiz" };
  }
  return { ok: true };
}
