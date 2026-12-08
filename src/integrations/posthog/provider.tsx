import { useUser } from '@clerk/tanstack-react-start';
import {
  PostHogProvider as BasePostHogProvider,
  usePostHog,
} from '@posthog/react';
import posthog from 'posthog-js';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

if (typeof window !== 'undefined') {
  if (import.meta.env.VITE_POSTHOG_KEY) {
    posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
      api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: false,
      defaults: '2025-11-30',
      capture_exceptions: true,
    });
  } else if (import.meta.env.DEV) {
    console.error(
      'VITE_POSTHOG_KEY variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_POSTHOG_KEY is configured',
    );
  }
}

interface PostHogProviderProps {
  children: ReactNode;
}

// Syncs the Clerk session with PostHog identity. Clerk is an external system
// that restores sessions on load, so this runs once per sign-in / sign-out
// transition rather than per page or per event.
function PostHogIdentity() {
  const client = usePostHog();
  const { isLoaded, isSignedIn, user } = useUser();
  const identifiedId = useRef<string | null>(null);

  const userId = isLoaded && isSignedIn ? user.id : null;
  const email = user?.primaryEmailAddress?.emailAddress;
  const fullName = user?.fullName;
  const username = user?.username;

  useEffect(() => {
    if (!isLoaded) return;

    if (userId) {
      if (identifiedId.current && identifiedId.current !== userId) {
        // Switching directly between accounts: start from a clean identity.
        client.reset();
      }
      if (identifiedId.current !== userId) {
        client.identify(userId, {
          ...(email ? { email } : {}),
          ...(fullName ? { name: fullName } : {}),
          ...(username ? { username } : {}),
        });
        identifiedId.current = userId;
      }
    } else if (identifiedId.current) {
      // Signed out after being identified; never reset an anonymous visitor.
      client.reset();
      identifiedId.current = null;
    }
  }, [client, isLoaded, userId, email, fullName, username]);

  return null;
}

export default function PostHogProvider({ children }: PostHogProviderProps) {
  return (
    <BasePostHogProvider client={posthog}>
      <PostHogIdentity />
      {children}
    </BasePostHogProvider>
  );
}
