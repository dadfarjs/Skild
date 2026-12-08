import { clerkMiddleware } from '@clerk/tanstack-react-start/server';
import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from '@tanstack/react-start';

const csrfMiddleware = createCsrfMiddleware({
  filter: (context) => context.handlerType === 'serverFn',
});

// Sends one PostHog log line per server-rendered page request (path, status,
// duration only; no query string, headers or bodies). The logger module is
// imported dynamically so it stays out of the client bundle.
const postHogLogMiddleware = createMiddleware({ type: 'request' }).server(
  async ({ next, request, pathname, handlerType }) => {
    const startedAt = Date.now();
    try {
      const result = await next();
      if (handlerType === 'router') {
        const status = result.response.status;
        void import('#/lib/posthog-logger')
          .then(({ logToPostHog }) =>
            logToPostHog(
              status >= 500 ? 'error' : 'info',
              'page request handled',
              {
                'http.method': request.method,
                'http.route': pathname,
                'http.status_code': status,
                duration_ms: Date.now() - startedAt,
              },
            ),
          )
          .catch(() => {});
      }
      return result;
    } catch (error) {
      void import('#/lib/posthog-logger')
        .then(({ logToPostHog }) =>
          logToPostHog('error', 'request failed', {
            'http.method': request.method,
            'http.route': pathname,
            handler_type: handlerType,
            duration_ms: Date.now() - startedAt,
          }),
        )
        .catch(() => {});
      throw error;
    }
  },
);

export const startInstance = createStart(() => ({
  requestMiddleware: [postHogLogMiddleware, csrfMiddleware, clerkMiddleware()],
}));
