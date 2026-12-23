import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { BOOKING_HREF, IS_CALENDLY, trackAttrs } from './constants';

/** Every "Book a call" button: opens the booking link and records which button was used. */
export function BookCallLink({
  location,
  className,
  children,
}: {
  /** Reported with the click, e.g. "nav", "hero", "booking". */
  location: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={BOOKING_HREF}
      className={className}
      {...(IS_CALENDLY ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...trackAttrs('Book a call', { location })}
    >
      {children}
      {IS_CALENDLY && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('font-mono text-[14px] leading-5 text-saffron', className)}>{children}</p>
  );
}
