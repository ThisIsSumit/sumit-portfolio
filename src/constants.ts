import { ExternalLink, Github, PlayCircle } from 'lucide-react';
import type { Certification, Education, Project, Stat } from './types';

import docusense from './assets/projects/Docusense.webp';
import giftgraph from './assets/projects/giftgraph.webp';
import hawkeyeAI from './assets/projects/Hawkeye.webp';
import shikshaSaathi from './assets/projects/siksha-sathi.webp';
import moneyManager from './assets/projects/Money-Manager.webp';
import linguachat from './assets/projects/Linguachat.webp';

export const GITHUB_URL = 'https://github.com/ThisIsSumit';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/sumitthisside';
export const CERTIFICATIONS_URL = `${LINKEDIN_URL}/details/certifications/`;

export const ABOUT_STATS: Stat[] = [
  // From the résumé. The earlier stats (10K+ products, 500+ daily orders, 99.9% uptime, 1000+ weekly posts) were not on it.
  { value: 15, suffix: ' min', label: 'Delivery delay cut per order with live GPS' },
  { value: 550, suffix: '+', label: 'Coding problems solved' },
  { value: 500, suffix: '+', label: 'Freshers taught in robotics workshops' },
  { value: 100, suffix: '+', label: 'Teams at the SIH internal round (runner-up)' },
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

export const EDUCATION: Education[] = [
  {
    institution: 'NIT Hamirpur',
    degree: 'Integrated B.Tech + M.Tech, Computer Science & Engineering', // as on the résumé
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
