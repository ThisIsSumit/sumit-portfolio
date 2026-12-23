import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { GITHUB_URL, PROJECTS } from '../constants';
import type { Project } from '../types';
import { cn } from '../lib/utils';
import { EASE_OUT, reveal } from '../lib/motion';
import { useMediaQuery } from '../lib/useMediaQuery';
import { ProjectDetail } from './ProjectDetail';
import { Section, SectionTitle } from './ui/Section';

const indexOf = (p: Project) => String(PROJECTS.indexOf(p) + 1).padStart(2, '0');
const FEATURED = PROJECTS.filter((p) => p.featured);
const MORE = PROJECTS.filter((p) => !p.featured);

/** Cards show the first few technologies; the detail view lists them all. */
const techSummary = (p: Project, max = 4) =>
  p.tech.length > max
    ? `${p.tech.slice(0, max).join(' · ')} +${p.tech.length - max}`
    : p.tech.join(' · ');

/** Desktop rhythm: wide/narrow, then narrow/wide. */
const SPANS = ['md:col-span-7', 'md:col-span-5', 'md:col-span-5', 'md:col-span-7'];

/* ---------------------------------------------------------------- Featured card */

interface CardProps {
  project: Project;
  onOpen: (p: Project) => void;
  flagship?: boolean;
}

function FeaturedCard({ project, onOpen, flagship }: CardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      aria-haspopup="dialog"
      aria-label={`${project.title} — ${project.tagline}. Open details`}
      className="group block w-full text-left"
    >
      <motion.div
        layoutId={`project-media-${project.id}`}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        style={{ borderRadius: 6 }}
        className="relative h-52 overflow-hidden border border-white/10 bg-surface transition-colors duration-300 group-hover:border-white/25 md:h-[clamp(15rem,24vw,21rem)]"
      >
        <img
          src={project.image}
          alt=""
          width={960}
          height={536}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-left transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />
        {flagship && (
          <span className="absolute right-3 top-3 rounded-sm bg-background/85 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-primary backdrop-blur">
            Flagship
          </span>
        )}
        {/* Metadata reveal on hover (desktop). The same data lives in the detail view. */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 hidden translate-y-2 gap-6 bg-gradient-to-t from-background/95 via-background/70 to-transparent px-5 pb-4 pt-10 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 md:flex"
        >
          {project.highlights.map((h) => (
            <span key={h.label} className="font-mono text-xs text-text-muted">
              <span className="text-sm text-primary">{h.value}</span> {h.label}
            </span>
          ))}
        </div>
      </motion.div>

      <div className="mt-5 flex items-start justify-between gap-5">
        <div className="min-w-0">
          <p className="font-mono text-xs text-text-muted">
            {indexOf(project)} — {project.type}
          </p>
          <h3 className="mt-2 text-h3 font-normal text-text-main transition-colors duration-300 group-hover:text-primary">
            {project.title}
          </h3>
          <p className="mt-1 text-[15px] text-text-muted">{project.tagline}</p>
          <p className="mt-3 font-mono text-xs text-text-muted/80">{techSummary(project)}</p>
        </div>
        <span
          aria-hidden
          className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-text-muted transition-all duration-300 group-hover:border-primary/60 group-hover:text-primary"
        >
          <ArrowRight
            size={18}
            className="transition-transform duration-300 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </button>
  );
}

/* ---------------------------------------------------------------- Desktop grid */

