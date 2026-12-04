import { describe, expect, it } from 'vitest';
import { fixturesFor, fixturesFromFeed, sidesFor, type FeedRow } from './fixtures';
import { SECTION_IDS, STAGE_LIST } from './site';
import { buildPathway, finderAges, stageForAge, stageSections, tagTeam, type Who } from './teams';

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
  'East Leake Bantams Black U15 Sun',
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

/** Each pathway stage as [stage, current, [[group label, team names, hint?]]]. */
function shape(age: string, who: Who | null, showTeams?: boolean) {
  return buildPathway(teams, age, who, showTeams).stages.map(({ stage, current, groups }) => [
    stage.id,
    current,
    groups.map((group) => (group.hint ? [group.label, names(group.teams), group.hint] : [group.label, names(group.teams)])),
  ]);
}

const INTERS_MIXED = [
  'East Leake Bantams Orange U14',
  'East Leake Bantams Black U15 Sun',
  'East Leake Robins Black U16 Sat',
  'East Leake Robins Blue U18 Sun',
  'East Leake Robins Purple U18 Sat',
];
const MEN = ['East Leake Robins', 'East Leake Robins Reserves', 'East Leake FC Robins Vets'];
const NO_GIRLS_STAGE = 'No girls-only teams at this stage yet. Girls play in the mixed teams.';

describe('find a team: stages', () => {
  it('reads every stage from stages.json, with real sections', () => {
    for (const stage of STAGE_LIST) for (const id of stage.sectionIds) expect(SECTION_IDS).toContain(id);
    expect(STAGE_LIST.map((stage) => stage.id)).toEqual(['juniors', 'inters', 'seniors']);
  });

  it('makes Inters every 11-a-side team at U18 and below: U14 to U18, Bantams and Robins', () => {
    expect(finderAges()).toEqual([
      'U6', 'U7', 'U8', 'U9', 'U10', 'U11', 'U12', 'U13', 'U14', 'U15', 'U16', 'U17', 'U18', 'Adult',
    ]);
    expect(stageForAge(13).id).toBe('juniors');
    expect(stageForAge(14).id).toBe('inters');
    expect(stageForAge(18).id).toBe('inters');
    expect(stageForAge(null).id).toBe('seniors');
    expect(stageForAge(15).sectionIds).toEqual(['bantams', 'robins']);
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
    expect(tag('East Leake Bantams Orange U14')).toEqual(['inters', 'bantams', 'mixed', 'U14']);
    expect(tag('East Leake Robins Blue U18 Sun')).toEqual(['inters', 'robins', 'mixed', 'U18']);
    expect(tag('East Leake Robins Reserves')).toEqual(['seniors', 'robins', 'men', undefined]);
    // The Ladies are a Robins senior women's team.
    expect(tag('East Leake FC Ladies')).toEqual(['seniors', 'robins', 'women', undefined]);
  });
});

