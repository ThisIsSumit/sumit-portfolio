import { memo } from 'react';
import { experienceSection } from '../../content';
import { buildFacets } from '../../scene/route';
import {
  EXTENT,
  NEXT_SIGN,
  TOWNS,
  TOWN_LAYERS,
  TOWN_ROAD_PATH,
  buildTownStars,
  townRoadY,
  type House,
} from '../../scene/towns';

/* Seeded, built once. */
const STARS = buildTownStars();
const FACETS = TOWN_LAYERS.map((l) => buildFacets(l));
const WIDTH = EXTENT.right - EXTENT.left;

/** Card bottoms in the design frame (where each dashed connector starts). */
const CONNECTOR_TOP = [493, 473];

function HouseShape({ house }: { house: House }) {
  const base = townRoadY(house.x + house.w / 2) - 6 - (house.lift ?? 0);
  const top = base - house.h;
  const roofH = house.w * 0.42;
  return (
    <g>
      <rect x={house.x} y={top} width={house.w} height={house.h} className="fill-wall" />
      <path
        d={`M${house.x - 3},${top} L${house.x + house.w / 2},${top - roofH} L${house.x + house.w + 3},${top} Z`}
        className={house.roof === 'saffron' ? 'fill-saffron' : 'fill-roof'}
      />
      <rect
        x={house.x + house.w / 2 - 3.5}
        y={top + house.h * 0.38}
        width={7}
        height={7}
        className="fill-saffron"
      />
    </g>
  );
}

/**
 * Background for the Experience section: stars, low-poly ridges, the road, two towns
 * with dashed lines up to their cards, and the dashed NEXT sign. Decorative.
 */
export const TownScene = memo(function TownScene({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      className={className}
      width={WIDTH}
      height={900}
      viewBox={`${EXTENT.left} 0 ${WIDTH} 900`}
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
        <g key={TOWN_LAYERS[l].id}>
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

      {/* Road: dark edge, cream surface, saffron centre dashes. */}
      <path d={TOWN_ROAD_PATH} fill="none" className="stroke-road-edge" strokeWidth={19} />
      <path d={TOWN_ROAD_PATH} fill="none" className="stroke-road" strokeWidth={12} />
      <path
        d={TOWN_ROAD_PATH}
        fill="none"
        className="stroke-saffron"
        strokeWidth={2}
        strokeDasharray="9 10"
      />

      {TOWNS.map((town, i) => (
        <g key={town.centerX}>
          <line
            x1={town.centerX}
            x2={town.centerX}
            y1={CONNECTOR_TOP[i]}
            y2={townRoadY(town.centerX) - 46}
            className="stroke-saffron max-xl:hidden"
            strokeWidth={1.2}
            strokeDasharray="3 4"
            opacity={0.6}
          />
          {town.houses.map((h) => (
            <HouseShape key={h.x} house={h} />
          ))}
        </g>
      ))}

      {/* The next town is still unbuilt: a dashed sign on a post. */}
      <g>
        <line
          x1={NEXT_SIGN.x + NEXT_SIGN.w / 2}
          x2={NEXT_SIGN.x + NEXT_SIGN.w / 2}
          y1={NEXT_SIGN.y + NEXT_SIGN.h}
          y2={townRoadY(NEXT_SIGN.x + NEXT_SIGN.w / 2)}
          className="stroke-road"
          strokeWidth={3}
        />
        <rect
          x={NEXT_SIGN.x}
          y={NEXT_SIGN.y}
          width={NEXT_SIGN.w}
          height={NEXT_SIGN.h}
          rx={8}
          className="fill-sky stroke-saffron"
          strokeWidth={2}
          strokeDasharray="6 4"
        />
        <text
          x={NEXT_SIGN.x + NEXT_SIGN.w / 2}
          y={NEXT_SIGN.y + NEXT_SIGN.h / 2}
          dy="0.36em"
          textAnchor="middle"
          className="fill-saffron font-mono text-[14px] uppercase"
        >
          {experienceSection.nextSign}
        </text>
      </g>
    </svg>
  );
});
