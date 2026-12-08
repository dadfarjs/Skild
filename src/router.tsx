import { createRouter as createTanStackRouter } from '@tanstack/react-router';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';
import posthog from 'posthog-js';
import { getContext } from './integrations/tanstack-query/root-provider';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  const context = getContext();

  const router = createTanStackRouter({
    routeTree,
    context,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    // Route render errors are caught by the router's boundary and never reach
    // window.onerror, so report them to PostHog here.
    defaultOnCatch: (error) => {
      if (typeof window !== 'undefined') {
        posthog.captureException(error);
      }
    },
  });

  setupRouterSsrQueryIntegration({ router, queryClient: context.queryClient });

  // capture_pageview is disabled in the PostHog init, so record navigations
  // from the router's own events (client-side only).
  if (typeof window !== 'undefined') {
    router.subscribe('onResolved', ({ hrefChanged }) => {
      if (hrefChanged) {
        posthog.capture('$pageview');
      }
    });
  }

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
