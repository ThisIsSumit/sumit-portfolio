import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { ISLANDS } from './islands';

/*
 * Loaded by src/hire/main.tsx after the first paint (or on the first interaction). In production the page arrives pre-rendered (scripts/prerender-hire.mjs): only
 * the islands are hydrated. In development the HTML is empty, so the whole page is rendered.
 */
const islands = document.querySelectorAll<HTMLElement>('[data-island]');
if (islands.length) {
  for (const el of islands) {
    const make = ISLANDS[el.dataset.island ?? ''];
    if (make) hydrateRoot(el, <StrictMode>{make()}</StrictMode>);
  }
} else {
  void import('./HirePage').then(({ HirePage }) => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <HirePage />
      </StrictMode>,
    );
  });
}
