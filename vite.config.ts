/// <reference types="vitest" />
// A plain `.ts` config, unlike clubsPlatform's `vite.config.mts`. That file is
// `.mts` only because `@posthog/rollup-plugin` is ESM-only and would fail to
// load under CommonJS; this site ships no analytics, so the constraint is gone.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { build as esbuild } from 'esbuild';
import { publicPages, rewriteMeta, robotsTxt, sitemapXml } from './src/content/meta';
import links from './src/content/links.json';

function clubHtml(): Plugin {
  let outDir = 'dist';
  let root = process.cwd();
  return {
    name: 'club-html',
    configResolved(config) {
      outDir = config.build.outDir;
      root = config.root;
    },
    transformIndexHtml(html) {
      const home = publicPages()[0];
      return home ? rewriteMeta(html, home) : html;
    },
    closeBundle() {
      const dist = path.resolve(root, outDir);
      const built = readFileSync(path.join(dist, 'index.html'), 'utf8');
      // Each page is a flat file (`club.html`, `club/fees.html`), not
      // `club/index.html`. Cloudflare Pages serves a flat file at the address
      // with no slash, the same address as the canonical tag and the sitemap.
      // A folder index would 308 `/club` to `/club/`, so every canonical URL
      // would point at a redirect. Pages finds these files itself, so
      // `_redirects` needs no rule per page.
      for (const page of publicPages()) {
        if (page.path === '/') continue;
        const file = path.join(dist, `${page.path.slice(1)}.html`);
        mkdirSync(path.dirname(file), { recursive: true });
        writeFileSync(file, rewriteMeta(built, page));
      }
      writeFileSync(path.join(dist, 'sitemap.xml'), sitemapXml());
      writeFileSync(path.join(dist, 'robots.txt'), robotsTxt());
    },
  };
}

const THEME_BOOT_ENTRY = 'src/themeBoot.ts';
const THEME_BOOT_FILE = 'theme-boot.js';

/**
 * Serves src/themeBoot.ts as /theme-boot.js: one small classic script, bundled
 * with the theme rules it imports. index.html loads it in <head>, where it runs
 * before first paint. Vite's own output is module scripts, which are deferred
 * and would run too late, so this one file is bundled separately.
 */
function themeBoot(): Plugin {
  let root = process.cwd();
  const bundle = async (minify: boolean) => {
    const result = await esbuild({
      entryPoints: [path.resolve(root, THEME_BOOT_ENTRY)],
      bundle: true,
      format: 'iife',
      target: 'es2017',
      minify,
      write: false,
    });
    return result.outputFiles[0].text;
  };
  return {
    name: 'theme-boot',
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      server.middlewares.use(`/${THEME_BOOT_FILE}`, (_req, res, next) => {
        bundle(false).then((code) => {
          res.setHeader('Content-Type', 'text/javascript');
          res.end(code);
        }, next);
      });
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: THEME_BOOT_FILE, source: await bundle(true) });
    },
  };
}

const feed = new URL(links.feedUrl);

export default defineConfig({
  base: '/',
  plugins: [react(), clubHtml(), themeBoot()],
  build: {
    outDir: 'dist',
    // Never inline a font as a data: URI. The CSP is `font-src 'self'`, which
    // blocks data: fonts, so every font must be a real file on this origin.
    assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf)$/i.test(file) ? false : undefined),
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
