import { COPY, DOCUMENTS, fill, GROUND, LINKS, SECTIONS, type SectionId } from './site';

/**
 * The club card comes from the Full-Time scrape published at
 * fixtures.touchlinehq.co.uk. The browser never calls that host — CSP and
 * CORS both forbid it — so the pages request `/api/fixtures`, and
 * `functions/api/fixtures.ts` fetches the feed.
 *
 * U7 to U11 stay on the team page as sides. Their fixtures, opponents,
 * venues and scores are not published.
 */

export type FixtureKind = 'fixture' | 'result' | 'participation';

export interface Fixture {
  id: string;
  sectionId: SectionId;
  /** The side named in the feed, e.g. "East Leake Robins Reserves". */
  team: string;
  /** From `team_slug` when the feed sends it, otherwise the same slug the feed would. */
  slug: string;
  date: string;
  time: string;
  at: 'home' | 'away';
  opponent: string;
  venue: string;
  competition: string;
  leagueName: string;
  leagueSlug: string;
  tableUrl: string;
  fulltimeUrl: string;
  /** Full-Time match page, when the feed includes `fixture_url`. */
  fixtureUrl: string;
  homeGoals: number | null;
  awayGoals: number | null;
  /** FA youth redaction. These rows are dropped before the card is built. */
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
  league_slug?: string;
  table_url?: string;
  team_slug?: string;
  fixture_url?: string;
  home_score?: number | null;
  away_score?: number | null;
  publication_restricted?: boolean;
}

export interface ClubFeed {
  fixtures?: FeedRow[];
  results?: FeedRow[];
  participation?: FeedRow[];
  teams?: FeedTeam[];
}

