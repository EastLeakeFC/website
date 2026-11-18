import { describe, expect, it } from 'vitest';
import {
  ageGroup,
  fixturesFor,
  fixturesFromFeed,
  fixtureGroupKey,
  formatMatchDate,
  latestResult,
  latestResults,
  nextPosterFixture,
  featuredTeams,
  fixtureShareText,
  inLastDays,
  inNextDays,
  sectionNextFixtures,
  sideSlug,
  teamFixturesHidden,
  resultFixtures,
  scoreLine,
  sectionForTeam,
  tie,
  upcomingFixtures,
  groupSidesByAge,
  sectionShowsAges,
  shortTeam,
  playingDays,
  sidesFor,
  tidyPlace,
  type ClubFeed,
  type FeedRow,
} from './fixtures';

const NOW = new Date(2026, 9, 13, 12, 0, 0);

const FEED: ClubFeed = {
  fixtures: [
    {
      id: 'u12',
      date: '2026-10-17',
      time: '14:30',
      team: 'East Leake Bantams White U12',
      home_away: 'home',
      opponent: 'Keyworth United',
      venue: 'EAST LEAKE PLAYING FIELDS',
      division: 'U12 Saturday',
    },
    {
      id: 'u15',
      date: '2026-10-17',
      time: '15:00',
      team: 'East Leake Bantams Black U15',
      home_away: 'away',
      opponent: 'Cotgrave',
      venue: 'COTGRAVE WELFARE',
      division: 'U15 Saturday',
    },
    {
      id: 'u8',
      date: '2026-10-17',
      time: '10:00',
      team: 'East Leake Bantams Black U8',
      home_away: 'away',
      opponent: 'Opposition',
      venue: 'SECRET GROUND',
      division: 'U8 Saturday',
      publication_restricted: true,
    },
    {
      id: 'reserves',
      date: '2026-10-17',
      time: '14:00',
      team: 'East Leake Robins Reserves',
      home_away: 'away',
      opponent: 'Awsworth Villa Reserves',
      venue: 'SHILO PARK',
      division: 'NSL Junior Cup',
    },
    {
      id: 'robins',
      date: '2026-10-17',
      time: '14:00',
      team: 'East Leake Robins',
      home_away: 'home',
      opponent: 'Ashland Rovers',
      venue: 'EAST LEAKE PLAYING FIELDS',
      division: 'NSL Intermediate Cup',
    },
    {
      id: 'ladies-next',
      date: '2026-10-18',
      time: '14:00',
      team: 'East Leake FC Ladies',
      home_away: 'home',
      opponent: 'Ravenshead Reds',
      venue: 'EAST LEAKE PLAYING FIELDS',
      division: 'Seniors Div 3',
    },
  ],
  results: [
    {
      id: 'ladies-result',
      date: '2026-10-11',
      time: '14:00',
      team: 'East Leake FC Ladies',
      home_away: 'away',
      opponent: 'Stapleford Town FC Ladies',
      venue: '',
      division: 'Seniors Div 3',
      home_score: 0,
      away_score: 3,
    },
  ],
  participation: [
    {
      id: 'u11-played',
      date: '2026-10-11',
      time: '11:00',
      team: 'East Leake Bantams Black U11',
      home_away: 'home',
      division: 'U11 Sun',
    },
  ],
};

const CARD = fixturesFromFeed(FEED);

