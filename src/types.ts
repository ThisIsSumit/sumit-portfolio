import type { LucideIcon } from 'lucide-react';

export interface Link {
  label: string;
  url: string;
  icon: LucideIcon;
}

/** A short, scannable metric: e.g. { value: '<300ms', label: 'vector retrieval' } */
export interface Highlight {
  value: string;
  label: string;
}

export interface Project {
  id: number;
  title: string;
  tagline: string;
  description: string;
  type: 'Product' | 'Open Source' | 'Project';
  /** Featured projects get large visual treatment; the rest render as compact rows. */
  featured: boolean;
  image: string;
  tech: string[];
  highlights: Highlight[];
  links: Link[];
}

export interface Education {
  institution: string;
  degree: string;
  period: string;
}

export interface Certification {
  title: string;
  issuer: string;
}

export interface Stat {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}
