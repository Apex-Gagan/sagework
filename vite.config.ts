import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Every photo and video comes from the R2 bucket. Without its address the site would ship with
  // broken media, so stop here instead.
  if (!loadEnv(mode, process.cwd(), 'VITE_').VITE_MEDIA_BASE_URL) {
    throw new Error(
      'VITE_MEDIA_BASE_URL is not set. Add it to .env (see .env.example) or to the hosting project.',
    );
  }

  return {
    plugins: [react()],
    build: {
      // Minifying drops the unprefixed `backdrop-filter`, which turns off the glass effect.
      cssMinify: false,
      // three.js is ~600 kB on its own and the hero needs it on first paint.
      chunkSizeWarningLimit: 700,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [{ name: 'three', test: /node_modules[\/]three[\/]/ }],
          },
        },
      },
    },
  };
});
