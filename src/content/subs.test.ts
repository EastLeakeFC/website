import { describe, expect, it } from 'vitest';
import { SUBS, subsByGroup, type SubsLevel } from './site';

/** "£31.50" → 3150 pence. */
function pence(amount: string): number {
  const match = amount.match(/£(\d+(?:\.\d{2})?)/);
  if (!match) throw new Error(`No amount in "${amount}"`);
  return Math.round(Number(match[1]) * 100);
}

describe('subs', () => {
  it('only lists complete lines in subs.json, each under a heading', () => {
    for (const level of SUBS.levels) {
      for (const field of ['group', 'label', 'amount', 'period'] as const) {
        expect(typeof level[field], `${field} in ${JSON.stringify(level)}`).toBe('string');
        expect(level[field].trim(), `${field} in ${JSON.stringify(level)}`).not.toBe('');
      }
      if (level.note !== undefined) expect(typeof level.note).toBe('string');
    }
    expect(typeof SUBS.season).toBe('string');
    // Nothing in subs.json is dropped by the grouping.
    expect(subsByGroup().flatMap((group) => group.levels)).toHaveLength(SUBS.levels.length);
  });

  it('adds up: every "N monthly payments of £x" note comes to the season amount', () => {
    for (const level of SUBS.levels) {
      const monthly = level.note?.match(/(\d+) monthly payments of (£\d+(?:\.\d{2})?)/);
      if (!monthly) continue;
      expect(Number(monthly[1]) * pence(monthly[2]), level.label).toBe(pence(level.amount));
    }
  });

  it('lists this season’s youth formats and the senior sign-on fee', () => {
    expect(SUBS.season).toBe('2026/27');
    expect(subsByGroup().map((group) => [group.title, group.levels.map((level) => level.label)])).toEqual([
      ['Youth football', ['Training', '3-a-side', '5-a-side', '7-a-side', '9-a-side', '11-a-side']],
      ['Senior football', ['Sign-on fee']],
    ]);
  });

  it('groups lines under their heading in the order the headings first appear', () => {
    const levels: SubsLevel[] = [
      { group: 'Seniors', label: 'Sign-on', amount: '£10', period: 'a season' },
      { group: 'Youth', label: 'Training', amount: '£96', period: 'a season' },
      { group: 'Seniors', label: 'Match fee', amount: '£5', period: 'a match' },
    ];
    expect(subsByGroup(levels).map((group) => [group.title, group.levels.map((level) => level.label)])).toEqual([
      ['Seniors', ['Sign-on', 'Match fee']],
      ['Youth', ['Training']],
    ]);
  });
});
