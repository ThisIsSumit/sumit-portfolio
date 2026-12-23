import { memo } from 'react';
import { buildFacets } from '../../scene/route';
import {
  MOBILE_BUS,
  MOBILE_FRAME,
  MOBILE_LAYERS,
  MOBILE_ROAD_PATH,
  buildMobileStars,
} from '../../scene/mobileHero';

/* Seeded, built once. */
const FACETS = MOBILE_LAYERS.map((l) => buildFacets(l, MOBILE_FRAME.bottom + 20));
const STARS = buildMobileStars();
const HEIGHT = MOBILE_FRAME.bottom - MOBILE_FRAME.top;

/** Stars for the sky behind the phone hero's text. Decorative. */
export const MobileStars = memo(function MobileStars({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      viewBox="0 0 390 520"
      preserveAspectRatio="xMidYMin slice"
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
    </svg>
  );
});

/**
 * The phone hero's hills, road and bus, drawn under the hero text (design/Mobile hero.png).
 * Scales with the screen width.
 */
export const MobileHillScene = memo(function MobileHillScene({
  className,
  label,
}: {
  className?: string;
  label: string;
}) {
  return (
    <svg
      role="img"
      aria-label={label}
      className={className}
      viewBox={`0 ${MOBILE_FRAME.top} ${MOBILE_FRAME.width} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
    >
      {FACETS.map((facets, l) => (
        <g key={MOBILE_LAYERS[l].id}>
          {facets.map((f, i) => (
            <path
              key={i}
              d={f.d}
              fill={f.fill}
              stroke={f.fill}
              strokeWidth={0.5}
              strokeLinejoin="round"
            />
          ))}
        </g>
      ))}

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={MOBILE_ROAD_PATH} className="stroke-road-edge" strokeWidth={14} />
        <path d={MOBILE_ROAD_PATH} className="stroke-road" strokeWidth={9.5} />
        <path
          d={MOBILE_ROAD_PATH}
          className="stroke-saffron"
          strokeWidth={1.4}
          strokeDasharray="6 7"
          strokeLinecap="butt"
        />
      </g>

      <g transform={`translate(${MOBILE_BUS.x} ${MOBILE_BUS.y}) rotate(${MOBILE_BUS.angle})`}>
        <rect
          x={-21.5}
          y={-19}
          width={43}
          height={19}
          rx={5}
          className="fill-saffron stroke-sky"
          strokeWidth={2}
        />
        {[-17, -8, 1].map((x) => (
          <rect key={x} x={x} y={-15.5} width={7} height={5.5} rx={1.5} fill="#fdf1dc" />
        ))}
        <rect x={11} y={-15.5} width={3.5} height={10} rx={1.2} fill="#fdf1dc" />
        <circle cx={-11} cy={0.5} r={3.4} className="fill-sky" />
        <circle cx={12} cy={0.5} r={3.4} className="fill-sky" />
      </g>
    </svg>
  );
});
