import { Fragment, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { TECH_STACK } from '../constants';
import { reveal } from '../lib/motion';
import { Section, SectionTitle } from './ui/Section';

/* Tiny syntax-highlight helpers for the editor card */
const K = ({ children }: { children: ReactNode }) => (
  <span className="text-sky-300">{children}</span>
);
const S = ({ children }: { children: ReactNode }) => (
  <span className="text-amber-200">"{children}"</span>
);
const P = ({ children }: { children: ReactNode }) => (
  <span className="text-primary">{children}</span>
);

const List = ({ items }: { items: string[] }) => (
  <>
    [
    {items.map((item, i) => (
      <span key={item}>
        <S>{item}</S>
        {i < items.length - 1 && ', '}
      </span>
    ))}
    ]
  </>
);

const CODE_LINES: ReactNode[] = [
  <span className="italic text-text-muted/70">// engineer.ts</span>,
  <>
    <K>const</K> sumit = {'{'}
  </>,
  <>
    {'  '}
    <P>mobile</P>: <List items={['Flutter']} />,
  </>,
  <>
    {'  '}
    <P>backend</P>: <List items={['Spring', 'Node']} />,
  </>,
  <>
    {'  '}
    <P>data</P>: <List items={['Postgres', 'Kafka']} />,
  </>,
  <>
    {'  '}
    <P>ai</P>: <List items={['RAG', 'LangGraph']} />,
  </>,
  <>
    {'  '}
    <P>coffee</P>: <K>Infinity</K>,
  </>,
  <>{'};'}</>,
];

const EditorCard = () => (
  <div className="overflow-hidden rounded-md border border-white/10 bg-surface">
    <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-4 py-3">
      <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
      <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
      <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
      <span className="ml-3 font-mono text-[11px] text-text-muted">engineer.ts</span>
    </div>
    <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-7 text-text-main">
      <code>
        {CODE_LINES.map((line, i) => (
          <div key={i}>
            <span className="mr-4 inline-block w-3 select-none text-right text-text-muted/40">
              {i + 1}
            </span>
            {line}
          </div>
        ))}
      </code>
    </pre>
  </div>
);

export const TechStack = () => {
  return (
    <Section id="stack" index="04" label="Stack">
      <div className="grid gap-12 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <SectionTitle
            title="Tools of the trade"
            intro="Change is inevitable, so I keep exploring new technology — learn it the minimal way, then build something real with it to see how well I did."
          />

          <dl className="border-t border-white/10">
            {TECH_STACK.map((category, i) => (
              <motion.div
                key={category.title}
                {...reveal(i * 0.04)}
                className="group grid gap-2 border-b border-white/10 py-5 md:grid-cols-[12rem_1fr] md:items-baseline md:gap-8 md:py-6"
              >
                <dt className="flex items-baseline gap-3 font-mono text-xs uppercase tracking-[0.15em] text-text-muted transition-colors group-hover:text-primary">
                  <span className="text-primary/70">{String(i + 1).padStart(2, '0')}</span>
                  {category.title}
                </dt>
                <dd className="text-lg font-light leading-snug text-text-main md:text-2xl">
                  {category.skills.map((skill, j) => (
                    <Fragment key={skill}>
                      <span className="whitespace-nowrap">{skill}</span>
                      {j < category.skills.length - 1 && (
                        <span aria-hidden className="mx-2 text-text-muted/40 md:mx-3">
                          /
                        </span>
                      )}{' '}
                    </Fragment>
                  ))}
                </dd>
              </motion.div>
            ))}
          </dl>
        </div>

        <motion.div
          {...reveal(0.15)}
          aria-hidden
          className="hidden self-start xl:sticky xl:top-28 xl:col-span-4 xl:mt-[9.5rem] xl:block"
        >
          <EditorCard />
        </motion.div>
      </div>
    </Section>
  );
};
