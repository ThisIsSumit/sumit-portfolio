import type { ReactNode } from 'react';

/**
 * Marks an interactive part of the pre-rendered /hire page. The page is served as static HTML
 * (scripts/prerender-hire.mjs); only islands are hydrated with React (src/hire/islands.tsx), so
 * the rest of the page costs no JavaScript. `display: contents` keeps the wrapper out of layout.
 */
export function Island({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div data-island={name} className="contents">
      {children}
    </div>
  );
}
