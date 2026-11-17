import { describe, expect, it } from 'vitest';
import { SUBS, subsBySection, type SubsLevel } from './site';

describe('subs', () => {
  it('ships with no amounts until the club confirms them', () => {
    expect(SUBS.levels).toEqual([]);
    expect(subsBySection()).toEqual([]);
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
