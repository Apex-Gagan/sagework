import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Everything but Vite's own files: the pages and the API, which are Django's. */
const DJANGO = '^/(?!@|src/|node_modules/|__)';

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  // .env holds secrets, and all that is built here can be read by anyone. So Vite never opens it:
  // what the app needs to know, Django puts in the page.
  envDir: false,
  // Django serves the HTML (backend/pages/templates/pages/site.html).
  appType: 'custom',
  // Django serves the build as its static files, and finds their names in the manifest.
  base: command === 'build' ? '/static/' : '/',
  server: {
    // The header has Django load React from here instead of from the last build.
    proxy: { [DJANGO]: { target: 'http://127.0.0.1:8000', headers: { 'X-Vite-Dev': '1' } } },
  },
  build: {
    outDir: '../backend/dist',
    emptyOutDir: true,
    manifest: true,
    // Minifying drops the unprefixed `backdrop-filter`, which turns off the glass effect.
    cssMinify: false,
    // three.js is ~600 kB on its own and the hero needs it on first paint.
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      input: 'src/main.tsx',
      output: {
        codeSplitting: {
          groups: [{ name: 'three', test: /node_modules[\/]three[\/]/ }],
        },
      },
    },
  },
}));
