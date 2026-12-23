import { hire } from '../../content';
import { CONTAINER, H2 } from './constants';
import { SectionLabel } from './shared';

const { services } = hire;

/** "I ship with": the tech strip under the hero's hills. */
export function TechStrip() {
  return (
    <div className="border-y border-[#1d274a] bg-[#111831]">
      <ul
        aria-label={hire.techLabel}
        className={`${CONTAINER} flex min-h-16 flex-wrap items-center justify-center gap-x-7 gap-y-2 py-4 font-mono text-[14px] text-ink-muted`}
      >
        <li aria-hidden="true" className="text-saffron">
          {hire.techLabel}
        </li>
        {hire.tech.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Three service cards. With a mouse, a card lifts on hover (or keyboard focus) and reveals what
 * is included; on touch screens the list is always shown (see .hire-service in hire.css).
 */
export function Services() {
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className={`${CONTAINER} pt-[88px] md:pt-[118px]`}
    >
      <SectionLabel>{services.label}</SectionLabel>
      <h2 id="services-title" className={`${H2} mt-[14px]`}>
        {services.title}
      </h2>

      <ul className="mt-[38px] grid gap-5 md:grid-cols-3">
        {services.cards.map((card) => (
          <li
            key={card.title}
            // Focusable so keyboard users can reveal the list too.
            tabIndex={0}
            className="hire-service flex flex-col rounded-[20px] border border-line bg-surface px-7 pt-7 pb-[30px]"
          >
            <span
              aria-hidden="true"
              className="grid size-12 place-items-center rounded-[12px] bg-saffron/15 font-mono text-[15px] font-semibold text-saffron"
            >
              {card.badge}
            </span>
            <h3 className="mt-[22px] text-2xl leading-8 font-semibold text-ink">{card.title}</h3>
            <p className="mt-2 text-base leading-[25px] text-ink-soft">{card.text}</p>
            <p
              aria-hidden="true"
              className="hire-service-hint mt-4 font-mono text-[12px] text-ink-muted/90"
            >
              {services.hint}
            </p>
            <div className="hire-service-included">
              <div className="overflow-hidden">
                <p className="pt-5 text-[12px] font-bold tracking-[0.08em] text-saffron uppercase">
                  {services.includedLabel}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {card.included.map((item) => (
                    <li
                      key={item}
                      className="flex gap-2.5 text-[15px] leading-[22px] text-ink-soft"
                    >
                      <span aria-hidden="true" className="text-mint">
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
