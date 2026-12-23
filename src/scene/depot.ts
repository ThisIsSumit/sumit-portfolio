/**
 * The Contact scene ("the depot"), in the design's 1440×900 frame.
 * Traced from design/Contact · the depot terminal.png. Like the Experience scene it is
 * drawn 1:1 and wider than the frame (EXTENT), and a strip of ground runs on below the
 * frame so the footer pill always sits on grass, below the road.
 */
import { seededRandom } from '../lib/random';
import { type Layer, type Point, type Star, smoothPath } from './route';
import { EXTENT, extend } from './towns';

export { EXTENT };

/** Scene height: the 900px frame plus ground for the footer pill. */
export const DEPOT_HEIGHT = 1000;

/**
 * Back → front. Ridge points hidden behind the terminal (x 339–1100) are filled in by eye;
 * the rest were sampled from the PNG.
 */
export const DEPOT_LAYERS: Layer[] = [
  {
    id: 'depot-ridge',
    base: '#1d2649',
    light: '#252f58',
    dark: '#18203e',
    rows: 3,
    seed: 83,
    ridge: extend([
      [0, 605],
      [72, 615],
      [144, 622],
      [216, 627],
      [264, 597],
      [312, 563],
      [339, 548],
      [450, 575],
      [560, 590],
      [700, 584],
      [820, 570],
      [950, 582],
      [1060, 568],
      [1104, 564],
      [1200, 573],
      [1224, 575],
      [1272, 566],
      [1320, 558],
      [1344, 562],
      [1392, 580],
      [1440, 598],
    ]),
  },
  {
    id: 'depot-hill-teal',
    base: '#214452',
    light: '#274f5f',
    dark: '#1c3945',
    rows: 2,
    seed: 89,
    ridge: extend([
      [0, 706],
      [48, 721],
      [96, 736],
      [144, 750],
      [216, 741],
      [288, 732],
      [360, 734],
      [432, 736],
      [480, 723],
      [552, 705],
      [600, 700],
      [720, 703],
      [840, 691],
      [864, 688],
      [912, 707],
      [960, 726],
      [1008, 746],
      [1056, 738],
      [1180, 742],
      [1296, 750],
      [1344, 745],
      [1440, 736],
    ]),
  },
  {
    id: 'depot-ground',
    base: '#183933',
    light: '#1f453e',
    dark: '#132d29',
    rows: 1,
    seed: 97,
    ridge: extend([
      [0, 881],
      [96, 872],
      [192, 863],
      [240, 878],
      [288, 890],
      [360, 892],
      [432, 877],
      [504, 873],
      [576, 886],
      [672, 893],
      [792, 886],
      [888, 888],
      [960, 893],
      [1008, 869],
      [1032, 857],
      [1104, 861],
      [1200, 866],
      [1272, 868],
      [1440, 867],
    ]),
  },
];

/* ---------------------------------------------------------------- Road */

/** Road centre line (sampled), straight past the left edge; it ends inside the depot. */
const ROAD: Point[] = [
  [EXTENT.left, 860],
  [-240, 859],
  [0, 858.5],
  [60, 855.5],
  [120, 853.5],
  [180, 852.5],
  [300, 852],
  [480, 852],
  [540, 850],
  [600, 847.5],
  [660, 843],
  [720, 836],
  [780, 826],
  [840, 816.5],
  [900, 807],
  [960, 798],
  [1020, 794.5],
  [1090, 798],
];

export const DEPOT_ROAD_PATH = smoothPath(ROAD);

/* ---------------------------------------------------------------- Depot and bus */

/** The depot building (roof apex at x 1180), with its door and lit window. */
export const DEPOT = {
  roof: { left: 1065, right: 1293, base: 731.5, apex: 690 },
  body: { x: 1080, y: 731.5, w: 200, h: 78.5 },
  door: { x: 1104, y: 754, w: 64, h: 56 },
  window: { x: 1192, y: 752, w: 64, h: 30 },
  sign: { x: 1180, y: 718 },
} as const;

/** The bus, parked at the depot door (body 991–1054 × 772–801 in the design). */
export const DEPOT_BUS = { x: 1022.5, y: 801, angle: -2 } as const;

/* ---------------------------------------------------------------- Stars */

export function buildDepotStars(count = 300, seed = 101): Star[] {
  const rng = seededRandom(seed);
  return Array.from({ length: count }, (_, i) => ({
    x: rng.range(EXTENT.left, EXTENT.right),
    y: rng.range(0, 640),
    r: rng.next() < 0.85 ? rng.range(0.6, 1.1) : rng.range(1.2, 1.7),
    opacity: rng.range(0.35, 0.95),
    twinkle: i % 3 === 0,
    delay: rng.range(0, 5),
    duration: rng.range(2.8, 5.5),
  }));
}
