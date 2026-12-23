import { useId, useState, type CSSProperties } from 'react';
import { skillCategories, skillsSection } from '../../content';
import { seededRandom } from '../../lib/random';
import { cn } from '../../lib/utils';
import { SkillOrbit } from './SkillOrbit';

/** Star field behind the section, in the design's 1440×900 frame. */
const STARS = (() => {
  const rng = seededRandom(41);
  return Array.from({ length: 120 }, (_, i) => ({
    x: rng.range(0, 1440),
    y: rng.range(0, 900),
    r: rng.next() < 0.85 ? rng.range(0.6, 1.1) : rng.range(1.2, 1.6),
    opacity: rng.range(0.3, 0.9),
    twinkle: i % 3 === 0,
    delay: rng.range(0, 5),
    duration: rng.range(2.8, 5.5),
  }));
})();

/**
 * Skills: category pills (real toggle buttons), a CSS 3D orbit of the category's skills
 * around a core showing its code, and beside it the list of every skill with where it was
 * used. Laid out in the design's 1440×900 frame from 1280px up; below that the orbit sits
 * (scaled down) between the pills and the list.
 */
export function SkillsSection() {
  const [activeId, setActiveId] = useState(skillCategories[0].id);
  const active = skillCategories.find((c) => c.id === activeId) ?? skillCategories[0];
  const listId = useId();

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="relative overflow-hidden pt-24 pb-24 xl:min-h-[900px] xl:pt-[165px]"
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            opacity={s.opacity}
            className={s.twinkle ? 'hill-twinkle fill-star' : 'fill-star'}
            style={
              s.twinkle
                ? { animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }
                : undefined
            }
          />
        ))}
      </svg>

      <div className="relative mx-auto grid w-full max-w-[1312px] px-[var(--gutter)] xl:grid-cols-[559px_1fr] xl:px-0">
        <header className="xl:col-start-1 xl:row-start-1">
          <p className="font-mono text-mono leading-5 text-mint">{skillsSection.label}</p>
          <h2
            id="skills-title"
            className="mt-[18px] font-display text-title leading-[1.1] font-extrabold tracking-[-0.035em] text-ink xl:text-[64px]"
          >
            {skillsSection.title}
          </h2>
          <p className="mt-[22px] text-lg leading-7 text-ink-soft xl:whitespace-nowrap">
            {skillsSection.intro}
          </p>

          <div
            role="group"
            aria-label={skillsSection.categoriesLabel}
            className="mt-[23px] flex flex-wrap gap-2.5"
          >
            {skillCategories.map((c) => {
              const pressed = c.id === active.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={pressed}
                  aria-controls={listId}
                  onClick={() => setActiveId(c.id)}
                  className={cn(
                    'touch-hit h-10 rounded-pill border px-[13px] text-base leading-none font-semibold transition-colors duration-200',
                    pressed
                      ? 'border-saffron bg-saffron text-ink-on-accent'
                      : 'border-line-strong text-ink hover:border-saffron/70 hover:text-saffron-soft',
                  )}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <p className="sr-only" aria-live="polite">
            {skillsSection.status(active.label, active.skills.length)}
          </p>
        </header>

        {/* Orbit: a 760×400 stage, ring centred at (380, 210); scaled to fit below 1280px. */}
        <div className="relative mt-2 h-[170px] sm:h-[270px] lg:h-[380px] xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:h-auto">
          <SkillOrbit
            category={active}
            className="absolute top-1/2 left-1/2 h-[400px] w-[760px] -translate-1/2 scale-[0.46] [--orbit-cy:210px] sm:scale-[0.72] lg:scale-100 xl:top-[76px] xl:left-[17px] xl:translate-0"
          />
        </div>

        <ul
          id={listId}
          aria-label={skillsSection.listLabel(active.label)}
          className="mt-8 flex flex-col gap-[11px] xl:col-start-1 xl:row-start-2 xl:mt-[23px]"
        >
          {active.skills.map((skill, i) => (
            <li
              key={`${active.id}:${skill.name}`}
              style={{ '--i': i } as CSSProperties}
              className="skill-row-in flex min-h-[45px] flex-wrap items-center justify-between gap-x-4 gap-y-0.5 rounded-lg border border-line bg-surface px-4 py-2"
            >
              <span className="text-base leading-6 font-semibold text-ink">{skill.name}</span>
              {skill.usedIn && (
                <span className="ml-auto text-right text-[15px] leading-5 text-ink-soft">
                  {skill.usedIn}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
