import { memo } from 'react';
import { contactSection } from '../../content';
import { buildFacets } from '../../scene/route';
import {
  DEPOT,
  DEPOT_BUS,
  DEPOT_HEIGHT,
  DEPOT_LAYERS,
  DEPOT_ROAD_PATH,
  EXTENT,
  buildDepotStars,
} from '../../scene/depot';

/* Seeded, built once. */
const STARS = buildDepotStars();
const FACETS = DEPOT_LAYERS.map((l) => buildFacets(l, DEPOT_HEIGHT + 20));
const WIDTH = EXTENT.right - EXTENT.left;

function Bus() {
  const { x, y, angle } = DEPOT_BUS;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect
        x={-31.5}
        y={-29}
        width={63}
        height={28}
        rx={7}
        className="fill-saffron stroke-sky"
        strokeWidth={2.5}
      />
      {[-26, -13, 0].map((wx) => (
        <rect key={wx} x={wx} y={-24} width={10.5} height={8} rx={2} fill="#fdf1dc" />
      ))}
      <rect x={14} y={-24} width={5} height={14} rx={2} fill="#fdf1dc" />
      <circle cx={-16} cy={0} r={5} className="fill-sky" />
      <circle cx={17.5} cy={0} r={5} className="fill-sky" />
      <circle cx={31} cy={-8.5} r={1.8} className="fill-saffron-soft" />
    </g>
  );
}

function Depot() {
  const { roof, body, door, window: win, sign } = DEPOT;
  return (
    <g>
      <rect x={body.x} y={body.y} width={body.w} height={body.h} fill="#24305a" />
      <rect x={door.x} y={door.y} width={door.w} height={door.h} className="fill-sky" />
      <rect x={win.x} y={win.y} width={win.w} height={win.h} className="fill-saffron-soft" />
      <path
        d={`M${roof.left},${roof.base} L${(roof.left + roof.right) / 2},${roof.apex} L${roof.right},${roof.base} Z`}
        className="fill-saffron"
      />
      <text
        x={sign.x}
        y={sign.y}
        dy="0.36em"
        textAnchor="middle"
        className="fill-ink-on-accent font-display text-[15px] font-semibold tracking-[0.04em] uppercase"
      >
        {contactSection.depotSign}
      </text>
    </g>
  );
}

/**
 * Background for the Contact section: stars, low-poly hills, the road ending at the
 * depot, and the bus parked outside. Decorative.
 */
export const DepotScene = memo(function DepotScene({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      width={WIDTH}
      height={DEPOT_HEIGHT}
      viewBox={`${EXTENT.left} 0 ${WIDTH} ${DEPOT_HEIGHT}`}
    >
      {STARS.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          opacity={s.opacity}
          className={s.twinkle ? 'hill-twinkle fill-star' : 'fill-star'}
          style={
            s.twinkle
              ? { animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }
              : undefined
          }
        />
      ))}

      {FACETS.map((facets, l) => (
        <g key={DEPOT_LAYERS[l].id}>
          {facets.map((f, i) => (
            <path
              key={i}
              d={f.d}
              fill={f.fill}
              stroke={f.fill}
              strokeWidth={0.6}
              strokeLinejoin="round"
            />
          ))}
        </g>
      ))}

      {/* Road: dark edge, cream surface. It ends at the depot. */}
      <path d={DEPOT_ROAD_PATH} fill="none" className="stroke-road-edge" strokeWidth={17} />
      <path d={DEPOT_ROAD_PATH} fill="none" className="stroke-road" strokeWidth={12} />

      <Depot />
      <Bus />
    </svg>
  );
});
