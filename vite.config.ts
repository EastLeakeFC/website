/// <reference types="vitest" />
// A plain `.ts` config, unlike clubsPlatform's `vite.config.mts`. That file is
// `.mts` only because `@posthog/rollup-plugin` is ESM-only and would fail to
// load under CommonJS; this site ships no analytics, so the constraint is gone.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'functions/**/*.test.ts'],
    setupFiles: ['./vitest.setup.ts'],
  },
});
