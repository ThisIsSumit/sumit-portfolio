import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import resumePdf from '../assets/resume.pdf';
import { cn } from '../lib/utils';
import { EASE_OUT } from '../lib/motion';
import { useActiveSection } from '../lib/useActiveSection';
import { SOCIAL_LINKS } from '../constants';

const NAV_ITEMS = [
  { label: 'About', id: 'about' },
  { label: 'Work', id: 'work' },
  { label: 'Experience', id: 'experience' },
  { label: 'Stack', id: 'stack' },
  { label: 'Education', id: 'education' },
  { label: 'Contact', id: 'contact' },
];

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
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

  return (
    <>
      <nav
        aria-label="Primary"
        className={cn(
          'fixed inset-x-0 top-0 z-50 px-5 transition-[background-color,border-color,padding] duration-300 sm:px-8 md:px-12',
          isScrolled || isOpen
            ? 'border-b border-white/[0.06] bg-background/85 py-2.5 backdrop-blur-md'
            : 'border-b border-transparent py-4 md:py-5',
        )}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6">
          <a
            href="#hero"
            aria-label="Sumit Kumar — back to top"
            className="flex h-11 items-center gap-1.5 text-lg text-text-muted transition-colors hover:text-text-main"
          >
            <span aria-hidden className="font-mono text-sm">
              &lt;
            </span>
            <span className="font-signature text-2xl text-text-main">Sumit</span>
            <span aria-hidden className="font-mono text-sm">
              /&gt;
            </span>
          </a>

          {/* Desktop */}
          <div className="hidden items-center gap-8 md:flex lg:gap-10">
            <ul className="flex items-center gap-6 lg:gap-8">
              {NAV_ITEMS.map((item) => {
                const isActive = active === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={cn(
                        'relative py-2 text-sm transition-colors',
                        isActive ? 'text-text-main' : 'text-text-muted hover:text-text-main',
                      )}
                    >
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="nav-active"
                          transition={{ duration: 0.35, ease: EASE_OUT }}
                          className="absolute inset-x-0 -bottom-0.5 h-px bg-primary"
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
            <a
              href={resumePdf}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1 rounded-md border border-white/15 px-3.5 text-sm text-text-main transition-colors hover:border-primary/50 hover:text-primary"
            >
              Resume <ArrowUpRight aria-hidden size={14} />
            </a>
          </div>

          {/* Mobile toggle: two-line icon that morphs into an X */}
          <button
            type="button"
            className="relative -mr-2 flex h-11 w-11 items-center justify-center md:hidden"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            onClick={() => setIsOpen((open) => !open)}
          >
            <span
              aria-hidden
              className={cn(
                'absolute h-px w-5 bg-text-main transition-transform duration-300',
                isOpen ? 'rotate-45' : '-translate-y-1',
              )}
            />
            <span
              aria-hidden
              className={cn(
                'absolute h-px w-5 bg-text-main transition-transform duration-300',
                isOpen ? '-rotate-45' : 'translate-y-1',
              )}
            />
          </button>
        </div>
      </nav>

      {/* Mobile menu panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm md:hidden"
            />
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="fixed inset-x-0 top-[3.75rem] z-40 border-b border-white/10 bg-background px-5 pb-6 pt-2 sm:px-8 md:hidden"
            >
              <ul>
                {NAV_ITEMS.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.04 + i * 0.035, ease: EASE_OUT }}
                    className="border-b border-white/[0.06]"
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={() => setIsOpen(false)}
                      aria-current={active === item.id ? 'true' : undefined}
                      className="flex min-h-14 items-baseline gap-4 py-3"
                    >
                      <span className="font-mono text-xs text-text-muted">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={cn(
                          'text-2xl font-light tracking-tight',
                          active === item.id ? 'text-primary' : 'text-text-main',
                        )}
                      >
                        {item.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between">
                <a
                  href={resumePdf}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 rounded-md border border-white/15 px-4 text-sm"
                >
                  Resume <ArrowUpRight aria-hidden size={14} />
                </a>
                <ul className="flex">
                  {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={label}
                        className="flex h-11 w-11 items-center justify-center text-text-muted hover:text-primary"
                      >
                        <Icon size={18} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
