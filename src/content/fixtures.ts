import { COPY, LINKS, SECTIONS, type SectionId } from './site';

/**
 * The club card comes from the Full-Time scrape published at
 * fixtures.touchlinehq.co.uk. The browser never calls that host — CSP and
 * CORS both forbid it — so the pages request `/api/fixtures`, and
 * `functions/api/fixtures.ts` fetches the feed.
 *
 * U11 and below are already redacted in the feed. This file does not put an
 * opponent, a venue or a score back.
 */

export const OPPONENT_WITHHELD = COPY.fixtures.opponentWithheld;

export type FixtureKind = 'fixture' | 'result' | 'participation';

export interface Fixture {
  id: string;
  sectionId: SectionId;
  /** The side named in the feed, e.g. "East Leake Robins Reserves". */
  team: string;
  date: string;
  time: string;
  at: 'home' | 'away';
  opponent: string;
  venue: string;
  competition: string;
  homeGoals: number | null;
  awayGoals: number | null;
  /** FA youth redaction. Opponent and venue must not be shown. */
  restricted: boolean;
  kind: FixtureKind;
}

export interface FeedRow {
  id: string;
  date: string;
  time: string;
  team: string;
  home_away: 'home' | 'away';
  opponent?: string;
  venue?: string;
  division?: string;
  league?: string;
  home_score?: number | null;
  away_score?: number | null;
  publication_restricted?: boolean;
}

export interface ClubFeed {
  compliance?: { policy?: string };
  fixtures?: FeedRow[];
  results?: FeedRow[];
  participation?: FeedRow[];
}

/**
 * Three doors, assigned from the name the feed already uses.
 * "Bantams" → youth door, "Ladies" → women's door, anything else carrying
 * "Robins" (first team, reserves, vets, U16, U18) → Robins door.
 */
export function sectionForTeam(team: string): SectionId {
  const name = team.toLowerCase();
  const found = SECTIONS.find((section) => section.match.length > 0 && name.includes(section.match));
  if (found) return found.id;
  const fallback = SECTIONS.find((section) => section.id === LINKS.defaultSection);
  if (!fallback) throw new Error('No default section');
  return fallback.id;
}

function mapRow(row: FeedRow, kind: FixtureKind): Fixture {
  const restricted = kind === 'participation' || row.publication_restricted === true;
  const goalsKnown = kind === 'result' && typeof row.home_score === 'number' && typeof row.away_score === 'number';
  return {
    id: row.id,
    sectionId: sectionForTeam(row.team),
    team: row.team,
    date: row.date,
    time: row.time,
    at: row.home_away,
    opponent: restricted ? OPPONENT_WITHHELD : (row.opponent ?? ''),
    venue: restricted ? '' : (row.venue ?? ''),
    competition: row.division || row.league || '',
    homeGoals: goalsKnown ? row.home_score! : null,
    awayGoals: goalsKnown ? row.away_score! : null,
    restricted,
    kind,
  };
}

