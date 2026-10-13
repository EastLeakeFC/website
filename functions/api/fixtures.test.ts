import { describe, expect, it, vi } from 'vitest';
import { FEED_URL, fetchClubFeed } from './fixtures';

describe('fetchClubFeed', () => {
  it('proxies the East Leake feed and does not follow some other club', async () => {
    const fetchImpl = vi.fn(async () => new Response('{"club":"East Leake"}', { status: 200 }));
    const response = await fetchClubFeed(fetchImpl as unknown as typeof fetch);
    expect(fetchImpl).toHaveBeenCalledWith(FEED_URL);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('max-age=300');
    expect(await response.json()).toEqual({ club: 'East Leake' });
  });

  it('does not pretend an upstream failure is an empty card', async () => {
    const fetchImpl = vi.fn(async () => new Response('no', { status: 500 }));
    const response = await fetchClubFeed(fetchImpl as unknown as typeof fetch);
    expect(response.status).toBe(502);
  });
});
