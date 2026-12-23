import { useEffect, useState } from 'react';
import face240 from '../../assets/me-face-240.webp';
import { hire, site } from '../../content';
import { track } from '../../lib/analytics';
import { Hills } from './HireScenery';
import { Island } from './Island';
import { BTN_OUTLINE, BTN_PRIMARY, CONTAINER, HOME } from './constants';
import { BookCallLink } from './shared';

const { booking } = hire;

/** Shows the address; a click copies it and confirms with "✓ Email copied" (announced). */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    track('Copy email', { location: 'booking' });
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // No clipboard access (old browser, insecure context): open the mail app instead.
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`${BTN_OUTLINE} h-[57px] min-w-[280px] border-line bg-surface px-6 text-[17px]`}
    >
      <span aria-live="polite">{copied ? booking.copied : email}</span>
      {!copied && <span className="sr-only"> ({booking.copyEmail(email)})</span>}
    </button>
  );
}

/** "Tell me what you're building.": the booking call to action, then the footer. */
export function Booking() {
  return (
    <section
      id="book"
      aria-labelledby="book-title"
      className={`${CONTAINER} flex flex-col items-center pt-[120px] text-center md:pt-[230px]`}
    >
      <span className="relative rounded-full bg-saffron/10 p-1.5">
        <img
          src={face240}
          alt={site.portrait.alt}
          width={104}
          height={104}
          loading="lazy"
          decoding="async"
          className="size-[104px] rounded-full border-[3px] border-saffron object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute right-[10px] bottom-[10px] size-6 rounded-full border-[3px] border-sky bg-mint"
        />
      </span>
      <p className="mt-[18px] font-mono text-[14px] text-saffron">{booking.label}</p>
      <h2
        id="book-title"
        className="mt-4 max-w-[620px] font-display text-[clamp(2.5rem,1.6rem+3.6vw,4rem)] leading-[1.04] font-extrabold tracking-[-0.04em] text-ink"
      >
        {booking.title}
      </h2>
      <p className="mt-6 max-w-[740px] text-lg leading-7 text-ink-soft">{booking.sub}</p>

      <div className="mt-[34px] flex flex-wrap justify-center gap-3.5">
        <BookCallLink location="booking" className={`${BTN_PRIMARY} h-[57px] px-7 text-lg`}>
          {booking.primaryCta}
        </BookCallLink>
        {site.email && (
          <Island name="copy-email">
            <CopyEmail email={site.email} />
          </Island>
        )}
      </div>
      <p className="mt-[22px] text-[15px] text-ink-muted">{booking.note}</p>
    </section>
  );
}

export function HireFooter() {
  return (
    <footer className="mt-[60px]">
      <Hills className="block h-[204px] w-full" />
      <p className={`${CONTAINER} pt-5 pb-[120px] text-center text-sm leading-6 text-ink-muted`}>
        {hire.footer.text} ·{' '}
        <a href={HOME} className="touch-hit text-saffron underline underline-offset-2">
          {hire.footer.portfolio}
        </a>{' '}
        ·{' '}
        <a href={site.githubUrl} className="touch-hit text-saffron underline underline-offset-2">
          {hire.footer.github}
        </a>
      </p>
    </footer>
  );
}
