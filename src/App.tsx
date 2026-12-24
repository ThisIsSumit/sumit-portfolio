import { Suspense, lazy, useEffect, useState, type CSSProperties } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BackgroundScene } from './scene/BackgroundScene';
import { useRouteScroll } from './scroll/useRouteScroll';
import { a11y, routeProjects } from './content';
import { afterFirstPaint } from './lib/afterFirstPaint';

// The hero renders from the main bundle; the rest of the page follows as a separate chunk,
// requested once the hero has painted so it never competes with the first paint.
const PageSections = lazy(() => import('./PageRest').then((m) => ({ default: m.PageSections })));
const PageEnd = lazy(() => import('./PageRest').then((m) => ({ default: m.PageEnd })));
const RouteStage = lazy(() => import('./PageRest').then((m) => ({ default: m.RouteStage })));
const RouteStops = lazy(() => import('./PageRest').then((m) => ({ default: m.RouteStops })));

/** One screen for the hero plus one per stop: the bus drives a full screen of scroll between stops. */
const ROUTE_HEIGHT = `${(routeProjects.length + 1) * 100}svh`;

export default function App() {
  useRouteScroll();
  const [rest, setRest] = useState(false);
  useEffect(() => afterFirstPaint(() => setRest(true)), []);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[90] rounded-pill bg-saffron px-5 font-semibold text-ink-on-accent focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:inline-flex focus:h-11 focus:items-center"
      >
        {a11y.skipToContent}
      </a>

      <BackgroundScene />
      <Navbar />

      <main id="main">
        {/*
         * #route: the hero and the project stops. On large screens it is one screen tall per stop
         * plus one for the hero, with a pinned stage: scrolling through it drives the bus from the hero to each stop
         * (src/scroll), while the 3D canvas sits behind (z 0) and this HTML on top (z 1).
         * Below lg: the hero, then the stacked project list.
         */}
        <div
          id="route"
          className="relative z-[1] lg:h-(--route-h)"
          style={{ '--route-h': ROUTE_HEIGHT } as CSSProperties}
        >
          <div className="lg:sticky lg:top-0 lg:h-svh lg:overflow-hidden">
            <Hero />
            {rest && (
              <Suspense fallback={null}>
                <RouteStage />
              </Suspense>
            )}
          </div>
          {rest && (
            <Suspense fallback={null}>
              <RouteStops />
            </Suspense>
          )}
        </div>
        {rest && (
          <Suspense fallback={null}>
            <PageSections />
          </Suspense>
        )}
      </main>

      {rest && (
        <Suspense fallback={null}>
          <PageEnd />
        </Suspense>
      )}
    </>
  );
}
