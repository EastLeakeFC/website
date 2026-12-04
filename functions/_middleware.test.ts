import { describe, expect, it } from 'vitest';
import { isAssetPath, isSidePath } from '../src/content/meta';
import type { ClubFeed, FeedRow } from '../src/content/fixtures';
import { isProductionPagesDev, loadFeed, lookupSide, onRequest } from './_middleware';

// This predicate decides who gets redirected away from the site. Both failure
// directions are silent in production, so both are pinned here.
describe('isProductionPagesDev', () => {
  it('matches the bare production pages.dev hostname', () => {
    expect(isProductionPagesDev('eastleakefc.pages.dev')).toBe(true);
  });

  it('leaves preview deployments alone', () => {
    expect(isProductionPagesDev('abc123.eastleakefc.pages.dev')).toBe(false);
    expect(isProductionPagesDev('my-branch.eastleakefc.pages.dev')).toBe(false);
  });

  it('leaves the custom domain and local development alone', () => {
    for (const host of ['eastleakefc.co.uk', 'www.eastleakefc.co.uk', 'localhost', '127.0.0.1']) {
      expect(isProductionPagesDev(host)).toBe(false);
    }
  });

  // `endsWith('.pages.dev')` rather than `includes`, so a lookalike domain
  // cannot trip the redirect.
  it('is not fooled by a hostname that merely contains pages.dev', () => {
    expect(isProductionPagesDev('pages.dev.example.com')).toBe(false);
    expect(isProductionPagesDev('notpages.dev')).toBe(false);
  });

  it('does not treat a page as a file', () => {
    expect(isAssetPath('/teams/bantams')).toBe(false);
    expect(isAssetPath('/images/og.png')).toBe(true);
    expect(isAssetPath('/api/fixtures')).toBe(true);
    expect(isSidePath('/teams/bantams/east-leake-bantams-green-u12')).toBe(true);
    expect(isSidePath('/teams/bantams')).toBe(false);
    expect(isSidePath('/teams/nope/somewhere')).toBe(false);
  });
});


const NOW = new Date('2026-12-04T12:00:00Z');

function row(team: string, team_slug: string, extra: Partial<FeedRow> = {}): FeedRow {
  return { id: `${team_slug}-1`, date: '2026-12-06', time: '10:00', team, home_away: 'home', opponent: 'Somewhere', team_slug, ...extra };
}

const FEED: ClubFeed = {
  fixtures: [
    row('East Leake Bantams Green U12', 'east-leake-bantams-green-u12', { league: 'YEL East Midlands' }),
    row('East Leake Bantams Black U8', 'east-leake-bantams-black-u8'),
    row('East Leake Ladies', 'east-leake-ladies'),
  ],
};

// A side address is only a page when the feed publishes that side. Anything
// else used to come back 200 with the home page's head.
describe('lookupSide', () => {
  it('gives a published side its own title and canonical path', () => {
    const found = lookupSide('/teams/bantams/east-leake-bantams-green-u12/', FEED, NOW);
    expect(found).toEqual({
      kind: 'side',
      meta: {
        path: '/teams/bantams/east-leake-bantams-green-u12',
        title: expect.stringContaining('Green U12'),
        description: 'YEL East Midlands',
        index: true,
      },
    });
  });

  it('is missing for a slug the feed does not have, or one in another section', () => {
    expect(lookupSide('/teams/bantams/made-up', FEED, NOW)).toEqual({ kind: 'missing' });
    expect(lookupSide('/teams/robins/east-leake-bantams-green-u12', FEED, NOW)).toEqual({ kind: 'missing' });
  });

  it('is missing for U11 and below, which have no page of their own', () => {
    expect(lookupSide('/teams/bantams/east-leake-bantams-black-u8', FEED, NOW)).toEqual({ kind: 'missing' });
  });

  it('sends the only side of a section to the section page', () => {
    expect(lookupSide('/teams/ladies/east-leake-ladies', FEED, NOW)).toEqual({ kind: 'section', to: '/teams/ladies' });
  });
});

describe('loadFeed', () => {
  it('returns null rather than throwing when the feed is down', async () => {
    expect(await loadFeed((async () => new Response('no', { status: 503 })) as unknown as typeof fetch)).toBeNull();
    expect(await loadFeed((async () => { throw new Error('offline'); }) as unknown as typeof fetch)).toBeNull();
  });
});

describe('onRequest for side pages', () => {
  const html = '<html><head><title>East Leake FC</title></head><body></body></html>';
  const next = async () => new Response(html, { status: 200, headers: { 'content-type': 'text/html' } });

  it('serves the page untouched when the feed cannot be read', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () => new Response('no', { status: 502 })) as typeof fetch;
    try {
      const response = await onRequest({ request: new Request('https://eastleakefc.co.uk/teams/bantams/anything'), next });
      expect(response.status).toBe(200);
      expect(await response.text()).toBe(html);
    } finally {
      globalThis.fetch = original;
    }
  });

  it('404s an unknown side and serves a known one with its own head', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () => new Response(JSON.stringify(FEED), { status: 200 })) as typeof fetch;
    try {
      const missing = await onRequest({ request: new Request('https://eastleakefc.co.uk/teams/bantams/made-up'), next });
      expect(missing.status).toBe(404);
      expect(await missing.text()).toContain('noindex');
      const side = await onRequest({ request: new Request('https://eastleakefc.co.uk/teams/bantams/east-leake-bantams-green-u12'), next });
      expect(side.status).toBe(200);
      expect(await side.text()).toContain('<link rel="canonical" href="https://eastleakefc.co.uk/teams/bantams/east-leake-bantams-green-u12" />');
    } finally {
      globalThis.fetch = original;
    }
  });
});
