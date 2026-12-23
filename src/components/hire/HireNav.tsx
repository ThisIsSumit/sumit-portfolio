import { hire, site } from '../../content';
import { CONTAINER, HOME } from './constants';
import { BookCallLink } from './shared';

/** Logo (back to the portfolio), section links, and the saffron "Book a call" button. */
export function HireNav() {
  return (
    <header className="relative z-10">
      <nav
        aria-label="Primary"
        className={`${CONTAINER} flex h-[86px] items-center justify-between gap-4`}
      >
        <a href={HOME} className="flex min-h-11 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-lg bg-saffron text-[15px] font-extrabold text-ink-on-accent"
          >
            {site.initials}
          </span>
          <span className="text-[17px] font-semibold text-ink max-[380px]:sr-only">
            {site.name}
            <span className="sr-only">{hire.nav.logoHint}</span>
          </span>
        </a>

        <div className="flex items-center gap-2 lg:gap-[26px]">
          <ul className="hidden items-center gap-1 md:flex lg:gap-[2px]">
            {hire.nav.links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="inline-flex h-11 items-center px-[11px] text-base text-ink transition-colors hover:text-saffron"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <BookCallLink
            location="nav"
            className="inline-flex h-11 items-center rounded-[10px] bg-saffron px-[18px] text-base font-bold text-ink-on-accent transition-colors hover:bg-saffron-soft"
          >
            {hire.nav.book}
          </BookCallLink>
        </div>
      </nav>
    </header>
  );
}
