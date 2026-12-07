declare module '@sentry/react-native' {
  export function init(options: Record<string, unknown>): void;
  export function captureException(
    error: unknown,
    context?: Record<string, unknown>
  ): string;
  export function captureMessage(
    message: string,
    level?: 'fatal' | 'error' | 'warning' | 'log' | 'info' | 'debug'
  ): string;
  export function addBreadcrumb(breadcrumb: Record<string, unknown>): void;
}