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
 * Scrolling through the stop sections in #work drives the bus; under
 * prefers-reduced-motion there is no Lenis smoothing and the scene jumps between
 * stops instead of flying.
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

    /*
     * Route phases (0–8): for each stop section, the bus drives in while the section's top
     * travels from the bottom of the viewport to the top (even phases), then holds while
     * the section is pinned (odd phases). routeState.progress = phase / 8.
     */
    const work = document.getElementById('work');
    const stops = work ? [...work.querySelectorAll<HTMLElement>('[data-route-stop]')] : [];
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
    const update = () => {
      const vh = window.innerHeight;
      let phase = 0;
      for (const el of stops) {
        const { top, height } = el.getBoundingClientRect();
        phase += clamp01((vh - top) / vh); // drive in
        phase += height > vh ? clamp01(-top / (height - vh)) : top <= 0 ? 1 : 0; // hold
      }
      routeState.progress = stops.length ? phase / (stops.length * 2) : 0;
      routeState.lastScrollAt = performance.now();
    };
    const trigger = work
      ? ScrollTrigger.create({
          trigger: work,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: update,
          onToggle: update,
          onRefresh: update,
        })
      : null;

    return () => {
      trigger?.kill();
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);
}
