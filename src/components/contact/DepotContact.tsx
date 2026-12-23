import { Fragment } from 'react';
import { contactSection, footer, site } from '../../content';
import { cn } from '../../lib/utils';
import { useNearViewport } from '../../lib/useNearViewport';
import { DepotScene } from './DepotScene';
import { DepotTerminal } from './DepotTerminal';

const LINK_BASE =
  'inline-flex h-[50px] items-center justify-center gap-1.5 rounded-pill px-[18px] text-lg leading-none font-semibold transition-colors';
const LINK_OUTLINE = 'border border-line-strong bg-sky/70 text-ink hover:border-saffron/70';
const LINK_FILLED = 'bg-saffron text-ink-on-accent hover:bg-saffron-soft';

interface ContactLink {
  kind: string;
  label: string;
  icon?: string;
  href: string;
  external?: boolean;
  download?: string;
}

/** The four contact links. Any with an empty href (e.g. no email configured) is hidden. */
function contactLinks(): ContactLink[] {
  const href: Record<string, Pick<ContactLink, 'href' | 'external' | 'download'>> = {
    email: { href: site.email ? `mailto:${site.email}` : '' },
    linkedin: { href: site.linkedinUrl, external: true },
    github: { href: site.githubUrl, external: true },
    resume: { href: site.resumeUrl, download: site.resumeFileName },
  };
  return contactSection.buttons
    .map((b) => ({ kind: b.kind, label: b.label, icon: b.icon, ...href[b.kind] }))
    .filter((l) => l.href);
}

/**
 * Contact, "the depot": the end of the route. Heading, the depot terminal, the contact
 * links, and the depot scene behind. Laid out in the design's 1440×900 frame from 1280px
 * up; below that the scene is anchored to the bottom right so the depot stays in view.
 */
export function DepotContact() {
  const { headline } = contactSection;
  // The depot scene is ~800 SVG nodes: mount it only when the section is close.
  const [ref, near] = useNearViewport<HTMLElement>();
  return (
    <section
      ref={ref}
      id="contact"
      aria-labelledby="contact-title"
      className="relative overflow-hidden pt-24 pb-[340px] xl:h-[920px] xl:pt-16 xl:pb-0"
    >
      {near && (
        <DepotScene className="pointer-events-none absolute bottom-0 left-[calc(100%-2080px)] max-w-none select-none xl:top-0 xl:bottom-auto xl:left-[calc(50%-1480px)]" />
      )}

      <div className="relative mx-auto flex max-w-[761px] flex-col items-center px-[var(--gutter)] text-center xl:px-0">
        <p className="font-mono text-mono leading-5 text-mint">{contactSection.label}</p>
        <h2
          id="contact-title"
          className="mt-[9px] font-display text-[clamp(2.5rem,1.6rem+4vw,4rem)] leading-[1.01] font-extrabold tracking-[-0.028em] text-ink"
        >
          {headline.lines.map((line, i) => (
            <Fragment key={line}>
              {i > 0 && <br />}
              {line}
            </Fragment>
          ))}{' '}
          <span className="text-saffron">{headline.accent}</span>
        </h2>

        <DepotTerminal className="mt-[27px] w-full text-left" />

        <ul
          aria-label={contactSection.linksLabel}
          className="mt-6 flex flex-wrap justify-center gap-2.5"
        >
          {contactLinks().map((l) => (
            <li key={l.kind}>
              <a
                href={l.href}
                {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                {...(l.download ? { download: l.download } : {})}
                className={cn(LINK_BASE, l.kind === 'email' ? LINK_FILLED : LINK_OUTLINE)}
              >
                {l.label}
                {l.icon && <span aria-hidden="true">{l.icon}</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * The footer pill, centred at the bottom of the depot scene. It overlaps the last 72px of
 * the Contact section, which is always grass: the road sits at least 130px above the
 * section's bottom edge (see DEPOT_HEIGHT), so the pill never covers it.
 */
export function DepotFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="pointer-events-none relative z-10 -mt-[72px] flex h-[72px] items-end justify-center px-[var(--gutter)] pb-3.5">
      <p className="pointer-events-auto rounded-pill bg-sky/85 px-4 py-1 text-center text-[13px] leading-5 text-ink-soft sm:text-[15px]">
        © {year} {site.name} · {footer.credit} · {footer.stack}
      </p>
    </footer>
  );
}
