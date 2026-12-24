import { create } from 'zustand';
import { routeProjects } from '../content';
import { prefersReducedMotion } from '../scene/capabilities';
import { routeState } from '../scene/sceneStore';

/*
 * The scroll-driven route on large screens: #route holds the hero and the project stops.
 * Scroll progress 0 is the hero; each stop then gets an equal slice of the rest of the scroll,
 * in which the bus drives for DRIVE_SHARE of the slice and waits at the stop for the remainder.
 */

export const STOP_COUNT = routeProjects.length;
/** Share of each stop's slice spent driving to it; the rest the bus waits at the stop. */
export const DRIVE_SHARE = 0.6;
const SLICE = 1 / STOP_COUNT;

/** Scroll progress of stop i's parked point: the middle of its waiting window. */
export const parkedProgress = (i: number) => (i + DRIVE_SHARE + (1 - DRIVE_SHARE) / 2) * SLICE;

/** Until here the hero is on screen (halfway through the drive to stop 01); no snapping. */
export const HERO_END = (DRIVE_SHARE / 2) * SLICE;

/** -1 for the hero, then the stop index: a stop becomes active halfway through the drive to it. */
export function activeStopAt(p: number) {
  if (p < HERO_END) return -1;
  const i = Math.min(STOP_COUNT - 1, Math.floor(p / SLICE));
  return p / SLICE - i < DRIVE_SHARE / 2 ? i - 1 : i;
}

interface RouteStore {
  /** 0 → 1 across #route (scrubbed). */
  routeProgress: number;
  /** -1 = hero, 0–3 = project stop. */
  activeStop: number;
  setProgress: (p: number) => void;
}

export const useRouteStore = create<RouteStore>()((set) => ({
  routeProgress: 0,
  activeStop: -1,
  setProgress: (p) => set({ routeProgress: p, activeStop: activeStopAt(p) }),
}));

/* ---------------------------------------------------------------- Scrolling to a stop */

type Scroller = {
  scrollTo: (target: number, options?: { duration?: number; onComplete?: () => void }) => void;
};
let scroller: Scroller | null = null;

/** Set by the scroll driver: the Lenis instance (null under reduced motion and on phones). */
export function setRouteScroller(next: Scroller | null) {
  scroller = next;
}

/** Page y of stop i's parked point inside #route. */
export function stopScrollY(i: number) {
  const route = document.getElementById('route');
  if (!route) return 0;
  const top = route.getBoundingClientRect().top + window.scrollY;
  return top + parkedProgress(i) * (route.offsetHeight - window.innerHeight);
}

/** Next/previous buttons and tracker rows: glide to a stop's parked point. */
export function scrollToStop(i: number) {
  const y = stopScrollY(i);
  routeState.autoScroll = true;
  const done = () => (routeState.autoScroll = false);
  if (scroller) {
    scroller.scrollTo(y, { duration: 1.2, onComplete: done });
  } else {
    const reduced = prefersReducedMotion();
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    window.setTimeout(done, reduced ? 100 : 1200);
  }
}
