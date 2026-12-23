import { useState } from 'react';
import { hire, type HireProjectType, type HireStage } from '../../content';
import { cn } from '../../lib/utils';
import { trackAttrs } from './constants';

const { scoper } = hire;

function Check() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="mt-[5px] size-[15px] shrink-0 fill-none stroke-mint stroke-2"
    >
      <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * "What are you building?": pick a project type and a starting point, see the typical scope and
 * timeline. Choices are toggle buttons (aria-pressed); the result is announced (aria-live).
 */
export function ProjectScoper({ className }: { className?: string }) {
  const [type, setType] = useState<HireProjectType>('mobile');
  const [stage, setStage] = useState<HireStage>('idea');
  const result = scoper.results[type][stage];

  return (
    <section
      aria-labelledby="scoper-title"
      className={cn(
        'rounded-[24px] border border-line bg-surface p-5 sm:p-[27px] sm:pt-[25px]',
        className,
      )}
    >
      <p className="font-mono text-[13px] leading-5 text-saffron">{scoper.label}</p>
      <h2 id="scoper-title" className="mt-1.5 text-2xl leading-8 font-semibold text-ink">
        {scoper.title}
      </h2>

      <div role="group" aria-label={scoper.typeLabel} className="mt-[18px] grid grid-cols-3 gap-2">
        {scoper.types.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={type === t.id}
            onClick={() => setType(t.id)}
            className={cn(
              'h-11 rounded-[10px] border-[1.5px] px-1 text-[15px] font-semibold transition-colors sm:text-base',
              type === t.id
                ? 'border-saffron bg-saffron text-ink-on-accent'
                : 'border-line-strong text-ink hover:border-saffron',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <p id="scoper-stage" className="mt-[15px] text-sm text-ink-muted">
        {scoper.stageLabel}
      </p>
      <div role="group" aria-labelledby="scoper-stage" className="mt-2 flex flex-wrap gap-2">
        {scoper.stages.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={stage === s.id}
            onClick={() => setStage(s.id)}
            className={cn(
              'touch-hit h-10 rounded-pill border-[1.5px] px-3.5 text-[15px] font-medium transition-colors',
              stage === s.id
                ? 'border-saffron bg-saffron text-ink-on-accent'
                : 'border-line-strong text-ink hover:border-saffron',
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div
        aria-live="polite"
        className="mt-5 rounded-[14px] border border-line bg-sky px-[18px] pt-[15px] pb-4"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-[17px] leading-6 font-semibold text-ink">{result.title}</h3>
          <p className="shrink-0 font-mono text-[13px] text-saffron">
            {result.timeline ?? scoper.timelineUnknown}
          </p>
        </div>
        <ul className="mt-2.5 space-y-[5px]">
          {result.items.map((item) => (
            <li key={item} className="flex gap-2.5 text-[15px] leading-[22px] text-ink-soft">
              <Check />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] leading-5 text-ink-muted">{scoper.note}</p>
      </div>

      <a
        href="#book"
        {...trackAttrs('Get a fixed quote', { type, stage })}
        className="mt-[17px] flex h-12 items-center justify-center rounded-[10px] bg-ink text-[17px] font-bold text-sky transition-colors hover:bg-saffron-soft"
      >
        {scoper.cta}
      </a>
    </section>
  );
}
