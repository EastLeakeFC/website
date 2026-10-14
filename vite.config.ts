/// <reference types="vitest" />
// A plain `.ts` config, unlike clubsPlatform's `vite.config.mts`. That file is
// `.mts` only because `@posthog/rollup-plugin` is ESM-only and would fail to
// load under CommonJS; this site ships no analytics, so the constraint is gone.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { publicPages, rewriteMeta, robotsTxt, sitemapXml } from './src/content/meta';
import links from './src/content/links.json';

function clubHtml(): Plugin {
  const values: Record<string, string> = {
    __FONTS_HREF__: links.fontsHref,
    __FONTS_ORIGIN__: links.fontsOrigin,
    __FONTS_STATIC__: links.fontsStatic,
  };
  let outDir = 'dist';
  let root = process.cwd();
  return {
    name: 'club-html',
    configResolved(config) {
      outDir = config.build.outDir;
      root = config.root;
    },
    transformIndexHtml(html) {
      const withFonts = Object.entries(values).reduce(
        (page, [token, value]) => page.split(token).join(value),
        html,
      );
      const home = publicPages()[0];
      return home ? rewriteMeta(withFonts, home) : withFonts;
    },
    closeBundle() {
      const dist = path.resolve(root, outDir);
      const built = readFileSync(path.join(dist, 'index.html'), 'utf8');
      for (const page of publicPages()) {
        if (page.path === '/') continue;
        const dir = path.join(dist, page.path.slice(1));
        mkdirSync(dir, { recursive: true });
        writeFileSync(path.join(dir, 'index.html'), rewriteMeta(built, page));
      }
      writeFileSync(path.join(dist, 'sitemap.xml'), sitemapXml());
      writeFileSync(path.join(dist, 'robots.txt'), robotsTxt());
      // A path like /teams/bantams is not a file, so the SPA splat would otherwise
      // serve the home page's head to crawlers. Point each real page at its own HTML.
      const existing = readFileSync(path.join(root, 'public/_redirects'), 'utf8');
      const rules = publicPages()
        .filter((page) => page.path !== '/')
        .map((page) => `${page.path}  ${page.path}/index.html  200`)
        .join('\n');
      writeFileSync(path.join(dist, '_redirects'), `${rules}\n${existing}`);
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