describe('find a team: the pathway follows who and age', () => {
  it('a boy at U6: only mixed teams, from Juniors to the senior men', () => {
    expect(shape('U6', 'boy')).toEqual([
      ['juniors', true, [['Mixed teams', [], 'U6 is training only, with no matches. Ask the club about sessions.']]],
      // Stages further up name their formats without listing every older team.
      ['inters', false, [['Mixed teams', []]]],
      ['seniors', false, [['Men’s teams', []]]],
    ]);
  });

  it('a boy at U15: his U15 mixed teams in Inters, then the senior men', () => {
    expect(shape('U15', 'boy')).toEqual([
      ['inters', true, [['Mixed teams', ['East Leake Bantams Black U15 Sun']]]],
      ['seniors', false, [['Men’s teams', []]]],
    ]);
  });

  it('a girl at U10: girls’ and mixed teams from Juniors, up to the Ladies', () => {
    expect(shape('U10', 'girl')).toEqual([
      [
        'juniors',
        true,
        [
          ['Girls’ teams', ['East Leake FC U10 Bantams Girls Orange', 'East Leake FC U10 Bantams Girls Red']],
          ['Mixed teams', ['East Leake Bantams Orange U10']],
        ],
      ],
      ['inters', false, [['Mixed teams', []]]],
      ['seniors', false, [['Women’s team', []]]],
    ]);
  });

  it('a girl at U15: girls’ and mixed teams in Inters, then the Ladies', () => {
    expect(shape('U15', 'girl')).toEqual([
      [
        'inters',
        true,
        [
          ['Girls’ teams', [], 'No girls-only team at U15 yet. Girls are welcome in every mixed team.'],
          ['Mixed teams', ['East Leake Bantams Black U15 Sun']],
        ],
      ],
      ['seniors', false, [['Women’s team', []]]],
    ]);
  });

  it('an adult: only the senior sides for them', () => {
    expect(shape('Adult', 'boy')).toEqual([['seniors', true, [['Men’s teams', MEN]]]]);
    expect(shape('Adult', 'girl')).toEqual([['seniors', true, [['Women’s team', ['East Leake FC Ladies']]]]]);
    expect(shape('Adult', null)).toEqual([
      ['seniors', true, [['Women’s team', ['East Leake FC Ladies']], ['Men’s teams', MEN]]],
    ]);
  });

  it('with no age chosen, names the formats only, until teams are switched on', () => {
    expect(shape('', 'boy')).toEqual([
      ['juniors', false, [['Mixed teams', []]]],
      ['inters', false, [['Mixed teams', []]]],
      ['seniors', false, [['Men’s teams', []]]],
    ]);
  });

  it('with an age chosen, teams can be switched off too', () => {
    expect(shape('U10', 'girl', false)).toEqual([
      ['juniors', true, [['Girls’ teams', []], ['Mixed teams', []]]],
      ['inters', false, [['Mixed teams', []]]],
      ['seniors', false, [['Women’s team', []]]],
    ]);
  });

  it('a girl with no age and teams on: every girls’ and mixed team at every stage, and the Ladies', () => {
    expect(shape('', 'girl', true)).toEqual([
      [
        'juniors',
        false,
        [
          ['Girls’ teams', ['East Leake FC U7 Bantams Girls', 'East Leake FC U10 Bantams Girls Orange', 'East Leake FC U10 Bantams Girls Red']],
          ['Mixed teams', ['East Leake Bantams Black U7', 'East Leake Bantams Orange U10', 'East Leake Bantams Blue U12']],
        ],
      ],
      ['inters', false, [['Girls’ teams', [], NO_GIRLS_STAGE], ['Mixed teams', INTERS_MIXED]]],
      ['seniors', false, [['Women’s team', ['East Leake FC Ladies']]]],
    ]);
  });

  it('with nothing chosen, the whole pathway with every team', () => {
    const all = buildPathway(teams, '', null, true).stages;
    expect(all.map((stage) => [stage.stage.id, stage.current])).toEqual([
      ['juniors', false],
      ['inters', false],
      ['seniors', false],
    ]);
    expect(all.flatMap((stage) => stage.groups.flatMap((group) => group.teams))).toHaveLength(NAMES.length);
  });

  it('gives every age and who at least one group at each stage', () => {
    for (const age of finderAges()) {
      for (const who of ['girl', 'boy', null] as const) {
        for (const stage of buildPathway(teams, age, who).stages) {
          expect(stage.groups.length, `${age} ${who} ${stage.stage.id}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('links a woman’s senior stage to the Ladies page', () => {
    const seniors = STAGE_LIST.at(-1)!;
    expect(stageSections(seniors, 'girl')).toEqual(['ladies']);
    expect(stageSections(seniors, 'boy')).toEqual(['robins']);
    expect(stageSections(STAGE_LIST[1]!, null)).toEqual(['bantams', 'robins']);
  });
});
