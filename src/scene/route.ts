/**
 * Shared geometry for the hill-route scene, in the design's 1440×900 frame (CSS px).
 * Used by the SVG hero (and its fallback) and by the 3D scene, so both draw the same route.
 * Silhouettes and the road were traced from design/Hero · the hill route.png.
 */
import { seededRandom } from '../lib/random';

export const FRAME = { width: 1440, height: 900 } as const;

export type Point = readonly [number, number];

/* ---------------------------------------------------------------- Road */

/** Road centreline control points, left (off-screen start) → right (round end cap). */
export const ROAD_POINTS: Point[] = [
  [130, 912],
  [190, 884],
  [270, 857],
  [350, 842],
  [430, 831],
  [510, 810.5],
  [590, 775],
  [670, 743.5],
  [750, 723],
  [830, 713],
  [910, 714.5],
  [990, 722.5],
  [1070, 713],
  [1150, 681],
  [1230, 639.5],
  [1310, 603.5],
  [1324, 598],
];

/** x positions of the four stop pins (01–04) along the road. */
export const STOP_X = [301, 601, 912, 1213] as const;

/** Where the bus is parked at the start. */
export const BUS_X = 231;

/** Catmull-Rom → cubic Bézier segments (uniform, tension 0.5). */
function toBezier(points: Point[]) {
  const segs: [Point, Point, Point, Point][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    segs.push([p1, c1, c2, p2]);
  }
  return segs;
}

const fmt = (n: number) => Math.round(n * 10) / 10;

/** Smooth SVG path through the points. */
export function smoothPath(points: Point[]): string {
  const segs = toBezier(points);
  return (
    `M${fmt(points[0][0])},${fmt(points[0][1])}` +
    segs
      .map(
        ([, c1, c2, p]) =>
          `C${fmt(c1[0])},${fmt(c1[1])} ${fmt(c2[0])},${fmt(c2[1])} ${fmt(p[0])},${fmt(p[1])}`,
      )
      .join('')
  );
}

/** Dense polyline of the smoothed road, for lookups. */
const ROAD_SAMPLES: Point[] = (() => {
  const out: Point[] = [];
  for (const [p0, c1, c2, p3] of toBezier(ROAD_POINTS)) {
    for (let s = 0; s < 24; s++) {
      const t = s / 24;
      const u = 1 - t;
      const a = u * u * u;
      const b = 3 * u * u * t;
      const c = 3 * u * t * t;
      const d = t * t * t;
      out.push([
        a * p0[0] + b * c1[0] + c * c2[0] + d * p3[0],
        a * p0[1] + b * c1[1] + c * c2[1] + d * p3[1],
      ]);
    }
  }
  out.push(ROAD_POINTS[ROAD_POINTS.length - 1]);
  return out;
})();

/** Road centre y and direction (degrees) at a given x. */
export function roadAt(x: number): { y: number; angle: number } {
  const i = Math.max(
    1,
    ROAD_SAMPLES.findIndex(([sx]) => sx >= x),
  );
  const [x0, y0] = ROAD_SAMPLES[i - 1];
  const [x1, y1] = ROAD_SAMPLES[i] ?? ROAD_SAMPLES[ROAD_SAMPLES.length - 1];
  const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
  return { y: y0 + (y1 - y0) * t, angle: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI };
}

export const ROAD_PATH = smoothPath(ROAD_POINTS);

/* ---------------------------------------------------------------- Mountains */

export interface Layer {
  id: string;
  /** Silhouette, left → right. */
  ridge: Point[];
  base: string;
  light: string;
  dark: string;
  /** Rows of facets between the ridge line and the bottom of the frame. */
  rows: number;
  seed: number;
}

/** Back → front. Colours sampled from the design (see src/styles/tokens.css, scene colours). */
export const LAYERS: Layer[] = [
  {
    id: 'ridge-far',
    base: '#171e3a',
    light: '#1e284c',
    dark: '#121830',
    rows: 3,
    seed: 11,
    ridge: [
      [-20, 414],
      [60, 402],
      [120, 386],
      [192, 377],
      [240, 364],
      [300, 400],
      [360, 390],
      [408, 299],
      [432, 315],
      [456, 388],
      [480, 367],
      [528, 399],
      [600, 449],
      [696, 414],
      [840, 381],
      [936, 354],
      [984, 323],
      [1032, 300],
      [1080, 365],
      [1128, 430],
      [1176, 448],
      [1224, 462],
      [1272, 426],
      [1344, 359],
      [1392, 367],
      [1460, 378],
    ],
  },
  {
    id: 'ridge-mid',
    base: '#24305a',
    light: '#2b3869',
    dark: '#1f2a4f',
    rows: 3,
    seed: 23,
    ridge: [
      [-20, 462],
      [50, 500],
      [130, 524],
      [220, 494],
      [300, 520],
      [384, 468],
      [456, 509],
      [540, 500],
      [640, 486],
      [720, 466],
      [800, 505],
      [880, 520],
      [960, 592],
      [1008, 542],
      [1056, 479],
      [1128, 524],
      [1200, 531],
      [1248, 507],
      [1308, 470],
      [1368, 501],
      [1460, 542],
    ],
  },
  {
    id: 'hill-teal',
    base: '#1a3641',
    light: '#224553',
    dark: '#17303a',
    rows: 2,
    seed: 37,
    ridge: [
      [-20, 608],
      [96, 603],
      [192, 594],
      [288, 580],
      [360, 610],
      [432, 640],
      [528, 612],
      [600, 594],
      [720, 572],
      [864, 570],
      [936, 610],
      [1008, 652],
      [1080, 624],
      [1152, 598],
      [1296, 597],
      [1368, 608],
      [1460, 616],
    ],
  },
  {
    id: 'hill-green',
    base: '#173530',
    light: '#1f453e',
    dark: '#122a26',
    rows: 2,
    seed: 41,
    ridge: [
      [-20, 741],
      [120, 732],
      [240, 719],
      [360, 702],
      [456, 733],
      [552, 758],
      [700, 756],
      [800, 763],
      [912, 771],
      [1060, 766],
      [1180, 768],
      [1320, 769],
      [1460, 760],
    ],
  },
  {
    id: 'hill-dark',
    base: '#10241f',
    light: '#163029',
    dark: '#0b1a16',
    rows: 1,
    seed: 53,
    ridge: [
      [-20, 878],
      [96, 861],
      [192, 845],
      [300, 858],
      [480, 873],
      [700, 870],
      [864, 844],
      [1100, 844],
      [1300, 856],
      [1460, 868],
    ],
  },
];

