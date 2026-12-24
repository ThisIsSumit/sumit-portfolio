import { memo, useEffect, useRef } from 'react';
import { experienceSection } from '../../content';
import { prefersReducedMotion } from '../../scene/capabilities';
import { buildFacets } from '../../scene/route';
import {
  EXTENT,
  NEXT_SIGN,
  TOWNS,
  TOWN_BUS,
  TOWN_LAYERS,
  TOWN_ROAD_PATH,
  buildTownStars,
  townRoadAngle,
  townRoadY,
  type House,
} from '../../scene/towns';
import { SvgBus } from '../SvgBus';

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

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Road height in the frame where the bus runs (the road is nearly level). */
const ROAD_Y = townRoadY(640);

/**
 * Scroll drives the bus along the road: it enters at the left edge of the screen as the
 * road comes into view and reaches the NEXT sign (or the right edge, on screens too narrow
 * to show it) once the road is 40% of the way up the screen. Under reduced motion it is
 * parked there.
 */
function useBusDrive() {
  const svg = useRef<SVGSVGElement>(null);
  const bus = useRef<SVGGElement>(null);

  useEffect(() => {
    const s = svg.current;
    const b = bus.current;
    if (!s || !b) return;
    const place = (x: number) => {
      const y = townRoadY(x) + TOWN_BUS.sink;
      b.setAttribute(
        'transform',
        `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${townRoadAngle(x).toFixed(2)})`,
      );
    };
    const reduced = prefersReducedMotion();

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = s.getBoundingClientRect();
      const vh = window.innerHeight;
      // The scene is drawn 1:1, so the screen's edges are these x positions in the frame.
      const left = EXTENT.left - rect.left;
      const right = left + document.documentElement.clientWidth;
      const startX = left - 40;
      // Narrow screens do not show the NEXT sign: stop before the right edge instead.
      const stopX = Math.min(TOWN_BUS.stopX, right - 48);
      const t = reduced ? 1 : clamp01((vh - (rect.top + ROAD_Y)) / (vh * 0.6));
      place(startX + (stopX - startX) * easeInOut(t));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    if (!reduced) window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return { svg, bus };
}

/**
 * Background for the Experience section: stars, low-poly ridges, the road, two towns
 * with dashed lines up to their cards, the dashed NEXT sign, and the bus driving through
 * on its way from the project stops to the depot. Decorative.
 */
export const TownScene = memo(function TownScene({ className }: { className?: string }) {
  const { svg, bus } = useBusDrive();
  return (
    <svg
      ref={svg}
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

      {/* Placed by useBusDrive; starts parked at the sign until the first update. */}
      <SvgBus
        ref={bus}
        transform={`translate(${TOWN_BUS.stopX} ${townRoadY(TOWN_BUS.stopX) + TOWN_BUS.sink})`}
      />
    </svg>
  );
});
