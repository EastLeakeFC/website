import { sectionById, type SectionId } from './site';

/**
 * Decision 7 in docs/mvp.md.
 * Flip this to false only when every row in FIXTURES is a real match.
 * While it is true, the site shows a notice and the tests refuse any
 * opponent name that does not contain "Sample".
 */
export const FIXTURES_ARE_PLACEHOLDER = true;

export interface Fixture {
  id: string;
  sectionId: SectionId;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, 24-hour, local. */
  time: string;
  at: 'home' | 'away';
  opponent: string;
  venue: string;
  competition: string;
  /** Goals by the home side. Null until the match is played. */
  homeGoals: number | null;
  awayGoals: number | null;
}

/**
 * Example card, so the layout can be reviewed. None of these matches happened.
 * Dates are pinned far enough out that the hero still has a "next" fixture
 * through 2028; replace the file rather than sliding the dates along.
 */
export const FIXTURES: readonly Fixture[] = [
  {
    id: 'sample-robins-result',
    sectionId: 'robins',
    date: '2024-11-09',
    time: '15:00',
    at: 'home',
    opponent: 'Sample Athletic',
    venue: 'Costock Road',
    competition: 'League',
    homeGoals: 2,
    awayGoals: 0,
  },
  {
    id: 'sample-bantams-result',
    sectionId: 'bantams',
    date: '2024-11-16',
    time: '10:30',
    at: 'away',
    opponent: 'Sample Town',
    venue: 'Sample Road',
    competition: 'League',
    homeGoals: 1,
    awayGoals: 1,
  },
  {
    id: 'sample-robins-next',
    sectionId: 'robins',
    date: '2028-09-02',
    time: '15:00',
    at: 'home',
    opponent: 'Sample United',
    venue: 'Costock Road',
    competition: 'League',
    homeGoals: null,
    awayGoals: null,
  },
  {
    id: 'sample-ladies-next',
    sectionId: 'ladies',
    date: '2028-09-09',
    time: '14:00',
    at: 'home',
    opponent: 'Sample Rovers',
    venue: 'Costock Road',
    competition: 'League',
    homeGoals: null,
    awayGoals: null,
  },
  {
    id: 'sample-bantams-next',
    sectionId: 'bantams',
    date: '2028-09-16',
    time: '10:30',
    at: 'away',
    opponent: 'Sample Villa',
    venue: 'Sample Road',
    competition: 'League',
    homeGoals: null,
    awayGoals: null,
  },
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** Local calendar date, YYYY-MM-DD. Not UTC — a late kick-off must not slip a day. */
export function localISODate(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatMatchDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return `${DAYS[date.getDay()]} ${day} ${MONTHS[month - 1]}`;
}

export function isPlayed(fixture: Fixture): boolean {
  return fixture.homeGoals !== null && fixture.awayGoals !== null;
}

export function tie(fixture: Fixture): { home: string; away: string } {
  const us = sectionById(fixture.sectionId).tieName;
  if (fixture.at === 'home') return { home: us, away: fixture.opponent };
  return { home: fixture.opponent, away: us };
}

export function scoreLine(fixture: Fixture): string | null {
  if (!isPlayed(fixture)) return null;
  return `${fixture.homeGoals}–${fixture.awayGoals}`;
}

function byKickoff(a: Fixture, b: Fixture): number {
  return a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
}

export function upcomingFixtures(fixtures: readonly Fixture[], now: Date): Fixture[] {
  const today = localISODate(now);
  return fixtures.filter((fixture) => !isPlayed(fixture) && fixture.date >= today).sort(byKickoff);
}

export function resultFixtures(fixtures: readonly Fixture[]): Fixture[] {
  return fixtures.filter(isPlayed).sort((a, b) => byKickoff(b, a));
}

export function nextFixture(fixtures: readonly Fixture[], now: Date): Fixture | undefined {
  return upcomingFixtures(fixtures, now)[0];
}

export function latestResult(fixtures: readonly Fixture[]): Fixture | undefined {
  return resultFixtures(fixtures)[0];
}

export function fixturesFor(fixtures: readonly Fixture[], sectionId: SectionId): Fixture[] {
  return fixtures.filter((fixture) => fixture.sectionId === sectionId);
}
