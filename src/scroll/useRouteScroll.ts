import { useEffect } from 'react';

/**
 * Smooth scrolling (Lenis) and the scroll → route mapping (GSAP ScrollTrigger) for #route.
 * Only large screens show the scroll-driven route, so GSAP and Lenis load there alone, as a
 * separate chunk; phones and tablets keep native scrolling and the stacked project list.
 */
export function useRouteScroll() {
  useEffect(() => {
    if (window.innerWidth < 1024) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    void import('./routeScroll').then(({ startRouteScroll }) => {
      if (!cancelled) cleanup = startRouteScroll();
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);
}
