import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { fixturesFromFeed, type ClubFeed, type Fixture } from './fixtures';
import { LINKS } from './site';

export type FeedStatus = 'loading' | 'ready';

interface FeedState {
  status: FeedStatus;
  fixtures: readonly Fixture[];
}

const EMPTY: FeedState = { status: 'loading', fixtures: [] };

/** Last card the browser managed to load. A later outage keeps showing it. */
export const FEED_CACHE_KEY = 'eastleake-fixtures';

const FixturesContext = createContext<FeedState>(EMPTY);

function readCache(): FeedState | null {
  try {
    const raw = localStorage.getItem(FEED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { fixtures?: Fixture[] };
    if (!Array.isArray(parsed.fixtures)) return null;
    return { status: 'ready', fixtures: parsed.fixtures };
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
  const [state, setState] = useState<FeedState>(() => readCache() ?? EMPTY);

  useEffect(() => {
    let cancelled = false;
    fetch(LINKS.fixturesApi)
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<ClubFeed>;
      })
      .then((feed) => {
        if (cancelled) return;
        const fixtures = fixturesFromFeed(feed);
        writeCache(fixtures);
        setState({ status: 'ready', fixtures });
      })
      .catch(() => {
        if (cancelled) return;
        setState((current) => (current.fixtures.length > 0 ? current : { status: 'ready', fixtures: [] }));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <FixturesContext.Provider value={state}>{children}</FixturesContext.Provider>;
}

export function useFixtures(): FeedState {
  return useContext(FixturesContext);
}
