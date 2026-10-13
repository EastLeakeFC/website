import { describe, expect, it } from 'vitest';
import {
  FIXTURES,
  FIXTURES_ARE_PLACEHOLDER,
  fixturesFor,
  formatMatchDate,
  latestResult,
  nextFixture,
  scoreLine,
  tie,
  upcomingFixtures,
} from './fixtures';

const NOW = new Date(2026, 9, 13, 12, 0, 0);

describe('fixtures', () => {
  it('formats a date without going through the UTC clock', () => {
    expect(formatMatchDate('2028-09-02')).toBe('Sat 2 Sep');
  });

  it('picks the soonest unplayed fixture as next', () => {
    const next = nextFixture(FIXTURES, NOW);
    expect(next?.id).toBe('sample-robins-next');
    expect(upcomingFixtures(FIXTURES, NOW).map((fixture) => fixture.id)).toEqual([
      'sample-robins-next',
      'sample-ladies-next',
      'sample-bantams-next',
    ]);
  });

  it('orders results with the most recent first, home goals first', () => {
    const latest = latestResult(FIXTURES);
    expect(latest?.id).toBe('sample-bantams-result');
    expect(tie(latest!)).toEqual({ home: 'Sample Town', away: 'East Leake Bantams' });
    expect(scoreLine(latest!)).toBe('1–1');
  });

  it('can filter a section without dropping the others from the source list', () => {
    expect(fixturesFor(FIXTURES, 'ladies').map((fixture) => fixture.id)).toEqual(['sample-ladies-next']);
    expect(FIXTURES).toHaveLength(5);
  });

  it('keeps every opponent obviously fake while the card is still a sample', () => {
    if (!FIXTURES_ARE_PLACEHOLDER) return;
    for (const fixture of FIXTURES) {
      expect(fixture.opponent).toContain('Sample');
      expect(fixture.opponent).not.toMatch(/East Leake/i);
    }
  });
});
