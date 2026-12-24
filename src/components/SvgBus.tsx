import type { Ref } from 'react';

/**
 * The flat 2D bus of the SVG scenes (Experience road, Contact depot), drawn around its
 * rear-wheel line: (0, 0) is the middle of the wheel axis, and the front faces +x.
 */
export function SvgBus({ transform, ref }: { transform?: string; ref?: Ref<SVGGElement> }) {
  return (
    <g ref={ref} transform={transform}>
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
