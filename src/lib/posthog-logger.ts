import { type Logger, SeverityNumber } from '@opentelemetry/api-logs';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import {
  BatchLogRecordProcessor,
  LoggerProvider,
} from '@opentelemetry/sdk-logs';

// Dedicated PostHog log exporter. Only lines emitted through `logToPostHog`
// are exported; the app's existing console output is not touched or captured.
// Server-only: import this module dynamically from server code.

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const SEVERITY: Record<LogLevel, SeverityNumber> = {
  debug: SeverityNumber.DEBUG,
  info: SeverityNumber.INFO,
  warn: SeverityNumber.WARN,
  error: SeverityNumber.ERROR,
};

let loggerProvider: LoggerProvider | null = null;
let logger: Logger | null = null;
let hasWarnedMissingToken = false;

function getLogger(): Logger | null {
  if (logger) return logger;

  const token = (
    process.env.VITE_POSTHOG_KEY ?? import.meta.env.VITE_POSTHOG_KEY
  )?.trim();

  if (!token) {
    if (
      !import.meta.env.PROD &&
      process.env.NODE_ENV !== 'production' &&
      !hasWarnedMissingToken
    ) {
      hasWarnedMissingToken = true;
      console.warn(
        'VITE_POSTHOG_KEY variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_POSTHOG_KEY is configured',
      );
    }
    return null;
  }

  const host = (
    process.env.VITE_POSTHOG_HOST ||
    import.meta.env.VITE_POSTHOG_HOST ||
    'https://us.i.posthog.com'
  ).replace(/\/+$/, '');

  loggerProvider = new LoggerProvider({
    resource: resourceFromAttributes({ 'service.name': 'skild-server' }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host}/i/v1/logs`,
          headers: { Authorization: `Bearer ${token}` },
        }),
      }),
    ],
  });
  // Take the logger from the provider we built, not the global `logs` API.
  logger = loggerProvider.getLogger('skild-server');

  // Flush buffered lines at shutdown only, with a bounded wait.
  const shutdown = () => {
    void Promise.race([
      loggerProvider?.shutdown(),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]).catch(() => {});
  };
  process.once('SIGTERM', shutdown);
  process.once('beforeExit', shutdown);

  return logger;
}

// Emit and move on: never awaits delivery.
export function logToPostHog(
  level: LogLevel,
  body: string,
  attributes: Record<string, string | number | boolean> = {},
): void {
  try {
    getLogger()?.emit({
      severityText: level.toUpperCase(),
      severityNumber: SEVERITY[level],
      body,
      attributes,
    });
  } catch {
    // Logging must never affect the app.
  }
}
