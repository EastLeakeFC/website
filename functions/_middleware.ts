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

import { isAssetPath, isSidePath, metaForPath, NOT_FOUND, redirectTarget, rewriteMeta } from '../src/content/meta';
import links from '../src/content/links.json';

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
  if (isAssetPath(url.pathname) || metaForPath(url.pathname) || isSidePath(url.pathname)) return response;

  const headers = new Headers(response.headers);
  const type = headers.get('content-type') ?? '';
  if (!type.includes('text/html')) {
    return new Response(response.body, { status: 404, headers });
  }
  const html = rewriteMeta(await response.text(), NOT_FOUND, url.pathname);
  headers.delete('content-length');
  return new Response(html, { status: 404, headers });
};
