import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { prefersReducedMotion } from '../scene/capabilities';
import { routeState } from '../scene/sceneStore';
import { routeProjects } from '../content';
import { PARK_P, goToStop, setRouteScroller, useRouteStore } from './routeStore';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Lenis smooth scrolling, wired to ScrollTrigger, plus one ScrollTrigger on #route that scrubs
 * routeProgress (0 → 1) into the store and snaps to the nearest stop when scrolling stops.
 * Loaded on large screens only (useRouteScroll). Returns the cleanup.
 */
export function startRouteScroll(): () => void {
  const route = document.getElementById('route');
  if (!route) return () => {};
  const reduced = prefersReducedMotion();
  routeState.reducedMotion = reduced;

  let lenis: Lenis | null = null;
  const tick = (time: number) => lenis?.raf(time * 1000);
  if (!reduced) {
    lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setRouteScroller(lenis);
  }

  /*
   * In-page links glide with Lenis. Not Lenis' own `anchors` option: it ignores links whose
   * click was already handled (the stop buttons and tracker rows drive to their stop with
   * goToStop), and would replace that drive with its own quick glide.
   * #work and #stop-… links drive the bus to their stop like the stop buttons.
   */
  const onAnchorClick = (e: MouseEvent) => {
    if (!lenis || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey)
      return;
    const link = (e.target as Element | null)?.closest?.('a[href*="#"]');
    if (!(link instanceof HTMLAnchorElement)) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
    const id = decodeURIComponent(url.hash.slice(1));
    const stop = id === 'work' ? 0 : routeProjects.findIndex((p) => `stop-${p.slug}` === id);
    e.preventDefault();
    if (stop >= 0) goToStop(stop);
    else lenis.scrollTo(url.hash, { duration: 1.4 });
  };
  window.addEventListener('click', onAnchorClick);

  const { setProgress } = useRouteStore.getState();
  // Snap to the hero or to the middle of a stop's parked plateau: scrolling always ends parked.
  const points = [0, ...PARK_P];
  const snapTo = (v: number) =>
    points.reduce((best, x) => (Math.abs(x - v) < Math.abs(best - v) ? x : best));

  const proxy = { p: 0 };
  const tween = gsap.to(proxy, {
    p: 1,
    ease: 'none',
    onUpdate: () => {
      setProgress(proxy.p);
      routeState.lastScrollAt = performance.now();
    },
    scrollTrigger: {
      trigger: route,
      start: 'top top',
      end: 'bottom bottom',
      // Progress follows the scroll directly; the bus adds its own heavy lag (Bus.tsx).
      // Under reduced motion there is no snapping either.
      scrub: true,
      snap: reduced
        ? undefined
        : {
            snapTo,
            // The stop nearest to where scrolling stopped, not one projected from its speed.
            inertia: false,
            duration: { min: 0.6, max: 1.6 },
            ease: 'power2.inOut',
            delay: 0.1,
            onStart: () => (routeState.autoScroll = true),
            onComplete: () => (routeState.autoScroll = false),
            onInterrupt: () => (routeState.autoScroll = false),
          },
    },
  });
  // Start where the page already is (reload or deep link), without a scrub from 0.
  const trigger = tween.scrollTrigger;
  if (trigger) {
    tween.progress(trigger.progress);
    setProgress(proxy.p);
  }

  /*
   * After #route: as its end scrolls up the screen, the bus drives on to the end of the road
   * and the scene fades out, so it never sits under the next section.
   */
  const root = document.documentElement;
  const onScroll = () => {
    const vh = window.innerHeight;
    const exit = clamp01((vh - route.getBoundingClientRect().bottom) / vh);
    routeState.exit = exit;
    routeState.lastScrollAt = performance.now();
    const fade = clamp01((exit - 0.3) / 0.55);
    root.style.setProperty('--route-fade', (1 - fade * fade * (3 - 2 * fade)).toFixed(3));
    // Fully faded: hidden too, so the stage's buttons can't be clicked or focused off screen.
    root.style.setProperty('--route-visibility', fade >= 1 ? 'hidden' : 'visible');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('click', onAnchorClick);
    root.style.removeProperty('--route-fade');
    root.style.removeProperty('--route-visibility');
    tween.scrollTrigger?.kill();
    tween.kill();
    setRouteScroller(null);
    gsap.ticker.remove(tick);
    lenis?.destroy();
  };
}
