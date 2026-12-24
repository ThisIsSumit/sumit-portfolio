import { useEffect, useRef, useState } from 'react';
import { route, routeProjects } from '../../content';
import { SvgBus } from '../SvgBus';
import { StopSection } from './StopSection';

/** Below a stop's pin: its top inside the stop (32px padding + 28px) + the pin (34px) + a gap. */
const BUS_BELOW_PIN = 32 + 28 + 34 + 6;

/**
 * The bus on the phone route: it drives down the road line to the stop in view (the stop
 * crossing the middle of the screen). Reduced motion: it jumps there.
 */
function useBusStop() {
  const section = useRef<HTMLElement>(null);
  const [y, setY] = useState<number | null>(null);
  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const stops = routeProjects
      .map((p) => document.getElementById(`stop-${p.slug}`))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setY((hit.target as HTMLElement).offsetTop + BUS_BELOW_PIN);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    stops.forEach((s) => observer.observe(s));
    setY(stops[0] ? stops[0].offsetTop + BUS_BELOW_PIN : null);
    return () => observer.disconnect();
  }, []);
  return [section, y] as const;
}

/**
 * #work below lg: one stop per route project on a simple vertical route. On large screens the
 * stops play on the route stage instead (RouteStage), over the 3D scene.
 */
export function ProjectStops() {
  const [section, busY] = useBusStop();
  return (
    <section
      ref={section}
      id="work"
      aria-labelledby="work-title"
      className="relative scroll-mt-0 py-8"
    >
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
      {/* The bus, nose down the road, parked below the pin of the stop in view. */}
      {busY !== null && (
        <svg
          aria-hidden="true"
          viewBox="-6 -34 38 68"
          width={19}
          height={34}
          className="pointer-events-none absolute top-0 left-[calc(var(--gutter)+6.5px)] z-[1] transition-transform duration-700 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateY(${busY}px)` }}
        >
          <SvgBus transform="rotate(90)" />
        </svg>
      )}
      {routeProjects.map((project, i) => (
        <StopSection key={project.slug} project={project} index={i} />
      ))}
    </section>
  );
}
