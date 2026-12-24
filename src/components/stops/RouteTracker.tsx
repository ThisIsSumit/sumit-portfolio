import { motion } from 'motion/react';
import type { MouseEvent } from 'react';
import { route, routeProjects } from '../../content';
import { cn } from '../../lib/utils';

/**
 * "The route" panel: every stop, the current one with a saffron dot that slides between
 * rows (layoutId). Each row links to its stop; with `onSelect` it glides there instead.
 */
export function RouteTracker({
  current,
  onSelect,
}: {
  current: number;
  onSelect?: (index: number) => void;
}) {
  return (
    <nav
      aria-label={route.panelTitle}
      className="w-[186px] rounded-xl border border-line bg-sky/70 pt-[19px] pr-3 pb-[17px] pl-[21px] backdrop-blur-sm"
    >
      <p className="font-mono text-eyebrow leading-5 tracking-[0.08em] text-mint uppercase">
        {route.panelTitle}
      </p>
      <ol className="mt-[13px] space-y-[13px]">
        {routeProjects.map((p, i) => {
          const active = i === current;
          const select = onSelect
            ? (e: MouseEvent) => {
                e.preventDefault();
                onSelect(i);
              }
            : undefined;
          return (
            <li key={p.slug}>
              <a
                href={`#stop-${p.slug}`}
                onClick={select}
                aria-current={active ? 'step' : undefined}
                className="group touch-hit flex h-6 items-center text-[15px] leading-none"
              >
                <span aria-hidden className="relative flex w-2.5 items-center justify-center">
                  <span className="size-2.5 shrink-0 rounded-full bg-line-strong" />
                  {active && (
                    <motion.span
                      layoutId="route-dot"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute -inset-2 grid place-items-center rounded-full bg-saffron/20"
                    >
                      <span className="size-3.5 rounded-full bg-saffron" />
                    </motion.span>
                  )}
                </span>
                <span
                  className={cn(
                    'ml-3 font-mono',
                    active ? 'text-ink' : 'text-ink-muted group-hover:text-ink',
                  )}
                >
                  {p.stop}
                </span>
                <span
                  className={cn(
                    'ml-3 whitespace-nowrap transition-colors',
                    active ? 'font-semibold text-ink' : 'text-ink-soft group-hover:text-ink',
                  )}
                >
                  {p.title}
                  {active && <span className="sr-only">, {route.currentLabel}</span>}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
