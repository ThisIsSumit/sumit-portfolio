import { hero } from '../content';
import { cn } from '../lib/utils';
import { useSceneMode } from '../scene/sceneStore';
import { HillScene } from './hero/HillScene';

/** Hill-route hero: 2D text over the scene. Layout measured from design/Hero · the hill route.png (1440×900). */
export const Hero = () => {
  // The SVG scene shows while the 3D canvas loads, and permanently on fallback devices.
  const show3d = useSceneMode() === '3d';
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden lg:h-svh lg:min-h-[760px]"
    >
      <HillScene
        className={cn(
          'absolute inset-0 -z-10 h-full w-full transition-[opacity,visibility] duration-700',
          show3d && 'invisible opacity-0',
        )}
      />

      <div className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] pt-28 pb-40 lg:pt-[171px]">
        <p className="font-mono text-mono leading-5 text-mint">{hero.label}</p>

        <h1
          id="hero-title"
          className="mt-6 font-display text-hero font-extrabold text-ink lg:mt-[22px]"
        >
          {hero.headline.lines.map((line, i) => (
            <span key={line} className="block">
              {line}
              {i === hero.headline.lines.length - 1 && (
                <>
                  {' '}
                  <span className="hero-accent text-saffron">{hero.headline.accent}</span>
                </>
              )}
            </span>
          ))}
        </h1>

        <p className="mt-6 max-w-[580px] text-lead text-ink-soft lg:mt-[23px]">{hero.sub}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-[29px]">
          <a
            href={hero.primaryCta.href}
            className="inline-flex h-[var(--size-button)] items-center gap-3 rounded-pill bg-saffron px-[26px] text-base font-bold text-ink-on-accent transition-colors duration-200 hover:bg-saffron-soft"
          >
            {hero.primaryCta.label}
            <span aria-hidden>{hero.primaryCta.icon}</span>
          </a>
          <a
            href={hero.secondaryCta.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-[var(--size-button)] items-center rounded-pill border-[1.5px] border-line-strong bg-surface-ghost px-6 text-base font-semibold text-ink transition-colors duration-200 hover:border-saffron hover:text-saffron"
          >
            {hero.secondaryCta.label}
          </a>
        </div>

        <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-2 lg:mt-[37px]">
          {hero.stats.map((s) => (
            <li key={s.label} className="text-[15px] text-ink-muted">
              <strong className="text-[20px] font-bold text-ink">{s.value}</strong> {s.label}
            </li>
          ))}
        </ul>
      </div>

      <p className="pointer-events-none absolute bottom-[31px] left-1/2 hidden h-12 -translate-x-1/2 items-center gap-3 rounded-pill border border-line bg-sky/80 px-4 font-mono text-[13px] whitespace-nowrap text-ink md:flex">
        <span aria-hidden className="relative h-[26px] w-4 rounded-pill border-[1.5px] border-ink">
          <span className="absolute top-[5px] left-1/2 h-[5px] w-0.5 -translate-x-1/2 rounded-pill bg-saffron" />
        </span>
        {hero.scrollHint}
      </p>
    </section>
  );
};
