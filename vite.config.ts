/// <reference types="vitest" />
// A plain `.ts` config, unlike clubsPlatform's `vite.config.mts`. That file is
// `.mts` only because `@posthog/rollup-plugin` is ESM-only and would fail to
// load under CommonJS; this site ships no analytics, so the constraint is gone.
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import copy from './src/content/copy.json';
import links from './src/content/links.json';

function clubHtml(): Plugin {
  const values: Record<string, string> = {
    __CLUB_TITLE__: copy.meta.title,
    __CLUB_DESCRIPTION__: copy.meta.description,
    __CLUB_SOCIAL__: copy.meta.socialDescription,
    __FONTS_HREF__: links.fontsHref,
    __FONTS_ORIGIN__: links.fontsOrigin,
    __FONTS_STATIC__: links.fontsStatic,
    __FAVICON__: links.favicon,
  };
  return {
    name: 'club-html',
    transformIndexHtml(html) {
      return Object.entries(values).reduce((page, [token, value]) => page.split(token).join(value), html);
    },
  };
}

const feed = new URL(links.feedUrl);

export default defineConfig({
  base: '/',
  plugins: [react(), clubHtml()],
  build: {
    outDir: 'dist',
  },
  // Dev only. Production and the Cloudflare preview hit functions/api/fixtures.ts,
  // which is what the CSP allows (`connect-src 'self'`).
  server: {
    proxy: {
      [links.fixturesApi]: {
        target: feed.origin,
        changeOrigin: true,
        rewrite: () => feed.pathname,
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'functions/**/*.test.ts'],
    setupFiles: ['./vitest.setup.ts'],
  },
});
