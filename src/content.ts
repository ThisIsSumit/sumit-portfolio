/**
 * ALL site text and data for the "hill route" redesign. Components render from this file only.
 *
 * How values were chosen (per the redesign rules):
 *   1. If a phase prompt set the text, it is used as given.
 *   2. Otherwise, existing site content wins. Where the design PNG shows something different,
 *      the PNG's version is kept in a `TODO(design)` comment for you to decide.
 *   3. Text that only exists in the design PNG is used and marked `// from design`.
 *   4. Anything missing from both is left as a `TODO(content)` with an empty/null value.
 *
 * Nothing here is invented. Search for "TODO(" to find every open decision.
 *
 * Legacy components still read src/constants.ts; it is deleted once every section is rebuilt.
 */
import { getEnv } from './lib/env';

import docusenseImg from './assets/projects/Docusense.webp';
import giftgraphImg from './assets/projects/giftgraph.webp';
import hawkeyeImg from './assets/projects/Hawkeye.webp';
import shikshaImg from './assets/projects/siksha-sathi.webp';
import moneyManagerImg from './assets/projects/Money-Manager.webp';
import linguachatImg from './assets/projects/Linguachat.webp';
import portraitImg from './assets/me.webp';
import gallery1 from './assets/c1.webp';
import gallery2 from './assets/c2.webp';
import gallery3 from './assets/c3.webp';
import gallery4 from './assets/c4.webp';

/* ================================================================== Types */

export type LinkKind = 'github' | 'live' | 'video' | 'case-study' | 'external';

export interface ContentLink {
  label: string;
  /** Empty string = not provided yet (TODO). Components must not render an empty href. */
  href: string;
  kind: LinkKind;
}

export interface Metric {
  value: string;
  label: string;
}

/** A project-stop bullet: bold lead-in, then the rest of the sentence. */
export interface Highlight {
  lead: string;
  text: string;
}

export interface RouteProject {
  slug: string;
  stop: string; // "01"
  title: string;
  category: string; // shown as "STOP 02 / 04 · MOBILE"
  badge: string; // status pill, e.g. "Android app"
  oneLiner: string;
  tech: string[];
  highlights: Highlight[]; // exactly 3 in the design
  links: ContentLink[];
  /** Path under public/, e.g. "videos/devbus.mp4". null = not provided yet. */
  video: string | null;
  /** Optional still image (existing projects have one). */
  image?: string;
  description?: string;
}

export interface ArchivedProject {
  title: string;
  tagline: string;
  description: string;
  type: 'Product' | 'Project';
  image: string;
  tech: string[];
  highlights: Metric[];
  links: ContentLink[];
}

export interface ExperienceEntry {
  company: string;
  role: string;
  period: string;
  /** Compact date shown on the town card, e.g. "May–Aug 2025". */
  periodLabel?: string;
  location: string;
  highlights: Metric[]; // 3 stats on the town card
  summary: string; // one paragraph on the town card
  points: string[]; // full detail
  technologies: string[];
}

export interface Skill {
  name: string;
  /** "Where used" note. null = not known from existing content (TODO). */
  usedIn: string | null;
}

export interface SkillCategory {
  id: string;
  label: string;
  /** Short label for the orbit's centre, e.g. "RN". */
  core: string;
  skills: Skill[];
}

/* ================================================================== Shared */

const GITHUB_URL = 'https://github.com/ThisIsSumit';
const LINKEDIN_URL = 'https://www.linkedin.com/in/sumitthisside';

export const site = {
  name: 'Sumit Kumar',
  initials: 'SK',
  /** Served from public/ so the URL is stable. Base-aware: the site lives under /sumit-portfolio/ on GitHub Pages. */
  resumeUrl: `${import.meta.env.BASE_URL}Sumit_Kumar_Resume.pdf`,
  resumeFileName: 'Sumit_Kumar_Resume.pdf',
  email: getEnv('VITE_EMAIL_ADDRESS'),
  githubUrl: GITHUB_URL,
  linkedinUrl: LINKEDIN_URL,
  portrait: { src: portraitImg, alt: 'Portrait of Sumit Kumar' },
} as const;

