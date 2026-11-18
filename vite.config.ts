import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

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

export default defineConfig({
  base: resolveBase(),
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Separate long-lived vendor chunks so redeploys only bust the small app chunk.
        manualChunks: {
          react: ['react', 'react-dom', 'react-dom/client'],
          motion: ['motion/react'],
        },
      },
    },
  },
});
