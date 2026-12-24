/**
 * Route data for the 3D scene: the road curve, where the hero bus and the project stops
 * sit on it, and the scroll → curve mapping.
 *
 * The curve itself is world.ts' roadCurve: one CatmullRomCurve3 through the design's road
 * (src/scene/route.ts ROAD_POINTS) cast onto the ground from the hero camera, so the 3D road
 * lines up with design/Hero at the start. It lives in its own module (not route.ts) because
 * route.ts is also used by the 2D hero in the main bundle, which must not load three.js.
 */
import * as THREE from 'three';
import { routeProjects } from '../content';
import { STOP_S } from '../scroll/routeStore';
import { ROUTE_START_U, STOP_U, roadCurve } from './world';

export const curve = roadCurve;
export const ROAD_LENGTH = curve.getLength();

/** Where the bus waits in the hero: the start of the road, bottom-left. */
export const HERO_T = ROUTE_START_U;

/** The project stops: where each stop sign stands on the curve (0–1). */
export const STOPS = routeProjects.map((p, i) => ({
  slug: p.slug,
  stop: p.stop,
  title: p.title,
  t: STOP_U[i],
}));

/** The bus parks 1.5 units short of each sign, so both sit on the left third of the frame. */
export const PARK_T = STOPS.map((s) => s.t - 1.5 / ROAD_LENGTH);

/** Past the last stop the bus drives on to here, its nose just short of the road's end. */
export const END_T = 1 - 0.9 / ROAD_LENGTH;

export interface Frame {
  position: THREE.Vector3;
  tangent: THREE.Vector3;
}

/** Point and unit tangent at t (0–1, arc-length). Pass `out` to avoid allocating per frame. */
export function getFrame(
  t: number,
  out: Frame = { position: new THREE.Vector3(), tangent: new THREE.Vector3() },
): Frame {
  const u = THREE.MathUtils.clamp(t, 0, 1);
  curve.getPointAt(u, out.position);
  curve.getTangentAt(u, out.tangent);
  return out;
}

/**
 * Route position s (src/scroll/routeStore.ts: 0 = hero, STOP_S[i] = parked at stop i) → curve t.
 * Linear between those anchors, so the KEYS table there sets the pace of the whole drive.
 */
const ANCHORS: [number, number][] = [
  [0, HERO_T],
  ...STOP_S.map((s, i) => [s, PARK_T[i]] as [number, number]),
];

export function sToT(s: number) {
  if (s <= 0) return HERO_T;
  for (let i = 1; i < ANCHORS.length; i++) {
    const [s1, t1] = ANCHORS[i];
    if (s <= s1) {
      const [s0, t0] = ANCHORS[i - 1];
      return THREE.MathUtils.lerp(t0, t1, (s - s0) / (s1 - s0));
    }
  }
  return ANCHORS[ANCHORS.length - 1][1];
}
