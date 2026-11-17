import { describe, expect, it } from 'vitest';
import { fixturesFromFeed, sidesFor, fixturesFor, type FeedRow } from './fixtures';
import { SECTION_IDS } from './site';
import { inStage, isGirlsSide, sideInStage, STAGES, stageGroups } from './stages';

const NOW = new Date(2026, 9, 13, 12, 0, 0);

function row(team: string, id = team): FeedRow {
  return { id, date: '2026-10-17', time: '10:00', team, home_away: 'home', opponent: 'Keyworth United' };
}

const TEAMS = [
  'East Leake Bantams Black U8',
  'East Leake FC U10 Bantams Girls Red',
  'East Leake Bantams Orange U14',
  'East Leake Robins Black U16 Sat',
  'East Leake Robins Purple U18 Sat',
  'East Leake Robins',
  'East Leake FC Robins Vets',
  'East Leake FC Ladies',
];

const fixtures = fixturesFromFeed({ fixtures: TEAMS.map((team) => row(team)) });
const sides = SECTION_IDS.flatMap((id) => sidesFor(fixturesFor(fixtures, id), NOW));

describe('stages', () => {
  it('follows the core values: Juniors to U15, Inters U16 to U18, Seniors with no age', () => {
    expect(STAGES.map((stage) => stage.name)).toEqual(['Juniors', 'Inters', 'Seniors']);
    const [juniors, inters, seniors] = STAGES;
    expect(inStage(juniors!, 6)).toBe(true);
    expect(inStage(juniors!, 15)).toBe(true);
    expect(inStage(inters!, 16)).toBe(true);
    expect(inStage(inters!, 18)).toBe(true);
    expect(inStage(seniors!, null)).toBe(true);
    expect(inStage(seniors!, 18)).toBe(false);
  });

  it('spots girls’ sides by name, and the Ladies by section', () => {
    expect(isGirlsSide({ team: 'East Leake FC U10 Bantams Girls Red', sectionId: 'bantams' })).toBe(true);
    expect(isGirlsSide({ team: 'East Leake FC Ladies', sectionId: 'ladies' })).toBe(true);
    expect(isGirlsSide({ team: 'East Leake Bantams Orange U14', sectionId: 'bantams' })).toBe(false);
  });

  it('puts Girls and Ladies first and highlighted, then each stage, and keeps girls in their age too', () => {
    const groups = stageGroups(sides).map((group) => [group.id, group.highlight, group.sides.map((side) => side.team)]);
    expect(groups).toEqual([
      ['girls', true, ['East Leake FC U10 Bantams Girls Red', 'East Leake FC Ladies']],
      [
        'juniors',
        false,
        ['East Leake Bantams Black U8', 'East Leake FC U10 Bantams Girls Red', 'East Leake Bantams Orange U14'],
      ],
      ['inters', false, ['East Leake Robins Black U16 Sat', 'East Leake Robins Purple U18 Sat']],
      ['seniors', false, ['East Leake FC Ladies', 'East Leake Robins', 'East Leake FC Robins Vets']],
    ]);
  });

  it('links Girls and Ladies to every section a girls’ side plays in', () => {
    expect(stageGroups(sides)[0]?.sectionIds).toEqual(['bantams', 'ladies']);
  });

  it('never files a youth side under Seniors just because its name has no age', () => {
    const seniors = STAGES.find((stage) => stage.id === 'seniors')!;
    expect(sideInStage(seniors, { team: 'East Leake Bantams Girls Wildcats', sectionId: 'bantams' })).toBe(false);
    expect(sideInStage(seniors, { team: 'East Leake Robins Reserves', sectionId: 'robins' })).toBe(true);
    expect(sideInStage(seniors, { team: 'East Leake FC Ladies', sectionId: 'ladies' })).toBe(true);
    const inters = STAGES.find((stage) => stage.id === 'inters')!;
    expect(sideInStage(inters, { team: 'East Leake Robins Purple U18 Sat', sectionId: 'robins' })).toBe(true);
    expect(sideInStage(seniors, { team: 'East Leake Robins Purple U18 Sat', sectionId: 'robins' })).toBe(false);
  });

  it('still points each stage at its section pages when the feed is empty', () => {
    expect(stageGroups([]).map((group) => [group.id, group.sectionIds])).toEqual([
      ['girls', ['ladies']],
      ['juniors', ['bantams']],
      ['inters', ['robins']],
      ['seniors', ['ladies', 'robins']],
    ]);
  });
});
