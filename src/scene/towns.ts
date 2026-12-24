/**
 * The Experience scene ("towns on the route"), in the design's 1440×900 frame.
 * Traced from design/Experience · towns on the route.png. The scene is drawn 1:1 and
 * wider than the frame (EXTENT) so it still fills wide screens without rescaling, which
 * keeps the town cards lined up with their towns.
 */
import { seededRandom } from '../lib/random';
import { type Layer, type Point, type Star, smoothPath } from './route';

export const EXTENT = { left: -760, right: 2200 } as const;

/** Mirror a traced silhouette past both edges of the frame so it covers EXTENT. */
export function extend(points: Point[]): Point[] {
  const inner = points.filter(([x]) => x >= 0 && x <= 1440);
  const left = inner
    .filter(([x]) => x > 0 && x <= -EXTENT.left + 40)
    .map(([x, y]) => [-x, y] as Point)
    .reverse();
  const right = inner
    .filter(([x]) => x < 1440 && x >= 2880 - EXTENT.right - 40)
    .map(([x, y]) => [2880 - x, y] as Point)
    .reverse();
  return [...left, ...inner, ...right];
}

/** Back → front. Ridge lines hidden behind the cards are filled in by eye. */
export const TOWN_LAYERS: Layer[] = [
  {
    id: 'town-ridge-far',
    base: '#1c2447',
    light: '#232d57',
    dark: '#161d3b',
    rows: 3,
    seed: 61,
    ridge: extend([
      [0, 405],
      [48, 467],
      [96, 528],
      [168, 457],
      [250, 392],
      [330, 344],
      [410, 306],
      [500, 352],
      [600, 440],
      [672, 441],
      [768, 419],
      [860, 372],
      [960, 330],
      [1050, 362],
      [1130, 418],
      [1200, 470],
      [1260, 494],
      [1340, 488],
      [1440, 500],
    ]),
  },
  {
    id: 'town-ridge-mid',
    base: '#262f5c',
    light: '#2e3a6c',
    dark: '#202850',
    rows: 2,
    seed: 67,
    ridge: extend([
      [0, 566],
      [110, 576],
      [210, 563],
      [300, 590],
      [420, 556],
      [500, 578],
      [600, 566],
      [700, 580],
      [839, 553],
      [940, 572],
      [1010, 592],
      [1100, 584],
      [1200, 566],
      [1300, 586],
      [1440, 576],
    ]),
  },
  {
    id: 'town-hill-teal',
    base: '#1e3d4a',
    light: '#24485a',
    dark: '#19333e',
    rows: 2,
    seed: 71,
    ridge: extend([
      [0, 664],
      [144, 644],
      [288, 633],
      [432, 681],
      [576, 647],
      [720, 651],
      [864, 655],
      [960, 681],
      [1080, 697],
      [1176, 696],
      [1272, 679],
      [1416, 653],
      [1440, 651],
    ]),
  },
  {
    id: 'town-hill-green',
    base: '#1a3a33',
    light: '#1f453e',
    dark: '#14302a',
    rows: 1,
    seed: 73,
    ridge: extend([
      [0, 852],
      [168, 834],
      [288, 841],
      [456, 849],
      [552, 851],
      [720, 840],
      [1128, 841],
      [1176, 858],
      [1344, 860],
      [1392, 847],
      [1440, 848],
    ]),
  },
];

/* ---------------------------------------------------------------- Road */

/** Road centre line (traced), extended straight past both edges. */
const ROAD: Point[] = [
  [EXTENT.left, 762],
  [-500, 761],
  [-250, 760],
  [-120, 759],
  [0, 758],
  [120, 752.5],
  [288, 753.5],
  [456, 754.5],
  [552, 751],
  [648, 741.5],
  [744, 732.5],
  [840, 727.5],
  [936, 724.5],
  [1080, 719],
  [1200, 714],
  [1320, 707.5],
  [1440, 701],
  [EXTENT.right, 661],
];

export const TOWN_ROAD_PATH = smoothPath(ROAD);

/** Road centre y at x (linear between traced points; the road is nearly straight). */
export function townRoadY(x: number) {
  const i = Math.max(
    1,
    ROAD.findIndex(([px]) => px >= x),
  );
  const [x0, y0] = ROAD[i - 1];
  const [x1, y1] = ROAD[i] ?? ROAD[ROAD.length - 1];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
}

/* ---------------------------------------------------------------- Towns */

export interface House {
  x: number; // left edge
  w: number;
  h: number; // wall height
  roof: 'roof' | 'saffron';
  /** Shift up from the road, for houses standing behind others. */
  lift?: number;
}

/** Town centres sit under their card's centre (the dashed connector drops straight down). */
export const TOWNS = [
  {
    centerX: 380,
    houses: [
      { x: 316, w: 22, h: 24, roof: 'roof' },
      { x: 348, w: 42, h: 32, roof: 'roof' },
      { x: 368, w: 24, h: 26, roof: 'saffron' },
      { x: 400, w: 22, h: 30, roof: 'roof' },
      { x: 426, w: 22, h: 30, roof: 'roof' },
    ] satisfies House[],
  },
  {
    centerX: 1000,
    houses: [
      { x: 943, w: 20, h: 18, roof: 'roof' },
      { x: 968, w: 30, h: 36, roof: 'roof', lift: 2 },
      { x: 990, w: 24, h: 22, roof: 'saffron' },
      { x: 1013, w: 27, h: 36, roof: 'saffron', lift: 2 },
      { x: 1046, w: 30, h: 24, roof: 'roof' },
    ] satisfies House[],
  },
];

/** The dashed "NEXT" sign on its post, just past the second town. */
export const NEXT_SIGN = { x: 1208, y: 616, w: 82, h: 34 } as const;

/* ---------------------------------------------------------------- Bus */

/**
 * The bus carries on from the project stops: it drives in from the left edge of the screen,
 * past both towns, and stops just before the NEXT sign (its front 12px short of the post).
 */
export const TOWN_BUS = {
  /** Rear-axle x where it stops (and where it is parked under reduced motion). */
  stopX: NEXT_SIGN.x + NEXT_SIGN.w / 2 - 12 - 32,
  /** Wheels sit this far below the road's centre line. */
  sink: 2,
} as const;

/** Road direction at x, in degrees (SVG: positive = clockwise). */
export function townRoadAngle(x: number) {
  return (Math.atan2(townRoadY(x + 20) - townRoadY(x - 20), 40) * 180) / Math.PI;
}

/* ---------------------------------------------------------------- Stars */

export function buildTownStars(count = 260, seed = 19): Star[] {
  const rng = seededRandom(seed);
  return Array.from({ length: count }, (_, i) => ({
    x: rng.range(EXTENT.left, EXTENT.right),
    y: rng.range(0, 560),
    r: rng.next() < 0.85 ? rng.range(0.6, 1.1) : rng.range(1.2, 1.7),
    opacity: rng.range(0.35, 0.95),
    twinkle: i % 3 === 0,
    delay: rng.range(0, 5),
    duration: rng.range(2.8, 5.5),
  }));
}