export interface FeedTeam {
  name: string;
  team_id?: string;
  team_slug?: string;
  fulltime_url?: string;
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

/** Youngest age whose fixtures this site will publish. U11 and below are listed, without matches. */
export const YOUNGEST_PUBLISHED_AGE = 12;

/** "Black U8" and "U10 Bantams" both count. No number means a senior side. */
export function ageGroup(team: string): number | null {
  const match = team.match(/\bU\s?(\d{1,2})\b/i);
  return match ? Number(match[1]) : null;
}

export function teamFixturesHidden(team: string): boolean {
  const age = ageGroup(team);
  return age !== null && age < YOUNGEST_PUBLISHED_AGE;
}

/** An age the section has marked as training, so it never publishes a match. */
export function isTrainingOnly(team: string): boolean {
  const age = ageGroup(team);
  if (age === null) return false;
  const section = SECTIONS.find((item) => item.id === sectionForTeam(team));
  return section?.trainingAges.some((label) => ageGroup(label) === age) ?? false;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Prefer the feed's `team_slug`. The fallback matches fulltimeFeeds `slug()`. */
export function sideSlug(name: string, supplied?: string | null): string {
  const given = supplied?.trim();
  return given || slugify(name);
}

function mapRow(row: FeedRow, kind: FixtureKind, team?: FeedTeam): Fixture {
  const restricted =
    kind === 'participation' || row.publication_restricted === true || teamFixturesHidden(row.team) || isTrainingOnly(row.team);
  const goalsKnown =
    !restricted && kind === 'result' && typeof row.home_score === 'number' && typeof row.away_score === 'number';
  return {
    id: row.id,
    sectionId: sectionForTeam(row.team),
    team: row.team,
    slug: sideSlug(row.team, team?.team_slug || row.team_slug),
    date: row.date,
    time: row.time,
    at: row.home_away,
    opponent: restricted ? '' : (row.opponent ?? ''),
    venue: restricted ? '' : (row.venue ?? ''),
    competition: restricted ? '' : row.division || row.league || '',
    leagueName: restricted ? '' : (row.league ?? ''),
    leagueSlug: restricted ? '' : (row.league_slug ?? ''),
    tableUrl: restricted ? '' : (row.table_url ?? ''),
    fulltimeUrl: team?.fulltime_url ?? '',
    fixtureUrl: restricted ? '' : (row.fixture_url ?? ''),
    homeGoals: goalsKnown ? row.home_score! : null,
    awayGoals: goalsKnown ? row.away_score! : null,
    restricted,
    kind,
  };
}

export function fixturesFromFeed(feed: ClubFeed): Fixture[] {
  const teams = new Map((feed.teams ?? []).map((team) => [team.name, team]));
  const map = (row: FeedRow, kind: FixtureKind) => mapRow(row, kind, teams.get(row.team));
  return [
    ...(feed.fixtures ?? []).map((row) => map(row, 'fixture')),
    ...(feed.results ?? []).map((row) => map(row, 'result')),
    ...(feed.participation ?? []).map((row) => map(row, 'participation')),
  ];
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function localISODate(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function shiftISODate(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, (month ?? 1) - 1, day ?? 1);
  date.setDate(date.getDate() + days);
  return localISODate(date);
}

/** Today through the same weekday next week, inclusive. */
export function inNextDays(date: string, now: Date, days = 7): boolean {
  const today = localISODate(now);
  return date >= today && date <= shiftISODate(today, days);
}

/** Today back through the same weekday last week, inclusive. */
export function inLastDays(date: string, now: Date, days = 7): boolean {
  const today = localISODate(now);
  return date <= today && date >= shiftISODate(today, -days);
}

export function formatMatchDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return `${DAYS[date.getDay()]} ${day} ${MONTHS[month - 1]}`;
}

const SHARE_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function shareWhen(fixture: Fixture): string {
  const [year, month, day] = fixture.date.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = COPY.team.weekdays[date.getDay()];
  return `${weekday} ${day} ${SHARE_MONTHS[month - 1]}, ${fixture.time}`;
}

/** Plain text for a Bantams next fixture. Home games include the matchday sheet. */
export function fixtureShareText(fixture: Fixture): string {
  const when = shareWhen(fixture);
  const values = { team: fixture.team, when, opponent: fixture.opponent };
  if (fixture.at === 'home') {
    const ground = GROUND.lines.slice(0, 2).join(', ');
    const url = DOCUMENTS.find((doc) => doc.image)?.href ?? '';
    return fill(COPY.share.home, { ...values, ground, url });
  }
  const place = tidyPlace(fixture.venue);
  const where = place ? `${COPY.fixtures.away}, ${place}` : COPY.fixtures.away;
  return fill(COPY.share.away, { ...values, where });
}

export function tie(fixture: Fixture): { home: string; away: string } {
  if (fixture.at === 'home') return { home: fixture.team, away: fixture.opponent };
  return { home: fixture.opponent, away: fixture.team };
}

export function scoreLine(fixture: Fixture): string | null {
  if (fixture.homeGoals === null || fixture.awayGoals === null) return null;
  return `${fixture.homeGoals}–${fixture.awayGoals}`;
}

/** Same kick-off: the first team is the poster. */
function posterRank(fixture: Fixture): number {
  const poster = SECTIONS.find((section) => section.poster && section.leadTeam === fixture.team);
  return poster ? 0 : 1;
}

/** Within a day: kickoff first, then the youngest age group, then the side name. */
function byTimeThenAge(a: Fixture, b: Fixture): number {
  const ageA = ageGroup(a.team) ?? Number.POSITIVE_INFINITY;
  const ageB = ageGroup(b.team) ?? Number.POSITIVE_INFINITY;
  return (
    a.time.localeCompare(b.time) ||
    ageA - ageB ||
    shortTeam(a.team).localeCompare(shortTeam(b.team)) ||
    posterRank(a) - posterRank(b)
  );
}

function byKickoff(a: Fixture, b: Fixture): number {
  return a.date.localeCompare(b.date) || byTimeThenAge(a, b);
}

function byTime(a: Fixture, b: Fixture): number {
  return a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || posterRank(a) - posterRank(b);
}

function isPublished(fixture: Fixture): boolean {
  return !fixture.restricted;
}

export function upcomingFixtures(fixtures: readonly Fixture[], now: Date): Fixture[] {
  const today = localISODate(now);
  return fixtures
    .filter((fixture) => fixture.kind === 'fixture' && fixture.date >= today && isPublished(fixture))
    .sort(byKickoff);
}

export function resultFixtures(fixtures: readonly Fixture[]): Fixture[] {
  return fixtures
    .filter((fixture) => fixture.kind !== 'fixture' && isPublished(fixture))
    .sort((a, b) => b.date.localeCompare(a.date) || byTimeThenAge(a, b));
}

/** Soonest fixture whose opponent the feed is allowed to name. */
export function nextPosterFixture(fixtures: readonly Fixture[], now: Date): Fixture | undefined {
  const today = localISODate(now);
  return fixtures
    .filter((fixture) => fixture.kind === 'fixture' && fixture.date >= today && isPublished(fixture))
    .sort(byTime)[0];
}

export interface FeaturedTeam {
  sectionId: SectionId;
  team: string;
  slug: string;
  next?: Fixture;
  latest?: Fixture;
}

/**
 * The senior sides the home page features, poster first: each one's next
 * match and latest score, however far off. A side with neither still gets
 * its card, so the block always says which teams it is about.
 */
export function featuredTeams(fixtures: readonly Fixture[], now: Date): FeaturedTeam[] {
  return SECTIONS.filter((section) => section.lead && section.leadTeam)
    .sort((a, b) => Number(b.poster) - Number(a.poster))
    .map((section) => {
      const team = section.leadTeam!;
      const rows = fixtures.filter((fixture) => fixture.team === team);
      return {
        sectionId: section.id,
        team,
        slug: rows[0]?.slug ?? sideSlug(team),
        next: nextPosterFixture(rows, now),
        latest: latestResult(rows),
      };
    });
}

function byRecentThenAge(a: Fixture, b: Fixture): number {
  const ageA = ageGroup(a.team) ?? Number.POSITIVE_INFINITY;
  const ageB = ageGroup(b.team) ?? Number.POSITIVE_INFINITY;
  return (
    b.date.localeCompare(a.date) ||
    b.time.localeCompare(a.time) ||
    ageA - ageB ||
    shortTeam(a.team).localeCompare(shortTeam(b.team))
  );
}

/** One published score per side, newest kick-off first. Same kick-off: youngest age, then name. */
export function latestResults(fixtures: readonly Fixture[]): Fixture[] {
  const byTeam = new Map<string, Fixture>();
  for (const fixture of fixtures) {
    if (fixture.restricted || fixture.kind !== 'result') continue;
    if (fixture.homeGoals === null || fixture.awayGoals === null) continue;
    const current = byTeam.get(fixture.team);
    if (!current || fixture.date > current.date || (fixture.date === current.date && fixture.time >= current.time)) {
      byTeam.set(fixture.team, fixture);
    }
  }
  return [...byTeam.values()].sort(byRecentThenAge);
}

export function latestResult(fixtures: readonly Fixture[]): Fixture | undefined {
  return latestResults(fixtures)[0];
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
  return value.toLowerCase().replace(/(^|[\s(/-])([a-z])/g, (_, gap: string, letter: string) => gap + letter.toUpperCase());
}

export interface SideSummary {
  team: string;
  sectionId: SectionId;
  slug: string;
  fulltimeUrl: string;
  league: string;
  tableUrl: string;
  /** Touchline calendar for this side. Absent when the feed has no league slug, or the age is not published. */
  calendar?: { ics: string; google: string };
  /** U7 to U11. The name is public. The matches are not. */
  fixturesHidden: boolean;
  trainingOnly: boolean;
  /** Weekdays this side actually plays, Saturday first. 0 is Sunday. */
  playingDays: number[];
  next?: Fixture;
  latest?: Fixture;
}

/** Saturday, then Sunday, then the rest of the week. */
const DAY_FROM_SATURDAY = [6, 0, 1, 2, 3, 4, 5];

export function weekday(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day).getDay();
}

export function playingDays(rows: readonly { date: string }[]): number[] {
  const found = new Set(rows.map((row) => weekday(row.date)));
  return DAY_FROM_SATURDAY.filter((day) => found.has(day));
}

function dayRank(day: number | undefined): number {
  if (day === undefined) return 99;
  const index = DAY_FROM_SATURDAY.indexOf(day);
  return index === -1 ? 99 : index;
}

function byDayThenName(a: SideSummary, b: SideSummary): number {
  const day = dayRank(a.playingDays[0]) - dayRank(b.playingDays[0]);
  if (day !== 0) return day;
  const rank = Number(HEADLINE_TEAMS.has(b.team)) - Number(HEADLINE_TEAMS.has(a.team));
  return rank || shortTeam(a.team).localeCompare(shortTeam(b.team));
}

const HEADLINE_TEAMS = new Set(
  SECTIONS.flatMap((section) => (section.lead && section.leadTeam ? [section.leadTeam] : [])),
);

/** A label with no age, such as Seniors, takes the sides that have none. */
export function groupSidesByAge(
  sides: readonly SideSummary[],
  ages: readonly string[],
  trainingAges: readonly string[] = [],
): { ages: { label: string; teams: SideSummary[]; trainingOnly: boolean }[]; rest: SideSummary[] } {
  const training = new Set(
    trainingAges.map((label) => ageGroup(label)).filter((age): age is number => age !== null),
  );
  const used = new Set<string>();
  const grouped = ages.map((label) => {
    const age = ageGroup(label);
    const teams = sides
      .filter((side) => (age === null ? ageGroup(side.team) === null : ageGroup(side.team) === age))
      .sort(byDayThenName);
    for (const team of teams) used.add(team.team);
    return { label, teams, trainingOnly: age !== null && training.has(age) };
  });
  return { ages: grouped, rest: sides.filter((side) => !used.has(side.team)).sort(byDayThenName) };
}

/** A Seniors-only section stays one page until it has more than one side. */
export function sectionShowsAges(ages: readonly string[], sideCount: number): boolean {
  if (ages.length === 0) return false;
  if (ages.every((label) => ageGroup(label) === null) && sideCount <= 1) return false;
  return true;
}

/** Full-Time's `selectedFixtureGroupKey`. `1_…` is a league division, `2_…` a cup with no table. */
export function fixtureGroupKey(tableUrl: string): string {
  const match = tableUrl.match(/[?&]selectedFixtureGroupKey=([^&#]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

const byRecent = (a: Fixture, b: Fixture) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time);

/** YEL's "U12 Sunday" style group: just the age and the day, played alongside the real division all season. */
const AGE_AND_DAY_GROUP = /^U\s?\d{1,2}'?s?\s+(Saturday|Sunday)$/i;

/** 0 is a named league division, 1 an age-and-day group, 2 a cup (`2_…`, no table). */
function tableRank(row: Fixture): number {
  if (fixtureGroupKey(row.tableUrl).startsWith('2_')) return 2;
  if (AGE_AND_DAY_GROUP.test(row.competition.trim())) return 1;
  return 0;
}

/**
 * The table a side's league link opens. A youth side's rows mix its division
 * with cup ties and, in the YEL, a "U12 Sunday" style group that runs all
 * season, so neither the latest row nor the busiest group is safe on its own.
 * Take the best-ranked kind of table, then the group played most, then the
 * most recent.
 */
function leagueTable(rows: readonly Fixture[]): Fixture | undefined {
  const withTable = rows.filter((row) => row.tableUrl).sort(byRecent);
  const bestRank = Math.min(...withTable.map(tableRank));
  const pool = withTable.filter((row) => tableRank(row) === bestRank);
  const counts = new Map<string, number>();
  const keyed = pool.map((row) => ({ row, key: fixtureGroupKey(row.tableUrl) || row.tableUrl }));
  for (const { key } of keyed) counts.set(key, (counts.get(key) ?? 0) + 1);
  let best: Fixture | undefined;
  let bestCount = 0;
  // Newest first, and only a strictly larger count replaces it, so a tie goes to the newer group.
  for (const { row, key } of keyed) {
    const count = counts.get(key) ?? 0;
    if (count > bestCount) {
      best = row;
      bestCount = count;
    }
  }
  return best;
}

function publishedLeague(rows: readonly Fixture[]): { league: string; tableUrl: string; leagueSlug: string } {
  const open = rows.filter((row) => !row.restricted);
  const table = leagueTable(open);
  if (table) return { league: table.leagueName, tableUrl: table.tableUrl, leagueSlug: table.leagueSlug };
  const named = open.filter((row) => row.leagueName || row.leagueSlug).sort(byRecent);
  return { league: named[0]?.leagueName ?? '', tableUrl: '', leagueSlug: named[0]?.leagueSlug ?? '' };
}

/** The same feed Touchline's calendar page uses: `calendars/{league}/{team}.ics`. */
export function calendarLinks(leagueSlug: string, teamSlug: string): { ics: string; google: string } | undefined {
  if (!leagueSlug || !teamSlug) return undefined;
  const ics = `${LINKS.calendarBase}/${encodeURIComponent(leagueSlug)}/${encodeURIComponent(teamSlug)}.ics`;
  const webcal = ics.replace(/^https:/, 'webcal:');
  return { ics, google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}` };
}

/** One card per side in a section, from the names the feed uses. */
export function sidesFor(fixtures: readonly Fixture[], now: Date): SideSummary[] {
  const teams = [...new Set(fixtures.map((fixture) => fixture.team))];
  return teams
    .map((team) => {
      const hidden = teamFixturesHidden(team) || isTrainingOnly(team);
      const rows = fixtures.filter((fixture) => fixture.team === team);
      const league = hidden ? { league: '', tableUrl: '', leagueSlug: '' } : publishedLeague(rows);
      return {
        team,
        sectionId: rows[0]?.sectionId ?? sectionForTeam(team),
        slug: rows[0]?.slug ?? sideSlug(team),
        fulltimeUrl: hidden ? '' : (rows.find((row) => row.fulltimeUrl)?.fulltimeUrl ?? ''),
        league: league.league,
        tableUrl: league.tableUrl,
        calendar: hidden ? undefined : calendarLinks(league.leagueSlug, rows[0]?.slug ?? sideSlug(team)),
        fixturesHidden: hidden,
        trainingOnly: isTrainingOnly(team),
        playingDays: playingDays(rows),
        next: hidden ? undefined : nextPosterFixture(rows, now),
        latest: hidden ? undefined : latestResult(rows),
      };
    })
    .sort((a, b) => {
      const ageA = ageGroup(a.team) ?? Number.POSITIVE_INFINITY;
      const ageB = ageGroup(b.team) ?? Number.POSITIVE_INFINITY;
      if (ageA !== ageB) return ageA - ageB;
      const rank = Number(HEADLINE_TEAMS.has(b.team)) - Number(HEADLINE_TEAMS.has(a.team));
      return rank || shortTeam(a.team).localeCompare(shortTeam(b.team));
    });
}

/** Every published side's next match, soonest kick-off first. */
export function sectionNextFixtures(sides: readonly SideSummary[]): Fixture[] {
  return sides.flatMap((side) => (side.next ? [side.next] : [])).sort(byKickoff);
}

