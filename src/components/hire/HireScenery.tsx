import { memo } from 'react';
import { seededRandom } from '../../lib/random';
import { buildFacets, type Layer } from '../../scene/route';

/*
 * Static scenery for /hire (no WebGL, no animation): stars, the sun glow and the low-poly hills.
 * Ridges and colours traced from design/Hire me · for freelance clients.png, where the same hill
 * band (1440×204) closes the hero and opens the footer.
 */

const BAND = { width: 1440, height: 204 } as const;

const LAYERS: Layer[] = [
  {
    id: 'hire-green',
    base: '#17352f',
    light: '#1c423b',
    dark: '#122a26',
    rows: 2,
    seed: 211,
    ridge: [
      [-20, 70],
      [80, 60],
      [160, 45],
      [220, 35],
      [320, 61],
      [400, 28],
      [440, 7],
      [520, 40],
      [600, 69],
      [680, 83],
      [760, 65],
      [840, 56],
      [920, 38],
      [1000, 8],
      [1080, 72],
      [1120, 92],
      [1200, 80],
      [1280, 87],
      [1320, 93],
      [1380, 70],
      [1460, 45],
    ],
  },
  {
    id: 'hire-teal',
    base: '#1b3844',
    light: '#1e3f4d',
    dark: '#17303a',
    rows: 1,
    seed: 223,
    ridge: [
      [-20, 165],
      [80, 145],
      [200, 139],
      [280, 165],
      [480, 163],
      [560, 147],
      [600, 161],
      [680, 152],
      [760, 163],
      [960, 139],
      [1080, 166],
      [1120, 168],
      [1240, 164],
      [1320, 139],
      [1460, 140],
    ],
  },
];

const FACETS = LAYERS.map((l) => buildFacets(l, BAND.height + 2));

/** The hill band. Keeps its height and crops the sides on narrow screens. */
export const Hills = memo(function Hills({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      viewBox={`0 0 ${BAND.width} ${BAND.height}`}
      preserveAspectRatio="xMidYMax slice"
    >
      {FACETS.map((facets, i) => (
        <g key={LAYERS[i].id}>
          {facets.map((f, j) => (
            <path key={j} d={f.d} fill={f.fill} stroke={f.fill} strokeWidth={0.6} />
          ))}
        </g>
      ))}
    </svg>
  );
});

const STARS = (() => {
  const rng = seededRandom(97);
  return Array.from({ length: 70 }, () => ({
    x: rng.range(0, 1440),
    y: rng.range(0, 900),
    r: rng.range(0.7, 1.6),
    o: rng.range(0.25, 0.75),
  }));
})();

/** A static star field, sized to its container. */
export const Stars = memo(function Stars({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMin slice"
    >
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} className="fill-star" />
      ))}
    </svg>
  );
});

/** The low sun: a soft saffron glow (a gradient, no blur filter). */
export function SunGlow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        background:
          'radial-gradient(circle, rgb(242 159 46 / 0.62) 0%, rgb(242 159 46 / 0.5) 42%, rgb(242 159 46 / 0.16) 58%, rgb(242 159 46 / 0) 72%)',
      }}
    />
  );
}
