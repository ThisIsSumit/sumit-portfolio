import { useSyncExternalStore, type CSSProperties } from 'react';
import { a11y, hero, site } from '../content';
import { useMediaQuery } from '../lib/useMediaQuery';
import { cn } from '../lib/utils';
import { useSceneMode } from '../scene/sceneStore';
import { HillScene } from './hero/HillScene';
import { MobileHillScene, MobileStars } from './hero/MobileHillScene';

/**
 * The hero text is laid out in the design's 1440×900 frame, while the scene behind it
 * scales with the viewport: with its height, or with its width on narrower screens (the 3D
 * camera widens its view to keep the route in frame). On screens smaller than the frame the
 * text is zoomed by the same factor, so it keeps its place above the road and the stop pins.
 */
const DESIGN = { width: 1440, height: 900 } as const;
function heroZoom() {
  const { innerWidth: w, innerHeight: h } = window;
  if (w < 1024) return 1;
  return Math.min(1, Math.max(0.7, Math.min(h / DESIGN.height, w / DESIGN.width)));
}
function subscribeResize(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

// min-h keeps the buttons at least 44px tall on screen after the hero zoom.
const PRIMARY_CTA =
  'inline-flex h-[var(--size-button)] min-h-[calc(44px/var(--hero-zoom,1))] items-center gap-3 rounded-pill bg-saffron px-[26px] text-base font-bold text-ink-on-accent transition-colors duration-200 hover:bg-saffron-soft';
const SECONDARY_CTA =
  'inline-flex h-[var(--size-button)] min-h-[calc(44px/var(--hero-zoom,1))] items-center rounded-pill border-[1.5px] border-line-strong bg-surface-ghost px-6 text-base font-semibold text-ink transition-colors duration-200 hover:border-saffron hover:text-saffron';

/**
 * Hill-route hero: 2D text over the scene. Layout measured from design/Hero · the hill route.png
 * (1440×900); on phones from design/Mobile hero.png (390×844), where the hills sit under the text.
 */
export const Hero = () => {
  // The SVG scene shows while the 3D canvas loads, and permanently on fallback devices.
  const show3d = useSceneMode() === '3d';
  const zoom = useSyncExternalStore(subscribeResize, heroZoom, () => 1);
  // Render only the scene for this screen size (the desktop scene alone is ~600 SVG nodes).
  const phone = !useMediaQuery('(min-width: 768px)');
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden lg:h-svh lg:min-h-[630px]"
    >
      {phone ? (
        <MobileStars className="absolute inset-x-0 top-0 -z-10 h-[520px] w-full" />
      ) : (
        <HillScene
          className={cn(
            'absolute inset-0 -z-10 h-full w-full transition-[opacity,visibility] duration-700',
            show3d && 'invisible opacity-0',
          )}
        />
      )}

      <div
        className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] pt-28 md:pb-40 lg:pt-[171px]"
        style={zoom === 1 ? undefined : ({ zoom, '--hero-zoom': zoom } as CSSProperties)}
      >
        <p className="font-mono text-mono leading-5 text-mint">{hero.label}</p>

        <h1
          id="hero-title"
          className="mt-4 font-display text-hero font-extrabold text-ink md:mt-6 lg:mt-[22px]"
        >
          {hero.headline.lines.map((line, i) => (
            <span key={line} className="block">
              {line}
              {i === hero.headline.lines.length - 1 && (
                <>
                  {' '}
                  <span className="text-saffron">{hero.headline.accent}</span>
                </>
              )}
            </span>
          ))}
        </h1>

        <p className="mt-4 max-w-[580px] text-lead text-ink-soft max-md:text-[17px] max-md:leading-6 md:mt-6 lg:mt-[23px]">
          {hero.sub}
        </p>

        {/* Phones get the mobile design's buttons ("See my work", "Résumé"). */}
        <div className="mt-[18px] flex flex-wrap items-center gap-2.5 md:hidden">
          <a href={hero.mobile.primaryCta.href} className={cn(PRIMARY_CTA, 'gap-2 px-5')}>
            {hero.mobile.primaryCta.label}
            <span aria-hidden>{hero.mobile.primaryCta.icon}</span>
          </a>
          <a href={site.resumeUrl} download={site.resumeFileName} className={SECONDARY_CTA}>
            {hero.mobile.secondaryCta.label}
          </a>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3 max-md:hidden lg:mt-[29px]">
          <a href={hero.primaryCta.href} className={PRIMARY_CTA}>
            {hero.primaryCta.label}
            <span aria-hidden>{hero.primaryCta.icon}</span>
          </a>
          <a
            href={hero.secondaryCta.href}
            target="_blank"
            rel="noreferrer"
            className={SECONDARY_CTA}
          >
            {hero.secondaryCta.label}
          </a>
        </div>

        {/* The mobile design has no stats row. */}
        <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-2 max-md:hidden lg:mt-[37px]">
          {hero.stats.map((s) => (
            <li key={s.label} className="text-[15px] text-ink-muted">
              <strong className="text-[20px] font-bold text-ink">{s.value}</strong> {s.label}
            </li>
          ))}
        </ul>
      </div>

      {phone && (
        <MobileHillScene
          label={a11y.sceneLabel}
          className="-mb-px block min-h-[300px] w-full flex-[1_1_0]"
        />
      )}

      <p className="pointer-events-none absolute bottom-[31px] left-1/2 hidden h-12 -translate-x-1/2 items-center gap-3 rounded-pill border border-line bg-sky/80 px-4 font-mono text-[13px] whitespace-nowrap text-ink md:flex">
        <span aria-hidden className="relative h-[26px] w-4 rounded-pill border-[1.5px] border-ink">
          <span className="absolute top-[5px] left-1/2 h-[5px] w-0.5 -translate-x-1/2 rounded-pill bg-saffron" />
        </span>
        {hero.scrollHint}
      </p>
    </section>
  );
};