export interface Facet {
  d: string;
  fill: string;
}

const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `rgb(${c(r1, r2)},${c(g1, g2)},${c(b1, b2)})`;
};

/**
 * Low-poly facets for one layer. The silhouette is fixed (traced from the design); the
 * interior vertices and the facet shading come from a seeded random function, so the
 * result is stable between renders and builds.
 *
 * Each lower row keeps fewer vertices than the one above, so facets grow toward the
 * bottom. Faces are lit as if they were 3D slopes running from the ridge toward the
 * viewer, with light from the upper left.
 */
export function buildFacets(layer: Layer, bottom = FRAME.height + 20): Facet[] {
  const rng = seededRandom(layer.seed);

  // Top row: the silhouette plus a jittered midpoint on every segment, for finer facets.
  const top: Point[] = [];
  layer.ridge.forEach((p, i) => {
    top.push(p);
    const n = layer.ridge[i + 1];
    if (n) top.push([(p[0] + n[0]) / 2 + rng.range(-6, 6), (p[1] + n[1]) / 2 + rng.range(2, 10)]);
  });

  // Lower rows: every 2nd, 4th… vertex of the row above, sinking toward the bottom.
  type V = { x: number; y: number; z: number };
  const rows: V[][] = [top.map(([x, y]) => ({ x, y, z: 0 }))];
  for (let r = 1; r <= layer.rows; r++) {
    const prev = rows[r - 1];
    const f = r / layer.rows;
    const keep = prev.filter((_, i) => i % 2 === 0 || i === prev.length - 1);
    rows.push(
      keep.map((v, i) => {
        const edge = i === 0 || i === keep.length - 1;
        const src =
          top[Math.min(top.length - 1, Math.round((i / (keep.length - 1)) * (top.length - 1)))];
        const spacing = (keep[Math.min(i + 1, keep.length - 1)].x - keep[Math.max(i - 1, 0)].x) / 2;
        return {
          x: edge ? v.x : v.x + rng.range(-0.3, 0.3) * spacing,
          y: r === layer.rows ? bottom : src[1] + (bottom - src[1]) * f + rng.range(-16, 16),
          z: r * 150,
        };
      }),
    );
  }

  // Light from the upper left, slightly in front.
  const L = [-0.55, 0.62, 0.56];
  const facets: Facet[] = [];
  const tri = (a: V, b: V, c: V) => {
    // 3D positions: x right, height up (-y), depth toward the viewer (z).
    const u = [b.x - a.x, a.y - b.y, b.z - a.z];
    const w = [c.x - a.x, a.y - c.y, c.z - a.z];
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const len = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map((k) => k / len);
    if (n[2] < 0) n = n.map((k) => -k); // face the viewer
    const lambert = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
    const t = Math.max(-1, Math.min(1, (lambert - 0.7) * 2.6 + rng.range(-0.25, 0.25)));
    facets.push({
      d: `M${fmt(a.x)},${fmt(a.y)}L${fmt(b.x)},${fmt(b.y)}L${fmt(c.x)},${fmt(c.y)}Z`,
      fill: t >= 0 ? mix(layer.base, layer.light, t) : mix(layer.base, layer.dark, -t),
    });
  };

  // Strip-triangulate each pair of rows, advancing whichever row has the nearer next vertex.
  for (let r = 0; r < rows.length - 1; r++) {
    const U = rows[r];
    const D = rows[r + 1];
    let i = 0;
    let j = 0;
    while (i < U.length - 1 || j < D.length - 1) {
      const advanceUpper = j === D.length - 1 || (i < U.length - 1 && U[i + 1].x <= D[j + 1].x);
      if (advanceUpper) {
        tri(U[i], U[i + 1], D[j]);
        i++;
      } else {
        tri(U[i], D[j + 1], D[j]);
        j++;
      }
    }
  }
  return facets;
}

/* ---------------------------------------------------------------- Sky */

export const SUN = { cx: 1090, cy: 469, r: 91, ringR: 128 } as const;

export interface Star {
  x: number;
  y: number;
  r: number;
  opacity: number;
  twinkle: boolean;
  delay: number;
  duration: number;
}

export function buildStars(count = 170, seed = 7): Star[] {
  const rng = seededRandom(seed);
  return Array.from({ length: count }, (_, i) => ({
    x: rng.range(0, FRAME.width),
    y: rng.range(0, 640),
    r: rng.next() < 0.85 ? rng.range(0.6, 1.1) : rng.range(1.2, 1.7),
    opacity: rng.range(0.35, 0.95),
    twinkle: i % 3 === 0, // every third star twinkles
    delay: rng.range(0, 5),
    duration: rng.range(2.8, 5.5),
  }));
}