export const socials: ContentLink[] = [
  { label: 'LinkedIn', href: LINKEDIN_URL, kind: 'external' },
  { label: 'GitHub', href: GITHUB_URL, kind: 'github' },
  { label: 'Instagram', href: 'https://www.instagram.com/s.u.m.i.t_this_side', kind: 'external' },
  { label: 'X (Twitter)', href: 'https://x.com/SumitKumar70774', kind: 'external' },
];

/* ================================================================== Nav (Phase 2 prompt) */

export const nav = {
  logoLabel: 'Sumit Kumar, back to top',
  items: [
    { label: 'Work', href: '#work' },
    { label: 'Experience', href: '#experience' },
    { label: 'Skills', href: '#skills' },
    { label: 'Contact', href: '#contact' },
  ],
  resume: { label: 'Résumé', icon: '↓' },
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
} as const;

/* ================================================================== Hero */

export const hero = {
  // Existing: "Software Engineer · NIT Hamirpur".
  // TODO(design): PNG shows "// mobile & full-stack engineer · NIT Hamirpur '27" (mobile: "// mobile & full-stack engineer").
  label: '// software engineer · NIT Hamirpur',
  // Phase 2 prompt: the headline with "move." accented. Replaces "I build mobile apps & backend systems that scale."
  headline: { lines: ['I build apps', 'that'], accent: 'move.' },
  // TODO(design): PNG shows "React Native, Node.js and AI: from live bus tracking on Himalayan roads to
  // real-time threat intelligence." (mobile: "…from Himalayan bus routes to real-time threat intelligence.")
  sub: 'Mobile-first engineer working across Flutter, Spring Boot and Node.js — real-time apps, production APIs and AI-powered products.',
  primaryCta: { label: 'Start the route', icon: '↓', href: '#work' },
  secondaryCta: { label: 'GitHub', href: GITHUB_URL },
  // TODO(design): PNG shows "2 remote internships · 10,000+ users served · 4 shipped projects".
  stats: [
    { value: '3', label: 'engineering internships' },
    { value: '1,500+', label: 'GitHub contributions in 2025' },
    { value: '6', label: 'projects built end-to-end' },
  ] satisfies Metric[],
  scrollHint: 'scroll to drive the route', // from design
  mobile: {
    primaryCta: { label: 'See my work', icon: '↓', href: '#work' }, // from design
    secondaryCta: { label: 'Résumé' }, // from design
  },
};

/* ================================================================== Projects: the 4 route stops */

/*
 * The four stops are the ones named in the design (hero pins + "The route" panel).
 * TODO(content): DevConnect, DevBus and Nexa do not exist anywhere in the current site. Only HawkEye AI does.
 */
