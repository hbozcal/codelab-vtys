import type { AnalyticsAdapter, AnalyticsEvent } from "./types";
import { getConfig } from "@/lib/config";

export type { AnalyticsAdapter, AnalyticsEvent };

class ConsoleAdapter implements AnalyticsAdapter {
  track(event: AnalyticsEvent) {
    console.info("[analytics]", event);
  }
}

class NoopAdapter implements AnalyticsAdapter {
  track() {
    /* no-op */
  }
}

let adapter: AnalyticsAdapter | null = null;

export function setAnalyticsAdapter(next: AnalyticsAdapter) {
  adapter = next;
}

export function getAnalytics(): AnalyticsAdapter {
  if (adapter) return adapter;
  try {
    const cfg = getConfig();
    adapter =
      cfg.ANALYTICS_ENABLED && process.env.NODE_ENV !== "test"
        ? new ConsoleAdapter()
        : new NoopAdapter();
  } catch {
    adapter = new NoopAdapter();
  }
  return adapter;
}

export function track(event: AnalyticsEvent) {
  void getAnalytics().track(event);
}
