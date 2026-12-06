/**
 * Uygulama geneli Sentry erişimi — DSN yoksa no-op (SDK yüklenmez).
 * SDK başlatma: sentry.client.config.ts / sentry.server.config.ts + instrumentation.ts
 */

import { getSentryDsn } from "./sentry-dsn";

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

function toScope(ctx?: CaptureContext) {
  return {
    level: ctx?.level,
    tags: ctx?.tags,
    extra: ctx?.extra,
  };
}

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

function loadSentryModule(): typeof import("@sentry/nextjs") | null {
  if (!getSentryDsn()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require("@sentry/nextjs") as typeof import("@sentry/nextjs");
  } catch {
    return null;
  }
}

export function getSentry(): SentryLike {
  if (client) return client;
  const Sentry = loadSentryModule();
  if (!Sentry) {
    client = createNoop();
    return client;
  }
  client = {
    captureException(error, ctx) {
      Sentry.captureException(error, toScope(ctx));
    },
    captureMessage(message, ctx) {
      Sentry.captureMessage(message, toScope(ctx));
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