import { useState } from 'react';
import { hire } from '../../content';
import { cn } from '../../lib/utils';
import { CONTAINER, H2 } from './constants';
import { SectionLabel } from './shared';

const { faq, why } = hire;

/** Why me: three cards (the design has no visible heading here; screen readers get one). */
export function WhyMe() {
  return (
    <section aria-labelledby="why-title" className={`${CONTAINER} pt-[88px] md:pt-[140px]`}>
      <h2 id="why-title" className="sr-only">
        {why.title}
      </h2>
      <ul className="grid gap-5 md:grid-cols-3">
        {why.cards.map((c) => (
          <li
            key={c.title}
            className="rounded-[20px] border border-line bg-surface px-[26px] pt-[26px] pb-7"
          >
            <h3 className="text-[22px] leading-7 font-bold text-ink">{c.title}</h3>
            <p className="mt-2.5 text-base leading-6 text-ink-soft">{c.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * FAQ accordion (WAI-ARIA pattern): one answer open at a time. Opens on "What happens after
 * launch?", as in the design.
 */
export function Faq() {
  const [open, setOpen] = useState<number | null>(3);

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className={`${CONTAINER} pt-[88px] md:pt-[140px]`}
    >
      <div className="mx-auto max-w-[860px]">
        <SectionLabel>{faq.label}</SectionLabel>
        <h2 id="faq-title" className={`${H2} mt-[14px]`}>
          {faq.title}
        </h2>

        <ul className="mt-[34px] space-y-3">
          {faq.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <li
                key={item.q}
                className={cn(
                  'rounded-[14px] border bg-surface transition-colors',
                  isOpen ? 'border-saffron' : 'border-line',
                )}
              >
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex min-h-[66px] w-full items-center justify-between gap-4 rounded-[14px] px-[22px] py-3 text-left text-[17px] leading-6 font-semibold text-ink focus-visible:outline-offset-2"
                  >
                    {item.q}
                    <span aria-hidden="true" className="shrink-0 text-xl leading-none text-saffron">
                      {isOpen ? '×' : '+'}
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  hidden={!isOpen}
                  className="px-[22px] pb-[22px] text-base leading-6 text-ink-soft"
                >
                  {item.a(hire.startingPrice.trim())}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
