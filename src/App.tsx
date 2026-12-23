import { useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Projects } from './components/Projects';
import { ProjectStops } from './components/stops/ProjectStops';
import { ExperienceTowns } from './components/experience/ExperienceTowns';
import { SkillsSection } from './components/skills/SkillsSection';
import { Education } from './components/Education';
import { DepotContact, DepotFooter } from './components/contact/DepotContact';
import { BackgroundScene } from './scene/BackgroundScene';
import { useRouteScroll } from './scene/useRouteScroll';

export default function App() {
  useRouteScroll();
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
    // reducedMotion="user" disables transform/layout animation for visitors who ask for less motion.
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only z-[90] rounded-md bg-primary px-4 py-3 font-semibold text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-primary"
        style={{ scaleX }}
      />

      <BackgroundScene />
      <Navbar />

      <main id="main">
        <Hero />
        <About />
        <ProjectStops />
        {/* TODO(content): the earlier project grid, kept so no project is lost; trim or remove later. */}
        <Projects />
        <ExperienceTowns />
        <SkillsSection />
        <Education />
        <DepotContact />
      </main>

      <DepotFooter />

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
