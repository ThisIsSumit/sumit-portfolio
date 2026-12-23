import { useState } from 'react';
import { hire } from '../../content';
import { cn } from '../../lib/utils';
import { CONTAINER, H2 } from './constants';
import { SectionLabel } from './shared';

const { process } = hire;
const LAST = process.stops.length - 1;

/** The saffron bus, drawn facing right. */
function Bus({ flip }: { flip: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 58 24"
      className={cn('h-6 w-[58px] transition-transform duration-300', flip && '-scale-x-100')}
    >
      <rect x="1" y="1" width="54" height="19" rx="5" className="fill-saffron" />
      <rect x="6" y="5" width="9" height="6" rx="1.5" className="fill-ink" />
      <rect x="18" y="5" width="9" height="6" rx="1.5" className="fill-ink" />
      <rect x="30" y="5" width="9" height="6" rx="1.5" className="fill-ink" />
      <rect x="44" y="5" width="6" height="11" rx="1.5" className="fill-ink" />
      <circle cx="56.5" cy="16" r="1.5" className="fill-ink" />
      <circle cx="12" cy="20.5" r="3.5" className="fill-sky" />
      <circle cx="44" cy="20.5" r="3.5" className="fill-sky" />
    </svg>
  );
}

/**
 * How we'd work together: four stops on a road. Choosing a stop drives the bus there (it simply
 * appears there under reduced motion). Stops are toggle buttons; the bus's position is announced.
 */
export function Process() {
  const [stop, setStop] = useState(LAST);
  const [backwards, setBackwards] = useState(false);

  const go = (i: number) => {
    setBackwards(i < stop);
    setStop(i);
  };

  return (
    <section
      id="process"
      aria-labelledby="process-title"
      className={`${CONTAINER} pt-[88px] md:pt-[118px]`}
    >
      <SectionLabel>{process.label}</SectionLabel>
      <h2 id="process-title" className={`${H2} mt-[14px]`}>
        {process.title}
      </h2>
      <p className="mt-3 text-lg leading-7 text-ink-muted">{process.sub}</p>

      {/* The road: ends line up with the first and last stops. */}
      <div aria-hidden="true" className="relative mx-[29px] mt-[86px] h-[38px] md:mx-[73px]">
        <div className="absolute inset-x-[-29px] bottom-0 h-[9px] rounded-pill bg-[#1d274a]">
          <div className="absolute inset-x-2 top-1/2 h-px -translate-y-1/2 bg-[repeating-linear-gradient(to_right,#5d678c_0_6px,transparent_6px_11px)]" />
        </div>
        {process.stops.map((s, i) => (
          <span
            key={s.title}
            className={cn(
              'absolute bottom-0 size-[9px] -translate-x-1/2 rounded-full transition-colors md:hidden',
              i === stop ? 'bg-saffron' : 'bg-line-strong',
            )}
            style={{ left: `${(i / LAST) * 100}%` }}
          />
        ))}
        <div
          className="absolute bottom-[14px] -translate-x-1/2 transition-[left] duration-700 ease-[var(--ease-out)]"
          style={{ left: `${(stop / LAST) * 100}%` }}
        >
          <Bus flip={backwards} />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {process.busLabel(process.stops[stop].title)}
      </p>

      <ol className="mt-[50px] grid gap-[17px] sm:grid-cols-2 lg:grid-cols-4">
        {process.stops.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              aria-pressed={i === stop}
              onClick={() => go(i)}
              className={cn(
                'h-full w-full rounded-[14px] border-[1.5px] px-[22px] pt-[22px] pb-6 text-left transition-colors',
                i === stop
                  ? 'border-saffron bg-surface-raised'
                  : 'border-line bg-surface hover:border-line-strong',
              )}
            >
              <span className="block font-mono text-[12px] leading-4 text-saffron">
                {process.stopLabel} {String(i + 1).padStart(2, '0')} · {s.when}
              </span>
              <span className="mt-2 block text-[22px] leading-7 font-bold text-ink">{s.title}</span>
              <span className="mt-2 block text-[15px] leading-[22px] text-ink-soft">{s.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
