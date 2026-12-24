/**
 * The project-stop scene for devices without the 3D route (WebGL off, ?scene=svg), in the
 * design's 1440×900 frame. Traced from design/Project stop · DevBus.png: the bus parked on the
 * left, the stop sign beside it, the card on the right. Like the Experience scene it is drawn
 * 1:1 and wider than the frame (EXTENT), so it fills wide screens without rescaling.
 */
import { type Layer, type Point, smoothPath } from './route';
import { EXTENT, extend } from './towns';

export { EXTENT };

/** Back → front, in the Experience scene's colours. Ridge lines behind the card are filled in by eye. */
export const STOP_LAYERS: Layer[] = [
  {
    id: 'stop-ridge-far',
    base: '#1c2447',
    light: '#232d57',
    dark: '#161d3b',
    rows: 3,
    seed: 97,
    ridge: extend([
      [0, 351],
      [60, 345],
      [122, 336],
      [180, 333],
      [238, 330],
      [300, 298],
      [360, 268],
      [420, 302],
      [479, 336],
      [540, 324],
      [601, 311],
      [660, 374],
      [720, 437],
      [800, 410],
      [900, 395],
      [1000, 420],
      [1100, 400],
      [1200, 418],
      [1300, 404],
      [1375, 410],
      [1440, 375],
    ]),
  },
  {
    id: 'stop-ridge-mid',
    base: '#262f5c',
    light: '#2e3a6c',
    dark: '#202850',
    rows: 2,
    seed: 101,
    ridge: extend([
      [0, 461],
      [72, 462],
      [143, 461],
      [215, 480],
      [289, 500],
      [400, 528],
      [500, 552],
      [575, 557],
      [650, 520],
      [720, 479],
      [815, 455],
      [950, 470],
      [1100, 480],
      [1250, 500],
      [1375, 518],
      [1440, 506],
    ]),
  },
  {
    id: 'stop-hill-teal',
    base: '#1e3d4a',
    light: '#24485a',
    dark: '#19333e',
    rows: 2,
    seed: 103,
    ridge: extend([
      [0, 637],
      [80, 645],
      [161, 652],
      [240, 628],
      [318, 604],
      [400, 632],
      [479, 661],
      [560, 638],
      [640, 616],
      [730, 624],
      [815, 631],
      [1000, 640],
      [1200, 628],
      [1375, 631],
      [1440, 631],
    ]),
  },
  {
    id: 'stop-hill-green',
    base: '#1a3a33',
    light: '#1f453e',
    dark: '#14302a',
    rows: 1,
    seed: 107,
    ridge: extend([
      [0, 738],
      [90, 733],
      [179, 729],
      [270, 729],
      [357, 730],
      [500, 736],
      [700, 731],
      [900, 738],
      [1100, 733],
      [1300, 740],
      [1440, 744],
    ]),
  },
];

/** The road: low on the left under the bus, climbing gently behind the card. */
const ROAD: Point[] = extend([
  [0, 804],
  [104, 792],
  [208, 782],
  [325, 774],
  [443, 768],
  [550, 757],
  [655, 744],
  [740, 732],
  [815, 721],
  [1000, 707],
  [1200, 696],
  [1375, 690],
  [1440, 686],
]);

export const STOP_ROAD_PATH = smoothPath(ROAD);

/** The bus parked left of the sign (rear-wheel line, as SvgBus is drawn), about 2.2× its usual size. */
export const STOP_BUS = { x: 253, y: 778, angle: -2.5, scale: 2.2 } as const;

/** The sign beside the bus: a saffron board on a cream post standing on the road's far edge. */
export const STOP_SIGN = { x: 445, w: 149, h: 71, top: 551, foot: 760 } as const;

/** The sun, half hidden behind the far ridge. */
export const STOP_SUN = { cx: 310, cy: 333, r: 45 } as const;
