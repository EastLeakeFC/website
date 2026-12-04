import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { canonicalUrl, metaForPath, NOT_FOUND, ogImageUrl, publicPages, redirectTarget, rewriteMeta, robotsTxt, sitemapXml } from './meta';

const HEAD = `<!DOCTYPE html><html><head>
<title>East Leake FC</title>
<meta name="description" content="East Leake FC — Bantams, Ladies and Robins. Teams and how to find the club." />
<link rel="canonical" href="https://eastleakefc.co.uk/" />
<meta property="og:title" content="East Leake FC" />
<meta property="og:description" content="East Leake FC — Bantams, Ladies and Robins. Teams and how to find the club." />
<meta property="og:url" content="https://eastleakefc.co.uk/" />
<meta property="og:image" content="https://eastleakefc.co.uk/images/og.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="East Leake FC" />
<meta name="twitter:description" content="East Leake FC — Bantams, Ladies and Robins. Teams and how to find the club." />
<meta name="twitter:image" content="https://eastleakefc.co.uk/images/og.png" />
</head><body></body></html>`;

describe('page meta', () => {
  it('gives every public page its own title and an absolute canonical URL', () => {
    const pages = publicPages();
    expect(pages.map((page) => page.path)).toEqual([
      '/',
      '/teams/bantams',
      '/teams/ladies',
      '/teams/robins',
      '/visit',
      '/contact',
      '/club',
      '/club/find-a-team',
      '/club/committee',
      '/club/documents',
      '/club/welfare',
      '/club/fees',
      '/club/100-club',
      '/club/privacy',
    ]);
    expect(metaForPath('/club/committee')?.title).toBe('Committee — East Leake FC');
    expect(metaForPath('/teams/bantams')?.title).toBe('Bantams — East Leake FC');
    expect(canonicalUrl('/teams/bantams/')).toBe('https://eastleakefc.co.uk/teams/bantams');
    expect(ogImageUrl()).toBe('https://eastleakefc.co.uk/images/og.png');
  });

  it('writes the share card into the head crawlers actually read', () => {
    const page = metaForPath('/visit');
    expect(page).not.toBeNull();
    const html = rewriteMeta(HEAD, page!);
    expect(html).toContain('<title>Find us — East Leake FC</title>');
    expect(html).toContain('property="og:url" content="https://eastleakefc.co.uk/visit"');
    expect(html).toContain('property="og:image" content="https://eastleakefc.co.uk/images/og.png"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).not.toContain('favicon.svg');
    expect(html).not.toContain('name="robots"');
  });

  it('marks an unknown address noindex', () => {
    const html = rewriteMeta(HEAD, NOT_FOUND, '/no-such-page');
    expect(html).toContain('<title>Pitch not found — East Leake FC</title>');
    expect(html).toContain('name="robots" content="noindex"');
    expect(html).toContain('href="https://eastleakefc.co.uk/no-such-page"');
  });

  it('sends /teams home on the host that was asked', () => {
    expect(redirectTarget('/teams', 'https://mvp.eastleakefc.pages.dev')).toBe('https://mvp.eastleakefc.pages.dev/');
    expect(redirectTarget('/pathways', 'https://eastleakefc.co.uk')).toBeNull();
    expect(redirectTarget('/visit', 'https://eastleakefc.co.uk')).toBeNull();
  });

  it('lists the public pages in the sitemap and does not disallow the host', () => {
    const sitemap = sitemapXml();
    expect(sitemap).toContain('<loc>https://eastleakefc.co.uk/teams/ladies</loc>');
    expect(sitemap).not.toContain('/teams/under-5s');
    expect(robotsTxt()).toContain('Allow: /');
    expect(robotsTxt()).toContain('Sitemap: https://eastleakefc.co.uk/sitemap.xml');
    expect(robotsTxt()).not.toContain('Disallow');
  });

  it('ships a PNG share image, not the favicon', () => {
    const bytes = readFileSync('public/images/og.png');
    expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  });
});

// The CSP in public/_headers is `script-src 'self'`, so an inline <script> in the
// page template is silently blocked in production. Every page is built from this
// template, so one check here covers them all.
describe('page template', () => {
  const html = readFileSync('index.html', 'utf8');

  it('has no inline script for the CSP to block', () => {
    const scripts = html.match(/<script\b[^>]*>/g) ?? [];
    expect(scripts.length).toBeGreaterThan(0);
    for (const tag of scripts) expect(tag, tag).toMatch(/\ssrc="/);
  });

  it('loads the theme boot file after the icons it switches', () => {
    const boot = html.indexOf('<script src="/theme-boot.js"></script>');
    expect(boot).toBeGreaterThan(-1);
    expect(boot).toBeGreaterThan(html.indexOf('rel="icon"'));
    expect(boot).toBeGreaterThan(html.indexOf('rel="apple-touch-icon"'));
    expect(boot).toBeGreaterThan(html.indexOf('name="theme-color"'));
    // Built from src/themeBoot.ts by the theme-boot plugin in vite.config.ts.
    expect(readFileSync('src/themeBoot.ts', 'utf8')).toContain('applyTheme(themeForLanding(');
  });
});
