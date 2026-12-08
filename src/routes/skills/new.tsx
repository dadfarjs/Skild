import { createFileRoute } from '@tanstack/react-router';
import posthog from 'posthog-js';

export const Route = createFileRoute('/skills/new')({
  component: RouteComponent,
});

function RouteComponent() {
  posthog.opt_in_capturing();
  return <div>Hello "/skills/new"!</div>;
}
