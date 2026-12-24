import { motion, useReducedMotion, type Variants } from 'motion/react';
import type { MouseEvent } from 'react';
import { route, routeProjects, type ContentLink, type RouteProject } from '../../content';
import { EASE_OUT } from '../../lib/motion';
import { cn } from '../../lib/utils';
import { DemoVideo } from './DemoVideo';

const TOTAL = String(routeProjects.length).padStart(2, '0');

/**
 * Card entrance: each block (label, title, video, chips, bullets, buttons) rises 24 px in turn,
 * 80 ms apart. Reduced motion: shown at once, no movement.
 */
const card: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
/** On the route stage the card itself slides in from the right as its blocks rise. */
const stageCard: Variants = {
  hidden: { opacity: 0, x: 40 },
  shown: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, ease: EASE_OUT, staggerChildren: 0.08, delayChildren: 0.05 },
  },
};
/** On the route stage the outgoing card fades out to the left. */
const leave = { opacity: 0, x: -40, transition: { duration: 0.35, ease: EASE_OUT } };
const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};
const still: Variants = { hidden: { opacity: 1 }, shown: { opacity: 1 } };

const LINK_STYLE: Record<ContentLink['kind'], string> = {
  live: 'h-12 rounded-pill bg-saffron px-[22px] font-bold text-ink-on-accent hover:bg-saffron-soft',
  github:
    'h-12 rounded-pill border-[1.5px] border-line-strong bg-surface-ghost px-[21px] font-semibold text-ink hover:border-ink-muted',
  'case-study': 'h-12 px-3 font-semibold text-saffron hover:text-saffron-soft',
  video:
    'h-12 rounded-pill border-[1.5px] border-line-strong px-[21px] font-semibold text-ink hover:border-ink-muted',
  external:
    'h-12 rounded-pill border-[1.5px] border-line-strong px-[21px] font-semibold text-ink hover:border-ink-muted',
};

/**
 * A project card. In the page flow (phones) it reveals when scrolled into view; on the route
 * stage (`stage`) it animates in when mounted and out when the next stop replaces it.
 */
export function StopCard({
  project,
  stage = false,
  className,
}: {
  project: RouteProject;
  stage?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const item = reduced ? still : rise;
  const label = [`${route.stopLabel} ${project.stop} / ${TOTAL}`, project.category]
    .filter(Boolean)
    .join(' · ');
  // Hide any button whose link is still empty.
  const links = project.links.filter((l) => l.href.trim() !== '');
  const titleId = `stop-${project.slug}-title`;

  return (
    <motion.article
      aria-labelledby={titleId}
      variants={stage && !reduced ? stageCard : card}
      initial="hidden"
      {...(stage
        ? { animate: 'shown', exit: reduced ? { opacity: 0 } : leave }
        : { whileInView: 'shown', viewport: { once: true, amount: 0.25 } })}
      className={cn(
        'relative w-full rounded-2xl border border-line bg-surface/95 px-5 pt-[29px] pb-[30px] shadow-[0_30px_80px_-40px_rgb(0_0_0/0.6)] backdrop-blur-sm sm:px-7 lg:w-[557px]',
        className,
      )}
    >
      <motion.div variants={item} className="flex items-start justify-between gap-4">
        <p className="pt-[3px] font-mono text-eyebrow leading-5 tracking-normal text-saffron uppercase">
          {label}
        </p>
        {project.badge && (
          <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-pill bg-mint-deep px-2.5 text-[13px] font-semibold text-mint">
            <span aria-hidden className="size-2 rounded-full bg-mint" />
            {project.badge}
          </span>
        )}
      </motion.div>

      <motion.h3
        id={titleId}
        variants={item}
        className="mt-[18px] font-display text-[clamp(2.5rem,1.6rem+3.6vw,3.5rem)] leading-[1.05] font-extrabold tracking-[-0.035em] text-ink"
      >
        {project.title}
      </motion.h3>

      {project.oneLiner && (
        <motion.p variants={item} className="mt-3 text-[17px] leading-[1.5] text-ink-soft">
          {project.oneLiner}
        </motion.p>
      )}

      <motion.div variants={item} className="mt-[18px]">
        <DemoVideo project={project} />
      </motion.div>

      {project.tech.length > 0 && (
        <motion.ul
          variants={item}
          aria-label={route.techLabel}
          className="mt-[19px] flex flex-wrap gap-2.5"
        >
          {project.tech.map((t) => (
            <li
              key={t}
              className="flex h-[29px] items-center rounded-xs border border-line px-3 font-mono text-[13px] text-ink-soft"
            >
              {t}
            </li>
          ))}
        </motion.ul>
      )}

      {project.highlights.length > 0 && (
        <motion.ul
          variants={item}
          aria-label={route.highlightsLabel}
          className="mt-5 space-y-[11px]"
        >
          {project.highlights.map((h) => (
            <li key={h.lead} className="flex gap-3 text-base leading-[1.42] text-ink-soft">
              <span aria-hidden className="mt-[7px] size-2 shrink-0 rotate-45 bg-saffron" />
              <span>
                <strong className="font-bold text-ink">{h.lead}</strong> {h.text}
              </span>
            </li>
          ))}
        </motion.ul>
      )}

      {links.length > 0 && (
        <motion.ul
          variants={item}
          aria-label={route.linksLabel(project.title)}
          className="mt-[29px] flex flex-wrap items-center gap-2.5"
        >
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'inline-flex items-center text-base transition-colors duration-200',
                  LINK_STYLE[l.kind],
                )}
              >
                {l.label}
                {l.kind === 'case-study' && <span aria-hidden>&nbsp;→</span>}
              </a>
            </li>
          ))}
        </motion.ul>
      )}
    </motion.article>
  );
}

