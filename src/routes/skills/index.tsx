import { createFileRoute } from '@tanstack/react-router';
import ErrorComponent from '#/components/ErrorComponent';
import { getMySkills } from '#/server/skill';

export const Route = createFileRoute('/skills/')({
  staleTime: 30_000,
  loader: async () => {
    const { data: skilds } = await getMySkills();
    console.log('selectselectselectselect', skilds);
    return { skilds };
  },
  pendingComponent: () => <div className="p-14 text-center">Loading...</div>,
  errorComponent: (error: any) => ErrorComponent(error),
  component: Home,
});

function Home() {
  const { skilds } = Route.useLoaderData();

  return (
    <ul>
      {skilds?.map((skild) => (
        <li key={skild.id}>{skild.title}</li>
      ))}
    </ul>
  );
}
