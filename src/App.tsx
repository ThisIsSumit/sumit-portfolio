import { Suspense, lazy, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BackgroundScene } from './scene/BackgroundScene';
import { useRouteScroll } from './scene/useRouteScroll';
import { a11y } from './content';
import { afterFirstPaint } from './lib/afterFirstPaint';

// The hero renders from the main bundle; the rest of the page follows as a separate chunk,
// requested once the hero has painted so it never competes with the first paint.
const PageSections = lazy(() => import('./PageRest').then((m) => ({ default: m.PageSections })));
const PageEnd = lazy(() => import('./PageRest').then((m) => ({ default: m.PageEnd })));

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
        <Hero />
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
