import { hire, site } from '../../content';
import face128 from '../../assets/me-face-128.webp';
import { Hills, SunGlow } from './HireScenery';
import { Island } from './Island';
import { ProjectScoper } from './ProjectScoper';
import { BTN_OUTLINE, BTN_PRIMARY, CONTAINER } from './constants';
import { BookCallLink } from './shared';

const { hero } = hire;

/** Status pill with a pulsing mint dot (the pulse stops under reduced motion). */
function StatusPill() {
  return (
    <p className="inline-flex h-8 items-center gap-2.5 rounded-pill border border-mint/25 bg-mint/10 px-[14px] font-mono text-[13px] text-mint">
      <span aria-hidden="true" className="relative flex size-[7px]">
        <span className="absolute inset-0 animate-ping rounded-full bg-mint opacity-70" />
        <span className="relative size-[7px] rounded-full bg-mint" />
      </span>
      {hero.status}
    </p>
  );
}

/**
 * Hero for clients: who I am, the offer, the two calls to action and three proof points, with the
 * project scoper beside it (below it on small screens). Static scenery only.
 */
export function HireHero() {
  return (
    <div className="relative isolate overflow-hidden">
      <div
        className={`${CONTAINER} grid items-start gap-12 pt-6 sm:pt-[48px] lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_552px]`}
      >
        <div>
          <div className="flex items-center gap-3.5">
            <span className="relative shrink-0">
              <img
                src={face128}
                alt={site.portrait.alt}
                width={64}
                height={64}
                fetchPriority="high"
                className="size-16 rounded-full border-2 border-saffron object-cover"
              />
              <span
                aria-hidden="true"
                className="absolute right-[-2px] bottom-[-2px] size-[18px] rounded-full border-[3px] border-sky bg-mint"
              />
            </span>
            <div>
              <p className="text-lg leading-6 font-semibold text-ink">{hero.greeting}</p>
              <p className="text-base leading-6 text-ink-muted">{hero.role}</p>
            </div>
          </div>

          <div className="mt-[21px]">
            <StatusPill />
          </div>

          <h1 className="mt-[22px] max-w-[640px] font-display text-[clamp(2.75rem,1.95rem+3.3vw,4.3rem)] leading-[0.96] lg:max-xl:text-[3.25rem] font-extrabold tracking-[-0.045em] text-ink">
            {hero.headline.lead}
            <em className="pr-2 text-saffron">{hero.headline.accent}</em>
          </h1>

          <p className="mt-[22px] max-w-[560px] text-[clamp(1.0625rem,0.95rem+0.45vw,1.25rem)] leading-[1.55] text-ink-soft">
            {hero.sub}
          </p>

          <div className="mt-[30px] flex flex-wrap gap-3.5">
            <BookCallLink
              location="hero"
              className={`${BTN_PRIMARY} h-[55px] px-6 text-[17px] shadow-[0_10px_36px_-8px_rgb(242_159_46/0.6)]`}
            >
              {hero.primaryCta} <span aria-hidden="true">→</span>
            </BookCallLink>
            <a
              href={hero.secondaryCta.href}
              className={`${BTN_OUTLINE} h-[55px] px-[22px] text-[17px]`}
            >
              {hero.secondaryCta.label}
            </a>
          </div>

          <dl className="mt-9 flex flex-wrap gap-x-8 gap-y-4 lg:max-xl:gap-x-5">
            {hero.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="text-sm leading-5 text-ink-muted">{s.label}</dt>
                <dd className="font-display text-[30px] leading-9 font-extrabold tracking-[-0.02em] text-ink">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <SunGlow className="absolute bottom-[-92px] left-[-134px] -z-10 size-[180px] rounded-full max-lg:hidden" />
          <Island name="scoper">
            <ProjectScoper />
          </Island>
        </div>
      </div>

      <Hills className="mt-4 block h-[204px] w-full lg:-mt-[6px]" />
    </div>
  );
}
