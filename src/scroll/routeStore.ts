import { create } from 'zustand';
import { routeProjects } from '../content';
import { prefersReducedMotion } from '../scene/capabilities';
import { routeState } from '../scene/sceneStore';

/*
 * The scroll-driven route on large screens: #route holds the hero and the project stops.
 * Everything here is free of three.js (the hero imports it from the main bundle).
 *
 * Positions along the route are in "route space" s: 0 is the bus in the hero, STOP_S[i] is the
 * bus parked at stop i. src/scene/routeCurve.ts maps s onto the 3D road curve.
 */

export const STOP_COUNT = routeProjects.length;

/* ---------------------------------------------------------------- Tuning */

/** Height of #route: the scroll the whole drive takes. */
export const ROUTE_HEIGHT = '600svh';

/** Route position of each stop (hero = 0). */
export const STOP_S = [0.22, 0.44, 0.66, 0.88];

/**
 * Scroll keyframes: [scroll progress through #route, route position s]. Each stop has a flat
 * "parked" plateau; between keys s eases (smoothstep), so the bus pulls away and slows down.
 */
export const KEYS: [number, number][] = [
  [0, 0],
  [0.12, 0.08], // hero dive
  [0.24, 0.22],
  [0.3, 0.22], // stop 01 parked
  [0.44, 0.44],
  [0.5, 0.44], // stop 02
  [0.64, 0.66],
  [0.7, 0.66], // stop 03
  [0.84, 0.88],
  [1, 0.88], // stop 04
];

/** The middle of each stop's plateau: where snapping and the stop buttons land. */
export const PARK_P = [0.27, 0.47, 0.67, 0.92];

/** Where each stop's plateau starts (the bus arrives). */
const PLATEAU = STOP_S.map((s) => {
  const i = KEYS.findIndex(([, ks]) => ks === s);
  return [KEYS[i][0], KEYS[i + 1][0]] as const;
});

/** The hero framing gives way to the drive over this much scroll progress. */
export const HERO_BLEND = 0.12;
/** The hero text is gone by here. */
export const HERO_TEXT_END = 0.1;
/** A stop's card shows once the bus is this parked (parkedWeight). */
export const CARD_PARKED = 0.6;
/** parkedWeight: 1 within NEAR of a stop, 0 from FAR away (route space). */
const PARK_NEAR = 0.01;
const PARK_FAR = 0.05;

if (STOP_S.length !== STOP_COUNT || PARK_P.length !== STOP_COUNT) {
  console.warn('routeStore: STOP_S / PARK_P need one entry per route project.');
}

