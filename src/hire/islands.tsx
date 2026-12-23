import type { ReactElement } from 'react';
import { site } from '../content';
import { CopyEmail } from '../components/hire/Booking';
import { CaseStudies } from '../components/hire/CaseStudies';
import { Faq } from '../components/hire/Faq';
import { Process } from '../components/hire/Process';
import { ProjectScoper } from '../components/hire/ProjectScoper';

/**
 * The interactive parts of /hire, by the name their <Island> wrapper carries. Each must render
 * exactly what it rendered inside its wrapper on the server, so hydration matches.
 */
export const ISLANDS: Record<string, () => ReactElement> = {
  scoper: () => <ProjectScoper />,
  'case-studies': () => <CaseStudies />,
  process: () => <Process />,
  faq: () => <Faq />,
  'copy-email': () => <CopyEmail email={site.email} />,
};
