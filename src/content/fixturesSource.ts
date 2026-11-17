import { fixturesFromFeed, type ClubFeed, type Fixture } from './fixtures';
import { LINKS } from './site';

/**
 * Where the fixture card comes from. Pages only ever see `Fixture[]`, so a
 * different provider (for example a future club fixtures app) is one more
 * adapter here and a change to `fixturesSource` in `links.json`. Nothing in
 * the pages, the grouping or the youth redaction has to move.
 *
 * An adapter must hand back fixtures that already respect the publishing
 * rules: `fixturesFromFeed` is where U11 and below lose their opponent, venue
 * and score, so a new source either maps through it or does the same.
 */
export interface FixturesSource {
  id: string;
  /** The signal is aborted when the page no longer needs the card. */
  load(signal?: AbortSignal): Promise<Fixture[]>;
}

/** Today's source: the Full-Time scrape at fixtures.touchlinehq.co.uk, via `/api/fixtures`. */
export const touchlineFeed: FixturesSource = {
  id: 'touchline',
  async load(signal) {
    const response = await fetch(LINKS.fixturesApi, { signal });
    if (!response.ok) throw new Error(`fixtures ${response.status}`);
    return fixturesFromFeed((await response.json()) as ClubFeed);
  },
};

const SOURCES: Record<string, FixturesSource> = {
  [touchlineFeed.id]: touchlineFeed,
};

export function fixturesSource(id: string = LINKS.fixturesSource): FixturesSource {
  const source = SOURCES[id];
  if (!source) throw new Error(`Unknown fixtures source "${id}"`);
  return source;
}
