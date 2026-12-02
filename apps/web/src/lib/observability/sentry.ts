/**
 * Sentry uyumlu hook — DSN yoksa no-op.
 * Varsayım: @sentry/nextjs kurulumu Faz 10'da tam entegre edilebilir;
 * şimdilik arayüz + console fallback.
 */

type Severity = "fatal" | "error" | "warning" | "info" | "debug";

export interface CaptureContext {
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
  level?: Severity;
}

type SentryLike = {
  captureException: (error: unknown, ctx?: CaptureContext) => void;
  captureMessage: (message: string, ctx?: CaptureContext) => void;
};

function createNoop(): SentryLike {
  return {
    captureException(error, ctx) {
      if (process.env.NODE_ENV !== "test") {
        console.error("[sentry:noop]", error, ctx);
      }
    },
    captureMessage(message, ctx) {
      if (process.env.NODE_ENV !== "test") {
        console.warn("[sentry:noop]", message, ctx);
      }
    },
  };
}

let client: SentryLike | null = null;

export function getSentry(): SentryLike {
  if (client) return client;
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) {
    client = createNoop();
    return client;
  }
  // DSN var ama SDK yoksa yine noop + log (SDK sonradan eklenir)
  client = {
    captureException(error, ctx) {
      console.error("[sentry]", { dsn: "set", error, ...ctx });
    },
    captureMessage(message, ctx) {
      console.warn("[sentry]", { dsn: "set", message, ...ctx });
    },
  };
  return client;
}

export function captureException(error: unknown, ctx?: CaptureContext) {
  getSentry().captureException(error, ctx);
}

export function captureMessage(message: string, ctx?: CaptureContext) {
  getSentry().captureMessage(message, ctx);
}