/**
 * Previous / next stop. With `onSelect` (the route stage) the links glide to the stop's parked
 * point instead of jumping to its anchor.
 */
export function StopNav({
  index,
  onSelect,
}: {
  index: number;
  onSelect?: (index: number) => void;
}) {
  const prev = routeProjects[index - 1];
  const next = routeProjects[index + 1];
  const select = (i: number) =>
    onSelect
      ? (e: MouseEvent) => {
          e.preventDefault();
          onSelect(i);
        }
      : undefined;
  const pill =
    'inline-flex h-[49px] items-center rounded-pill border-[1.5px] border-line bg-sky/80 text-base font-semibold text-ink backdrop-blur-sm transition-colors duration-200 hover:border-saffron hover:text-saffron';
  return (
    <div className="flex items-center gap-3">
      {prev && (
        <a
          href={`#stop-${prev.slug}`}
          onClick={select(index - 1)}
          aria-label={`${route.prevLabel}: ${prev.title}`}
          className={cn(pill, 'w-[49px] justify-center text-lg')}
        >
          <span aria-hidden>←</span>
        </a>
      )}
      {next && (
        <a
          href={`#stop-${next.slug}`}
          onClick={select(index + 1)}
          className={cn(pill, 'px-[22px]')}
        >
          {route.nextLabel}: {next.title}&nbsp;<span aria-hidden>→</span>
        </a>
      )}
    </div>
  );
}

/**
 * One project stop in the page flow, used below lg (on large screens the stops play on the
 * route stage instead, see RouteStage). The stops hang off a simple vertical route: the road
 * line is drawn by ProjectStops, each stop adds its numbered pin.
 */
export function StopSection({ project, index }: { project: RouteProject; index: number }) {
  return (
    <section
      id={`stop-${project.slug}`}
      aria-labelledby={`stop-${project.slug}-title`}
      className="relative scroll-mt-0 py-8"
    >
      <div className="relative mx-auto flex max-w-[1440px] flex-col gap-6 px-[var(--gutter)] pl-[calc(var(--gutter)+52px)]">
        <span
          aria-hidden="true"
          className="absolute top-7 left-[var(--gutter)] grid size-[34px] place-items-center rounded-lg border-2 border-saffron bg-sky font-mono text-[15px] text-saffron"
        >
          {project.stop}
        </span>
        <StopCard project={project} />
        <StopNav index={index} />
      </div>
    </section>
  );
}
