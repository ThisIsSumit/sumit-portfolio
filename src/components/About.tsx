import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import c1Image from '../assets/c1.webp';
import c2Image from '../assets/c2.webp';
import c3Image from '../assets/c3.webp';
import c4Image from '../assets/c4.webp';
import c1Small from '../assets/c1-600.webp';
import c2Small from '../assets/c2-600.webp';
import c3Small from '../assets/c3-600.webp';
import c4Small from '../assets/c4-600.webp';
import { ABOUT_STATS } from '../constants';
import { site } from '../content';
import { reveal } from '../lib/motion';
import { CountUp } from './ui/CountUp';
import { Section } from './ui/Section';

const GALLERY = [
  { src: c1Image, small: c1Small, alt: 'Group selfie with friends at a tech event' },
  { src: c2Image, small: c2Small, alt: 'Robotics team photo with robots at a night event' },
  { src: c3Image, small: c3Small, alt: 'Robotics team group photo' },
  { src: c4Image, small: c4Small, alt: 'Team holding a winner’s cheque at a robotics exhibition' },
];

export const About = () => {
  return (
    <Section id="about" index="03" label="About">
      <div className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
        {/* Statement + story */}
        <div className="lg:col-span-7">
          <motion.h2 {...reveal()} className="text-h2 font-light text-text-main">
            Building systems, learning continuously,{' '}
            <span className="text-text-muted">shipping things that matter.</span>
          </motion.h2>

          <motion.div {...reveal(0.1)} className="mt-10 max-w-[62ch] space-y-5">
            <p className="text-lead text-text-main/90">
              I'm Sumit — a software engineer who builds high-performance mobile and backend
              systems. I specialize in Flutter, Node.js and Spring Boot: real-time applications,
              admin platforms, automation systems, and APIs that are production-ready.
            </p>
            <p className="text-[15px] leading-relaxed text-text-muted">
              I've shipped live GPS tracking that cut delivery delays by 15 minutes an order,
              Firebase-based messaging architectures, and role-based admin dashboards for real
              operations. Beyond internships, I've built a social-media automation system, a
              cross-platform database backup CLI with multi-cloud support, and analytics-driven
              finance and subscription apps. I care about clean architecture, performance and
              reliable system design.
            </p>
            <p className="text-[15px] leading-relaxed text-text-muted">
              Outside of code: UI/UX design, hackathons, mentoring peers, teaching, writing, gaming
              and video editing — and I'm a big Marvel fan.
            </p>
          </motion.div>

          <motion.div
            {...reveal(0.15)}
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4"
          >
            <blockquote className="font-signature text-2xl text-primary">
              “If you fail to find yourself, create yourself!”
            </blockquote>
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-1 text-sm text-text-main underline decoration-white/25 underline-offset-4 transition-colors hover:decoration-primary"
            >
              Read the full résumé <ArrowUpRight aria-hidden size={14} />
            </a>
          </motion.div>
        </div>

        {/* Stats column */}
        <aside aria-label="By the numbers" className="lg:col-span-4 lg:col-start-9">
          <dl className="grid grid-cols-2 gap-x-6 lg:grid-cols-1">
            {ABOUT_STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                {...reveal(0.05 * i)}
                className="border-t border-white/10 py-5 lg:py-6"
              >
                <dt className="sr-only">{stat.label}</dt>
                <dd className="text-[clamp(2rem,1.5rem+2vw,3rem)] font-light leading-none tracking-tight text-text-main">
                  <CountUp {...stat} />
                </dd>
                <dd aria-hidden className="mt-2.5 font-mono text-xs leading-snug text-text-muted">
                  {stat.label}
                </dd>
              </motion.div>
            ))}
          </dl>
        </aside>
      </div>

      {/* Photo strip: swipeable on mobile, staggered grid on desktop */}
      <motion.ul
        {...reveal(0.1)}
        aria-label="Photos"
        className="no-scrollbar -mx-5 mt-16 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 lg:mt-24"
      >
        {GALLERY.map((img, i) => (
          <li
            key={img.src}
            className={`w-[72%] shrink-0 snap-start sm:w-[45%] md:w-auto ${i % 2 ? 'md:mt-12' : ''}`}
          >
            <img
              src={img.src}
              srcSet={`${img.small} 600w, ${img.src} 800w`}
              sizes="(min-width: 768px) 25vw, (min-width: 640px) 45vw, 72vw"
              alt={img.alt}
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full rounded-md object-cover"
            />
          </li>
        ))}
      </motion.ul>
    </Section>
  );
};
