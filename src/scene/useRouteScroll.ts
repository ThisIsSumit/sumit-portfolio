import { useEffect } from 'react';
import { whenElement } from '../lib/whenElement';

/**
 * Smooth scrolling (Lenis) + the scroll → route mapping (ScrollTrigger). Scrolling through the
 * stop sections in #work drives the bus; under prefers-reduced-motion there is no Lenis
 * smoothing and the scene jumps between stops instead of flying.
 *
 * Only large screens show the scroll-driven route, so GSAP and Lenis are loaded there alone, as
 * a separate chunk; phones and tablets keep native (CSS) smooth scrolling.
 */
export function useRouteScroll() {
  useEffect(() => {
    if (window.innerWidth < 1024) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    let cancelWait = () => {};
    // Start once the module has loaded and the stop sections (#work) are in the document.
    const ready = Promise.all([
      import('./routeScroll'),
      new Promise<void>((resolve) => {
        cancelWait = whenElement('work', () => resolve());
      }),
    ]);
    void ready.then(([{ startRouteScroll }]) => {
      if (!cancelled) cleanup = startRouteScroll();
    });
    return () => {
      cancelled = true;
      cancelWait();
      cleanup?.();
    };
  }, []);
}
