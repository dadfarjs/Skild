import { PostHog } from 'posthog-node';

let posthogClient: PostHog | null = null;
let hasWarnedMissingToken = false;

// Singleton server-side client. Returns null when PostHog is not configured.
// Server handlers are short-lived: after capturing, call
// `await posthog.flush().catch(() => {})` so events are sent before teardown.
export function getPostHogClient(): PostHog | null {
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

  if (!posthogClient) {
    posthogClient = new PostHog(token, {
      host:
        process.env.VITE_POSTHOG_HOST ||
        import.meta.env.VITE_POSTHOG_HOST ||
        'https://us.i.posthog.com',
      flushAt: 1,
      flushInterval: 0,
      requestTimeout: 2000,
      fetchRetryCount: 0,
      enableExceptionAutocapture: true,
    });
  }
  return posthogClient;
}
