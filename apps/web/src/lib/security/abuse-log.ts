import { captureMessage } from "@/lib/observability/sentry";

export type AbuseKind =
  | "rate_limit"
  | "body_too_large"
  | "forbidden_sql"
  | "invalid_payload";

export interface AbuseEvent {
  kind: AbuseKind;
  route: string;
  ip?: string;
  sessionId?: string;
  detail?: string;
  at?: string;
}

const ring: AbuseEvent[] = [];
const MAX = 200;

export function logAbuse(event: AbuseEvent) {
  const entry: AbuseEvent = {
    ...event,
    at: event.at ?? new Date().toISOString(),
  };
  ring.push(entry);
  if (ring.length > MAX) ring.shift();

  captureMessage(`abuse:${entry.kind}`, {
    level: "warning",
    tags: { route: entry.route, kind: entry.kind },
    extra: entry as unknown as Record<string, unknown>,
  });

  if (process.env.NODE_ENV !== "test") {
    console.warn("[abuse]", entry);
  }
}

export function getAbuseLog(): readonly AbuseEvent[] {
  return ring;
}

export function clearAbuseLog() {
  ring.length = 0;
}
