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
import { SvgBus } from '../SvgBus';

/* Seeded, built once. */
const STARS = buildDepotStars();
const FACETS = DEPOT_LAYERS.map((l) => buildFacets(l, DEPOT_HEIGHT + 20));
const WIDTH = EXTENT.right - EXTENT.left;

function Bus() {
  const { x, y, angle } = DEPOT_BUS;
  return <SvgBus transform={`translate(${x} ${y}) rotate(${angle})`} />;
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
