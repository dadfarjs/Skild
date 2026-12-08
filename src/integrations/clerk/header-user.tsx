import { Show, UserButton } from '@clerk/tanstack-react-start';
import { Link } from '@tanstack/react-router';
import { LogIn } from 'lucide-react';

export default function HeaderUser() {
  return (
    <>
      <Show when="signed-in">
        <UserButton />
      </Show>
      <Show when="signed-out">
        <Link to="/sign-in/$" className="btn-primary">
          <LogIn />
          Sign in
        </Link>
      </Show>
    </>
  );
}
