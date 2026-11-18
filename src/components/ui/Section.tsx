import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { reveal } from '../../lib/motion';

interface SectionProps {
  id: string;
  /** Editorial index shown on the section rule, e.g. "02" */
  index?: string;
  label?: string;
  children: ReactNode;
  className?: string;
}

/** Shared section frame: consistent gutters, max width and a numbered hairline rule. */
export function Section({ id, index, label, children, className }: SectionProps) {
  return (
    <section
      id={id}
      className={cn('relative px-5 py-[clamp(4rem,8vw,7rem)] sm:px-8 md:px-12', className)}
    >
      <div className="mx-auto w-full max-w-6xl">
        {label && (
          <motion.div
            {...reveal()}
            className="mb-10 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.18em] text-text-muted md:mb-14"
          >
            {index && <span className="text-primary">{index}</span>}
            <span>{label}</span>
            <span aria-hidden className="h-px flex-1 bg-white/10" />
          </motion.div>
        )}
        {children}
      </div>
    </section>
  );
}

interface SectionTitleProps {
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
}

export function SectionTitle({ title, intro, className }: SectionTitleProps) {
  return (
    <motion.header {...reveal(0.05)} className={cn('mb-12 max-w-3xl md:mb-16', className)}>
      <h2 className="text-h2 font-light text-text-main">{title}</h2>
      {intro && <p className="mt-4 max-w-xl text-base text-text-muted md:text-lg">{intro}</p>}
    </motion.header>
  );
}