export const routeProjects: RouteProject[] = [
  {
    slug: 'devconnect',
    stop: '01',
    title: 'DevConnect', // from design
    category: '', // TODO(content)
    badge: '', // TODO(content)
    oneLiner: '', // TODO(content)
    tech: ['React Native'], // from design (Skills: React Native used in "DevConnect, DevBus"). TODO(content): full stack
    highlights: [], // TODO(content): 3 highlights
    links: [], // TODO(content)
    video: null, // TODO(content): e.g. "videos/devconnect.mp4"
  },
  {
    slug: 'devbus',
    stop: '02',
    title: 'DevBus', // from design
    category: 'Mobile', // from design
    badge: 'Android app', // from design
    oneLiner: 'Live bus tracking for Himachal hill routes, powered by the riders on board.', // from design
    tech: [
      'React Native',
      'Expo',
      'TypeScript',
      'Node.js',
      'PostGIS',
      'Redis Streams',
      'Socket.IO',
    ], // from design
    highlights: [
      // from design. TODO(content): DevBus is not on the résumé; confirm these three bullets.
      {
        lead: 'Android foreground service',
        text: 'shares rider GPS during a trip, queued in SQLite when the hills drop signal.',
      },
      {
        lead: 'Redis Streams pipeline',
        text: 'workers map-match points with PostGIS and merge riders on the same bus.',
      },
      {
        lead: 'Arrival predictions',
        text: 'from live and historical speeds, with stop alerts via push.',
      },
    ],
    links: [
      { label: 'Live demo', href: '', kind: 'live' }, // TODO(content): URL
      { label: 'GitHub', href: '', kind: 'github' }, // TODO(content): URL
      { label: 'Case study', href: '', kind: 'case-study' }, // TODO(content): URL or in-page case study
    ],
    video: null, // TODO(content): design shows a "DevBus demo video" placeholder, e.g. "videos/devbus.mp4"
  },
  {
    slug: 'hawkeye-ai',
    stop: '03',
    title: 'HawkEye AI',
    category: '', // TODO(content): design shows a category per stop (e.g. "MOBILE"); none exists for HawkEye AI
    badge: '', // TODO(content)
    oneLiner: 'Real-time threat intelligence',
    description:
      'Real-time threat intelligence pipeline: server logs stream over WebSockets into AI threat detection, attack diagnosis and automated firewall rules — processing 1K+ events a day.',
    tech: ['TypeScript', 'WebSockets', 'Docker', 'AI'],
    // From the résumé bullet (Sumit_Kumar_Resume.pdf, Projects → HawkEye AI), split in three.
    highlights: [
      { lead: 'Real-time WebSocket pipeline', text: 'processing 1K+ daily events.' },
      { lead: '60% faster threat identification', text: 'than manual log triage.' },
      {
        lead: 'Auto-diagnoses attack patterns',
        text: 'and generates firewall rules at 98.4% confidence.',
      },
    ],
    // TODO(content): the résumé also lists a Live Demo link for HawkEye AI; add its URL here.
    // Résumé tech list: React, Express.js, TypeScript, Node.js, WebSockets, OpenRouter AI.
    links: [{ label: 'GitHub', href: `${GITHUB_URL}/hawkeye-ai`, kind: 'github' }],
    video: null, // TODO(content)
    image: hawkeyeImg,
  },
  {
    slug: 'nexa',
    stop: '04',
    title: 'Nexa', // from design
    category: '', // TODO(content)
    badge: '', // TODO(content)
    oneLiner: '', // TODO(content)
    tech: [], // TODO(content)
    highlights: [], // TODO(content)
    links: [], // TODO(content)
    video: null, // TODO(content)
  },
];

export const route = {
  srTitle: 'Selected work', // existing section label, for screen readers
  panelTitle: 'The route', // from design
  stopLabel: 'Stop', // "STOP 02 / 04"
  signLabel: 'Stop', // bus-stop sign: "STOP 02"
  prevLabel: 'Previous stop',
  nextLabel: 'Next stop', // "Next stop: HawkEye AI →"
  currentLabel: 'current stop', // screen-reader suffix in the route tracker
  videoPlaceholder: (title: string) => `${title} demo video`, // from design
  videoLabel: (title: string) => `${title} demo video (muted)`,
  techLabel: 'Built with',
  highlightsLabel: 'Highlights',
  linksLabel: (title: string) => `${title} links`,
};

/*
 * Existing projects that are not on the route. Kept so nothing is lost.
 * TODO(content): decide whether these stay (e.g. a "More projects" list) or are removed.
 */
