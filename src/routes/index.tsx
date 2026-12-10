import { usePostHog } from '@posthog/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Terminal } from 'lucide-react';
import ErrorComponent from '#/components/ErrorComponent';
import SkillCard from '#/components/SkillCard';
import { getMySkills } from '#/server/skill';

export const Route = createFileRoute('/')({
  staleTime: 30_000,
  loader: async () => {
    const { data: skills } = await getMySkills();
    // {
    // 	searchTerm: "",
    // 	limit: 10,
    // }

    console.log('authorauthorauthor:', skills);
    return { skills };
  },
  pendingComponent: () => <div className="p-14 text-center">Loading...</div>,
  errorComponent: (error: any) => ErrorComponent(error),
  component: App,
});

function App() {
  const { skills } = Route.useLoaderData();
  const posthog = usePostHog();
  return (
    <div id="home">
      <section className="hero">
        <div className="copy">
          <h1>
            The Registry for <br />
            <span className="text-gradient">Agentic Intelligence</span>
          </h1>
          <p>
            A high-performance registry for procedural agent skills. Discover,
            publish, and operate reusable agent capabilities from a route-driven
            workspace.
          </p>
        </div>
        <div className="actions">
          <Link
            to="/skills"
            className="btn-primary"
            onClick={() => posthog.capture('browse_registry_clicked')}
          >
            <Terminal size={18} />
            <span>Browse Registry</span>
          </Link>
          <Link
            to="/skills/new"
            className="btn-secondary"
            onClick={() => {
              posthog.capture('publish_skill_clicked', {
                button_name: 'Publish-Skill Button',
                title: 'Publish Skill Button',
              });
            }}
          >
            Publish Skill
          </Link>
        </div>
      </section>
      <section className="latest">
        <div className="space-y-2">
          <h2>
            Recently Created <span className="text-gradient">Skills</span>
          </h2>
          <p>
            {' '}
            Latest skills loaded from database in descending creation order.
          </p>
        </div>

        <div>
          <p>Skill Card</p>
        </div>
        <div>
          {skills.length > 0 ? (
            <div className="skills-grid">
              {skills.map((skill) => (
                <SkillCard key={skill.id} {...skill} />
              ))}
            </div>
          ) : (
            <p>No skills have been created yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