function FeaturedGrid({ onOpen }: { onOpen: (p: Project) => void }) {
  return (
    <ul className="grid grid-cols-12 gap-x-8 gap-y-16 lg:gap-x-10">
      {FEATURED.map((project, i) => (
        <motion.li
          key={project.id}
          {...reveal((i % 2) * 0.1, { y: 24 })}
          className={cn('col-span-12', SPANS[i % SPANS.length], i % 2 === 1 && 'md:mt-16')}
        >
          <FeaturedCard project={project} onOpen={onOpen} flagship={project.type === 'Product'} />
        </motion.li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------------- Mobile carousel */

function FeaturedCarousel({ onOpen }: { onOpen: (p: Project) => void }) {
  const scroller = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  const onScroll = () => {
    const el = scroller.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    const step = first.offsetWidth + 16; // card width + gap-4
    setActive(Math.min(FEATURED.length - 1, Math.round(el.scrollLeft / step)));
  };

  const goTo = (i: number) => {
    const el = scroller.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft - 20, behavior: 'smooth' });
  };

  return (
    <motion.div {...reveal()}>
      <ul
        ref={scroller}
        onScroll={onScroll}
        aria-label="Featured projects"
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:scroll-px-8 sm:px-8"
      >
        {FEATURED.map((project) => (
          <li key={project.id} className="w-[86%] shrink-0 snap-start sm:w-[62%]">
            <FeaturedCard project={project} onOpen={onOpen} flagship={project.type === 'Product'} />
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between">
        <p className="font-mono text-xs text-text-muted" aria-live="polite">
          <span className="text-text-main">{String(active + 1).padStart(2, '0')}</span> /{' '}
          {String(FEATURED.length).padStart(2, '0')}
        </p>
        <div className="flex">
          {FEATURED.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show ${p.title}`}
              aria-current={i === active ? 'true' : undefined}
              className="flex h-11 w-8 items-center justify-center"
            >
              <span
                className={cn(
                  'h-0.5 rounded-full transition-all duration-300',
                  i === active ? 'w-6 bg-primary' : 'w-3 bg-white/25',
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- Compact rows */

function ProjectRow({ project, onOpen }: { project: Project; onOpen: (p: Project) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      aria-haspopup="dialog"
      aria-label={`${project.title} — ${project.tagline}. Open details`}
      className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-white/10 py-5 text-left transition-colors md:grid-cols-[3rem_6rem_1fr_1fr_auto] md:gap-6 md:hover:bg-white/[0.02]"
    >
      <span className="hidden font-mono text-xs text-text-muted md:block">{indexOf(project)}</span>
      <motion.div
        layoutId={`project-media-${project.id}`}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        style={{ borderRadius: 4 }}
        className="h-12 w-16 overflow-hidden border border-white/10 md:h-14 md:w-24"
      >
        <img
          src={project.image}
          alt=""
          width={160}
          height={90}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-left transition-transform duration-500 group-hover:scale-105"
        />
      </motion.div>
      <span className="min-w-0">
        <span className="block text-lg text-text-main transition-colors group-hover:text-primary">
          {project.title}
        </span>
        <span className="block truncate text-sm text-text-muted">{project.tagline}</span>
        <span className="mt-1 block truncate font-mono text-[11px] text-text-muted/80 md:hidden">
          {techSummary(project)}
        </span>
      </span>
      <span className="hidden font-mono text-xs text-text-muted/80 md:block">
        {techSummary(project)}
      </span>
      <ArrowRight
        aria-hidden
        size={18}
        className="text-text-muted transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
      />
    </button>
  );
}

/* ---------------------------------------------------------------- Section */

export const Projects = () => {
  const [selected, setSelected] = useState<Project | null>(null);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const close = useCallback(() => setSelected(null), []);

  return (
    <Section id="more-work" index="02" label="Selected Work">
      <SectionTitle
        title="Things I've built"
        intro="From AI document intelligence to offline-first tools for rural classrooms — tap any project for the details."
      />

      {isDesktop ? (
        <FeaturedGrid onOpen={setSelected} />
      ) : (
        <FeaturedCarousel onOpen={setSelected} />
      )}

      <div className="mt-20 md:mt-28">
        <motion.h3
          {...reveal()}
          className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-text-muted"
        >
          More projects
        </motion.h3>
        <ul className="border-t border-white/10">
          {MORE.map((project, i) => (
            <motion.li key={project.id} {...reveal(i * 0.06)}>
              <ProjectRow project={project} onOpen={setSelected} />
            </motion.li>
          ))}
        </ul>
        <motion.a
          {...reveal(0.1)}
          href={`${GITHUB_URL}?tab=repositories`}
          target="_blank"
          rel="noreferrer"
          className="group mt-8 inline-flex h-11 items-center gap-2 text-sm text-text-main"
        >
          <span className="underline decoration-white/25 underline-offset-4 transition-colors group-hover:decoration-primary">
            Everything else on GitHub
          </span>
          <ArrowUpRight
            aria-hidden
            size={16}
            className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </motion.a>
      </div>

      <AnimatePresence>
        {selected && (
          <ProjectDetail
            key={selected.id}
            project={selected}
            index={indexOf(selected)}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </Section>
  );
};
