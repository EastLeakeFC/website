/**
 * Same-origin copy of the club's Full-Time feed.
 *
 * The browser cannot request fixtures.touchlinehq.co.uk itself: this site's
 * CSP is `connect-src 'self'`, and that host does not send an
 * Access-Control-Allow-Origin for eastleakefc.co.uk. Pages can fetch it.
 *
 * The body is passed through unchanged, including the U11 redaction the
 * scraper already applied.
 */

export const FEED_URL = 'https://fixtures.touchlinehq.co.uk/feeds/clubs/east-leake.json';

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export async function fetchClubFeed(fetchImpl: typeof fetch = fetch): Promise<Response> {
  let upstream: Response;
  try {
    upstream = await fetchImpl(FEED_URL);
  } catch {
    return json({ error: 'unreachable' }, 502);
  }
  if (!upstream.ok) return json({ error: 'upstream' }, 502);
  return new Response(upstream.body, {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}

export const onRequestGet = (): Promise<Response> => fetchClubFeed();
