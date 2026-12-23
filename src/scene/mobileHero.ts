/**
 * The phone hero scene, traced from design/Mobile hero.png (390×844). Only the hills are
 * drawn (from y 370 down): on phones the scene sits under the hero text instead of behind
 * it, so it can never cover the buttons. Stars for the sky above come from buildMobileStars.
 */
import { seededRandom } from '../lib/random';
import { type Layer, type Point, type Star, smoothPath } from './route';

export const MOBILE_FRAME = { width: 390, top: 370, bottom: 844 } as const;

/** Back → front, colours sampled from the PNG. */
export const MOBILE_LAYERS: Layer[] = [
  {
    id: 'm-ridge-far',
    base: '#1b2443',
    light: '#232d55',
    dark: '#151d38',
    rows: 3,
    seed: 131,
    ridge: [
      [-10, 454],
      [30, 449],
      [48, 448],
      [62, 440],
      [113, 385],
      [150, 442],
      [172, 470],
      [225, 469],
      [278, 432],
      [302, 440],
      [330, 452],
      [400, 468],
    ],
  },
  {
    id: 'm-ridge-mid',
    base: '#263063',
    light: '#2e3a72',
    dark: '#202a55',
    rows: 2,
    seed: 137,
    ridge: [
      [-10, 520],
      [65, 590],
      [130, 524],
      [195, 584],
      [255, 567],
      [322, 531],
      [400, 580],
    ],
  },
  {
    id: 'm-hill-teal',
    base: '#1f3e4c',
    light: '#25495a',
    dark: '#1a3441',
    rows: 2,
    seed: 139,
    ridge: [
      [-10, 659],
      [75, 670],
      [105, 655],
      [158, 628],
      [210, 648],
      [255, 665],
      [315, 684],
      [345, 665],
      [400, 634],
    ],
  },
  {
    id: 'm-hill-green',
    base: '#163631',
    light: '#1c3f3a',
    dark: '#112b27',
    rows: 1,
    seed: 149,
    ridge: [
      [-10, 748],
      [45, 744],
      [90, 740],
      [120, 742],
      [195, 751],
      [240, 739],
      [300, 735],
      [330, 742],
      [400, 772],
    ],
  },
];

/** Road centre line (sampled): bottom-left up to the right edge. */
const ROAD: Point[] = [
  [-20, 845],
  [0, 839],
  [30, 827],
  [60, 818],
  [90, 811.5],
  [120, 806],
  [150, 798],
  [180, 784],
  [210, 768],
  [240, 752],
  [270, 738],
  [300, 726],
  [330, 716],
  [360, 708.5],
  [390, 702],
  [410, 698],
];

export const MOBILE_ROAD_PATH = smoothPath(ROAD);

/** The bus (body 151–194 × 778–796 in the design). */
export const MOBILE_BUS = { x: 172.5, y: 797, angle: -6 } as const;

export function buildMobileStars(count = 70, seed = 151): Star[] {
  const rng = seededRandom(seed);
  return Array.from({ length: count }, (_, i) => ({
    x: rng.range(0, 390),
    y: rng.range(0, 520),
    r: rng.next() < 0.85 ? rng.range(0.6, 1.1) : rng.range(1.2, 1.6),
    opacity: rng.range(0.35, 0.9),
    twinkle: i % 3 === 0,
    delay: rng.range(0, 5),
    duration: rng.range(2.8, 5.5),
  }));
}