/* ---------------------------------------------------------------- Mapping */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smoothstep = (a: number, b: number, v: number) => {
  const x = clamp01((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};

/** Scroll progress → route position s: piecewise between KEYS, smoothstep inside each segment. */
export function scrollToS(p: number) {
  const x = clamp01(p);
  for (let i = 1; i < KEYS.length; i++) {
    const [p1, s1] = KEYS[i];
    if (x <= p1) {
      const [p0, s0] = KEYS[i - 1];
      return s0 + (s1 - s0) * smoothstep(p0, p1, x);
    }
  }
  return KEYS[KEYS.length - 1][1];
}

/** 1 when s is at a stop, falling (smoothstep) to 0 away from it. */
export function parkedWeight(s: number) {
  let d = Infinity;
  for (const stop of STOP_S) d = Math.min(d, Math.abs(s - stop));
  return 1 - smoothstep(PARK_NEAR, PARK_FAR, d);
}

/** Index of the nearest stop to route position s. */
export function nearestStop(s: number) {
  let best = 0;
  STOP_S.forEach((stop, i) => {
    if (Math.abs(s - stop) < Math.abs(s - STOP_S[best])) best = i;
  });
  return best;
}

/**
 * The stop whose plateau contains p; -1 in the hero (before the first plateau);
 * otherwise the last stop passed.
 */
export function activeStopAt(p: number) {
  let active = -1;
  PLATEAU.forEach(([start], i) => {
    if (p >= start) active = i;
  });
  return active;
}

/* ---------------------------------------------------------------- Store */

interface RouteStore {
  /** 0 → 1 across #route (scrubbed). */
  routeProgress: number;
  /** -1 = hero, 0–3 = the stop reached last. */
  activeStop: number;
  /** The stop whose card is shown (the bus is parked there), else -1. */
  cardStop: number;
  setProgress: (p: number) => void;
  setCardStop: (i: number) => void;
}

/**
 * Who decides when the bus is parked: the 3D bus (it lags the scroll a little, so the card
 * waits for it) or, with no 3D scene, the scroll position itself.
 */
let busDrives = false;
export function setBusDrives(on: boolean) {
  busDrives = on;
  if (!on) useRouteStore.getState().setProgress(useRouteStore.getState().routeProgress);
}

/** The card for route position s, from how parked the bus is there. */
export function cardStopAt(s: number) {
  return parkedWeight(s) > CARD_PARKED ? nearestStop(s) : -1;
}

export const useRouteStore = create<RouteStore>()((set) => ({
  routeProgress: 0,
  activeStop: -1,
  cardStop: -1,
  setProgress: (p) =>
    set(
      busDrives
        ? { routeProgress: p, activeStop: activeStopAt(p) }
        : { routeProgress: p, activeStop: activeStopAt(p), cardStop: cardStopAt(scrollToS(p)) },
    ),
  setCardStop: (i) => set({ cardStop: i }),
}));

/* ---------------------------------------------------------------- Scrolling to a stop */

type Scroller = {
  scrollTo: (
    target: number,
    options?: {
      duration?: number;
      easing?: (t: number) => number;
      immediate?: boolean;
      onComplete?: () => void;
    },
  ) => void;
};
let scroller: Scroller | null = null;

/** Set by the scroll driver: the Lenis instance (null under reduced motion and on phones). */
export function setRouteScroller(next: Scroller | null) {
  scroller = next;
}

/** Page y of a scroll progress p inside #route. */
function progressScrollY(p: number) {
  const route = document.getElementById('route');
  if (!route) return 0;
  const top = route.getBoundingClientRect().top + window.scrollY;
  return top + p * (route.offsetHeight - window.innerHeight);
}

/** Page y of stop i's parked point inside #route. */
export const stopScrollY = (i: number) => progressScrollY(PARK_P[i]);

/**
 * Glide time to a stop, seconds: long enough to watch the bus pull away, drive and slow into
 * the stop. A base plus a share per stop passed, capped.
 */
const GO_BASE = 1.4;
const GO_PER_STOP = 1;
const GO_MAX = 4;
/**
 * Even pace: the KEYS segments already ease the bus out of one stop and into the next
 * (smoothstep), so another ease here would only stretch the parked start.
 */
const linear = (t: number) => t;

/** Next/previous buttons, tracker rows and "Start the route": glide to a stop's parked point. */
export function goToStop(i: number) {
  const y = stopScrollY(i);
  const { activeStop: from, routeProgress } = useRouteStore.getState();
  const hops = Math.max(1, Math.abs(i - Math.max(from, 0)));
  const duration = Math.min(GO_MAX, GO_BASE + GO_PER_STOP * hops);
  routeState.autoScroll = true;
  const done = () => (routeState.autoScroll = false);
  if (scroller) {
    // Parked at a stop: first step (invisibly, the bus is parked anywhere on the plateau) to the
    // plateau's edge, so the whole glide is spent driving.
    if (from >= 0 && from !== i) {
      const [start, end] = PLATEAU[from];
      if (routeProgress >= start && routeProgress <= end) {
        scroller.scrollTo(progressScrollY(i > from ? end : start), { immediate: true });
      }
    }
    scroller.scrollTo(y, { duration, easing: linear, onComplete: done });
  } else {
    const reduced = prefersReducedMotion();
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    window.setTimeout(done, reduced ? 100 : duration * 1000);
  }
}
