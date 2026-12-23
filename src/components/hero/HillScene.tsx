import { memo } from 'react';
import { routeProjects, a11y } from '../../content';
import {
  BUS_X,
  FRAME,
  LAYERS,
  ROAD_PATH,
  STOP_X,
  SUN,
  buildFacets,
  buildStars,
  roadAt,
} from '../../scene/route';

/* Generated once at module load: seeded, so identical on every render and build. */
const STARS = buildStars();
const FACETS = Object.fromEntries(LAYERS.map((l) => [l.id, buildFacets(l)]));

/** Pin geometry (design: 34px box, 48px stem down to the road centre). */
const PIN_BOX = 34;
const PIN_STEM = 48;

function Layer({ id }: { id: string }) {
  return (
    <g>
      {FACETS[id].map((f, i) => (
        // A hairline stroke in the same colour hides anti-aliasing seams between facets.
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
  );
}

function Bus() {
  const { y, angle } = roadAt(BUS_X);
  return (
    <g transform={`translate(${BUS_X} ${y + 7}) rotate(${angle * 0.2})`}>
      <circle cx={-2} cy={-22} r={18} className="fill-saffron" opacity={0.32} />
      <rect
        x={-27}
        y={-34}
        width={54}
        height={27}
        rx={6}
        className="fill-saffron stroke-sky"
        strokeWidth={2}
      />
      {[-22, -9, 4].map((x) => (
        <rect key={x} x={x} y={-29} width={10} height={8} rx={2} className="fill-ink" />
      ))}
      <rect x={17} y={-29} width={5} height={15} rx={2} className="fill-ink" />
      <circle cx={-14} cy={-5} r={4.5} className="fill-sky" />
      <circle cx={14} cy={-5} r={4.5} className="fill-sky" />
      <circle cx={26.5} cy={-13} r={1.6} className="fill-ink" />
    </g>
  );
}

function Pin({ x, stop, title, index }: { x: number; stop: string; title: string; index: number }) {
  const road = roadAt(x).y;
  const top = road - PIN_STEM - PIN_BOX;
  const left = x - PIN_BOX / 2;
  return (
    <g>
      <line x1={x} y1={top + PIN_BOX} x2={x} y2={road} className="stroke-road" strokeWidth={1.5} />
      <rect
        x={left}
        y={top}
        width={PIN_BOX}
        height={PIN_BOX}
        rx={8}
        className="hill-pin-pulse fill-none stroke-saffron"
        strokeWidth={2}
        style={{ animationDelay: `${index * 0.6}s` }}
      />
      <rect
        x={left + 1}
        y={top + 1}
        width={PIN_BOX - 2}
        height={PIN_BOX - 2}
        rx={7}
        className="fill-sky stroke-saffron"
        strokeWidth={2}
      />
      <text
        x={x}
        y={top + PIN_BOX / 2}
        dy="0.36em"
        textAnchor="middle"
        className="fill-saffron font-mono text-[15px]"
      >
        {stop}
      </text>
      <text
        x={left + PIN_BOX + 8}
        y={top + PIN_BOX / 2}
        dy="0.36em"
        className="fill-ink font-body text-[15px] font-semibold"
      >
        {title}
      </text>
    </g>
  );
}

/**
 * The hero's 2D scene: stars, sun, low-poly ridges, mist, road, stop pins and the bus.
 * Drawn in the design's 1440×900 frame and scaled to cover the hero.
 * Also serves as the fallback for the 3D scene (loading, low-end devices, no WebGL).
 */
export const HillScene = memo(function HillScene({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${FRAME.width} ${FRAME.height}`}
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label={a11y.sceneLabel}
    >
      <defs>
        <linearGradient id="hill-mist-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-ink-soft)" stopOpacity="0" />
          <stop offset="0.5" stopColor="var(--color-ink-soft)" stopOpacity="0.02" />
          <stop offset="1" stopColor="var(--color-ink-soft)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width={FRAME.width} height={FRAME.height} className="fill-sky" />

      <g>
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
      </g>

      <g className="hill-sun-rise">
        <circle
          cx={SUN.cx}
          cy={SUN.cy}
          r={SUN.ringR}
          className="fill-none stroke-saffron"
          strokeWidth={1.5}
          opacity={0.3}
        />
        <circle cx={SUN.cx} cy={SUN.cy} r={SUN.r} className="fill-saffron" />
      </g>

      <Layer id="ridge-far" />
      <Layer id="ridge-mid" />
      <g className="hill-mist hill-mist--slow">
        <rect x={-80} y={512} width={1600} height={72} fill="url(#hill-mist-band)" />
      </g>
      <Layer id="hill-teal" />
      <Layer id="hill-green" />
      <g className="hill-mist">
        <ellipse cx={700} cy={718} rx={720} ry={22} className="fill-ink-soft" opacity={0.055} />
      </g>
      <Layer id="hill-dark" />

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={ROAD_PATH} className="stroke-road-edge" strokeWidth={22} />
        <path d={ROAD_PATH} className="stroke-road" strokeWidth={15} />
        <path
          d={ROAD_PATH}
          className="stroke-saffron"
          strokeWidth={2}
          strokeDasharray="9 10"
          strokeLinecap="butt"
        />
      </g>

      {/* TODO(phase 8): the mobile design has no stop pins; hidden below lg until the mobile pass. */}
      <g className="max-lg:hidden">
        {routeProjects.map((p, i) => (
          <Pin key={p.slug} x={STOP_X[i]} stop={p.stop} title={p.title} index={i} />
        ))}
      </g>

      <Bus />
    </svg>
  );
});
