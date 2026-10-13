import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { fixturesFromFeed, type ClubFeed, type Fixture } from './fixtures';
import { LINKS } from './site';

export type FeedStatus = 'loading' | 'ready' | 'error';

interface FeedState {
  status: FeedStatus;
  fixtures: readonly Fixture[];
  policy: string | null;
}

const EMPTY: FeedState = { status: 'loading', fixtures: [], policy: null };

const FixturesContext = createContext<FeedState>(EMPTY);

export function FixturesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FeedState>(EMPTY);

  useEffect(() => {
    let cancelled = false;
    fetch(LINKS.fixturesApi)
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<ClubFeed>;
      })
      .then((feed) => {
        if (cancelled) return;
        setState({
          status: 'ready',
          fixtures: fixturesFromFeed(feed),
          policy: feed.compliance?.policy ?? null,
        });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error', fixtures: [], policy: null });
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
