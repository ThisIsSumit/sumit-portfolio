import { useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { EXPERIENCES } from '../constants';
import type { Experience as ExperienceEntry } from '../types';
import { cn } from '../lib/utils';
import { EASE_OUT } from '../lib/motion';
import { useMediaQuery } from '../lib/useMediaQuery';
import { Section, SectionTitle } from './ui/Section';

const startYear = (period: string) => period.match(/\d{4}/)?.[0] ?? '';

interface ItemProps {
  exp: ExperienceEntry;
  index: number;
  isDesktop: boolean;
}

function ExperienceItem({ exp, index, isDesktop }: ItemProps) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const side = index % 2 === 0 ? 'left' : 'right';
  const year = startYear(exp.period);
  const isNewYear = index === 0 || startYear(EXPERIENCES[index - 1].period) !== year;

  return (
    <motion.li
      initial={{
        opacity: 0,
        x: isDesktop ? (side === 'left' ? -28 : 28) : 0,
        y: isDesktop ? 0 : 16,
      }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.6, ease: EASE_OUT }}
      className={cn(
        'relative pb-10 pl-8 last:pb-0 md:w-1/2 md:pb-12 md:pl-0',
        side === 'left' ? 'md:mr-auto md:pr-14 md:text-right' : 'md:ml-auto md:pl-14',
        // Interleave: each entry rises alongside the previous one on the opposite side.
        index > 0 && 'md:-mt-28',
      )}
    >
      {/* Mobile: year heading only when it changes */}
      {isNewYear && (
        <p aria-hidden className="mb-3 font-mono text-xs text-primary md:hidden">
          {year}
        </p>
      )}

      {/* Node on the rail */}
      <span
        aria-hidden
        className={cn(
          'absolute left-[3px] h-[9px] w-[9px] rounded-full border border-primary bg-background',
          isNewYear ? 'top-[34px] md:top-[5px]' : 'top-[5px]',
          side === 'left' ? 'md:left-auto md:right-[-4.5px]' : 'md:left-[-4.5px]',
        )}
      />
      {/* Desktop: year sits on the far side of the rail, level with the node */}
      <span
        aria-hidden
        className={cn(
          'absolute top-0 hidden font-mono text-xs md:block',
          isNewYear ? 'text-primary' : 'text-text-muted/50',
          side === 'left' ? 'left-full ml-6' : 'right-full mr-6',
        )}
      >
        {year}
      </span>

      <p className="font-mono text-xs text-text-muted">{exp.period}</p>
      <h3 className="mt-2 text-h3 font-normal text-text-main">{exp.company}</h3>
      <p className="mt-1 text-[15px] text-primary">{exp.role}</p>

      <ul
        aria-label="Impact"
        className={cn('mt-4 flex flex-wrap gap-x-5 gap-y-1.5', side === 'left' && 'md:justify-end')}
      >
        {exp.highlights.map((h) => (
          <li key={h.label} className="text-sm">
            <span className="font-medium text-text-main">{h.value}</span>{' '}
            <span className="text-text-muted">{h.label}</span>
          </li>
        ))}
      </ul>

      <p className="mt-3 font-mono text-xs text-text-muted/80">{exp.technologies.join(' · ')}</p>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={detailsId}
        className="group mt-2 inline-flex h-11 items-center gap-1.5 text-sm text-text-main"
      >
        <span className="underline decoration-white/25 underline-offset-4 transition-colors group-hover:decoration-primary">
          {open ? 'Hide details' : `View details (${exp.points.length})`}
        </span>
        <ChevronDown
          aria-hidden
          size={16}
          className={cn('transition-transform duration-300', open && 'rotate-180')}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={detailsId}
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <motion.ul
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } }}
              className="space-y-2.5 pb-2 pt-1 text-left text-[15px] leading-relaxed text-text-muted"
            >
              {exp.points.map((point) => (
                <motion.li
                  key={point}
                  variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className="flex gap-3"
                >
                  <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-primary/60" />
                  <span>{point}</span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export const Experience = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const railRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: railRef, offset: ['start 75%', 'end 60%'] });

  return (
    <Section id="experience" index="03" label="Experience">
      <SectionTitle
        title="Where I've worked"
        intro="Three engineering internships and two years leading a robotics society. Open any entry for the full story."
      />

      <div ref={railRef} className="relative">
        {/* Rail + scroll-linked progress */}
        <div
          aria-hidden
          className="absolute bottom-0 left-[7px] top-1 w-px bg-white/10 md:left-1/2"
        />
        <motion.div
          aria-hidden
          style={{ scaleY: scrollYProgress }}
          className="absolute bottom-0 left-[7px] top-1 w-px origin-top bg-primary/70 md:left-1/2"
        />

        <ol>
          {EXPERIENCES.map((exp, i) => (
            <ExperienceItem key={exp.id} exp={exp} index={i} isDesktop={isDesktop} />
          ))}
        </ol>
      </div>
    </Section>
  );
};
