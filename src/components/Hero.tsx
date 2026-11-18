import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Github } from 'lucide-react';
import resumePdf from '../assets/resume.pdf';
import portrait from '../assets/me.webp';
import { GITHUB_URL, HERO_STATS } from '../constants';
import { EASE_OUT } from '../lib/motion';
import { CountUp } from './ui/CountUp';

/** Entrance sequence: label → name → headline → copy → CTAs → metadata. Fast, ~0.8s total. */
const step = (i: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: 0.05 + i * 0.07, ease: EASE_OUT },
});

export const Hero = () => {
  return (
    <section
      id="hero"
      className="relative px-5 pb-16 pt-24 sm:px-8 sm:pt-28 md:px-12 lg:flex lg:min-h-svh lg:items-center lg:pb-20 lg:pt-32"
    >
      <div className="mx-auto grid w-full max-w-6xl items-end gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-8">
          {/* Status label (+ compact avatar on small screens) */}
          <motion.div {...step(0)} className="mb-7 flex items-center gap-3 lg:mb-10">
            <img
              src={portrait}
              alt=""
              width={44}
              height={44}
              className="h-11 w-11 rounded-full object-cover grayscale lg:hidden"
            />
            <p className="inline-flex items-center gap-2 font-mono text-xs text-text-muted">
              <span aria-hidden className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              Software Engineer · NIT Hamirpur
            </p>
          </motion.div>

          <h1>
            <motion.span
              {...step(1)}
              className="mb-4 block text-sm font-semibold uppercase tracking-[0.32em] text-text-main sm:mb-5"
            >
              Sumit Kumar
            </motion.span>
            <motion.span
              {...step(2)}
              className="block max-w-[15ch] text-display font-light text-text-main"
            >
              I build mobile apps &amp; backend systems that{' '}
              <span className="font-signature font-normal text-primary">scale.</span>
            </motion.span>
          </h1>

          <motion.p {...step(3)} className="mt-6 max-w-xl text-lead text-text-muted sm:mt-8">
            Mobile-first engineer working across <span className="text-text-main">Flutter</span>,{' '}
            <span className="text-text-main">Spring Boot</span> and{' '}
            <span className="text-text-main">Node.js</span> — real-time apps, production APIs and
            AI-powered products.
          </motion.p>

          {/* CTAs */}
          <motion.div
            {...step(4)}
            className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-4"
          >
            <a
              href="#work"
              className="group inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-4 sm:px-6 text-sm font-semibold text-background transition-colors hover:bg-primary-hover"
            >
              View work
              <ArrowDown
                aria-hidden
                size={16}
                className="transition-transform duration-300 group-hover:translate-y-0.5"
              />
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-white/15 px-4 sm:px-6 text-sm font-semibold text-text-main transition-colors hover:border-primary/50 hover:text-primary"
            >
              <Github aria-hidden size={16} />
              GitHub
            </a>
            <a
              href={resumePdf}
              target="_blank"
              rel="noreferrer"
              className="col-span-2 inline-flex h-11 items-center justify-center gap-1 text-sm text-text-muted underline decoration-white/20 underline-offset-4 transition-colors hover:text-text-main hover:decoration-primary sm:col-span-1 sm:px-2"
            >
              Read résumé <ArrowUpRight aria-hidden size={14} />
            </a>
          </motion.div>

          {/* Secondary metadata */}
          <motion.dl
            {...step(5)}
            className="mt-12 grid grid-cols-3 border-t border-white/10 pt-6 sm:mt-16 lg:max-w-2xl"
          >
            {HERO_STATS.map((stat, i) => (
              <div
                key={stat.label}
                className={i > 0 ? 'border-l border-white/10 pl-3 sm:pl-6' : 'pr-3'}
              >
                <dt className="sr-only">{stat.label}</dt>
                <dd className="text-[clamp(1.25rem,0.85rem+2vw,2.25rem)] font-light leading-none tracking-tight text-text-main">
                  <CountUp {...stat} />
                </dd>
                <dd
                  aria-hidden
                  className="mt-2 text-[11px] leading-snug sm:font-mono text-text-muted"
                >
                  {stat.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Portrait — desktop only; mobile shows the compact avatar above */}
        <motion.figure
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: EASE_OUT }}
          className="relative hidden lg:col-span-4 lg:block"
        >
          <div
            aria-hidden
            className="absolute -right-3 -top-3 h-full w-full rounded-md border border-primary/25"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-surface">
            <img
              src={portrait}
              alt="Portrait of Sumit Kumar"
              width={900}
              height={900}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover grayscale transition-[filter] duration-700 hover:grayscale-0"
            />
          </div>
          <figcaption className="mt-3 flex justify-between font-mono text-[11px] text-text-muted">
            <span>Fig. 01</span>
            <span>Sumit Kumar</span>
          </figcaption>
        </motion.figure>
      </div>
    </section>
  );
};
