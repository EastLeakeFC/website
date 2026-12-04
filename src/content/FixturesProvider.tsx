import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Fixture } from './fixtures';
import { fixturesSource, type FixturesSource } from './fixturesSource';

/** `down`: the feed failed and this browser has no earlier card to fall back on. */
export type FeedStatus = 'loading' | 'ready' | 'down';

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

/** The card is kept with the id of the source it came from, so a switch never shows the old source's card. */
function readCache(sourceId: string): readonly Fixture[] | null {
  try {
    const raw = localStorage.getItem(FEED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { source?: string; fixtures?: Fixture[] };
    if (!Array.isArray(parsed.fixtures)) return null;
    // A card saved before the source was recorded came from the only source there was.
    if ((parsed.source ?? 'touchline') !== sourceId) return null;
    return parsed.fixtures;
  } catch {
    return null;
  }
}

function writeCache(sourceId: string, fixtures: readonly Fixture[]) {
  try {
    localStorage.setItem(FEED_CACHE_KEY, JSON.stringify({ source: sourceId, fixtures }));
  } catch {
    // Private browsing can refuse the write. The page still has this visit's card.
  }
}

export function FixturesProvider({
  children,
  source,
}: {
  children: ReactNode;
  /** Defaults to `fixturesSource` in links.json. */
  source?: FixturesSource;
}) {
  const [state, setState] = useState<FeedState>(EMPTY);

  useEffect(() => {
    const started = Date.now();
    const controller = new AbortController();
    let cancelled = false;
    let timer = 0;

    const reveal = (fixtures: readonly Fixture[], status: FeedStatus = 'ready') => {
      const wait = feedRevealDelay(started, Date.now());
      const show = () => {
        if (!cancelled) setState({ status, fixtures });
      };
      if (wait === 0) {
        show();
        return;
      }
      timer = window.setTimeout(show, wait);
    };

    // Resolved here, not while rendering: a bad `fixturesSource` id then costs the
    // fixture card, like any other feed failure, rather than the whole site.
    let active: FixturesSource | undefined;
    let sourceId = '';
    try {
      active = source ?? fixturesSource();
      sourceId = active.id;
    } catch {
      active = undefined;
    }
    const cached = active ? readCache(sourceId) : null;

    (active ? active.load(controller.signal) : Promise.reject(new Error('no fixtures source')))
      .then((fixtures) => {
        if (cancelled) return;
        writeCache(sourceId, fixtures);
        reveal(fixtures);
      })
      .catch(() => {
        if (cancelled) return;
        if (cached) reveal(cached);
        else reveal([], 'down');
      });

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [source]);

  return <FixturesContext.Provider value={state}>{children}</FixturesContext.Provider>;
}

export function useFixtures(): FeedState {
  return useContext(FixturesContext);
}
