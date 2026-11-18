import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import type { Project } from '../types';
import { EASE_OUT } from '../lib/motion';

interface ProjectDetailProps {
  project: Project;
  index: string;
  onClose: () => void;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Expanded project view. The image shares a layoutId with the card that opened it,
 * so it grows out of the card instead of the page cutting to a new screen.
 */
export function ProjectDetail({ project, index, onClose }: ProjectDetailProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      // Keep keyboard focus inside the dialog.
      if (e.key === 'Tab' && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const titleId = `project-${project.id}-title`;

  return (
    <>
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm"
      />

      <div className="pointer-events-none fixed inset-0 z-[81] flex items-end justify-center md:items-center md:p-8">
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-auto relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-xl border border-white/10 bg-surface shadow-2xl md:max-h-[88svh] md:max-w-4xl md:rounded-xl"
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-background/80 text-text-main backdrop-blur transition-colors hover:text-primary"
          >
            <X size={18} />
          </button>

          <div className="overflow-y-auto overscroll-contain">
            <motion.div
              layoutId={`project-media-${project.id}`}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              style={{ borderRadius: 0 }}
              className="relative aspect-[16/9] overflow-hidden bg-background"
            >
              <img
                src={project.image}
                alt={`${project.title} preview`}
                width={960}
                height={536}
                className="h-full w-full object-cover"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15, ease: EASE_OUT }}
              className="px-5 pb-8 pt-6 sm:px-8 md:px-10 md:pb-10 md:pt-8"
            >
              <p className="font-mono text-xs text-text-muted">
                <span className="text-primary">{index}</span> — {project.type}
              </p>
              <h2 id={titleId} className="mt-2 text-h2 font-light text-text-main">
                {project.title}
              </h2>
              <p className="mt-2 text-lead text-text-muted">{project.tagline}</p>

              {/* Key metrics */}
              <dl className="mt-8 grid grid-cols-2 border-y border-white/10 sm:grid-cols-3">
                {project.highlights.map((h, i) => (
                  <div
                    key={h.label}
                    className={`border-white/10 py-5 ${i % 2 === 1 ? 'border-l pl-5' : 'pr-5'} sm:border-l sm:pl-5 sm:pr-0 sm:first:border-l-0 sm:first:pl-0`}
                  >
                    <dt className="sr-only">{h.label}</dt>
                    <dd className="text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] font-light leading-none tracking-tight text-primary">
                      {h.value}
                    </dd>
                    <dd className="mt-2 font-mono text-xs text-text-muted">{h.label}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 grid gap-8 md:grid-cols-[1fr_13rem] md:gap-12">
                <div>
                  <h3 className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-text-muted">
                    Overview
                  </h3>
                  <p className="text-[15px] leading-relaxed text-text-main/90">
                    {project.description}
                  </p>
                </div>
                <div>
                  <h3 className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-text-muted">
                    Stack
                  </h3>
                  <ul className="space-y-1.5 text-[15px] text-text-main/90">
                    {project.tech.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap gap-3">
                {project.links.map(({ label, url, icon: Icon }, i) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className={
                      i === 0
                        ? 'group inline-flex h-12 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-background transition-colors hover:bg-primary-hover'
                        : 'group inline-flex h-12 items-center gap-2 rounded-md border border-white/15 px-5 text-sm font-semibold text-text-main transition-colors hover:border-primary/50 hover:text-primary'
                    }
                  >
                    <Icon aria-hidden size={16} />
                    {label}
                    <ArrowUpRight
                      aria-hidden
                      size={14}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
