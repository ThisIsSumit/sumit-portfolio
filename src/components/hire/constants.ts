import { hire, site } from '../../content';

/* Shared constants for the /hire page components. */

/** The portfolio home (the /hire page lives one level below it). */
export const HOME = import.meta.env.BASE_URL;

/** Content column: 1200px wide at 1440 (design), side gutters below that. */
export const CONTAINER = 'mx-auto w-full max-w-[calc(1200px+2*var(--gutter))] px-[var(--gutter)]';

export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 rounded-[10px] bg-saffron font-bold text-ink-on-accent transition-colors duration-200 hover:bg-saffron-soft';
export const BTN_OUTLINE =
  'inline-flex items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-line-strong font-semibold text-ink transition-colors duration-200 hover:border-saffron hover:text-saffron';

/*
 * Where "Book a call" goes: the Calendly link once it is set (TODO in content.ts), until then an
 * email with a subject line, so the button is never dead.
 */
const calendly = hire.calendlyUrl.trim();
export const IS_CALENDLY = calendly !== '';
export const BOOKING_HREF =
  calendly ||
  (site.email ? `mailto:${site.email}?subject=${encodeURIComponent('Project call')}` : '#book');

export const H2 =
  'font-display text-[clamp(2.25rem,1.55rem+2.8vw,3.35rem)] leading-[1.08] font-extrabold tracking-[-0.035em] text-ink';

/**
 * Click tracking by attribute: src/hire/main.tsx listens for clicks on [data-track] and sends the
 * event, so links in the static (pre-rendered) part of the page are tracked without hydrating them.
 */
export function trackAttrs(event: string, props: Record<string, string> = {}) {
  return { 'data-track': event, 'data-track-props': JSON.stringify(props) };
}
