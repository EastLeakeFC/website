import { describe, expect, it } from 'vitest';
import { SECTION_IDS, SUBS, subsBySection, type SubsLevel } from './site';

describe('subs', () => {
  it('only lists complete lines in subs.json, each under a real section or club-wide', () => {
    for (const level of SUBS.levels) {
      for (const field of ['label', 'amount', 'period'] as const) {
        expect(typeof level[field], `${field} in ${JSON.stringify(level)}`).toBe('string');
        expect(level[field].trim(), `${field} in ${JSON.stringify(level)}`).not.toBe('');
      }
      if (level.note !== undefined) expect(typeof level.note).toBe('string');
      expect(level.sectionId === null || SECTION_IDS.includes(level.sectionId as never), level.label).toBe(true);
    }
    expect(typeof SUBS.season).toBe('string');
    // Nothing in subs.json is dropped by the grouping.
    expect(subsBySection().flatMap((group) => group.levels)).toHaveLength(SUBS.levels.length);
  });

  it('groups subs in section order, club-wide last, and drops empty sections', () => {
    const levels: SubsLevel[] = [
      { sectionId: null, label: 'Social member', amount: '£10', period: 'a season' },
      { sectionId: 'robins', label: 'First team', amount: '£20', period: 'a month' },
      { sectionId: 'bantams', label: 'U7 to U11', amount: '£15', period: 'a month' },
    ];
    expect(subsBySection(levels).map((group) => [group.title, group.levels.map((level) => level.label)])).toEqual([
      ['Bantams', ['U7 to U11']],
      ['Robins', ['First team']],
      ['Club-wide', ['Social member']],
    ]);
  });
});
