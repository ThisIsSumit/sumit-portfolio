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
import devconnectImg from './assets/projects/devconnect.png';
import devbusImg from './assets/projects/devbus.png';
import nexaiImg from './assets/projects/nexa.png';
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
  /** Read after the name on the logo link (screen readers only). */
  logoHint: ', back to top',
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
    // Every number from the résumé (Sumit_Kumar_Resume.pdf): two internships (Grocery On Wheels, SCM),
    // "serving 10K+ users" (SCM) and "2100+ commits across production Flutter and AI integration projects".
    // Earlier values (3 internships, 1,500+ contributions in 2025, 6 projects) did not match it.
    { value: '2', label: 'remote internships' },
    { value: '10,000+', label: 'users served' },
    { value: '2,100+', label: 'commits in production projects' },
  ] satisfies Metric[],
  scrollHint: 'scroll to drive the route', // from design
  mobile: {
    primaryCta: { label: 'See my work', icon: '↓', href: '#work' }, // from design
    secondaryCta: { label: 'Résumé' }, // from design
  },
};

/* ================================================================== Projects: the route stops */

/*
 * The four stops named in the design (hero pins + "The route" panel), in route order. Every count
 * on the route (stops, pins, scroll length) follows this list.
 */
export const routeProjects: RouteProject[] = [
  {
    slug: 'devconnect',
    stop: '01',
    title: 'DevConnect', // from design
    // Drafted only from the repo README (github.com/ThisIsSumit/dev-connect). TODO(content): review.
    category: 'Mobile',
    badge: '', // TODO(content)
    oneLiner:
      'A social app for developers: post code, images and repos, ask questions, follow people and chat.',
    tech: [
      'React Native',
      'Expo',
      'TypeScript',
      'Node.js',
      'Express',
      'PostgreSQL',
      'Redis',
      'Firebase',
    ],
    highlights: [
      {
        lead: 'Posts with code, images and GitHub repos',
        text: 'in a paged feed with For you, Following and Q&A tabs.',
      },
      {
        lead: 'Firestore chat',
        text: 'with an inbox and unread counts, guarded by tested security rules.',
      },
      {
        lead: 'Push notifications',
        text: 'for likes, comments, follows, mentions and messages, even when the app is closed.',
      },
    ],
    links: [{ label: 'GitHub', href: `${GITHUB_URL}/dev-connect`, kind: 'github' }],
    video: null, // TODO(content): e.g. "videos/devconnect.mp4"
    image: devconnectImg,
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
      { label: 'GitHub', href: `${GITHUB_URL}/DevBus-`, kind: 'github' },
      { label: 'Case study', href: '', kind: 'case-study' }, // TODO(content): URL or in-page case study
    ],
    video: null, // TODO(content): design shows a "DevBus demo video" placeholder, e.g. "videos/devbus.mp4"
    image: devbusImg,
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
    // The design's fourth stop. No repo or text exists for it yet: the card uses its banner image,
    // and every empty field and link stays hidden.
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
    image: nexaiImg,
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
      { value: '98%', label: 'delivery reliability' }, // résumé: "98% delivery reliability" (design said "Kafka delivery")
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
      // Design said "60 FPS animations", but the résumé's 60 FPS is the Flutter app. TODO(content): where used.
      { name: 'Reanimated', usedIn: null },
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
      { name: 'REST APIs', usedIn: 'Spring Boot APIs at SCM Software Labs' }, // "15+" is not on the résumé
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
      'Integrated B.Tech + M.Tech, Computer Science & Engineering · NIT Hamirpur · Jan 2022 – Jul 2027',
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
    "I've shipped live GPS tracking that cut delivery delays by 15 minutes an order, Firebase-based messaging architectures, and role-based admin dashboards for real operations. Beyond internships, I've built a social-media automation system, a cross-platform database backup CLI with multi-cloud support, and analytics-driven finance and subscription apps. I care about clean architecture, performance and reliable system design.",
    "Outside of code: UI/UX design, hackathons, mentoring peers, teaching, writing, gaming and video editing — and I'm a big Marvel fan.",
  ],
  quote: '“If you fail to find yourself, create yourself!”',
  resumeLink: 'Read the full résumé',
  stats: [
    // From the résumé. The earlier stats (10K+ products, 500+ daily orders, 99.9% uptime, 1000+ weekly posts) were not on it.
    { value: '15 min', label: 'Delivery delay cut per order with live GPS' },
    { value: '550+', label: 'Coding problems solved' },
    { value: '500+', label: 'Freshers taught in robotics workshops' },
    { value: '100+', label: 'Teams at the SIH internal round (runner-up)' },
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
      degree: 'Integrated B.Tech + M.Tech, Computer Science & Engineering', // as on the résumé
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

/* ================================================================== /hire page (Phase 9 prompt) */

/*
 * The freelance page at /hire, for clients (design/Hire me · for freelance clients.png).
 * Text marked `from design` is the PNG's; `from prompt` is the Phase 9 prompt's.
 * TODO(content) marks values only you can give, and `drafted` marks text written for this
 * page from existing content that you should read before launch.
 */

export type HireProjectType = 'mobile' | 'web' | 'ai';
export type HireStage = 'idea' | 'designs' | 'existing';

export interface HireScope {
  title: string;
  items: string[];
  /** e.g. "6–8 weeks". null = not set yet: the card says the timeline comes after the call. */
  timeline: string | null;
}

export interface HireCaseStudy {
  slug: string; // matches the stop section on the main page: #stop-<slug>
  title: string;
  /** Small label above the title, e.g. "Mobile · Real-time". Empty = not shown. */
  kicker: string;
  tech: string[];
  /** null = not written yet: the panel shows `pending` in its place. */
  problem: string | null;
  built: string | null;
  forUsers: string | null;
  video: string | null;
  image?: string;
}

const hireRoute = (slug: string) => routeProjects.find((p) => p.slug === slug);

export const hire = {
  meta: {
    title: 'Hire Sumit Kumar – React Native & AI developer', // from prompt
  },
  /** TODO(content): your Calendly link, e.g. "https://calendly.com/<you>/15min". Every "Book a call" button opens it. */
  calendlyUrl: '',
  /** TODO(content): your starting price, e.g. "$2,000". Empty = the FAQ leaves that sentence out. */
  startingPrice: '',
  nav: {
    links: [
      { label: 'Case studies', href: '#case-studies' },
      { label: 'Services', href: '#services' },
      { label: 'Process', href: '#process' },
      { label: 'FAQ', href: '#faq' },
    ], // from prompt
    book: 'Book a call', // from prompt
    logoHint: ', portfolio home',
  },
  hero: {
    greeting: "Hi, I'm Sumit", // from design
    role: 'Mobile & full-stack developer · India (IST)', // from design
    status: 'Taking new freelance projects', // from prompt
    headline: { lead: 'I build mobile apps and AI products ', accent: 'for startups.' }, // from prompt
    sub: 'From idea to launch-ready MVP with React Native, Next.js, Node.js and AI. Fixed quotes, a demo every week, and code you fully own.', // from design
    primaryCta: 'Book a free 15-min call', // from prompt
    secondaryCta: { label: 'See case studies', href: '#case-studies' }, // from prompt
    stats: [
      { value: '10,000+', label: 'users served at SCM' },
      { value: '2', label: 'remote internships' },
      // Résumé: "2100+ commits across production … projects". The design's "4 products" was not on it.
      { value: '2,100+', label: 'commits in production projects' },
    ], // from prompt
  },
  scoper: {
    label: '// scope your project in 10 seconds', // from design
    title: 'What are you building?', // from design
    typeLabel: 'Project type',
    types: [
      { id: 'mobile', label: 'Mobile app' },
      { id: 'web', label: 'Web app' },
      { id: 'ai', label: 'AI feature' },
    ] as { id: HireProjectType; label: string }[], // from prompt
    stageLabel: 'Where are you now?', // from design
    stages: [
      { id: 'idea', label: 'Just an idea' },
      { id: 'designs', label: 'Designs ready' },
      { id: 'existing', label: 'Existing app' },
    ] as { id: HireStage; label: string }[], // from prompt
    timelineUnknown: 'timeline on the call',
    note: 'Typical timeline. Your fixed quote comes after a short call.', // from design
    cta: 'Get a fixed quote →', // from design
    /*
     * Mobile + Just an idea is from the design. The other eight are drafted from the design's
     * service descriptions. TODO(content): read them, and set each timeline (null until you do).
     */
    results: {
      mobile: {
        idea: {
          title: 'iOS + Android app (React Native)',
          items: [
            'Sign-up, profiles and core screens',
            'Backend API and database',
            'Push notifications and analytics',
            'Store-ready builds for both platforms',
          ],
          timeline: '6–8 weeks',
        }, // from design
        designs: {
          title: 'iOS + Android app (React Native)',
          items: [
            'Your designs built screen by screen',
            'Backend API and database',
            'Push notifications and analytics',
            'Store-ready builds for both platforms',
          ],
          timeline: null, // TODO(content)
        }, // drafted
        existing: {
          title: 'Improve your existing app',
          items: [
            'Code and performance review',
            'New features from your roadmap',
            'Bug fixes and crash reporting',
            'Store releases for both platforms',
          ],
          timeline: null, // TODO(content)
        }, // drafted
      },
      web: {
        idea: {
          title: 'Web app (Next.js + Node.js)',
          items: [
            'Sign-up, user roles and core pages',
            'API and PostgreSQL database',
            'Admin dashboard',
            'Deployed to your own accounts',
          ],
          timeline: null, // TODO(content)
        }, // drafted
        designs: {
          title: 'Web app (Next.js + Node.js)',
          items: [
            'Your designs built page by page',
            'API and PostgreSQL database',
            'Admin dashboard',
            'Deployed to your own accounts',
          ],
          timeline: null, // TODO(content)
        }, // drafted
        existing: {
          title: 'Improve your existing web app',
          items: [
            'Code review and quick wins',
            'New features from your roadmap',
            'Performance and reliability fixes',
            'Releases to your hosting',
          ],
          timeline: null, // TODO(content)
        }, // drafted
      },
      ai: {
        idea: {
          title: 'AI feature for your product',
          items: [
            'One clear use case: document chat, smart search, summaries or an automation',
            'Connected to an LLM API',
            'Your data wired in through a secure API',
            'Shipped inside your app or as a web tool',
          ],
          timeline: null, // TODO(content)
        }, // drafted
        designs: {
          title: 'AI feature for your product',
          items: [
            'Your designs built as specified',
            'Connected to an LLM API',
            'Your data wired in through a secure API',
            'Shipped inside your app or as a web tool',
          ],
          timeline: null, // TODO(content)
        }, // drafted
        existing: {
          title: 'Add AI to your existing app',
          items: [
            'Pick the use case with the most value',
            'Connected to an LLM API',
            'Built into your current codebase',
            'Released to your users',
          ],
          timeline: null, // TODO(content)
        }, // drafted
      },
    } satisfies Record<HireProjectType, Record<HireStage, HireScope>>,
  },
  techLabel: 'I ship with', // from design
  tech: [
    'React Native',
    'Expo',
    'Next.js',
    'TypeScript',
    'Node.js',
    'PostgreSQL',
    'Redis',
    'LLM APIs',
    'Docker',
    'AWS',
  ], // from design
  services: {
    label: '// what I can build for you', // from design
    title: 'Three ways I can help', // from design
    hint: "hover for what's included", // from design
    includedLabel: "What's included",
    cards: [
      {
        badge: 'APP',
        title: 'Mobile app MVPs',
        text: 'Cross-platform iOS and Android apps in React Native, from first screen to store-ready build.',
        // The first list is the design's scoper list; the other two are drafted. TODO(content): review.
        included: [
          'Sign-up, profiles and core screens',
          'Backend API and database',
          'Push notifications and analytics',
          'Store-ready builds for both platforms',
        ],
      },
      {
        badge: 'WEB',
        title: 'Full-stack web apps',
        text: 'SaaS products, dashboards and internal tools with Next.js, Node.js and PostgreSQL.',
        included: [
          'Auth, user roles and core pages',
          'API and PostgreSQL database',
          'Admin dashboards',
          'Deployed to your own accounts',
        ],
      },
      {
        badge: 'AI',
        title: 'AI features',
        text: 'Add useful AI to your product: chat with documents, smart search, summaries and automations.',
        included: [
          'Chat with your documents',
          'Smart search',
          'Summaries and automations',
          'Built into your existing product',
        ],
      },
    ], // titles and text from design
  },
  caseStudies: {
    label: '// case studies', // from design
    title: "Products I've built end to end", // from design
    problemLabel: 'The problem', // from design
    builtLabel: 'What I built', // from design
    forUsersLabel: 'What it does for users', // from design
    pending: 'Write-up coming soon.',
    techLabel: 'Built with',
    likeThis: 'I want something like this', // from prompt
    fullCaseStudy: 'Full case study', // from prompt
    videoPlaceholder: (title: string) => `Demo video: ${title}`, // from design
    items: [
      {
        slug: 'devbus',
        title: 'DevBus',
        kicker: 'Mobile · Real-time', // from design
        tech: ['React Native', 'Expo', 'Node.js', 'PostGIS', 'Redis Streams', 'Socket.IO'], // from design
        problem:
          'Hill-route buses in Himachal have no live tracking, so riders wait at stops without knowing when the bus will come.', // from design
        built:
          'An Android app where riders on board share GPS in the background, a Redis Streams pipeline that map-matches and merges their points, and live updates over Socket.IO.', // from design
        forUsers:
          'Riders see buses moving on the map, get arrival predictions and receive a push alert before their bus reaches the stop.', // from design
        video: hireRoute('devbus')?.video ?? null,
        image: hireRoute('devbus')?.image,
      },
      // Nexa (route stop 04) has no content yet, so it has no case study here. TODO(content).
      {
        slug: 'hawkeye-ai',
        title: 'HawkEye AI',
        kicker: 'AI · Real-time', // drafted from the project description
        tech: hireRoute('hawkeye-ai')?.tech ?? [],
        // Drafted from the HawkEye AI description and résumé bullet. TODO(content): review.
        problem: 'Spotting attacks by reading server logs by hand is slow.',
        built:
          'A real-time pipeline that streams server logs over WebSockets into AI threat detection, attack diagnosis and automated firewall rules.',
        forUsers:
          'Threats are identified 60% faster than with manual log triage, across 1K+ events a day, with firewall rules generated at 98.4% confidence.',
        video: null, // TODO(content)
        image: hawkeyeImg,
      },
      {
        slug: 'devconnect',
        title: 'DevConnect',
        // Drafted only from the repo README (github.com/ThisIsSumit/dev-connect). TODO(content): review.
        kicker: 'Mobile · Social',
        tech: hireRoute('devconnect')?.tech ?? [],
        problem: null, // TODO(content)
        built:
          'An Expo app with a paged feed, Q&A, profiles and Firestore chat, on a Node.js API with PostgreSQL and Redis.',
        forUsers:
          'Developers post code, images and repos, ask questions, follow each other, chat, and get push notifications.',
        video: null, // TODO(content)
        image: hireRoute('devconnect')?.image,
      },
    ] satisfies HireCaseStudy[],
  },
  process: {
    label: "// how we'd work together", // from design
    title: 'No surprises, from call to launch', // from design
    sub: 'Tap a stop to see what happens there.', // from design
    stopLabel: 'STOP', // from design: "STOP 01 · Day 1"
    busLabel: (title: string) => `The bus is at: ${title}`,
    stops: [
      {
        when: 'Day 1',
        title: 'Free call',
        text: 'We talk through your idea, users and budget. I ask the awkward questions early.',
      },
      {
        when: 'Day 2-3',
        title: 'Fixed quote',
        text: 'A written scope, timeline and price. No hourly surprises, no hidden extras.',
      },
      {
        when: 'Every week',
        title: 'Weekly demos',
        text: 'You get a working build to try every week, plus short async updates in between.',
      },
      {
        when: 'Final week',
        title: 'Launch + handover',
        text: 'Deployed, documented and in your accounts. 30 days of bug fixes included.',
      },
    ], // from design
  },
  why: {
    title: 'Why work with me', // screen readers only: the design has no visible heading here
    cards: [
      {
        title: 'Shipped to real users',
        text: 'Two remote internships building production apps and APIs, including systems serving 10,000+ users.',
      },
      {
        title: 'Mobile and backend in one person',
        text: 'One developer for the app, the API and the database, so nothing gets lost between teams.',
      },
      {
        title: 'Clear and on time',
        text: 'Fixed scope, weekly demos and written updates. You always know what is done and what is next.',
      },
    ], // from design
  },
  faq: {
    label: '// questions clients ask', // from design
    title: 'FAQ', // from design
    // Questions from design. Answers: "after launch" is from design; the others are drafted
    // from the page's own promises. TODO(content): confirm the time-zone and NDA answers.
    items: [
      {
        q: 'How much does a project cost?',
        a: (price: string) =>
          `Every project gets a fixed price, agreed after a free 15-minute call once we know the scope.${price ? ` Projects start at ${price}.` : ''}`,
      },
      {
        q: 'Who owns the code?',
        a: () =>
          'You do. At handover everything is deployed, documented and in your own accounts, and the code is yours to keep.',
      },
      {
        q: 'How do we communicate across time zones?',
        a: () =>
          "I'm in India (IST) and work async: a working build to try every week, short written updates in between, and a call when it helps.",
      },
      {
        q: 'What happens after launch?',
        a: () =>
          'Bug fixes are included for 30 days. After that, I can keep improving the product on a monthly plan.',
      },
      {
        q: 'Can you sign an NDA?',
        a: () => "Yes. I'm happy to sign your NDA before you share the details.",
      },
    ],
  },
  booking: {
    label: '// next stop: your project', // from design
    title: "Tell me what you're building.", // from prompt
    sub: 'A free 15-minute call with me directly, no sales team. You leave with a clear plan and a fixed quote, whether or not we work together.', // from design
    primaryCta: 'Book a free 15-min call', // from design
    copyEmail: (email: string) => `Copy ${email}`,
    copied: '✓ Email copied', // from prompt
    note: 'Replies within 24 hours · Upwork contracts welcome', // from design
  },
  footer: {
    text: 'Sumit Kumar · Mobile & full-stack developer', // from design
    portfolio: 'Portfolio', // from design
    github: 'GitHub', // from design
  },
};
