import { route, routeProjects } from '../../content';
import { cn } from '../../lib/utils';

/** "The route" panel: all four stops, the current one in saffron. Each links to its stop. */
export function RouteTracker({ current }: { current: number }) {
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
          return (
            <li key={p.slug}>
              <a
                href={`#stop-${p.slug}`}
                aria-current={active ? 'step' : undefined}
                className="group touch-hit flex h-6 items-center text-[15px] leading-none"
              >
                <span aria-hidden className="relative flex w-2.5 justify-center">
                  {active && (
                    <span className="absolute top-1/2 left-1/2 size-[26px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-saffron/20" />
                  )}
                  <span
                    className={cn(
                      'relative shrink-0 rounded-full',
                      active ? 'size-3.5 bg-saffron' : 'size-2.5 bg-line-strong',
                    )}
                  />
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