export function fixturesFromFeed(feed: ClubFeed): Fixture[] {
  return [
    ...(feed.fixtures ?? []).map((row) => mapRow(row, 'fixture')),
    ...(feed.results ?? []).map((row) => mapRow(row, 'result')),
    ...(feed.participation ?? []).map((row) => mapRow(row, 'participation')),
  ];
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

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

export function tie(fixture: Fixture): { home: string; away: string } {
  if (fixture.at === 'home') return { home: fixture.team, away: fixture.opponent };
  return { home: fixture.opponent, away: fixture.team };
}

export function scoreLine(fixture: Fixture): string | null {
  if (fixture.homeGoals === null || fixture.awayGoals === null) return null;
  return `${fixture.homeGoals}–${fixture.awayGoals}`;
}

/** Same kick-off: the first team is the poster, a redacted youth game is not. */
function posterRank(fixture: Fixture): number {
  if (fixture.restricted) return 2;
  const poster = SECTIONS.find((section) => section.poster && section.leadTeam === fixture.team);
  if (poster) return 0;
  return 1;
}

function byKickoff(a: Fixture, b: Fixture): number {
  return a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || posterRank(a) - posterRank(b);
}

export function upcomingFixtures(fixtures: readonly Fixture[], now: Date): Fixture[] {
  const today = localISODate(now);
  return fixtures.filter((fixture) => fixture.kind === 'fixture' && fixture.date >= today).sort(byKickoff);
}

export function resultFixtures(fixtures: readonly Fixture[]): Fixture[] {
  return fixtures.filter((fixture) => fixture.kind !== 'fixture').sort((a, b) => byKickoff(b, a));
}

/**
 * The public fixtures page is a week, not the season. The feed still has the
 * rest; Full-Time is where that lives. Home and team pages can still point at
 * the next match beyond this window.
 */
export const CARD_WINDOW_DAYS = 7;

export function shiftISODate(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return localISODate(date);
}

export function thisWeekFixtures(fixtures: readonly Fixture[], now: Date): Fixture[] {
  const until = shiftISODate(localISODate(now), CARD_WINDOW_DAYS);
  return upcomingFixtures(fixtures, now).filter((fixture) => fixture.date <= until);
}

export function recentResults(fixtures: readonly Fixture[], now: Date): Fixture[] {
  const since = shiftISODate(localISODate(now), -CARD_WINDOW_DAYS);
  return resultFixtures(fixtures).filter((fixture) => fixture.date >= since);
}

/** Soonest fixture whose opponent the feed is allowed to name. */
export function nextPosterFixture(fixtures: readonly Fixture[], now: Date): Fixture | undefined {
  const upcoming = upcomingFixtures(fixtures, now);
  return upcoming.find((fixture) => !fixture.restricted) ?? upcoming[0];
}

export function latestResult(fixtures: readonly Fixture[]): Fixture | undefined {
  return resultFixtures(fixtures).find((fixture) => fixture.kind === 'result');
}

export function fixturesFor(fixtures: readonly Fixture[], sectionId: SectionId): Fixture[] {
  return fixtures.filter((fixture) => fixture.sectionId === sectionId);
}

/** "East Leake FC Ladies" → "Ladies". Opponents are left as the feed wrote them. */
export function shortTeam(team: string): string {
  const prefix = LINKS.namePrefixes.find((item) => team.toLowerCase().startsWith(item.toLowerCase()));
  return prefix ? team.slice(prefix.length) : team;
}

/** Full-Time shouts venue names. Leave anything that already has lowercase alone. */
export function tidyPlace(value: string): string {
  const letters = value.replace(/[^A-Za-z]/g, '');
  if (!letters || letters !== letters.toUpperCase()) return value;
  return value.toLowerCase().replace(/(^|[\s(/-])([a-z])/g, (lead, gap: string, letter: string) => gap + letter.toUpperCase());
}

export function groupByDate(fixtures: readonly Fixture[]): { date: string; fixtures: Fixture[] }[] {
  const groups: { date: string; fixtures: Fixture[] }[] = [];
  for (const fixture of fixtures) {
    const last = groups[groups.length - 1];
    if (last && last.date === fixture.date) last.fixtures.push(fixture);
    else groups.push({ date: fixture.date, fixtures: [fixture] });
  }
  return groups;
}

export interface SideSummary {
  team: string;
  next?: Fixture;
  latest?: Fixture;
}

const HEADLINE_TEAMS = new Set(
  SECTIONS.flatMap((section) => (section.lead && section.leadTeam ? [section.leadTeam] : [])),
);

/** One card per side in a section, from the names the feed uses. */
export function sidesFor(fixtures: readonly Fixture[], now: Date): SideSummary[] {
  const teams = [...new Set(fixtures.map((fixture) => fixture.team))];
  return teams
    .map((team) => {
      const rows = fixtures.filter((fixture) => fixture.team === team);
      return { team, next: nextPosterFixture(rows, now), latest: latestResult(rows) };
    })
    .sort((a, b) => {
      const rank = Number(HEADLINE_TEAMS.has(b.team)) - Number(HEADLINE_TEAMS.has(a.team));
      return rank || shortTeam(a.team).localeCompare(shortTeam(b.team));
    });
}

