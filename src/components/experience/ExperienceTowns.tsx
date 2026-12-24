import { experienceSection, experiences, type ExperienceEntry } from '../../content';
import { cn } from '../../lib/utils';
import { CountUp } from './CountUp';
import { useNearViewport } from '../../lib/useNearViewport';
import { TownScene } from './TownScene';

/**
 * Card positions from the design's 1440×900 frame (x 180 and 801), measured from the
 * viewport centre because the scene is drawn 1:1 and centred. Each card sits above its town.
 */
const CARD_POSITION = [
  'xl:left-[calc(50%-540px)] xl:top-[200px]',
  'xl:left-[calc(50%+81px)] xl:top-[180px]',
];

function TownCard({ entry, className }: { entry: ExperienceEntry; className?: string }) {
  const dates = entry.periodLabel ?? entry.period;
  return (
    <article
      className={cn(
        'h-full w-full rounded-2xl border border-line bg-surface/95 px-[23px] pt-[26px] pb-[23px] backdrop-blur-sm xl:h-auto xl:w-[399px]',
        className,
      )}
    >
      <p className="font-mono text-eyebrow leading-5 tracking-normal text-mint uppercase">
        <time>{dates}</time>
        {entry.location && <> · {entry.location}</>}
      </p>
      <h3 className="mt-[3px] font-display text-[28px] leading-[1.15] font-extrabold tracking-[-0.01em] text-ink">
        {entry.company}
      </h3>
      <p className="mt-[5px] text-[15px] leading-5 text-ink-soft">{entry.role}</p>

      <dl className="mt-[14px] grid grid-cols-3 border-y border-line pt-[11px] pb-[10px]">
        {entry.highlights.map((h) => (
          <div key={h.label} className="flex flex-col">
            <dt className="mt-[3px] text-sm leading-5 text-ink-soft">{h.label}</dt>
            <dd className="order-first font-display text-[30px] leading-[30px] font-extrabold text-saffron">
              <CountUp value={h.value} />
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 text-[15px] leading-[1.42] text-ink-soft">{entry.summary}</p>
    </article>
  );
}

/**
 * Experience: two "towns" on the road, each with a card, then a dashed NEXT sign and the
 * "Next town: your team" link to #contact. Laid out in the design's 1440×900 frame from
 * 1280px up; below that the cards sit in a grid above the scene.
 */
export function ExperienceTowns() {
  // The town scene is ~800 SVG nodes: mount it only when the section is close.
  const [ref, near] = useNearViewport<HTMLElement>();
  return (
    <section
      ref={ref}
      id="experience"
      aria-labelledby="experience-title"
      // Solid sky: the section slides over the fixed 3D route as the bus drives off the last stop.
      className="relative overflow-hidden bg-sky pt-24 pb-[380px] xl:h-[900px] xl:p-0"
    >
      {near && (
        <TownScene className="pointer-events-none absolute bottom-0 left-[calc(50%-1480px)] max-w-none select-none xl:top-0" />
      )}

      <div className="relative h-full px-[var(--gutter)] xl:px-0">
        <header className="xl:absolute xl:top-[55px] xl:left-[max(var(--gutter),calc(50%-656px))]">
          <p className="font-mono text-mono leading-5 text-mint">{experienceSection.label}</p>
          <h2
            id="experience-title"
            className="mt-1.5 font-display text-title leading-[1.1] font-extrabold tracking-[-0.035em] text-ink xl:text-[64px]"
          >
            {experienceSection.title}
          </h2>
        </header>

        <ol className="mt-10 grid gap-6 md:grid-cols-2 xl:mt-0 xl:block">
          {experiences.map((entry, i) => (
            <li key={entry.company} className={cn('xl:absolute', CARD_POSITION[i])}>
              <TownCard entry={entry} />
            </li>
          ))}
        </ol>

        <a
          href={experienceSection.nextCta.href}
          className="mt-8 inline-flex h-[49px] items-center rounded-pill bg-saffron px-[22px] text-base font-bold text-ink-on-accent transition-colors duration-200 hover:bg-saffron-soft xl:absolute xl:right-[max(var(--gutter),calc(50%-655px))] xl:bottom-10 xl:mt-0"
        >
          {experienceSection.nextCta.label}&nbsp;
          <span aria-hidden>{experienceSection.nextCta.icon}</span>
        </a>
      </div>
    </section>
  );
}
