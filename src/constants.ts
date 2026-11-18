import { ExternalLink, Github, Instagram, Linkedin, PlayCircle, Twitter } from 'lucide-react';
import type {
  Certification,
  Education,
  Experience,
  Project,
  SocialLink,
  Stat,
  TechCategory,
} from './types';

import docusense from './assets/projects/Docusense.webp';
import giftgraph from './assets/projects/giftgraph.webp';
import hawkeyeAI from './assets/projects/Hawkeye.webp';
import shikshaSaathi from './assets/projects/siksha-sathi.webp';
import moneyManager from './assets/projects/Money-Manager.webp';
import linguachat from './assets/projects/Linguachat.webp';

export const GITHUB_URL = 'https://github.com/ThisIsSumit';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/sumitthisside';
export const CERTIFICATIONS_URL = `${LINKEDIN_URL}/details/certifications/`;

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'LinkedIn', href: LINKEDIN_URL, icon: Linkedin },
  { label: 'GitHub', href: GITHUB_URL, icon: Github },
  { label: 'Instagram', href: 'https://www.instagram.com/s.u.m.i.t_this_side', icon: Instagram },
  { label: 'X (Twitter)', href: 'https://x.com/SumitKumar70774', icon: Twitter },
];

export const HERO_STATS: Stat[] = [
  { value: 3, label: 'Engineering internships' },
  { value: 1500, suffix: '+', label: 'GitHub contributions in 2025' },
  { value: 6, label: 'Projects built end-to-end' },
];

export const ABOUT_STATS: Stat[] = [
  { value: 10, suffix: 'K+', label: 'Products managed in admin dashboards' },
  { value: 500, suffix: '+', label: 'Daily orders powered in production' },
  { value: 99.9, decimals: 1, suffix: '%', label: 'Uptime on Firebase messaging' },
  { value: 1000, suffix: '+', label: 'Weekly posts automated' },
];

export const PROJECTS: Project[] = [
  {
    id: 1,
    title: 'DocuSense',
    tagline: 'AI document intelligence platform',
    description:
      'AI-powered document intelligence platform. Documents flow through an async ingestion queue (BullMQ + Redis) into pgvector, and a RAG pipeline answers questions with sub-300ms retrieval over 10K+ chunks.',
    type: 'Product',
    featured: true,
    image: docusense,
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
      { label: 'GitHub', url: `${GITHUB_URL}/docusense`, icon: Github },
      {
        label: 'Demo Video',
        url: 'https://drive.google.com/drive/folders/1m346YrftNa7BoNAM7Y0usseOjjmUx0jD?usp=drive_link',
        icon: PlayCircle,
      },
    ],
  },
  {
    id: 2,
    title: 'GiftGraph',
    tagline: 'Agentic gift concierge',
    description:
      'Agentic gift-recommendation concierge built on LangGraph, chaining intent parsing, catalog search, and budget validation.',
    type: 'Project',
    featured: true,
    image: giftgraph,
    tech: ['LangGraph', 'JavaScript', 'AI Agents', 'Firebase'],
    highlights: [
      { value: '3-stage', label: 'agent graph' },
      { value: 'Intent', label: 'parsing' },
      { value: 'Budget', label: 'validation' },
    ],
    links: [
      { label: 'GitHub', url: `${GITHUB_URL}/giftgraph`, icon: Github },
      { label: 'Live Demo', url: 'https://giftgraph-814bb.web.app', icon: ExternalLink },
    ],
  },
  {
    id: 3,
    title: 'HawkEye AI',
    tagline: 'Real-time threat intelligence',
    description:
      'Real-time threat intelligence pipeline: server logs stream over WebSockets into AI threat detection, attack diagnosis and automated firewall rules — processing 1K+ events a day.',
    type: 'Project',
    featured: true,
    image: hawkeyeAI,
    tech: ['TypeScript', 'WebSockets', 'Docker', 'AI'],
    highlights: [
      { value: '1K+', label: 'events per day' },
      { value: '60%', label: 'faster threat detection' },
      { value: '98.4%', label: 'AI confidence' },
    ],
    links: [{ label: 'GitHub', url: `${GITHUB_URL}/hawkeye-ai`, icon: Github }],
  },
  {
    id: 4,
    title: 'Shiksha Saathi',
    tagline: 'AI teacher assistant for rural India',
    description:
      'Offline-first AI teacher assistant for rural India. Generates Hindi lesson plans and keeps three connected portals — teacher, student and parent — in sync.',
    type: 'Product',
    featured: true,
    image: shikshaSaathi,
    tech: ['Flutter', 'Node.js', 'PostgreSQL', 'Redis', 'OpenRouter API'],
    highlights: [
      { value: '3', label: 'connected portals' },
      { value: 'Hindi', label: 'AI lesson plans' },
      { value: '<300ms', label: 'API response' },
    ],
    links: [{ label: 'GitHub', url: `${GITHUB_URL}/shiksha-saathi`, icon: Github }],
  },
  {
    id: 5,
    title: 'LinguaChat',
    tagline: 'Real-time multilingual chat',
    description:
      'Real-time multilingual chat platform with Socket.IO messaging and Claude Haiku-powered translation.',
    type: 'Project',
    featured: false,
    image: linguachat,
    tech: ['Flutter', 'Node.js', 'Socket.IO', 'Claude API', 'Redis', 'PostgreSQL', 'Hive', 'JWT'],
    highlights: [
      { value: '12', label: 'languages' },
      { value: '<200ms', label: 'latency' },
      { value: '98%+', label: 'delivery reliability' },
    ],
    links: [
      { label: 'App', url: `${GITHUB_URL}/Multilingual-Chat-linguaflow`, icon: Github },
      { label: 'Backend', url: `${GITHUB_URL}/Multilingual-Chat-backend`, icon: Github },
      {
        label: 'Demo Video',
        url: 'https://drive.google.com/drive/folders/1nbeP4Qgwf8dIToufTQhscuaaUf1SZ7ve?usp=drive_link',
        icon: PlayCircle,
      },
    ],
  },
  {
    id: 6,
    title: 'Money Manager',
    tagline: 'Personal finance tracker',
    description:
      'Finance tracker with income/expense categorization and optimized PostgreSQL schemas for real-time reports.',
    type: 'Project',
    featured: false,
    image: moneyManager,
    tech: ['React', 'Spring Boot', 'Spring Security', 'PostgreSQL'],
    highlights: [
      { value: 'Live', label: 'financial reports' },
      { value: 'Secure', label: 'Spring Security auth' },
    ],
    links: [
      { label: 'GitHub', url: `${GITHUB_URL}/money-manager-react`, icon: Github },
      {
        label: 'Live Demo',
        url: 'https://money-manager-react-mocha.vercel.app/',
        icon: ExternalLink,
      },
    ],
  },
];

