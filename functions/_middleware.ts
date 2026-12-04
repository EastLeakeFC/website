/**
 * Send the Cloudflare-assigned production hostname to the real address.
 *
 * The site lives at https://eastleakefc.co.uk. Cloudflare Pages also serves the
 * same build on `<project>.pages.dev`, and Pages offers no dashboard setting to
 * switch that hostname off, so the redirect is enforced here instead.
 *
 * Preview deployments are deliberately left alone. They sit one label deeper —
 * `<version>.<project>.pages.dev` — and are already protected with Access, so
 * the label count is what separates "the production URL nobody should be using"
 * from "a preview someone is legitimately reviewing":
 *
 *     eastleakefc.pages.dev          3 labels   redirected
 *     abc123.eastleakefc.pages.dev   4 labels   served as normal
 *
 * Anything that is not `*.pages.dev` — the custom domain, and localhost during
 * development — falls through untouched.
 *
 * Note on security headers: `public/_headers` still applies to everything this
 * middleware passes to `next()`. Cloudflare's caution that `_headers` does not
 * apply to Pages Functions covers responses a Function *generates*, not static
 * assets served through `next()`. Verified with `wrangler pages dev`: requests
 * to the custom domain come back with the full CSP and security header set
 * while this middleware is active. Keep it that way — if this file ever starts
 * building its own asset responses, those headers must be attached by hand.
 */

import { documentTitle, isAssetPath, isSidePath, metaForPath, NOT_FOUND, normalisePath, redirectTarget, rewriteMeta, type PageMeta } from '../src/content/meta';
import { fixturesFor, fixturesFromFeed, sectionShowsAges, shortTeam, sidesFor, type ClubFeed } from '../src/content/fixtures';
import { isSectionId, sectionById, teamPath } from '../src/content/site';
import links from '../src/content/links.json';
import { FEED_URL } from './api/fixtures';

/** The one address the site should be reached at. */
const CANONICAL_ORIGIN = links.canonicalOrigin;

/**
 * True only for the bare `<project>.pages.dev` production hostname.
 *
 * Exported for the unit test: getting this wrong in either direction is silent
 * and costly — too loose and preview deployments start redirecting away, too
 * tight and the production URL stays reachable.
 */
export function isProductionPagesDev(hostname: string): boolean {
  if (!hostname.endsWith('.pages.dev')) return false;
  return hostname.split('.').length === 3;
}

/**
 * Minimal shape of the Pages Functions context, declared locally rather than
 * pulling in `@cloudflare/workers-types` for one ten-line file. `Request` and
 * `Response` come from the DOM lib the tsconfig already enables.
 */
/** What a side address is, once the feed has been read. */
export type SideLookup =
  | { kind: 'side'; meta: PageMeta }
  | { kind: 'section'; to: string }
  | { kind: 'missing' };

/**
 * The same decision SidePage makes in the browser, made before the page is
 * sent: a side the feed publishes gets its own head, the only side of a
 * section (the Ladies) goes to the section page, and anything else is a 404
 * rather than a soft 200.
 */
export function lookupSide(pathname: string, feed: ClubFeed, now: Date): SideLookup {
  const path = normalisePath(pathname);
  const [, , sectionId, slug] = path.split('/');
  if (!isSectionId(sectionId) || !slug) return { kind: 'missing' };
  const section = sectionById(sectionId);
  const sides = sidesFor(fixturesFor(fixturesFromFeed(feed), sectionId), now);
  const side = sides.find((item) => item.slug === slug);
  if (!side || side.fixturesHidden) return { kind: 'missing' };
  if (!sectionShowsAges(section.ages, sides.length) && sides.length === 1) {
    return { kind: 'section', to: teamPath(sectionId) };
  }
  return {
    kind: 'side',
    meta: { path, title: documentTitle(shortTeam(side.team)), description: side.league || section.about, index: true },
  };
}

/**
 * The feed, read through Cloudflare's cache so a burst of side-page requests
 * is not a burst of requests to the feed host. Null when it cannot be read:
 * the caller then serves the page as it is, so a feed outage never turns a
 * real side into a 404.
 */
export async function loadFeed(fetchImpl: typeof fetch = fetch): Promise<ClubFeed | null> {
  try {
    const init = { cf: { cacheTtl: 300, cacheEverything: true } } as RequestInit;
    const response = await fetchImpl(FEED_URL, init);
    if (!response.ok) return null;
    return (await response.json()) as ClubFeed;
  } catch {
    return null;
  }
}

async function withMeta(response: Response, page: PageMeta, pathname: string, status: number): Promise<Response> {
  const headers = new Headers(response.headers);
  const html = rewriteMeta(await response.text(), page, pathname);
  headers.delete('content-length');
  return new Response(html, { status, headers });
}

interface MiddlewareContext {
  request: Request;
  next: () => Promise<Response>;
}

export const onRequest = async (context: MiddlewareContext): Promise<Response> => {
  const url = new URL(context.request.url);

  if (isProductionPagesDev(url.hostname)) {
    return Response.redirect(`${CANONICAL_ORIGIN}${url.pathname}${url.search}`, 301);
  }

  const home = redirectTarget(url.pathname, url.origin);
  if (home) return Response.redirect(`${home}${url.search}`, 301);

  const response = await context.next();
  if (isAssetPath(url.pathname) || metaForPath(url.pathname)) return response;

  const type = response.headers.get('content-type') ?? '';
  if (!type.includes('text/html')) {
    return new Response(response.body, { status: 404, headers: new Headers(response.headers) });
  }

  if (isSidePath(url.pathname)) {
    const feed = await loadFeed();
    if (!feed) return response;
    const side = lookupSide(url.pathname, feed, new Date());
    if (side.kind === 'section') return Response.redirect(`${url.origin}${side.to}${url.search}`, 302);
    if (side.kind === 'side') return withMeta(response, side.meta, url.pathname, 200);
  }

  return withMeta(response, NOT_FOUND, url.pathname, 404);
};
