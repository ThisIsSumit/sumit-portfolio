import { useRef, useState, type KeyboardEvent } from 'react';
import { hire, type HireCaseStudy } from '../../content';
import { cn } from '../../lib/utils';
import { BTN_OUTLINE, BTN_PRIMARY, CONTAINER, H2, HOME, trackAttrs } from './constants';
import { SectionLabel } from './shared';

const { caseStudies: cs } = hire;

/** Demo slot: the video (click to play, nothing preloaded), the project still, or a placeholder. */
function Demo({ item }: { item: HireCaseStudy }) {
  const frame = 'aspect-video w-full overflow-hidden rounded-[16px]';
  if (item.video) {
    return (
      <video
        className={`${frame} bg-surface object-cover`}
        src={`${HOME}${item.video}`}
        poster={item.image}
        controls
        muted
        playsInline
        preload="none"
        aria-label={cs.videoPlaceholder(item.title)}
      />
    );
  }
  if (item.image) {
    return (
      <img
        className={`${frame} border border-line object-cover object-left-top`}
        src={item.image}
        alt={cs.videoPlaceholder(item.title)}
        width={960}
        height={540}
        loading="lazy"
        decoding="async"
      />
    );
  }
  return (
    <div
      className={`${frame} flex items-center justify-center border-[1.5px] border-dashed border-line-strong bg-surface text-[15px] text-ink-muted`}
    >
      {/* TODO(content): demo video (hire.caseStudies.items[].video, a path under public/). */}
      {cs.videoPlaceholder(item.title)}
    </div>
  );
}

function Block({ label, text }: { label: string; text: string | null }) {
  return (
    <div className="mt-[22px] first:mt-0">
      <h4 className="text-[12px] leading-4 font-bold tracking-[0.08em] text-saffron uppercase">
        {label}
      </h4>
      <p
        className={cn('mt-1.5 text-base leading-[26px]', text ? 'text-ink-soft' : 'text-ink-muted')}
      >
        {text ?? cs.pending}
      </p>
    </div>
  );
}

/**
 * Case studies as tabs (WAI-ARIA tabs pattern): arrow keys, Home and End move between tabs, and
 * the tab that has focus is shown.
 */
export function CaseStudies() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = cs.items.length;

  const onKeyDown = (e: KeyboardEvent) => {
    const next =
      e.key === 'ArrowRight'
        ? (active + 1) % count
        : e.key === 'ArrowLeft'
          ? (active - 1 + count) % count
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? count - 1
              : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section
      id="case-studies"
      aria-labelledby="case-studies-title"
      className={`${CONTAINER} pt-[88px] md:pt-[118px]`}
    >
      <SectionLabel>{cs.label}</SectionLabel>
      <h2 id="case-studies-title" className={`${H2} mt-[14px]`}>
        {cs.title}
      </h2>

      <div
        role="tablist"
        aria-label={cs.title}
        onKeyDown={onKeyDown}
        className="no-scrollbar mt-[34px] flex overflow-x-auto border-b border-line"
      >
        {cs.items.map((item, i) => (
          <button
            key={item.slug}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`cs-tab-${item.slug}`}
            aria-selected={i === active}
            aria-controls={`cs-panel-${item.slug}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={cn(
              '-mb-px h-[52px] shrink-0 border-b-[3px] px-3 text-base sm:px-[18px] sm:text-[17px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-offset-[-4px]',
              i === active
                ? 'border-saffron text-ink'
                : 'border-transparent text-ink-muted hover:text-ink',
            )}
          >
            {item.title}
          </button>
        ))}
      </div>

      {cs.items.map((item, i) => (
        <div
          key={item.slug}
          role="tabpanel"
          id={`cs-panel-${item.slug}`}
          aria-labelledby={`cs-tab-${item.slug}`}
          tabIndex={0}
          hidden={i !== active}
          className="mt-7 grid gap-8 focus-visible:outline-offset-8 lg:grid-cols-[minmax(0,657px)_minmax(0,1fr)] lg:gap-[27px]"
        >
          <div>
            <Demo item={item} />
            {item.tech.length > 0 && (
              <ul aria-label={cs.techLabel} className="mt-4 flex flex-wrap gap-2">
                {item.tech.map((t) => (
                  <li
                    key={t}
                    className="inline-flex h-[30px] items-center rounded-[6px] border border-line-strong px-2.5 font-mono text-[13px] text-ink-soft"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-1">
            {item.kicker && (
              <p className="font-mono text-[12px] tracking-[0.08em] text-mint uppercase">
                {item.kicker}
              </p>
            )}
            <h3 className="mt-2 font-display text-[36px] leading-[1.1] font-extrabold tracking-[-0.03em] text-ink">
              {item.title}
            </h3>
            <div className="mt-[18px]">
              <Block label={cs.problemLabel} text={item.problem} />
              <Block label={cs.builtLabel} text={item.built} />
              <Block label={cs.forUsersLabel} text={item.forUsers} />
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href="#book"
                {...trackAttrs('Want something like this', { project: item.slug })}
                className={`${BTN_PRIMARY} h-[46px] px-[18px] text-base`}
              >
                {cs.likeThis}
              </a>
              <a
                href={`${HOME}#stop-${item.slug}`}
                className={`${BTN_OUTLINE} h-[46px] px-[18px] text-base`}
              >
                {cs.fullCaseStudy}
                <span className="sr-only">: {item.title}</span>
              </a>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
