import { describe, expect, it } from 'vitest';
import { fixturesFor, fixturesFromFeed, sidesFor, type FeedRow } from './fixtures';
import { FIND_A_TEAM, SECTION_IDS, STAGE_LIST } from './site';
import { findTeams, finderAges, stageForAge, tagTeam } from './teams';

const NOW = new Date(2026, 9, 13, 12, 0, 0);

function row(team: string): FeedRow {
  return { id: team, date: '2026-10-17', time: '10:00', team, home_away: 'home', opponent: 'Keyworth United' };
}

// Real names from the club feed.
const NAMES = [
  'East Leake Bantams Black U7',
  'East Leake FC U7 Bantams Girls',
  'East Leake Bantams Orange U10',
  'East Leake FC U10 Bantams Girls Orange',
  'East Leake FC U10 Bantams Girls Red',
  'East Leake Bantams Blue U12',
  'East Leake Bantams Orange U14',
  'East Leake Robins Black U16 Sat',
  'East Leake Robins Blue U18 Sun',
  'East Leake Robins Purple U18 Sat',
  'East Leake Robins',
  'East Leake Robins Reserves',
  'East Leake FC Robins Vets',
  'East Leake FC Ladies',
];

const fixtures = fixturesFromFeed({ fixtures: NAMES.map(row) });
const teams = SECTION_IDS.flatMap((id) => sidesFor(fixturesFor(fixtures, id), NOW)).map(tagTeam);
const names = (list: readonly { name: string }[]) => list.map((team) => team.name);

describe('find a team: data', () => {
  it('only names stages from stages.json and sections from sections.json', () => {
    const stageIds = STAGE_LIST.map((stage) => stage.id);
    for (const stage of STAGE_LIST) expect(SECTION_IDS).toContain(stage.sectionId);
    for (const track of FIND_A_TEAM.tracks) {
      for (const step of track.steps) {
        expect(stageIds).toContain(step.stage);
        for (const id of step.sectionIds) expect(SECTION_IDS).toContain(id);
      }
    }
  });

  it('runs each route through the stages in order, once each, ending at Seniors', () => {
    const order = STAGE_LIST.map((stage) => stage.id);
    expect(FIND_A_TEAM.tracks.map((track) => track.id)).toEqual(['boys', 'girls']);
    for (const track of FIND_A_TEAM.tracks) {
      const stages = track.steps.map((step) => step.stage);
      expect(new Set(stages).size).toBe(stages.length);
      expect([...stages].sort((a, b) => order.indexOf(a) - order.indexOf(b))).toEqual(stages);
      expect(stages.at(-1)).toBe('seniors');
    }
  });

  it('offers U6 to U18 and Adult, from the stage config', () => {
    expect(finderAges()).toEqual([
      'U6', 'U7', 'U8', 'U9', 'U10', 'U11', 'U12', 'U13', 'U14', 'U15', 'U16', 'U17', 'U18', 'Adult',
    ]);
    expect(stageForAge(15).id).toBe('juniors');
    expect(stageForAge(16).id).toBe('inters');
    expect(stageForAge(18).id).toBe('inters');
    expect(stageForAge(null).id).toBe('seniors');
  });
});

describe('find a team: tagging', () => {
  it('tags each side with its stage, section and format from the feed name', () => {
    const tag = (name: string) => {
      const team = teams.find((item) => item.name === name)!;
      return [team.stage, team.section, team.format, team.ageGroup];
    };
    expect(tag('East Leake FC U10 Bantams Girls Red')).toEqual(['juniors', 'bantams', 'girls', 'U10']);
    expect(tag('East Leake Bantams Orange U10')).toEqual(['juniors', 'bantams', 'mixed', 'U10']);
    expect(tag('East Leake Robins Blue U18 Sun')).toEqual(['inters', 'robins', 'mixed', 'U18']);
    expect(tag('East Leake Robins Reserves')).toEqual(['seniors', 'robins', 'men', undefined]);
    // The Ladies are a Robins senior women's team.
    expect(tag('East Leake FC Ladies')).toEqual(['seniors', 'robins', 'women', undefined]);
  });
});

describe('find a team: the finder', () => {
  it('shows a girl her girls’ teams and the mixed teams at her age, then the next step', () => {
    const result = findTeams(teams, 'U10', 'girl');
    expect(result.stage.name).toBe('Juniors');
    expect(result.stage.sectionId).toBe('bantams');
    expect(result.groups.map((group) => [group.label, names(group.teams)])).toEqual([
      ['Girls’ teams', ['East Leake FC U10 Bantams Girls Orange', 'East Leake FC U10 Bantams Girls Red']],
      ['Mixed teams', ['East Leake Bantams Orange U10']],
    ]);
    expect(result.next).toBe('Inters at U16, with the Robins (mixed teams).');
  });

  it('tells a girl when there is no girls-only team at her age, and still shows mixed teams', () => {
    const result = findTeams(teams, 'U12', 'girl');
    const [girls, mixed] = result.groups;
    expect(girls!.teams).toEqual([]);
    expect(girls!.hint).toBe('No girls-only team at U12 yet. Girls are welcome in every mixed team.');
    expect(names(mixed!.teams)).toEqual(['East Leake Bantams Blue U12']);
  });

  it('shows a boy the mixed teams, with no girls’ group', () => {
    const result = findTeams(teams, 'U10', 'boy');
    expect(result.groups.map((group) => group.label)).toEqual(['Mixed teams']);
  });

  it('puts inters in the Robins mixed teams, and says the Ladies come next for a girl', () => {
    const girl = findTeams(teams, 'U18', 'girl');
    expect(girl.stage.name).toBe('Inters');
    expect(girl.stage.sectionId).toBe('robins');
    const mixed = girl.groups.find((group) => group.format === 'mixed')!;
    expect(names(mixed.teams)).toEqual(['East Leake Robins Blue U18 Sun', 'East Leake Robins Purple U18 Sat']);
    expect(girl.next).toBe('Seniors: the Ladies.');
    expect(findTeams(teams, 'U16', 'boy').next).toBe('Seniors: the Robins first team, reserves or vets.');
  });

  it('says so when an age has no team, and that U6 is training only', () => {
    expect(findTeams(teams, 'U17', 'boy').groups[0]!.hint).toMatch(/No team at U17/);
    expect(findTeams(teams, 'U6', 'boy').groups[0]!.hint).toBe(
      'U6 is training only, with no matches. Ask the club about sessions.',
    );
  });

  it('shows adults the women’s or men’s teams, and only the Ladies as women’s', () => {
    const woman = findTeams(teams, 'Adult', 'girl');
    expect(woman.groups.map((group) => [group.label, names(group.teams)])).toEqual([
      ['Women’s team', ['East Leake FC Ladies']],
    ]);
    expect(woman.allTeamsSection).toBe('ladies');
    const man = findTeams(teams, 'Adult', 'boy');
    expect(man.groups.map((group) => [group.label, names(group.teams)])).toEqual([
      ['Men’s teams', ['East Leake Robins', 'East Leake Robins Reserves', 'East Leake FC Robins Vets']],
    ]);
    expect(man.allTeamsSection).toBe('robins');
  });

  it('gives a stage, section and next step for every age, with and without who', () => {
    for (const age of finderAges()) {
      for (const who of ['girl', 'boy', null] as const) {
        const result = findTeams(teams, age, who);
        expect(result.stage, `${age} ${who}`).toBeTruthy();
        expect(result.next.length, `${age} ${who}`).toBeGreaterThan(0);
        expect(result.groups.length, `${age} ${who}`).toBeGreaterThan(0);
      }
    }
  });
});
