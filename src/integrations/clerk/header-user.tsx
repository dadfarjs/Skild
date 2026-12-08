import { Show, UserButton } from '@clerk/tanstack-react-start';
import { usePostHog } from '@posthog/react';
import { Link } from '@tanstack/react-router';
import { LogIn } from 'lucide-react';

export default function HeaderUser() {
  const posthog = usePostHog();
  return (
    <>
      <Show when="signed-in">
        <UserButton />
      </Show>
      <Show when="signed-out">
        <Link
          to="/sign-in/$"
          className="btn-primary"
          onClick={() =>
            posthog.capture('sign_in_clicked', {
              button_name: 'Sign-in Button',
            })
          }
        >
          <LogIn />
          Sign in
        </Link>
      </Show>
    </>
  );
}
