import { useEffect, useState } from 'react';
import { nav, site } from '../content';
import { cn } from '../lib/utils';
import { routeState } from '../scene/sceneStore';

/** Top navigation: SK mark + name, section links and the saffron-outlined résumé pill. */
export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Hides while scrolling down past the hero (the stop screens have no nav in the
  // design) and comes back on any scroll up by the visitor (not on a snap to a stop).
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);
      if (Math.abs(y - lastY) < 6) return;
      if (y < lastY && routeState.autoScroll) {
        lastY = y;
        return;
      }
      setIsHidden(y > lastY && y > window.innerHeight * 0.6);
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mobile menu: close on Escape, lock page scroll while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const resume = (
    <a
      href={site.resumeUrl}
      download={site.resumeFileName}
      className="inline-flex h-[var(--size-button-sm)] items-center gap-1.5 rounded-pill border-2 border-saffron px-4 text-base font-semibold text-saffron transition-colors duration-200 hover:bg-saffron hover:text-ink-on-accent"
    >
      {nav.resume.label} <span aria-hidden>{nav.resume.icon}</span>
    </a>
  );

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,translate] duration-300 focus-within:translate-y-0',
        (isScrolled || isOpen) && 'bg-sky/85 backdrop-blur-md',
        isHidden && !isOpen && '-translate-y-full',
      )}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-[84px] max-w-[1440px] items-center justify-between px-[var(--gutter)] lg:h-[100px]"
      >
        <a href="#hero" className="flex min-h-11 min-w-11 items-center gap-3">
          <span
            aria-hidden
            className="flex size-[var(--size-mark)] items-center justify-center rounded-md bg-saffron font-body text-[17px] font-extrabold text-ink-on-accent"
          >
            {site.initials}
          </span>
          {/* The name is the link's accessible name, so it stays readable when hidden on phones. */}
          <span className="sr-only text-[17px] font-semibold text-ink sm:not-sr-only">
            {site.name}
            <span className="sr-only">{nav.logoHint}</span>
          </span>
        </a>

        <div className="hidden items-center gap-7 lg:flex">
          <ul className="flex items-center gap-7">
            {nav.items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex h-11 min-w-11 items-center justify-center text-base font-medium text-ink transition-colors duration-200 hover:text-saffron"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          {resume}
        </div>

        <button
          type="button"
          className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-line-strong text-ink lg:hidden"
          aria-label={isOpen ? nav.menuClose : nav.menuOpen}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          <span aria-hidden className="relative block h-3 w-4">
            <span
              className={cn(
                'absolute left-0 h-0.5 w-4 rounded-pill bg-ink transition-transform duration-300',
                isOpen ? 'top-[5px] rotate-45' : 'top-0',
              )}
            />
            <span
              className={cn(
                'absolute top-[5px] left-0 h-0.5 w-4 rounded-pill bg-ink transition-opacity duration-200',
                isOpen && 'opacity-0',
              )}
            />
            <span
              className={cn(
                'absolute left-0 h-0.5 rounded-pill bg-ink transition-transform duration-300',
                isOpen ? 'top-[5px] w-4 -rotate-45' : 'top-[10px] w-3',
              )}
            />
          </span>
        </button>
      </nav>

      {isOpen && (
        <div
          id="mobile-menu"
          className="border-t border-line px-[var(--gutter)] pt-2 pb-6 lg:hidden"
        >
          <ul>
            {nav.items.map((item) => (
              <li key={item.href} className="border-b border-line">
                <a
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="flex min-h-14 items-center font-display text-2xl font-semibold text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-5">{resume}</div>
        </div>
      )}
    </header>
  );
};