describe('feed mapping', () => {
  it('formats a date without going through the UTC clock', () => {
    expect(formatMatchDate('2026-10-17')).toBe('Sat 17 Oct');
  });

  it('files teams onto the three doors by the name the feed uses', () => {
    expect(sectionForTeam('East Leake FC Ladies')).toBe('ladies');
    expect(sectionForTeam('East Leake FC U10 Bantams Girls Red')).toBe('bantams');
    expect(sectionForTeam('East Leake Robins')).toBe('robins');
    expect(sectionForTeam('East Leake Robins Reserves')).toBe('robins');
    expect(sectionForTeam('East Leake Robins Blue U18 Sun')).toBe('robins');
    expect(sectionForTeam('East Leake FC Robins Vets')).toBe('robins');
  });

  it('lists U11 and below, and keeps their matches off the card', () => {
    const youth = CARD.find((fixture) => fixture.id === 'u8')!;
    expect(youth.restricted).toBe(true);
    expect(youth.opponent).toBe('');
    expect(youth.venue).toBe('');
    expect(CARD.map((fixture) => fixture.id)).toContain('u11-played');
    expect(upcomingFixtures(CARD, NOW).map((fixture) => fixture.id)).not.toContain('u8');
    expect(resultFixtures(CARD).map((fixture) => fixture.id)).not.toContain('u11-played');
    expect(ageGroup('East Leake FC U10 Bantams Girls Red')).toBe(10);
    expect(teamFixturesHidden('East Leake Bantams Black U8')).toBe(true);
    expect(teamFixturesHidden('East Leake Bantams White U12')).toBe(false);
  });

  it('orders a day of results by kickoff, then youngest age', () => {
    const results = resultFixtures(
      fixturesFromFeed({
        results: [
          {
            id: 'late-u12',
            date: '2026-10-11',
            time: '11:00',
            team: 'East Leake Bantams White U12',
            home_away: 'home',
            opponent: 'Later Youth',
            home_score: 1,
            away_score: 0,
          },
          {
            id: 'early-u15',
            date: '2026-10-11',
            time: '10:00',
            team: 'East Leake Bantams Black U15',
            home_away: 'home',
            opponent: 'Early Older',
            home_score: 2,
            away_score: 1,
          },
          {
            id: 'early-u13',
            date: '2026-10-11',
            time: '10:00',
            team: 'East Leake Bantams Black U13',
            home_away: 'away',
            opponent: 'Early Younger',
            home_score: 0,
            away_score: 0,
          },
          {
            id: 'early-u7',
            date: '2026-10-11',
            time: '10:00',
            team: 'East Leake Bantams Black U7',
            home_away: 'home',
            opponent: 'Must Not Show',
            home_score: 5,
            away_score: 0,
          },
        ],
      }),
    );
    expect(results.map((fixture) => fixture.id)).toEqual(['early-u13', 'early-u15', 'late-u12']);
  });

  it('keeps a real result, home goals first', () => {
    const latest = latestResult(CARD);
    expect(latest?.id).toBe('ladies-result');
    expect(tie(latest!)).toEqual({ home: 'Stapleford Town FC Ladies', away: 'East Leake FC Ladies' });
    expect(scoreLine(latest!)).toBe('0–3');
  });

  it('posters the soonest named fixture, not an earlier redacted youth game', () => {
    const poster = nextPosterFixture(CARD, NOW);
    expect(poster?.id).toBe('robins');
    expect(upcomingFixtures(CARD, NOW).map((fixture) => fixture.id)).toEqual([
      'robins',
      'reserves',
      'u12',
      'u15',
      'ladies-next',
    ]);
  });

  it('can filter a section without dropping the others from the card', () => {
    expect(fixturesFor(CARD, 'ladies').map((fixture) => fixture.id)).toEqual(['ladies-next', 'ladies-result']);
  });

  it('shortens our own name, not the opponent', () => {
    expect(shortTeam('East Leake FC Ladies')).toBe('Ladies');
    expect(shortTeam('East Leake Bantams Black U8')).toBe('Bantams Black U8');
    expect(shortTeam('Ashland Rovers')).toBe('Ashland Rovers');
    expect(tidyPlace('EAST LEAKE PLAYING FIELDS')).toBe('East Leake Playing Fields');
    expect(tidyPlace('Costock Road LE12 6LY')).toBe('Costock Road LE12 6LY');
  });

  it('writes a home share with the matchday sheet, and an away share without it', () => {
    const home = CARD.find((fixture) => fixture.id === 'u12');
    const away = CARD.find((fixture) => fixture.id === 'u15');
    expect(fixtureShareText(home!)).toBe(
      'Saturday 17 October, 14:30\nEast Leake Bantams White U12 v Keyworth United\nEast Leake Playing Fields, Costock Road\n\nMatchday info:\nhttps://public.eastleakefc.co.uk/matchdays.jpeg',
    );
    expect(fixtureShareText(away!)).toBe(
      'Saturday 17 October, 15:00\nEast Leake Bantams Black U15 v Cotgrave\nAway, Cotgrave Welfare',
    );
    expect(fixtureShareText(away!)).not.toContain('matchdays.jpeg');
  });

  it('keeps a later match off the home poster', () => {
    const later = fixturesFromFeed({
      fixtures: [
        {
          id: 'march',
          date: '2027-03-13',
          time: '15:00',
          team: 'East Leake Robins',
          home_away: 'away',
          opponent: 'Collingham Reserves',
          division: 'Division One',
        },
      ],
      results: [
        {
          id: 'august',
          date: '2026-08-08',
          time: '15:00',
          team: 'East Leake Robins',
          home_away: 'home',
          opponent: 'Old Result FC',
          division: 'Division One',
          home_score: 1,
          away_score: 0,
        },
      ],
    });
    const all = [...CARD, ...later];
    expect(nextPosterFixture(all, NOW)?.id).toBe('robins');
    expect(latestResult(all)?.id).toBe('ladies-result');
  });

  it('lists each side once, youngest first, without a fixture for U11 and below', () => {
    const sides = sidesFor(fixturesFor(CARD, 'bantams'), NOW);
    expect(sides.map((side) => side.team)).toEqual([
      'East Leake Bantams Black U8',
      'East Leake Bantams Black U11',
      'East Leake Bantams White U12',
      'East Leake Bantams Black U15',
    ]);
    expect(sides[0]?.fixturesHidden).toBe(true);
    expect(sides[0]?.next).toBeUndefined();
    expect(sides[1]?.fixturesHidden).toBe(true);
    expect(sides[2]?.next?.id).toBe('u12');
    expect(sides[2]?.fixturesHidden).toBe(false);
  });

  it('keeps an age with no side, and files a side under its age', () => {
    const sides = sidesFor(fixturesFor(CARD, 'bantams'), NOW);
    const grouped = groupSidesByAge(sides, ['U6', 'U8', 'U15']);
    expect(grouped.ages.map((group) => [group.label, group.teams.map((team) => team.team)])).toEqual([
      ['U6', []],
      ['U8', ['East Leake Bantams Black U8']],
      ['U15', ['East Leake Bantams Black U15']],
    ]);
    expect(grouped.rest.map((side) => side.team)).toEqual([
      'East Leake Bantams White U12',
      'East Leake Bantams Black U11',
    ]);
  });

  it('puts Saturday sides before Sunday sides and keeps the day', () => {
    const sides = sidesFor(
      fixturesFromFeed({
        fixtures: [
          {
            id: 'sun',
            date: '2026-10-18',
            time: '10:00',
            team: 'East Leake Bantams U10',
            home_away: 'home',
            opponent: 'Sunday Opposition',
          },
          {
            id: 'sat',
            date: '2026-10-17',
            time: '10:00',
            team: 'East Leake Bantams Orange U10',
            home_away: 'home',
            opponent: 'Saturday Opposition',
          },
        ],
      }),
      NOW,
    );
    const grouped = groupSidesByAge(sides, ['U10']);
    expect(grouped.ages[0]?.teams.map((side) => side.team)).toEqual([
      'East Leake Bantams Orange U10',
      'East Leake Bantams U10',
    ]);
    expect(playingDays([{ date: '2026-10-17' }])).toEqual([6]);
    expect(grouped.ages[0]?.teams[1]?.playingDays).toEqual([0]);
  });

  it('files the first team, reserves and vets under Seniors', () => {
    const sides = sidesFor(
      fixturesFromFeed({
        fixtures: [
          { id: 'first', date: '2026-10-17', time: '14:00', team: 'East Leake Robins', home_away: 'home', opponent: 'A' },
          { id: 'reserves', date: '2026-10-17', time: '14:00', team: 'East Leake Robins Reserves', home_away: 'home', opponent: 'B' },
          { id: 'vets', date: '2026-10-18', time: '10:30', team: 'East Leake Robins Vets', home_away: 'home', opponent: 'C' },
          { id: 'u16', date: '2026-10-17', time: '10:00', team: 'East Leake Robins Black U16', home_away: 'home', opponent: 'D' },
          { id: 'u18', date: '2026-10-18', time: '10:00', team: 'East Leake Robins Blue U18', home_away: 'home', opponent: 'E' },
          { id: 'ladies', date: '2026-10-18', time: '14:00', team: 'East Leake FC Ladies', home_away: 'home', opponent: 'F' },
        ],
      }),
      NOW,
    );
    const robins = groupSidesByAge(
      sides.filter((side) => side.sectionId === 'robins'),
      ['U16', 'U18', 'Seniors'],
    );
    expect(robins.ages.map((group) => [group.label, group.teams.map((team) => team.team)])).toEqual([
      ['U16', ['East Leake Robins Black U16']],
      ['U18', ['East Leake Robins Blue U18']],
      ['Seniors', ['East Leake Robins', 'East Leake Robins Reserves', 'East Leake Robins Vets']],
    ]);
    expect(robins.rest).toEqual([]);
    expect(sectionShowsAges(['Seniors'], 1)).toBe(false);
    expect(sectionShowsAges(['Seniors'], 2)).toBe(true);
    expect(sectionShowsAges(['U16', 'U18', 'Seniors'], 1)).toBe(true);
  });

  it('uses the feed slug, and otherwise the same slug the feed would', () => {
    expect(sideSlug('East Leake Bantams Green^ U12')).toBe('east-leake-bantams-green-u12');
    expect(sideSlug('East Leake Bantams Green^ U12', 'from-the-feed')).toBe('from-the-feed');
  });

  it('features the Robins and the Ladies, and lists every published next match', () => {
    expect(
      featuredTeams(CARD, NOW).map((team) => [team.team, team.slug, team.latest?.id, team.next?.id]),
    ).toEqual([
      ['East Leake Robins', 'east-leake-robins', undefined, 'robins'],
      ['East Leake FC Ladies', 'east-leake-fc-ladies', 'ladies-result', 'ladies-next'],
    ]);
    // A month out is still the next game: the block is a snapshot, not a week.
    const later = new Date(2026, 8, 13, 12, 0, 0);
    expect(featuredTeams(CARD, later).map((team) => team.next?.id)).toEqual(['robins', 'ladies-next']);
    // A side with nothing in the feed keeps its card.
    expect(featuredTeams([], NOW).map((team) => [team.team, team.next, team.latest])).toEqual([
      ['East Leake Robins', undefined, undefined],
      ['East Leake FC Ladies', undefined, undefined],
    ]);
    const bantams = sidesFor(fixturesFor(CARD, 'bantams'), NOW);
    expect(sectionNextFixtures(bantams).map((fixture) => fixture.id)).toEqual(['u12', 'u15']);
    expect(inNextDays('2026-10-20', NOW)).toBe(true);
    expect(inNextDays('2026-10-21', NOW)).toBe(false);
    expect(inLastDays('2026-10-06', NOW)).toBe(true);
    expect(inLastDays('2026-10-05', NOW)).toBe(false);
  });

  it('keeps one latest score per side, newest kick-off first, then the younger age', () => {
    const results = latestResults(
      fixturesFromFeed({
        results: [
          {
            id: 'older',
            date: '2026-10-04',
            time: '14:00',
            team: 'East Leake FC Ladies',
            home_away: 'home',
            opponent: 'Old',
            home_score: 1,
            away_score: 0,
          },
          {
            id: 'late',
            date: '2026-10-11',
            time: '14:00',
            team: 'East Leake Robins',
            home_away: 'home',
            opponent: 'Late',
            home_score: 2,
            away_score: 1,
          },
          {
            id: 'u15',
            date: '2026-10-11',
            time: '10:00',
            team: 'East Leake Bantams Black U15',
            home_away: 'home',
            opponent: 'Older age',
            home_score: 1,
            away_score: 1,
          },
          {
            id: 'u12',
            date: '2026-10-11',
            time: '10:00',
            team: 'East Leake Bantams White U12',
            home_away: 'away',
            opponent: 'Younger age',
            home_score: 0,
            away_score: 3,
          },
          {
            id: 'u12-earlier',
            date: '2026-10-04',
            time: '10:00',
            team: 'East Leake Bantams White U12',
            home_away: 'home',
            opponent: 'Not the latest',
            home_score: 4,
            away_score: 0,
          },
        ],
      }),
    );
    expect(results.map((fixture) => fixture.id)).toEqual(['late', 'u12', 'u15', 'older']);
    expect(results.find((fixture) => fixture.team.includes('U12'))?.opponent).toBe('Younger age');
  });

  it('keeps a fixture url, and drops it when the match is not published', () => {
    const rows = fixturesFromFeed({
      fixtures: [
        {
          id: 'open',
          date: '2026-10-17',
          time: '14:00',
          team: 'East Leake Robins',
          home_away: 'home',
          opponent: 'Ashland Rovers',
          fixture_url: 'https://fulltime.thefa.com/displayFixture.html?id=1',
        },
      ],
      results: [
        {
          id: 'hidden',
          date: '2026-10-11',
          time: '10:00',
          team: 'East Leake Bantams Black U8',
          home_away: 'home',
          opponent: 'Opposition',
          home_score: 1,
          away_score: 0,
          publication_restricted: true,
          fixture_url: 'https://fulltime.thefa.com/displayFixture.html?id=2',
        },
      ],
    });
    expect(rows.find((fixture) => fixture.id === 'open')?.fixtureUrl).toBe(
      'https://fulltime.thefa.com/displayFixture.html?id=1',
    );
    expect(rows.find((fixture) => fixture.id === 'hidden')?.fixtureUrl).toBe('');
  });

  it('links a published side to its Touchline calendar, and not a hidden age', () => {
    const sides = sidesFor(
      fixturesFromFeed({
        fixtures: [
          {
            id: 'green',
            date: '2026-10-18',
            time: '10:00',
            team: 'East Leake Bantams Green^ U12',
            home_away: 'home',
            opponent: 'Eastwood',
            league: 'YEL East Midlands Sunday 26/27',
            league_slug: 'yel-east-midlands-sunday-26-27',
            team_slug: 'east-leake-bantams-green-u12',
          },
        ],
        results: [
          {
            id: 'u8',
            date: '2026-10-11',
            time: '10:00',
            team: 'East Leake Bantams Black U8',
            home_away: 'home',
            league_slug: 'yel-east-midlands-saturday-26-27',
            team_slug: 'east-leake-bantams-black-u8',
            publication_restricted: true,
          },
        ],
      }),
      NOW,
    );
    const ics =
      'https://fixtures.touchlinehq.co.uk/calendars/yel-east-midlands-sunday-26-27/east-leake-bantams-green-u12.ics';
    expect(sides.find((side) => side.slug === 'east-leake-bantams-green-u12')?.calendar).toEqual({
      ics,
      google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(ics.replace(/^https:/, 'webcal:'))}`,
    });
    expect(sides.find((side) => side.team.includes('U8'))?.calendar).toBeUndefined();
  });

  const table = (key: string) =>
    `https://fulltime.thefa.com/table.html?selectedSeason=773286682&selectedFixtureGroupKey=${key}`;
  const tableRow = (id: string, date: string, key: string, division: string) => ({
    id,
    date,
    time: '10:00',
    team: 'East Leake Bantams Orange U14',
    home_away: 'home' as const,
    opponent: 'Keyworth United',
    division,
    league: 'YEL East Midlands Saturday 26/27',
    league_slug: 'yel-east-midlands-saturday-26-27',
    team_slug: 'east-leake-bantams-orange-u14',
    table_url: table(key),
  });
  const sideFrom = (results: FeedRow[], fixtures: FeedRow[] = []) =>
    sidesFor(fixturesFromFeed({ results, fixtures }), NOW)[0];

  it('reads the fixture group out of a Full-Time table link', () => {
    expect(fixtureGroupKey(table('2_33035902'))).toBe('2_33035902');
    expect(fixtureGroupKey('https://fulltime.thefa.com/displayTeam.html?id=1')).toBe('');
  });

  it('links a youth side to its league table, not a cup tie that comes after it', () => {
    const side = sideFrom(
      [
        tableRow('a', '2026-09-05', '1_921569291', 'U14 Saturday'),
        tableRow('b', '2026-09-12', '1_130141875', 'U14 Sat Winter Div 2 Silver'),
        tableRow('c', '2026-09-19', '1_130141875', 'U14 Sat Winter Div 2 Silver'),
        tableRow('d', '2026-10-03', '1_130141875', 'U14 Sat Winter Div 2 Silver'),
        tableRow('e', '2026-10-10', '1_921569291', 'U14 Saturday'),
      ],
      [tableRow('f', '2026-10-24', '2_33035902', 'U14 Sat YEL Shield')],
    );
    expect(side?.tableUrl).toBe(table('1_130141875'));
    expect(side?.league).toBe('YEL East Midlands Saturday 26/27');
    expect(side?.calendar?.ics).toContain('/yel-east-midlands-saturday-26-27/east-leake-bantams-orange-u14.ics');
  });

  it('keeps the division even when the age-and-day group has more games', () => {
    const side = sideFrom([
      tableRow('a', '2026-09-05', '1_921569291', 'U14 Saturday'),
      tableRow('b', '2026-09-12', '1_130141875', 'U14 Sat Winter Div 2 Silver'),
      tableRow('c', '2026-09-19', '1_921569291', 'U14 Saturday'),
      tableRow('d', '2026-09-26', '1_921569291', 'U14 Saturday'),
      tableRow('e', '2026-10-03', '1_130141875', 'U14 Sat Winter Div 2 Silver'),
      tableRow('f', '2026-10-10', '1_921569291', 'U14 Saturday'),
    ]);
    expect(side?.tableUrl).toBe(table('1_130141875'));
  });

  it('takes the newer division when two are played equally', () => {
    const side = sideFrom([
      tableRow('a', '2026-09-05', '1_111', 'U14 Sat Autumn Div 1'),
      tableRow('b', '2026-09-12', '1_111', 'U14 Sat Autumn Div 1'),
      tableRow('c', '2026-10-03', '1_222', 'U14 Sat Winter Div 2 Silver'),
      tableRow('d', '2026-10-10', '1_222', 'U14 Sat Winter Div 2 Silver'),
    ]);
    expect(side?.tableUrl).toBe(table('1_222'));
  });

  it('falls back to the age-and-day group before a cup', () => {
    const side = sideFrom(
      [tableRow('a', '2026-09-05', '1_921569291', 'U14 Saturday')],
      [tableRow('b', '2026-10-24', '2_33035902', 'U14 Sat YEL Shield')],
    );
    expect(side?.tableUrl).toBe(table('1_921569291'));
  });

  it('still links a cup table when a side has nothing else', () => {
    const tableUrl = 'https://fulltime.thefa.com/table.html?selectedSeason=1&selectedFixtureGroupKey=2_99';
    const sides = sidesFor(
      fixturesFromFeed({
        fixtures: [
          {
            id: 'cup',
            date: '2026-10-24',
            time: '10:00',
            team: 'East Leake Bantams Orange U14',
            home_away: 'home',
            opponent: 'Keyworth United',
            league: 'YEL East Midlands Saturday 26/27',
            table_url: tableUrl,
          },
        ],
      }),
      NOW,
    );
    expect(sides[0]?.tableUrl).toBe(tableUrl);
  });
});
