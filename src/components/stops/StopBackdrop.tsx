import { memo } from 'react';
import { motion } from 'motion/react';
import { route } from '../../content';
import { buildFacets } from '../../scene/route';
import {
  EXTENT,
  STOP_BUS,
  STOP_LAYERS,
  STOP_ROAD_PATH,
  STOP_SIGN,
  STOP_SUN,
} from '../../scene/stopScene';
import { buildTownStars } from '../../scene/towns';
import { SvgBus } from '../SvgBus';

/* Seeded, built once. */
const STARS = buildTownStars(240, 43);
const FACETS = STOP_LAYERS.map((l) => buildFacets(l));
const WIDTH = EXTENT.right - EXTENT.left;

/** The stop sign: "STOP 02" over the project name, on a saffron board. */
function Sign({ stop, title }: { stop: string; title: string }) {
  const { x, w, h, top, foot } = STOP_SIGN;
  return (
    <g>
      <rect x={x - 3} y={top + h} width={6} height={foot - top - h} className="fill-road" />
      <rect
        x={x - w / 2}
        y={top}
        width={w}
        height={h}
        rx={8}
        className="fill-saffron stroke-sky"
        strokeWidth={3}
      />
      <text
        x={x}
        y={top + 25}
        textAnchor="middle"
        className="fill-ink-on-accent font-mono text-[14px] font-semibold tracking-[0.06em] uppercase"
      >
        {route.signLabel} {stop}
      </text>
      <text
        x={x}
        y={top + 53}
        textAnchor="middle"
        textLength={title.length > 9 ? w - 20 : undefined}
        lengthAdjust="spacingAndGlyphs"
        className="fill-ink-on-accent font-display text-[21px] font-extrabold"
      >
        {title}
      </text>
    </g>
  );
}

/**
 * The project stops' scenery where the 3D route doesn't run (WebGL off, ?scene=svg): the
 * DevBus mockup in 2D, with the bus parked by the active stop's sign. Static, so nothing
 * to stop under reduced motion. Decorative: the card next to it carries the content.
 */
/** How far left of its parking spot the bus starts when it drives into a stop (design px). */
const BUS_RUN_IN = 520;

export const StopBackdrop = memo(function StopBackdrop({
  stop,
  title,
}: {
  stop: string;
  title: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="absolute inset-0 size-full"
      viewBox={`${EXTENT.left} 0 ${WIDTH} 900`}
      preserveAspectRatio="xMidYMax slice"
    >
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.opacity} className="fill-star" />
      ))}

      <circle cx={STOP_SUN.cx} cy={STOP_SUN.cy} r={STOP_SUN.r} className="fill-saffron" />

      {FACETS.map((facets, l) => (
        <g key={STOP_LAYERS[l].id}>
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
      <path d={STOP_ROAD_PATH} fill="none" className="stroke-road-edge" strokeWidth={27} />
      <path d={STOP_ROAD_PATH} fill="none" className="stroke-road" strokeWidth={20} />
      <path
        d={STOP_ROAD_PATH}
        fill="none"
        className="stroke-saffron"
        strokeWidth={2.5}
        strokeDasharray="16 13"
      />

      <Sign stop={stop} title={title} />
      {/* The bus drives in along the road and pulls up at the sign at each new stop
          (still under reduced motion: RouteStage's MotionConfig turns the movement off). */}
      <motion.g
        key={stop}
        initial={{ x: -BUS_RUN_IN, y: BUS_RUN_IN * Math.tan((-STOP_BUS.angle * Math.PI) / 180) }}
        animate={{ x: 0, y: 0 }}
        transition={{ duration: 1.6, ease: [0.4, 0, 0.2, 1] }}
      >
        <SvgBus
          transform={`translate(${STOP_BUS.x} ${STOP_BUS.y}) rotate(${STOP_BUS.angle}) scale(${STOP_BUS.scale})`}
        />
      </motion.g>
    </svg>
  );
});
