import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { CERTIFICATIONS, CERTIFICATIONS_URL, EDUCATION, SPOKEN_LANGUAGES } from '../constants';
import { reveal } from '../lib/motion';
import { Section } from './ui/Section';

export const Education = () => {
  return (
    <Section id="education" index="05" label="Education">
      <h2 className="sr-only">Education &amp; certifications</h2>

      <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
        {/* Degree */}
        <div className="lg:col-span-5">
          {EDUCATION.map((edu) => (
            <motion.div key={edu.institution} {...reveal()}>
              <p className="font-mono text-xs text-text-muted">{edu.period}</p>
              <h3 className="mt-3 text-h2 font-light text-text-main">{edu.institution}</h3>
              <p className="mt-2 text-lead text-text-muted">{edu.degree}</p>
            </motion.div>
          ))}

          <motion.div {...reveal(0.1)} className="mt-10">
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-text-muted">
              Languages
            </h3>
            <p className="mt-3 text-[15px] text-text-main">{SPOKEN_LANGUAGES.join('  ·  ')}</p>
          </motion.div>
        </div>

        {/* Certifications */}
        <div className="lg:col-span-6 lg:col-start-7">
          <motion.h3
            {...reveal()}
            className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-text-muted"
          >
            Certifications
          </motion.h3>
          <ul className="border-t border-white/10">
            {CERTIFICATIONS.map((cert, i) => (
              <motion.li
                key={cert.title}
                {...reveal(i * 0.05)}
                className="flex flex-col gap-1 border-b border-white/10 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <span className="text-[15px] text-text-main">{cert.title}</span>
                <span className="shrink-0 font-mono text-xs text-text-muted">{cert.issuer}</span>
              </motion.li>
            ))}
          </ul>
          <a
            href={CERTIFICATIONS_URL}
            target="_blank"
            rel="noreferrer"
            className="group mt-6 inline-flex h-11 items-center gap-1.5 text-sm text-text-main"
          >
            <span className="underline decoration-white/25 underline-offset-4 transition-colors group-hover:decoration-primary">
              All certifications on LinkedIn
            </span>
            <ArrowUpRight
              aria-hidden
              size={15}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </Section>
  );
};
