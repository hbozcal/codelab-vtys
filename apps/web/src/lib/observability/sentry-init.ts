import { getSentryDsn } from "./sentry-dsn";

/** DSN yoksa no-op; build kırılmaz. */
export function initSentrySdk(): void {
  const dsn = getSentryDsn();
  if (!dsn) return;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Sentry = require("@sentry/nextjs") as typeof import("@sentry/nextjs");
    Sentry.init({
      dsn,
      enabled: true,
      environment: process.env.NODE_ENV ?? "development",
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.05 : 0,
    });
  } catch {
    // Bozuk kurulum veya test ortamı — sessizce geç
  }
}

export { getSentryDsn } from "./sentry-dsn";