import { ArrowUp } from 'lucide-react';
import { SOCIAL_LINKS } from '../constants';

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 px-5 pb-10 pt-8 sm:px-8 md:px-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="font-mono text-xs leading-relaxed text-text-muted">
          <p>
            © {year} <span className="text-text-main">Sumit Kumar</span> · Designed &amp; built by
            hand
          </p>
          <p className="text-text-muted/70">React · Tailwind CSS · Motion</p>
        </div>

        <div className="flex items-center justify-between gap-4 md:justify-end">
          <ul className="-ml-3 flex md:ml-0">
            {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center text-text-muted transition-colors hover:text-primary"
                >
                  <Icon size={18} />
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#hero"
            className="inline-flex h-11 items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-text-muted transition-colors hover:text-primary"
          >
            Top <ArrowUp aria-hidden size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
};
