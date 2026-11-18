import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, ArrowUpRight, Check, CheckCircle2, Copy, Loader2 } from 'lucide-react';
import resumePdf from '../assets/resume.pdf';
import { SOCIAL_LINKS } from '../constants';
import { getEnv } from '../lib/env';
import { reveal } from '../lib/motion';
import { Section } from './ui/Section';

type Status = 'idle' | 'loading' | 'success' | 'error';

const FIELD =
  'w-full border-0 border-b border-white/15 bg-transparent px-0 py-3 text-base text-text-main transition-colors placeholder:text-text-muted/50 focus:border-primary focus:outline-none focus-visible:outline-none';
const LABEL = 'font-mono text-xs uppercase tracking-[0.15em] text-text-muted';
const EMPTY_FORM = { name: '', email: '', message: '' };

export const Contact = () => {
  const formspreeEndpoint = getEnv('VITE_FORMSPREE_ENDPOINT') || getEnv('VITE_FORMSPREE_URL');
  const emailAddress = getEnv('VITE_EMAIL_ADDRESS');

  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (status !== 'success') return;
    const timer = setTimeout(() => setStatus('idle'), 6000);
    return () => clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${emailAddress}`;
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formspreeEndpoint) {
      setErrorMessage(
        emailAddress
          ? `The form isn't configured yet — please email me at ${emailAddress}.`
          : "The form isn't configured yet.",
      );
      setStatus('error');
      return;
    }

    setStatus('loading');
    try {
      const response = await fetch(formspreeEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        // FormData includes the hidden _gotcha honeypot Formspree uses to drop spam.
        body: new FormData(e.currentTarget),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setStatus('success');
      setFormData(EMPTY_FORM);
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (status === 'error') setStatus('idle');
  };

  const links = [
    ...SOCIAL_LINKS.map(({ label, href }) => ({ label, href })),
    { label: 'Résumé', href: resumePdf },
  ];

  return (
    <Section id="contact" index="06" label="Contact">
      <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
        {/* Pitch + direct channels */}
        <div className="lg:col-span-6">
          <motion.h2 {...reveal()} className="text-display font-light text-text-main">
            Let's build something{' '}
            <span className="font-signature font-normal text-primary">together.</span>
          </motion.h2>
          <motion.p {...reveal(0.05)} className="mt-8 max-w-md text-lead text-text-muted">
            Have a role, a project or an idea in mind? My inbox is open — I usually reply within a
            couple of days.
          </motion.p>

          {emailAddress && (
            <motion.div {...reveal(0.1)} className="mt-10 flex items-center gap-2">
              <a
                href={`mailto:${emailAddress}`}
                className="min-w-0 break-words py-2 text-[clamp(1rem,0.75rem+1.4vw,1.5rem)] text-text-main underline decoration-white/20 underline-offset-[6px] transition-colors hover:decoration-primary"
              >
                {emailAddress}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                aria-label={copied ? 'Email copied' : 'Copy email address'}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-white/5 hover:text-primary"
              >
                {copied ? <Check size={18} className="text-primary" /> : <Copy size={18} />}
              </button>
              <span aria-live="polite" className="sr-only">
                {copied ? 'Email address copied to clipboard' : ''}
              </span>
            </motion.div>
          )}

          <motion.ul
            {...reveal(0.15)}
            className="mt-10 grid grid-cols-2 gap-x-6 border-t border-white/10"
          >
            {links.map(({ label, href }) => (
              <li key={label} className="border-b border-white/10">
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex min-h-12 items-center justify-between gap-2 py-3 text-[15px] text-text-muted transition-colors hover:text-text-main"
                >
                  {label}
                  <ArrowUpRight
                    aria-hidden
                    size={15}
                    className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                  />
                </a>
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Form */}
        <motion.div
          {...reveal(0.1)}
          className="lg:col-span-5 lg:col-start-8 lg:border-l lg:border-white/10 lg:pl-12"
        >
          <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
            Send a message
          </h3>

          <form className="mt-6 space-y-7" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="contact-name" className={LABEL}>
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                name="name"
                autoComplete="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name"
                className={FIELD}
              />
            </div>

            <div>
              <label htmlFor="contact-email" className={LABEL}>
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={FIELD}
              />
            </div>

            <div>
              <label htmlFor="contact-message" className={LABEL}>
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={4}
                value={formData.message}
                onChange={handleChange}
                placeholder="What are you working on?"
                className={`${FIELD} resize-none`}
              />
            </div>

            {/* Honeypot: hidden from people, bots fill it in */}
            <input
              type="text"
              name="_gotcha"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              className="hidden"
            />

            <div aria-live="polite">
              <AnimatePresence mode="wait">
                {status === 'success' && (
                  <motion.p
                    key="success"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2.5 text-sm text-primary"
                  >
                    <CheckCircle2 aria-hidden size={18} className="shrink-0" />
                    Message sent — I'll get back to you soon.
                  </motion.p>
                )}
                {status === 'error' && (
                  <motion.p
                    key="error"
                    role="alert"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2.5 text-sm text-red-400"
                  >
                    <AlertCircle aria-hidden size={18} className="shrink-0" />
                    {errorMessage}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <button
              type="submit"
              disabled={status === 'loading'}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-background transition-colors hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70 sm:w-auto"
            >
              {status === 'loading' && <Loader2 aria-hidden size={16} className="animate-spin" />}
              {status === 'loading'
                ? 'Sending…'
                : status === 'error'
                  ? 'Try again'
                  : 'Send message'}
            </button>
          </form>
        </motion.div>
      </div>
    </Section>
  );
};
