import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { prefersReducedMotion } from './capabilities';
import { routeState } from './sceneStore';

gsap.registerPlugin(ScrollTrigger);

/**
 * Smooth scrolling (Lenis) + the scroll → route mapping (ScrollTrigger).
 * Progress through #work drives the bus; under prefers-reduced-motion there is no
 * Lenis smoothing and the scene jumps between stops instead of flying.
 */
export function useRouteScroll() {
  useEffect(() => {
    const reduced = prefersReducedMotion();
    routeState.reducedMotion = reduced;

    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);
    if (!reduced) {
      lenis = new Lenis({ anchors: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const work = document.getElementById('work');
    const trigger = work
      ? ScrollTrigger.create({
          trigger: work,
          start: 'top 75%',
          end: 'bottom 75%',
          onUpdate: (self) => {
            routeState.progress = self.progress;
            routeState.lastScrollAt = performance.now();
          },
        })
      : null;

    return () => {
      trigger?.kill();
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);
}
