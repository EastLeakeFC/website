import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { fixturesFromFeed, type ClubFeed, type Fixture } from './fixtures';
import { LINKS } from './site';

export type FeedStatus = 'loading' | 'ready';

interface FeedState {
  status: FeedStatus;
  fixtures: readonly Fixture[];
}

const EMPTY: FeedState = { status: 'loading', fixtures: [] };

/** Long enough for one play of the crest. Tests do not sit through it. */
export const MIN_FEED_LOAD_MS = import.meta.env.MODE === 'test' ? 0 : 1200;

/** Last card the browser managed to load. A later outage keeps showing it. */
export const FEED_CACHE_KEY = 'eastleake-fixtures';

const FixturesContext = createContext<FeedState>(EMPTY);

export function feedRevealDelay(startedAt: number, now: number, min = MIN_FEED_LOAD_MS): number {
  return Math.max(0, min - (now - startedAt));
}

function readCache(): readonly Fixture[] | null {
  try {
    const raw = localStorage.getItem(FEED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { fixtures?: Fixture[] };
    if (!Array.isArray(parsed.fixtures)) return null;
    return parsed.fixtures;
  } catch {
    return null;
  }
}

function writeCache(fixtures: readonly Fixture[]) {
  try {
    localStorage.setItem(FEED_CACHE_KEY, JSON.stringify({ fixtures }));
  } catch {
    // Private browsing can refuse the write. The page still has this visit's card.
  }
}

export function FixturesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FeedState>(EMPTY);

  useEffect(() => {
    const started = Date.now();
    const cached = readCache();
    let cancelled = false;
    let timer = 0;

    const reveal = (fixtures: readonly Fixture[]) => {
      const wait = feedRevealDelay(started, Date.now());
      const show = () => {
        if (!cancelled) setState({ status: 'ready', fixtures });
      };
      if (wait === 0) {
        show();
        return;
      }
      timer = window.setTimeout(show, wait);
    };

    fetch(LINKS.fixturesApi)
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<ClubFeed>;
      })
      .then((feed) => {
        if (cancelled) return;
        const fixtures = fixturesFromFeed(feed);
        writeCache(fixtures);
        reveal(fixtures);
      })
      .catch(() => {
        if (cancelled) return;
        reveal(cached ?? []);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  return <FixturesContext.Provider value={state}>{children}</FixturesContext.Provider>;
}

export function useFixtures(): FeedState {
  return useContext(FixturesContext);
}
