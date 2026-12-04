import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Fixture } from './fixtures';
import { FEED_CACHE_KEY, FixturesProvider, useFixtures } from './FixturesProvider';
import type { FixturesSource } from './fixturesSource';

const CARD = [{ id: 'cached', team: 'East Leake Robins' }] as unknown as Fixture[];
const FRESH = [{ id: 'fresh', team: 'East Leake Robins' }] as unknown as Fixture[];

function Probe() {
  const { status, fixtures } = useFixtures();
  return <p>{`${status}:${fixtures.map((fixture) => fixture.id).join(',')}`}</p>;
}

function stub(id: string, load: FixturesSource['load']): FixturesSource {
  return { id, load };
}

describe('fixtures provider with an injected source', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows what the source loads and keeps it for next time, tagged with the source', async () => {
    render(
      <FixturesProvider source={stub('test', async () => FRESH)}>
        <Probe />
      </FixturesProvider>,
    );
    expect(await screen.findByText('ready:fresh')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(FEED_CACHE_KEY) ?? '{}')).toMatchObject({ source: 'test' });
  });

  it('falls back to the last card from the same source when a load fails', async () => {
    localStorage.setItem(FEED_CACHE_KEY, JSON.stringify({ source: 'test', fixtures: CARD }));
    render(
      <FixturesProvider source={stub('test', async () => Promise.reject(new Error('down')))}>
        <Probe />
      </FixturesProvider>,
    );
    expect(await screen.findByText('ready:cached')).toBeInTheDocument();
  });

  it('reports the feed as down when a load fails with nothing to fall back on', async () => {
    render(
      <FixturesProvider source={stub('test', async () => Promise.reject(new Error('down')))}>
        <Probe />
      </FixturesProvider>,
    );
    expect(await screen.findByText('down:')).toBeInTheDocument();
  });

  it('does not show another source’s card after a switch', async () => {
    localStorage.setItem(FEED_CACHE_KEY, JSON.stringify({ source: 'touchline', fixtures: CARD }));
    render(
      <FixturesProvider source={stub('new-app', async () => Promise.reject(new Error('down')))}>
        <Probe />
      </FixturesProvider>,
    );
    expect(await screen.findByText('down:')).toBeInTheDocument();
  });

  it('ignores a load that finishes after the page has gone, and aborts it', async () => {
    let finish: (fixtures: Fixture[]) => void = () => {};
    let signal: AbortSignal | undefined;
    const load = vi.fn((given?: AbortSignal) => {
      signal = given;
      return new Promise<Fixture[]>((resolve) => {
        finish = resolve;
      });
    });
    const view = render(
      <FixturesProvider source={stub('test', load)}>
        <Probe />
      </FixturesProvider>,
    );
    view.unmount();
    expect(signal?.aborted).toBe(true);
    await act(async () => finish(FRESH));
    expect(localStorage.getItem(FEED_CACHE_KEY)).toBeNull();
  });
});