export const moreProjects: ArchivedProject[] = [
  {
    title: 'DocuSense',
    tagline: 'AI document intelligence platform',
    description:
      'AI-powered document intelligence platform. Documents flow through an async ingestion queue (BullMQ + Redis) into pgvector, and a RAG pipeline answers questions with sub-300ms retrieval over 10K+ chunks.',
    type: 'Product',
    image: docusenseImg,
    tech: [
      'Flutter',
      'Node.js',
      'TypeScript',
      'PostgreSQL',
      'pgvector',
      'BullMQ',
      'Redis',
      'Claude API',
      'Voyage AI',
    ],
    highlights: [
      { value: '10K+', label: 'chunks indexed' },
      { value: '<300ms', label: 'vector retrieval' },
      { value: '60%', label: 'faster ingestion' },
    ],
    links: [
      { label: 'GitHub', href: `${GITHUB_URL}/docusense`, kind: 'github' },
      {
        label: 'Demo Video',
        href: 'https://drive.google.com/drive/folders/1m346YrftNa7BoNAM7Y0usseOjjmUx0jD?usp=drive_link',
        kind: 'video',
      },
    ],
  },
  {
    title: 'GiftGraph',
    tagline: 'Agentic gift concierge',
    description:
      'Agentic gift-recommendation concierge built on LangGraph, chaining intent parsing, catalog search, and budget validation.',
    type: 'Project',
    image: giftgraphImg,
    tech: ['LangGraph', 'JavaScript', 'AI Agents', 'Firebase'],
    highlights: [
      { value: '3-stage', label: 'agent graph' },
      { value: 'Intent', label: 'parsing' },
      { value: 'Budget', label: 'validation' },
    ],
    links: [
      { label: 'GitHub', href: `${GITHUB_URL}/giftgraph`, kind: 'github' },
      { label: 'Live Demo', href: 'https://giftgraph-814bb.web.app', kind: 'live' },
    ],
  },
  {
    title: 'Shiksha Saathi',
    tagline: 'AI teacher assistant for rural India',
    description:
      'Offline-first AI teacher assistant for rural India. Generates Hindi lesson plans and keeps three connected portals — teacher, student and parent — in sync.',
    type: 'Product',
    image: shikshaImg,
    tech: ['Flutter', 'Node.js', 'PostgreSQL', 'Redis', 'OpenRouter API'],
    highlights: [
      { value: '3', label: 'connected portals' },
      { value: 'Hindi', label: 'AI lesson plans' },
      { value: '<300ms', label: 'API response' },
    ],
    links: [{ label: 'GitHub', href: `${GITHUB_URL}/shiksha-saathi`, kind: 'github' }],
  },
  {
    title: 'LinguaChat',
    tagline: 'Real-time multilingual chat',
    description:
      'Real-time multilingual chat platform with Socket.IO messaging and Claude Haiku-powered translation.',
    type: 'Project',
    image: linguachatImg,
    tech: ['Flutter', 'Node.js', 'Socket.IO', 'Claude API', 'Redis', 'PostgreSQL', 'Hive', 'JWT'],
    highlights: [
      { value: '12', label: 'languages' },
      { value: '<200ms', label: 'latency' },
      { value: '98%+', label: 'delivery reliability' },
    ],
    links: [
      { label: 'App', href: `${GITHUB_URL}/Multilingual-Chat-linguaflow`, kind: 'github' },
      { label: 'Backend', href: `${GITHUB_URL}/Multilingual-Chat-backend`, kind: 'github' },
      {
        label: 'Demo Video',
        href: 'https://drive.google.com/drive/folders/1nbeP4Qgwf8dIToufTQhscuaaUf1SZ7ve?usp=drive_link',
        kind: 'video',
      },
    ],
  },
  {
    title: 'Money Manager',
    tagline: 'Personal finance tracker',
    description:
      'Finance tracker with income/expense categorization and optimized PostgreSQL schemas for real-time reports.',
    type: 'Project',
    image: moneyManagerImg,
    tech: ['React', 'Spring Boot', 'Spring Security', 'PostgreSQL'],
    highlights: [
      { value: 'Live', label: 'financial reports' },
      { value: 'Secure', label: 'Spring Security auth' },
    ],
    links: [
      { label: 'GitHub', href: `${GITHUB_URL}/money-manager-react`, kind: 'github' },
      { label: 'Live Demo', href: 'https://money-manager-react-mocha.vercel.app/', kind: 'live' },
    ],
  },
];

export const moreProjectsLink = {
  label: 'Everything else on GitHub',
  href: `${GITHUB_URL}?tab=repositories`,
};

/* ================================================================== Experience: the 2 towns */

export const experienceSection = {
  label: '// two towns on the route so far', // from design
  title: 'Experience',
  // Existing intro; the design has no slot for it. TODO(design): keep or drop.
  intro:
    'Three engineering internships and two years leading a robotics society. Open any entry for the full story.',
  nextSign: 'Next', // from design
  nextCta: { label: 'Next town: your team', icon: '→', href: '#contact' }, // from design
  detailsOpen: 'View details',
  detailsClose: 'Hide details',
};

