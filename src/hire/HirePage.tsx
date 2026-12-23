import { a11y } from '../content';
import { Booking, HireFooter } from '../components/hire/Booking';
import { CaseStudies } from '../components/hire/CaseStudies';
import { Faq, WhyMe } from '../components/hire/Faq';
import { HireHero } from '../components/hire/HireHero';
import { HireNav } from '../components/hire/HireNav';
import { Island } from '../components/hire/Island';
import { Stars } from '../components/hire/HireScenery';
import { Process } from '../components/hire/Process';
import { Services, TechStrip } from '../components/hire/Services';

/**
 * /hire: the freelance page for clients (design/Hire me · for freelance clients.png).
 * Its own entry (hire/index.html) and bundle: no Three.js, GSAP or motion, static scenery only.
 */
export function HirePage() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[90] rounded-pill bg-saffron px-5 font-semibold text-ink-on-accent focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:inline-flex focus:h-11 focus:items-center"
      >
        {a11y.skipToContent}
      </a>
      <div className="relative isolate">
        <Stars className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[980px] w-full" />
        <HireNav />
        <main id="main">
          <HireHero />
          <TechStrip />
          <Services />
          <Island name="case-studies">
            <CaseStudies />
          </Island>
          <Island name="process">
            <Process />
          </Island>
          <WhyMe />
          <Island name="faq">
            <Faq />
          </Island>
          <Booking />
        </main>
      </div>
      <HireFooter />
    </>
  );
}
