import { route, routeProjects } from '../../content';
import { StopSection } from './StopSection';

/** #work: one stop per route project. The 3D scene behind it drives the bus between them. */
export function ProjectStops() {
  return (
    <section id="work" aria-labelledby="work-title" className="relative scroll-mt-0">
      <h2 id="work-title" className="sr-only">
        {route.srTitle}
      </h2>
      {routeProjects.map((project, i) => (
        <StopSection key={project.slug} project={project} index={i} />
      ))}
    </section>
  );
}
