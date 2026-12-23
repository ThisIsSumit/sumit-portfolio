import { renderToString } from 'react-dom/server';
import { HirePage } from './HirePage';

/** Server render of /hire, used at build time by scripts/prerender-hire.mjs. */
export function render(): string {
  return renderToString(<HirePage />);
}
