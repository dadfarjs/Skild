import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/skill')({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/api/skill"!</div>;
}
