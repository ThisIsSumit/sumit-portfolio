/**
 * Pre-renders /hire after `vite build`: renders src/hire/prerender.tsx with Vite's SSR build and
 * writes the HTML into dist/hire/index.html. The page then paints before any JavaScript runs,
 * and src/hire/main.tsx only hydrates its interactive islands.
 */
import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = fileURLToPath(new URL('../node_modules/.prerender-hire/', import.meta.url));
const page = fileURLToPath(new URL('../dist/hire/index.html', import.meta.url));

process.env.NODE_ENV = 'production';
await build({
  root,
  mode: 'production',
  logLevel: 'warn',
  build: {
    ssr: 'src/hire/prerender.tsx',
    outDir,
    emptyOutDir: true,
    rollupOptions: { input: 'src/hire/prerender.tsx', output: { manualChunks: undefined } },
  },
});

const { render } = await import(pathToFileURL(`${outDir}prerender.js`).href);
const html = await readFile(page, 'utf8');
const marker = '<div id="root"></div>';
if (!html.includes(marker))
  throw new Error(`prerender: ${marker} not found in dist/hire/index.html`);
await writeFile(page, html.replace(marker, `<div id="root">${render()}</div>`));
await rm(outDir, { recursive: true, force: true });
console.log('prerender: dist/hire/index.html written');
