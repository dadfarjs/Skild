import { PostHogProvider as BasePostHogProvider } from '@posthog/react';
import posthog from 'posthog-js';
import type { ReactNode } from 'react';

interface PostHogProviderProps {
  children: ReactNode;
}

export default function PostHogProvider({ children }: PostHogProviderProps) {
  if (typeof window !== 'undefined') {
    if (!import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN) {
      if (import.meta.env.DEV) {
        console.error(
          'VITE_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_PROJECT_TOKEN is configured',
        );
      }
    } else if (!posthog.__loaded) {
      posthog.init(import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN, {
        api_host: '/ingest',
        ui_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST?.includes('eu.')
          ? 'https://eu.posthog.com'
          : 'https://us.posthog.com',
        defaults: '2025-05-24',
        capture_exceptions: true,
        autocapture: false,
        // session_recording: {
        //   sampling: {
        //     mouseInteraction: true,
        //   },
        // },
        conversations: {
          theme: {
            colorScheme: 'auto',
            primary: '#111827',
            dark: {
              primary: '#f9fafb',
            },
          },
        },
      });
    }
  }
  //   posthog.conversations.setTheme({
  //   colorScheme: 'dark',
  //   primary: '#1b9c85',
  // });
  return <BasePostHogProvider client={posthog}>{children}</BasePostHogProvider>;
}
