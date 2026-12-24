import { route, routeProjects } from '../../content';
import { StopSection } from './StopSection';

/**
 * #work below lg: one stop per route project on a simple vertical route. On large screens the
 * stops play on the route stage instead (RouteStage), over the 3D scene.
 */
export function ProjectStops() {
  return (
    <section id="work" aria-labelledby="work-title" className="relative scroll-mt-0 py-8">
      <h2 id="work-title" className="sr-only">
        {route.srTitle}
      </h2>
      {/* The route as a vertical road the stop pins hang off (no 3D scene below lg).
          It starts at the first pin's centre: 32px section + 32px stop padding + 28px + 17px. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[109px] bottom-24 left-[calc(var(--gutter)+12px)] w-2.5 rounded-pill border-2 border-road-edge bg-road"
      >
        <div className="mx-auto h-full w-0.5 bg-[repeating-linear-gradient(to_bottom,var(--color-saffron)_0_9px,transparent_9px_19px)]" />
      </div>
      {routeProjects.map((project, i) => (
        <StopSection key={project.slug} project={project} index={i} />
      ))}
    </section>
  );
}
