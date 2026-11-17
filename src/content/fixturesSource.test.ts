import { describe, expect, it, vi } from 'vitest';
import { fixturesSource, touchlineFeed } from './fixturesSource';

const FEED = {
  fixtures: [
    {
      id: '1',
      date: '2026-10-17',
      time: '15:00',
      team: 'East Leake Robins',
      home_away: 'home',
      opponent: 'Keyworth United',
    },
    {
      id: '2',
      date: '2026-10-18',
      time: '10:00',
      team: 'East Leake Bantams Black U8',
      home_away: 'away',
      opponent: 'Cotgrave',
    },
  ],
};

describe('fixtures source', () => {
  it('uses the source named in links.json, and refuses one it does not know', () => {
    expect(fixturesSource()).toBe(touchlineFeed);
    expect(() => fixturesSource('nope')).toThrow(/Unknown fixtures source/);
  });

  it('reads the Touchline feed through /api/fixtures and keeps the youth redaction', async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify(FEED), { status: 200 }));
    const fixtures = await touchlineFeed.load(fetchImpl as unknown as typeof fetch);
    expect(fetchImpl).toHaveBeenCalledWith('/api/fixtures');
    expect(fixtures.map((fixture) => [fixture.sectionId, fixture.opponent])).toEqual([
      ['robins', 'Keyworth United'],
      ['bantams', ''],
    ]);
  });

  it('fails on an upstream error so the provider can fall back to the last card', async () => {
    const fetchImpl = vi.fn(async () => new Response('{}', { status: 502 }));
    await expect(touchlineFeed.load(fetchImpl as unknown as typeof fetch)).rejects.toThrow('fixtures 502');
  });
});