/** In route order: the earlier town comes first (left), as in the design. */
export const experiences: ExperienceEntry[] = [
  {
    // Name, role, dates and stats as on the résumé (Sumit_Kumar_Resume.pdf); the design agrees.
    // Previously "SCM Software Lab", "Software Engineer Intern", 500+ daily orders / 1K+ Kafka events / 15+ REST APIs.
    company: 'SCM Software Labs',
    role: 'SDE Intern, Backend & Mobile',
    period: 'May 2025 – Aug 2025',
    periodLabel: 'May–Aug 2025', // from design
    location: 'Remote',
    highlights: [
      { value: '10K+', label: 'users served' }, // résumé: "serving 10K+ users"
      { value: '98%', label: 'Kafka delivery' }, // résumé: "98% delivery reliability" (Kafka in its stack)
      { value: '80%', label: 'faster startup' }, // résumé: "80% reduction in server startup times"
    ],
    // from design; matches the résumé bullets (JWT RBAC, GPS tracking, Docker on AWS EC2, Kafka).
    summary:
      'Spring Boot APIs with JWT and RBAC, Kafka messaging, live GPS tracking in the delivery app, Docker + AWS deploys.',
    // TODO(content): these detail bullets are from the earlier site and use different numbers from
    // the résumé. They are not shown in the new design.
    points: [
      'Built the complete Flutter delivery partner app supporting order flow, delivery tracking, and wallet features for 500+ daily orders.',
      'Developed 15+ REST APIs using Spring Boot and PostgreSQL to power real-time delivery and order operations.',
      'Implemented an event-driven architecture using Kafka to process 1000+ asynchronous order and delivery events per day.',
      'Optimized mobile performance and API response times, reducing delivery workflow delays by ~30%.',
    ],
    technologies: ['Flutter', 'Java', 'Spring Boot', 'PostgreSQL', 'Kafka'],
  },
  {
    // As on the résumé; the design agrees. Previously "Grocery on Wheels", "Flutter Developer Intern",
    // ~40% faster app / 200+ support chats / 20+ features.
    company: 'Grocery On Wheels',
    role: 'Full Stack Developer Intern',
    period: 'Oct 2025 – Mar 2026',
    periodLabel: 'Oct 2025–Mar 2026', // from design
    location: 'Remote',
    highlights: [
      { value: '80%', label: 'faster cold start' }, // résumé: "diminishing cold-start time by 80%"
      { value: '60', label: 'FPS held' }, // résumé: "a consistent 60 FPS frame rate"
      { value: 'Hive', label: 'offline caching' }, // résumé: "Hive offline caching"
    ],
    // from design; matches the résumé (Node.js stack, Hive caching, Dart isolates, payment fixes).
    summary:
      'Node.js REST APIs in the mobile app, Hive offline caching, Dart isolates, production payment debugging.',
    // TODO(content): earlier-site bullets with numbers that differ from the résumé; not shown.
    points: [
      'Developed 20+ cross-platform features using Flutter with a scalable and reusable architecture.',
      'Implemented real-time in-app customer support chat handling 200+ user interactions daily.',
      'Improved app performance by ~40% using data prefetching, lazy loading, and caching strategies.',
      'Migrated the inventory management module (~10k+ products) from React to Flutter.',
      'Reduced unnecessary widget rebuilds and optimized memory usage, improving UI responsiveness by ~30%.',
      'Managed App Store deployment and release cycles for production updates.',
    ],
    technologies: ['Flutter', 'Dart', 'REST APIs', 'State Management', 'Caching'],
  },
];

/* Existing roles not shown as towns in the design. TODO(design): keep, move, or drop. */
export const otherExperience: ExperienceEntry[] = [
  {
    company: 'Pragament Tech Solutions',
    role: 'SDE Intern',
    period: 'Oct 2024 – Jan 2025',
    location: '', // TODO(content)
    highlights: [
      { value: 'Java', label: 'microservices' },
      { value: 'React', label: 'integration' },
    ],
    summary: '',
    points: [
      'Contributed to enterprise-level software development using Java and Spring Boot.',
      'Worked on microservices architecture and frontend integration with React.',
      'Participated in collaborative problem-solving and code reviews.',
    ],
    technologies: ['Java', 'Spring Boot', 'Microservices', 'React'],
  },
  {
    company: 'Robotics Society, NIT Hamirpur',
    role: 'Coordinator',
    period: 'Jul 2023 – Jul 2025',
    location: 'NIT Hamirpur',
    highlights: [
      { value: '2 yrs', label: 'leadership' },
      { value: 'Events', label: '& workshops' },
    ],
    summary: '',
    points: [
      'Led a team of students in organizing robotics events and workshops.',
      'Managed project timelines and resources for society initiatives.',
      'Previously served as an Executive Member (Aug 2023 – Jul 2024).',
    ],
    technologies: ['Leadership', 'Project Management', 'Robotics'],
  },
];

