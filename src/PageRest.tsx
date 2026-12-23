import { useEffect, useState } from 'react';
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
import { Projects } from './components/Projects';
import { ProjectStops } from './components/stops/ProjectStops';
import { ExperienceTowns } from './components/experience/ExperienceTowns';
import { SkillsSection } from './components/skills/SkillsSection';
import { Education } from './components/Education';
import { DepotContact, DepotFooter } from './components/contact/DepotContact';

/*
 * Everything below the hero, loaded as its own chunk (with motion) so the hero can render
 * first. App mounts these right away; React renders them in the background.
 */

/** The sections after the hero, inside <main>. */
export function PageSections() {
  // A deep link (#work, #contact…) was opened before these sections existed: scroll to it now.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    // reducedMotion="user" disables transform/layout animation for visitors who ask for less motion.
    <MotionConfig reducedMotion="user">
      <About />
      <ProjectStops />
      {/* TODO(content): the earlier project grid, kept so no project is lost; trim or remove later. */}
      <Projects />
      <ExperienceTowns />
      <SkillsSection />
      <Education />
      <DepotContact />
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
    const covered = ['work', 'experience', 'contact'].some((id) => {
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
