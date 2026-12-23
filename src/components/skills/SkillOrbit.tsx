import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import type { SkillCategory } from '../../content';
import { cn } from '../../lib/utils';
import './skills.css';

/** The design's orbit holds six chips (the first six of the category). */
const ORBIT_MAX = 6;
/** Angle of the first chip, so six chips land where the design puts them (React Native at the back). */
const START_ANGLE = -80;
/** How long the old chips take to fade out before the new set flies in. */
const LEAVE_MS = 260;

/** The spin needs a registered custom property; without it the chips simply stay still. */
const CAN_SPIN = typeof CSS !== 'undefined' && typeof CSS.registerProperty === 'function';

interface SkillOrbitProps {
  category: SkillCategory;
  className?: string;
}

/**
 * Decorative orbit for the selected category: its skills (the list beside it carries the
 * same names for assistive tech, so this is aria-hidden). Switching category fades the old
 * chips out, then the new set flies out from the core. The spin pauses off-screen and is
 * off under reduced motion.
 */
export function SkillOrbit({ category, className }: SkillOrbitProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(category);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    if (shown === category) return;
    const timer = window.setTimeout(() => setShown(category), reduced ? 0 : LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [category, shown, reduced]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const current = reduced ? category : shown;
  const leaving = current !== category;
  const skills = current.skills.slice(0, ORBIT_MAX);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn('skill-orbit pointer-events-none select-none', className)}
      data-spin={CAN_SPIN && !reduced ? '' : undefined}
      data-paused={onScreen ? undefined : ''}
      data-leaving={leaving ? '' : undefined}
    >
      <div className="skill-orbit__plane">
        <div className="skill-orbit__ring" />

        <div className="skill-orbit__core">
          <div className="absolute top-0 left-0 grid size-[150px] -translate-1/2 place-items-center rounded-full bg-saffron shadow-[0_0_48px_10px_rgb(242_159_46/0.32),0_0_120px_30px_rgb(242_159_46/0.12)]">
            <div className="grid size-[104px] place-items-center rounded-full bg-saffron-soft">
              <span
                key={current.id}
                className="skill-orbit__core-label font-display text-[40px] leading-none font-extrabold tracking-[-0.02em] text-ink-on-accent"
              >
                {current.core}
              </span>
            </div>
          </div>
        </div>

        {skills.map((skill, i) => (
          <div
            key={`${current.id}:${skill.name}`}
            className="skill-orbit__arm"
            style={
              {
                '--a': `${START_ANGLE + (i * 360) / skills.length}deg`,
                '--i': i,
              } as CSSProperties
            }
          >
            <div className="skill-orbit__fly">
              <div className="skill-orbit__face">
                <span className="skill-orbit__chip rounded-[10px] border-[1.5px] border-saffron bg-surface px-[15px] py-[9px] font-mono text-base leading-5 font-semibold text-ink">
                  {skill.name}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