/* ================================================================== Skills */

export const skillsSection = {
  label: "// what's in the toolbox", // from design
  title: 'Skills',
  intro: 'Pick a category: the orbit shows what I reach for, and where I’ve used it.', // from design
  categoriesLabel: 'Skill categories',
  listLabel: (category: string) => `${category} skills and where I used them`,
  status: (category: string, count: number) => `${category}: ${count} skills`,
  // Existing intro; the design has no slot for it. TODO(design): keep or drop.
  legacyIntro:
    'Change is inevitable, so I keep exploring new technology — learn it the minimal way, then build something real with it to see how well I did.',
};

/*
 * Categories are the design's five tabs. The design only shows the Mobile tab's contents;
 * every existing skill is sorted into a tab, and its "where used" comes from your existing
 * projects/experience tech lists. null = no existing project or role uses it (TODO).
 */
export const skillCategories: SkillCategory[] = [
  {
    id: 'mobile',
    label: 'Mobile',
    core: 'RN', // from design
    skills: [
      { name: 'React Native', usedIn: 'DevConnect, DevBus' }, // from design
      { name: 'Expo', usedIn: 'dev builds, push, location' }, // from design
      { name: 'Flutter', usedIn: 'two production internships' }, // from design (matches SCM + Grocery On Wheels)
      { name: 'Reanimated', usedIn: '60 FPS animations' }, // from design
      { name: 'Firebase', usedIn: 'auth, chat, notifications' }, // from design
      { name: 'Background location', usedIn: 'DevBus foreground service' }, // from design
      { name: 'Dart', usedIn: 'Grocery On Wheels' },
      { name: 'State Management', usedIn: 'Grocery On Wheels' },
      { name: 'Hive', usedIn: 'LinguaChat' },
    ],
  },
  {
    id: 'web',
    label: 'Web',
    core: 'TS', // Phase 6 prompt
    skills: [
      { name: 'React', usedIn: 'Money Manager, Pragament Tech Solutions' },
      { name: 'Next.js', usedIn: null }, // TODO(content)
      { name: 'TypeScript', usedIn: 'DocuSense, HawkEye AI' },
      { name: 'JavaScript', usedIn: 'GiftGraph' },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    core: 'API', // Phase 6 prompt
    skills: [
      { name: 'Spring Boot', usedIn: 'SCM Software Labs, Pragament Tech Solutions, Money Manager' },
      { name: 'Node.js', usedIn: 'DocuSense, Shiksha Saathi, LinguaChat' },
      { name: 'Java', usedIn: 'SCM Software Labs, Pragament Tech Solutions' },
      // TODO(content): "15+" comes from the earlier site; the résumé gives no API count.
      { name: 'REST APIs', usedIn: '15+ APIs at SCM Software Labs' },
      { name: 'Kafka', usedIn: 'SCM Software Labs' },
      { name: 'Microservices', usedIn: 'Pragament Tech Solutions' },
      { name: 'WebSockets', usedIn: 'HawkEye AI' },
      { name: 'Socket.IO', usedIn: 'LinguaChat' },
      { name: 'BullMQ', usedIn: 'DocuSense' },
      { name: 'Spring Security', usedIn: 'Money Manager' },
      { name: 'JWT', usedIn: 'LinguaChat' },
      { name: 'Go', usedIn: null }, // TODO(content)
    ],
  },
  {
    id: 'ai-data',
    label: 'AI & Data',
    core: 'AI', // Phase 6 prompt
    skills: [
      {
        name: 'PostgreSQL',
        usedIn: 'SCM Software Labs, DocuSense, Shiksha Saathi, LinguaChat, Money Manager',
      },
      { name: 'RAG', usedIn: 'DocuSense' },
      { name: 'pgvector', usedIn: 'DocuSense' },
      { name: 'LangGraph', usedIn: 'GiftGraph' },
      { name: 'Claude API', usedIn: 'DocuSense, LinguaChat' },
      { name: 'OpenRouter', usedIn: 'Shiksha Saathi' },
      { name: 'Redis', usedIn: 'DocuSense, Shiksha Saathi, LinguaChat' },
      { name: 'MongoDB', usedIn: null }, // TODO(content)
      { name: 'Python', usedIn: null }, // TODO(content)
    ],
  },
  {
    id: 'devops',
    label: 'DevOps',
    core: 'OPS', // Phase 6 prompt
    skills: [
      { name: 'Docker', usedIn: 'HawkEye AI' },
      { name: 'Git & GitHub', usedIn: null }, // TODO(content)
    ],
  },
];

/* Existing tools that fit none of the design's tabs. TODO(design): keep or drop. */
export const otherTools = ['Notion', 'Slack'];

/* ================================================================== Contact: the depot terminal */

export const contactSection = {
  label: '// end of the route', // from design
  // Phase 7 prompt + design (was "Let's build something together."). The accent word is saffron.
  headline: { lines: ["Let's build something", 'that'], accent: 'moves.' },
  // Existing intro. TODO(design): the depot design has no slot for it, so it is not shown.
  intro:
    'Have a role, a project or an idea in mind? My inbox is open — I usually reply within a couple of days.',
  buttons: [
    { label: 'Email me', kind: 'email' }, // from design; href = mailto:site.email
    { label: 'LinkedIn', kind: 'linkedin' }, // from design
    { label: 'GitHub', kind: 'github' }, // from design
    { label: 'Résumé', kind: 'resume', icon: '↓' }, // from design
  ],
  depotSign: 'Depot', // from design
  linksLabel: 'Contact links',
  copyEmail: 'Copy email address',
  copiedEmail: 'Email copied',
};

// Phase 7 prompt: help, whoami, projects, skills, contact, hire sumit, clear.
const commandList = [
  'help',
  'whoami',
  'projects',
  'skills',
  'contact',
  'hire sumit',
  'clear',
] as const;
export type TerminalCommand = (typeof commandList)[number];

export const terminal = {
  title: 'sumit@depot: ~', // from design
  inputLabel: 'Terminal command',
  outputLabel: 'Terminal output',
  quickLabel: 'Quick commands',
  prompt: '$',
  welcome: [
    'welcome to the depot. the route ends here, the next one starts with you.', // from design
    "type 'help' to see what I can do.", // from design
  ],
  placeholder: 'type help, or try: hire sumit', // from design
  quickCommands: ['whoami', 'projects', 'skills', 'hire sumit'] as TerminalCommand[], // from design
  commands: commandList,
  /** Output lines per command. Built from the content above, so it never drifts. */
  output: {
    help: [
      'available commands:',
      '  whoami      who is driving this bus',
      '  projects    the stops on the route',
      '  skills      what is in the toolbox',
      '  contact     email, LinkedIn, GitHub, résumé',
      '  hire sumit  send me an email',
      '  clear       clear the screen',
    ],
    whoami: [
      "I'm Sumit — a software engineer who builds high-performance mobile and backend systems.",
      'B.Tech in Computer Science · NIT Hamirpur · Jan 2022 – Jul 2027',
    ],
    projects: routeProjects.map(
      (p) => `  ${p.stop}  ${p.title}${p.oneLiner ? `  —  ${p.oneLiner}` : ''}`,
    ),
    skills: skillCategories.map(
      (c) => `  ${c.label.padEnd(10)} ${c.skills.map((s) => s.name).join(', ')}`,
    ),
    contact: [
      ...(site.email ? [`  email     ${site.email}`] : []),
      `  linkedin  ${site.linkedinUrl}`,
      `  github    ${site.githubUrl}`,
      `  résumé    ${site.resumeUrl}`,
    ],
    // Printed in saffron; your email app opens 1 second later (Phase 7 prompt).
    'hire sumit': ['opening your email app…'],
    clear: [],
  } satisfies Record<TerminalCommand, string[]>,
  /** {email} is replaced at render time; the line is skipped if no email is configured. */
  hireEmailLine: 'or write to {email}',
  /** Shown instead of the email line when no email is configured: nothing to open. */
  hireNoEmail: 'no email configured — find me on LinkedIn: {linkedin}',
  notFound: (cmd: string) => `command not found: ${cmd}. try help`, // Phase 7 prompt
  /** Delay before the mailto: link opens after "hire sumit" (Phase 7 prompt). */
  hireDelayMs: 1000,
};

/* Contact form (existing). */
export const contactForm = {
  heading: 'Send a message',
  fields: {
    name: { label: 'Name', placeholder: 'Your name' },
    email: { label: 'Email', placeholder: 'you@example.com' },
    message: { label: 'Message', placeholder: 'What are you working on?' },
  },
  submit: 'Send message',
  sending: 'Sending…',
  retry: 'Try again',
  success: "Message sent — I'll get back to you soon.",
  error: 'Something went wrong. Please try again.',
  notConfigured: (email: string) =>
    email
      ? `The form isn't configured yet — please email me at ${email}.`
      : "The form isn't configured yet.",
};

/* ================================================================== Footer */

export const footer = {
  // Existing text, shown in the footer pill as "© {year} Sumit Kumar · {credit} · {stack}".
  // TODO(design): PNG shows "Designed and built by Sumit Kumar · React Three Fiber · 2026".
  credit: 'Designed & built by hand',
  stack: 'React · Tailwind CSS · Motion',
  toTop: 'Top',
};

/* ================================================================== Sections with no design yet */

/* TODO(design): About has no mockup. All existing text is kept here. */
export const about = {
  label: 'About',
  headline: {
    main: 'Building systems, learning continuously,',
    muted: 'shipping things that matter.',
  },
  paragraphs: [
    "I'm Sumit — a software engineer who builds high-performance mobile and backend systems. I specialize in Flutter, Node.js and Spring Boot: real-time applications, admin platforms, automation systems, and APIs that are production-ready.",
    "I've shipped live GPS tracking with 5-meter accuracy, Firebase-based messaging architectures, and role-based admin dashboards for real operations. Beyond internships, I've built a social-media automation system, a cross-platform database backup CLI with multi-cloud support, and analytics-driven finance and subscription apps. I care about clean architecture, performance and reliable system design.",
    "Outside of code: UI/UX design, hackathons, mentoring peers, teaching, writing, gaming and video editing — and I'm a big Marvel fan.",
  ],
  quote: '“If you fail to find yourself, create yourself!”',
  resumeLink: 'Read the full résumé',
  stats: [
    { value: '10K+', label: 'Products managed in admin dashboards' },
    { value: '500+', label: 'Daily orders powered in production' },
    { value: '99.9%', label: 'Uptime on Firebase messaging' },
    { value: '1000+', label: 'Weekly posts automated' },
  ] satisfies Metric[],
  gallery: [
    { src: gallery1, alt: 'Group selfie with friends at a tech event' },
    { src: gallery2, alt: 'Robotics team photo with robots at a night event' },
    { src: gallery3, alt: 'Robotics team group photo' },
    { src: gallery4, alt: 'Team holding a winner’s cheque at a robotics exhibition' },
  ],
};

/* TODO(design): Education & certifications have no mockup. All existing text is kept here. */
export const education = {
  label: 'Education',
  degrees: [
    {
      institution: 'NIT Hamirpur',
      degree: 'B.Tech in Computer Science',
      period: 'Jan 2022 – Jul 2027',
    },
  ],
  spokenLanguages: ['English (Professional)', 'Hindi (Native)'],
  certifications: [
    { title: 'Solutions Architecture Job Simulation', issuer: 'AWS APAC' },
    { title: 'Software Engineering Job Simulation', issuer: 'Telstra' },
    { title: 'Flutter & Dart – The Complete Guide', issuer: 'Professional certification' },
    { title: 'Java Course – Mastering the Fundamentals', issuer: 'Professional certification' },
  ],
  certificationsLink: {
    label: 'All certifications on LinkedIn',
    href: `${LINKEDIN_URL}/details/certifications/`,
  },
};

/* ================================================================== Accessibility strings */

export const a11y = {
  skipToContent: 'Skip to content',
  scrollToTop: 'Scroll to top',
  sceneLabel:
    'Illustration: a night-time mountain road with four numbered stops and a bus at the start.',
};
