/**
 * Observability shim — Expo Go safe (Sentry optional via dynamic import).
 *
 * Set `EXPO_PUBLIC_SENTRY_DSN` and install `@sentry/react-native` in EAS builds.
 * When the package is missing, calls no-op outside `__DEV__` console shims.
 */

const sentryDsn = process.env.EXPO_PUBLIC_SENTRY_DSN?.trim();

let sentryReady: Promise<boolean> | null = null;

async function ensureSentry(): Promise<boolean> {
  if (!sentryDsn || __DEV__) return false;
  if (!sentryReady) {
    sentryReady = import('@sentry/react-native')
      .then((Sentry) => {
        Sentry.init({
          dsn: sentryDsn,
          enableNative: true,
          enableAutoSessionTracking: true,
        });
        return true;
      })
      .catch(() => false);
  }
  return sentryReady;
}

/** Call once from root layout (non-blocking). */
export function initObservability(): void {
  void ensureSentry();
}

export function captureException(error: unknown, context?: Record<string, unknown>) {
  if (__DEV__) {
    console.warn('[observability] exception', error, context);
    return;
  }
  void ensureSentry().then((ok) => {
    if (!ok) return;
    import('@sentry/react-native')
      .then((Sentry) => {
        Sentry.captureException(error, context ? { extra: context } : undefined);
      })
      .catch(() => {});
  });
}

export function captureMessage(
  message: string,
  level: 'info' | 'warning' | 'error' = 'info'
) {
  if (__DEV__) {
    const fn = level === 'error' ? console.error : console.log;
    fn(`[observability] ${level}:`, message);
    return;
  }
  void ensureSentry().then((ok) => {
    if (!ok) return;
    const sentryLevel =
      level === 'error' ? 'error' : level === 'warning' ? 'warning' : 'info';
    import('@sentry/react-native')
      .then((Sentry) => {
        Sentry.captureMessage(message, sentryLevel);
      })
      .catch(() => {});
  });
}

export function addBreadcrumb(message: string, data?: Record<string, unknown>) {
  if (__DEV__) {
    console.log('[observability] breadcrumb', message, data);
    return;
  }
  void ensureSentry().then((ok) => {
    if (!ok) return;
    import('@sentry/react-native')
      .then((Sentry) => {
        Sentry.addBreadcrumb({ message, data });
      })
      .catch(() => {});
  });
}