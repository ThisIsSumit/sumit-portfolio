import { useEffect, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { About } from './components/About';
import { ExperienceTowns } from './components/experience/ExperienceTowns';
import { SkillsSection } from './components/skills/SkillsSection';
import { Education } from './components/Education';
import { DepotContact, DepotFooter } from './components/contact/DepotContact';

// The project stops, rendered by App inside #route (with the hero).
export { RouteStage, RouteStops } from './components/stops/RouteStage';

/*
 * Everything below the hero, loaded as its own chunk (with motion) so the hero can render
 * first. App mounts these right away; React renders them in the background.
 */

/**
 * Phones and tablets: a section off screen skips layout and paint until it nears the viewport
 * (content-visibility, .deferred-section in index.css), so mounting them all after first paint
 * doesn't block the main thread.
 */
function Deferred({ children }: { children: ReactNode }) {
  return <div className="deferred-section">{children}</div>;
}

/**
 * A smooth jump to an in-page link aims at where the target is when it starts, which is wrong
 * while sections above it are still unrendered placeholders. So on the first click of an
 * in-page link every section renders for real, before the browser starts scrolling.
 */
function useRenderAllOnJump() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href*="#"]');
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.pathname !== window.location.pathname) return;
      document.documentElement.dataset.renderAll = '';
      document.removeEventListener('click', onClick, true);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
}

/** The sections after the hero, inside <main>. */
export function PageSections() {
  useRenderAllOnJump();
  // A deep link (#work, #contact…) was opened before these sections existed: scroll to it now.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    // reducedMotion="user" disables transform/layout animation for visitors who ask for less motion.
    <MotionConfig reducedMotion="user">
      {/* The project stops play inside #route with the hero (App, RouteStage). */}
      <Deferred>
        <ExperienceTowns />
      </Deferred>
      <Deferred>
        <About />
      </Deferred>
      <Deferred>
        <SkillsSection />
      </Deferred>
      <Deferred>
        <Education />
      </Deferred>
      <Deferred>
        <DepotContact />
      </Deferred>
    </MotionConfig>
  );
}

/** The footer pill, the scroll progress bar and the scroll-to-top button. */
export function PageEnd() {
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const [showScrollTop, setShowScrollTop] = useState(false);

  useMotionValueEvent(scrollY, 'change', (y) => {
    // Hidden on the project stops, the experience towns and the depot, whose designs use that corner.
    // #route holds the hero and the stops (#work is only an anchor inside it).
    const covered = ['route', 'experience', 'contact'].some((id) => {
      const r = document.getElementById(id)?.getBoundingClientRect();
      return !!r && r.top < window.innerHeight && r.bottom > 0;
    });
    setShowScrollTop(y > 900 && !covered);
  });

  return (
    <MotionConfig reducedMotion="user">
      <DepotFooter />

      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-primary"
        style={{ scaleX }}
      />

      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            aria-label="Scroll to top"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={() => window.scrollTo({ top: 0 })}
            className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-surface/90 text-text-muted backdrop-blur transition-colors hover:border-primary/40 hover:text-primary md:bottom-8 md:right-8"
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
