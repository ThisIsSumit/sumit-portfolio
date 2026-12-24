import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Connect, type Plugin } from 'vite';

// A NODE_ENV=development left in the shell (or the user environment) would make `vite build`
// bundle React's development build: twice the size and much slower. Builds are always production.
if (process.argv.includes('build')) process.env.NODE_ENV = 'production';

/**
 * GitHub Pages serves the site from /<repo-name>/.
 * VITE_BASE_PATH overrides this (e.g. "/" for a custom domain).
 */
function resolveBase(): string {
  let override = process.env.VITE_BASE_PATH?.trim().replace(/^['"]+|['"]+$/g, '');
  if (override?.startsWith('http')) {
    override = new URL(override).pathname;
  }
  if (override) {
    const withLeading = override.startsWith('/') ? override : `/${override}`;
    return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
  }

  const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
  return process.env.GITHUB_ACTIONS === 'true' && repoName ? `/${repoName}/` : '/';
}

function emailPlaceholder(): Plugin {
  const email = (process.env.VITE_EMAIL_ADDRESS ?? '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return {
    name: 'email-placeholder',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace(/%VITE_EMAIL_ADDRESS%/g, email),
    },
  };
}

/**
 * GitHub Pages answers /hire with a redirect to /hire/. The dev and preview servers don't: they
 * serve the portfolio's index.html for /hire instead. Redirect it the same way there.
 */
function hireTrailingSlash(): Plugin {
  const redirect =
    (base: string): Connect.NextHandleFunction =>
    (req, res, next) => {
      const [path, query] = (req.url ?? '').split('?');
      if (path !== `${base}hire`) return next();
      res.statusCode = 301;
      res.setHeader('Location', `${base}hire/${query ? `?${query}` : ''}`);
      res.end();
    };
  return {
    name: 'hire-trailing-slash',
    configureServer: (server) => void server.middlewares.use(redirect(server.config.base)),
    configurePreviewServer: (server) => void server.middlewares.use(redirect(server.config.base)),
  };
}

export default defineConfig({
  base: resolveBase(),
  plugins: [emailPlaceholder(), react(), tailwindcss(), hireTrailingSlash()],
  build: {
    rollupOptions: {
      // Two pages: the portfolio, and /hire (its own lightweight bundle, see src/hire/main.tsx).
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        hire: fileURLToPath(new URL('./hire/index.html', import.meta.url)),
      },
      output: {
        // Separate long-lived vendor chunks so redeploys only bust the small app chunk.
        // React (with jsx-runtime and scheduler) stays out of the motion chunk, so the first
        // paint loads React alone; motion comes with the sections below the hero.
        manualChunks(id) {
          // Top-level packages only: R3F keeps its own scheduler, which belongs with the 3D chunk.
          const parts = id.split(/node_modules[\\/]/);
          if (parts.length !== 2) return;
          if (/^(react|react-dom|scheduler)[\\/]/.test(parts[1])) return 'react';
          if (/^(motion|framer-motion|motion-dom|motion-utils)[\\/]/.test(parts[1])) return 'motion';
        },
      },
    },
  },
});