export const EXPERIENCES: Experience[] = [
  {
    id: 1,
    company: 'Grocery on Wheels',
    role: 'Flutter Developer Intern',
    period: 'Oct 2025 – Mar 2026',
    technologies: ['Flutter', 'Dart', 'REST APIs', 'State Management', 'Caching'],
    highlights: [
      { value: '~40%', label: 'faster app' },
      { value: '200+', label: 'support chats / day' },
      { value: '20+', label: 'features shipped' },
    ],
    points: [
      'Developed 20+ cross-platform features using Flutter with a scalable and reusable architecture.',
      'Implemented real-time in-app customer support chat handling 200+ user interactions daily.',
      'Improved app performance by ~40% using data prefetching, lazy loading, and caching strategies.',
      'Migrated the inventory management module (~10k+ products) from React to Flutter.',
      'Reduced unnecessary widget rebuilds and optimized memory usage, improving UI responsiveness by ~30%.',
      'Managed App Store deployment and release cycles for production updates.',
    ],
  },
  {
    id: 2,
    company: 'SCM Software Lab',
    role: 'Software Engineer Intern',
    period: 'May 2025 – Aug 2025',
    technologies: ['Flutter', 'Java', 'Spring Boot', 'PostgreSQL', 'Kafka'],
    highlights: [
      { value: '500+', label: 'daily orders' },
      { value: '1K+', label: 'Kafka events / day' },
      { value: '15+', label: 'REST APIs' },
    ],
    points: [
      'Built the complete Flutter delivery partner app supporting order flow, delivery tracking, and wallet features for 500+ daily orders.',
      'Developed 15+ REST APIs using Spring Boot and PostgreSQL to power real-time delivery and order operations.',
      'Implemented an event-driven architecture using Kafka to process 1000+ asynchronous order and delivery events per day.',
      'Optimized mobile performance and API response times, reducing delivery workflow delays by ~30%.',
    ],
  },
  {
    id: 3,
    company: 'Pragament Tech Solutions',
    role: 'SDE Intern',
    period: 'Oct 2024 – Jan 2025',
    technologies: ['Java', 'Spring Boot', 'Microservices', 'React'],
    highlights: [
      { value: 'Java', label: 'microservices' },
      { value: 'React', label: 'integration' },
    ],
    points: [
      'Contributed to enterprise-level software development using Java and Spring Boot.',
      'Worked on microservices architecture and frontend integration with React.',
      'Participated in collaborative problem-solving and code reviews.',
    ],
  },
  {
    id: 4,
    company: 'Robotics Society, NIT Hamirpur',
    role: 'Coordinator',
    period: 'Jul 2023 – Jul 2025',
    technologies: ['Leadership', 'Project Management', 'Robotics'],
    highlights: [
      { value: '2 yrs', label: 'leadership' },
      { value: 'Events', label: '& workshops' },
    ],
    points: [
      'Led a team of students in organizing robotics events and workshops.',
      'Managed project timelines and resources for society initiatives.',
      'Previously served as an Executive Member (Aug 2023 – Jul 2024).',
    ],
  },
];

export const TECH_STACK: TechCategory[] = [
  { title: 'Languages', skills: ['Java', 'Dart', 'JavaScript', 'TypeScript', 'Python', 'Go'] },
  {
    title: 'Mobile & Frontend',
    skills: ['Flutter', 'React', 'Next.js', 'State Management'],
  },
  {
    title: 'Backend & Systems',
    skills: ['Spring Boot', 'Node.js', 'Microservices', 'REST APIs', 'Kafka', 'WebSockets'],
  },
  {
    title: 'Data & Infra',
    skills: ['PostgreSQL', 'Redis', 'MongoDB', 'Firebase', 'BullMQ', 'Docker'],
  },
  { title: 'AI', skills: ['RAG', 'pgvector', 'LangGraph', 'Claude API', 'OpenRouter'] },
  { title: 'Tools', skills: ['Git & GitHub', 'Notion', 'Slack'] },
];

export const EDUCATION: Education[] = [
  {
    institution: 'NIT Hamirpur',
    degree: 'B.Tech in Computer Science',
    period: 'Jan 2022 – Jul 2027',
  },
];

export const CERTIFICATIONS: Certification[] = [
  { title: 'Solutions Architecture Job Simulation', issuer: 'AWS APAC' },
  { title: 'Software Engineering Job Simulation', issuer: 'Telstra' },
  { title: 'Flutter & Dart – The Complete Guide', issuer: 'Professional certification' },
  { title: 'Java Course – Mastering the Fundamentals', issuer: 'Professional certification' },
];

export const SPOKEN_LANGUAGES = ['English (Professional)', 'Hindi (Native)'];
