import { type MouseEvent, useEffect, useRef, type CSSProperties } from 'react';
import { a11y, hero, site } from '../content';
import { useDesignZoom } from '../lib/useDesignZoom';
import { useMediaQuery } from '../lib/useMediaQuery';
import { cn } from '../lib/utils';
import { prefersReducedMotion } from '../scene/capabilities';
import { useSceneMode } from '../scene/sceneStore';
import { HERO_TEXT_END, goToStop, useRouteStore } from '../scroll/routeStore';
import { HillScene } from './hero/HillScene';
import { MobileHillScene, MobileStars } from './hero/MobileHillScene';

/*
 * The hero text is laid out in the design's 1440×900 frame, while the scene behind it scales
 * with the viewport (the 3D camera widens its view to keep the route in frame). On screens
 * smaller than the frame the text is zoomed by the same factor (useDesignZoom), so it keeps its
 * place above the road and the stop pins.
 */

/** Share of the route's scroll over which the hero hands over to the drive (src/scroll). */
const HANDOFF = { text: HERO_TEXT_END, hint: 0.03, scene: 0.15 } as const;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Large screens: the hero sits on the pinned #route stage. As the route progress leaves 0 the
 * scroll hint fades first, then the text fades out and rises 40 px (opacity only under reduced
 * motion); the 2D scenery (shown while 3D loads, or instead of it) fades with the drive.
 */
function useHeroHandOff(active: boolean) {
  const text = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const [t, h, sc] = [text.current, hint.current, scene.current];
    if (!active || !t || !h || !sc) return;
    const reduced = prefersReducedMotion();
    const apply = (p: number) => {
      const k = clamp01(p / HANDOFF.text);
      t.style.opacity = String(1 - k);
      t.style.transform = reduced || k === 0 ? '' : `translateY(${-40 * k}px)`;
      t.style.visibility = k >= 1 ? 'hidden' : '';
      h.style.opacity = String(1 - clamp01(p / HANDOFF.hint));
      sc.style.opacity = String(1 - clamp01(p / HANDOFF.scene));
    };
    apply(useRouteStore.getState().routeProgress);
    const stop = useRouteStore.subscribe((s) => apply(s.routeProgress));
    return () => {
      stop();
      for (const el of [t, h, sc]) {
        el.style.removeProperty('opacity');
        el.style.removeProperty('transform');
        el.style.removeProperty('visibility');
      }
    };
  }, [active]);
  return [text, hint, scene] as const;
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
  const zoom = useDesignZoom();
  // Render only the scene for this screen size (the desktop scene alone is ~600 SVG nodes).
  const phone = !useMediaQuery('(min-width: 768px)');
  const large = useMediaQuery('(min-width: 64rem)');
  const [textRef, hintRef, sceneRef] = useHeroHandOff(large);
  // "Start the route": on the scroll-driven route, glide to stop 01 (the link still works without JS).
  const startRoute = (e: MouseEvent) => {
    if (!large) return;
    e.preventDefault();
    goToStop(0);
  };
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden lg:h-svh lg:min-h-[630px]"
    >
      {phone ? (
        <MobileStars className="absolute inset-x-0 top-0 -z-10 h-[520px] w-full" />
      ) : (
        <div ref={sceneRef} className="absolute inset-0 -z-10">
          <HillScene
            className={cn(
              'h-full w-full transition-[opacity,visibility] duration-700',
              show3d && 'invisible opacity-0',
            )}
          />
        </div>
      )}

      <div
        ref={textRef}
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
          <a href={hero.primaryCta.href} onClick={startRoute} className={PRIMARY_CTA}>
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

      <p
        ref={hintRef}
        className="pointer-events-none absolute bottom-[31px] left-1/2 hidden h-12 -translate-x-1/2 items-center gap-3 rounded-pill border border-line bg-sky/80 px-4 font-mono text-[13px] whitespace-nowrap text-ink md:flex"
      >
        <span aria-hidden className="relative h-[26px] w-4 rounded-pill border-[1.5px] border-ink">
          <span className="absolute top-[5px] left-1/2 h-[5px] w-0.5 -translate-x-1/2 rounded-pill bg-saffron" />
        </span>
        {hero.scrollHint}
      </p>
    </section>
  );
};
