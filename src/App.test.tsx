import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from './App';
import { fixturesFromFeed } from './content/fixtures';
import { FEED_CACHE_KEY } from './content/FixturesProvider';
import { COMMITTEE, FEES_URL, LINKS, SECTIONS } from './content/site';
import type { ClubFeed } from './content/fixtures';

const FEED: ClubFeed = {
  compliance: {
    policy: 'Results are not published for teams at U11 and below.',
  },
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

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

describe('public site', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 9, 13, 12, 0, 0));
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url !== LINKS.fixturesApi) throw new Error(url);
        return { ok: true, json: async () => FEED };
      }),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('keeps the last card when the feed does not answer', async () => {
    localStorage.setItem(
      FEED_CACHE_KEY,
      JSON.stringify({ fixtures: fixturesFromFeed(FEED), policy: FEED.compliance?.policy ?? null }),
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('down');
      }),
    );
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: /East Leake Robins versus Ashland Rovers/ })).toBeInTheDocument();
    expect(screen.queryByText(/could not be loaded/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bantams' })).toBeInTheDocument();
  });

  it('stays on the club front when there is no card yet', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('down');
      }),
    );
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'No fixture published yet.' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bantams' })).toBeInTheDocument();
    expect(screen.queryByText(/could not be loaded/i)).not.toBeInTheDocument();
  });

  it('sends Shop out to the club webshop', () => {
    renderAt('/');
    const links = screen.getAllByRole('link', { name: 'Shop' });
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute('href', LINKS.shopUrl);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('opens on the next named fixture and gives the three sections equal doors', async () => {
    renderAt('/');

    expect(await screen.findByRole('heading', { level: 1, name: /East Leake Robins versus Ashland Rovers/ })).toBeInTheDocument();
    expect(screen.queryByText('Opposition')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bantams' })).toHaveAttribute('href', '/teams/bantams');
    expect(screen.getByRole('link', { name: 'Ladies' })).toHaveAttribute('href', '/teams/ladies');
    expect(screen.getByRole('link', { name: 'Robins' })).toHaveAttribute('href', '/teams/robins');
    expect(screen.getByRole('link', { name: 'Ladies' }).querySelector('img')).toBeNull();
    expect(screen.getByAltText('East Leake Bantams F.C. crest')).toBeInTheDocument();
    expect(screen.getByAltText('East Leake Robins Football Club crest')).toBeInTheDocument();
  });

  it('does not publish a squad, a form, or a payment link', async () => {
    for (const path of ['/', '/teams', '/teams/bantams', '/fixtures', '/visit', '/club', '/join', '/privacy']) {
      const { unmount } = renderAt(path);
      expect(document.querySelector('form')).toBeNull();
      expect(screen.queryByRole('heading', { name: /squad/i })).not.toBeInTheDocument();
      if (!FEES_URL) {
        expect(document.body.innerHTML).not.toMatch(/https?:\/\/[^"']*teamfeepay/i);
      }
      unmount();
    }
  });

  it('sends Pay fees to the current payments page', () => {
    renderAt('/');
    const fees = screen.getByRole('link', { name: 'Pay fees' });
    if (FEES_URL) {
      expect(fees).toHaveAttribute('href', FEES_URL);
      expect(fees).toHaveAttribute('target', '_blank');
    } else {
      expect(fees).toHaveAttribute('href', '/join');
    }
  });

  it('keeps each section’s Facebook address exact', () => {
    for (const section of SECTIONS) {
      const { unmount } = renderAt(`/teams/${section.id}`);
      const link = screen.getByRole('link', { name: section.facebook.label });
      expect(link).toHaveAttribute('href', section.facebook.href);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      unmount();
    }
  });

  it('does not list casual football', async () => {
    const teams = renderAt('/teams');
    expect(screen.queryByText(/casual football/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Training' })).not.toBeInTheDocument();
    teams.unmount();

    renderAt('/fixtures');
    expect(await screen.findByText('Ashland Rovers')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'U6' })).not.toBeInTheDocument();
    expect(screen.queryByText(/casual football/i)).not.toBeInTheDocument();
  });

  it('leaves U11 and below off the card, and keeps results on their own tab', async () => {
    renderAt('/fixtures?section=ladies');
    expect(screen.getByRole('button', { name: 'Ladies' })).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByText('Ravenshead Reds')).toBeInTheDocument();
    expect(screen.queryByText('Ashland Rovers')).not.toBeInTheDocument();
    expect(screen.queryByText('Stapleford Town FC Ladies')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Results' }));
    expect(await screen.findByText('Stapleford Town FC Ladies')).toBeInTheDocument();
    expect(screen.queryByText('Ravenshead Reds')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Upcoming' }));
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(await screen.findByText('Keyworth United')).toBeInTheDocument();
    expect(screen.queryByText('Opposition')).not.toBeInTheDocument();
    expect(screen.queryByText('SECRET GROUND')).not.toBeInTheDocument();
    expect(screen.queryByText('Opponent not published')).not.toBeInTheDocument();
    expect(screen.queryByText('Bantams Black U11')).not.toBeInTheDocument();
  });

  it('can switch the filter', async () => {
    renderAt('/fixtures');
    fireEvent.click(screen.getByRole('button', { name: 'Bantams' }));
    expect(await screen.findByText('Bantams White U12')).toBeInTheDocument();
    expect(screen.queryByText('Ravenshead Reds')).not.toBeInTheDocument();
  });

  it('lists the Robins ages even when those sides are not in the feed', async () => {
    renderAt('/teams/robins');
    expect(await screen.findByRole('heading', { name: 'U16' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'U18' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'U6' })).not.toBeInTheDocument();
  });

  it('gives a section its sides, not only a fixture list', async () => {
    renderAt('/teams/bantams');
    expect(await screen.findByRole('heading', { name: 'Bantams White U12' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bantams Black U15' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bantams Black U8' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bantams Black U11' })).toBeInTheDocument();
    expect(screen.queryByText('Fixtures are not published for this age.')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'U6' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'U7' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'U15' })).toBeInTheDocument();
    const u6 = screen.getByRole('heading', { name: 'U6' }).closest('section');
    expect(u6).not.toBeNull();
    expect(within(u6 as HTMLElement).getByText('Training only.')).toBeInTheDocument();
    expect(within(u6 as HTMLElement).queryByText(/Next ·/)).not.toBeInTheDocument();
    const u8 = screen.getByRole('heading', { name: 'U8' }).closest('section');
    expect(within(u8 as HTMLElement).getByRole('heading', { name: 'Bantams Black U8' })).toBeInTheDocument();
    expect(screen.queryByText('Opposition')).not.toBeInTheDocument();
    expect(screen.queryByText('SECRET GROUND')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All Bantams matchdays' })).toHaveAttribute('href', '/fixtures?section=bantams');
  });

  it('shows the matchday sheet on Find us, not on the club page', () => {
    const visit = renderAt('/visit');
    expect(screen.getByRole('img', { name: /pitches, parking and the pavilion/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open Bantams matchday' })).toHaveAttribute(
      'href',
      'https://public.eastleakefc.co.uk/matchdays.jpeg',
    );
    visit.unmount();

    renderAt('/club');
    expect(screen.queryByRole('img', { name: /pitches, parking and the pavilion/i })).not.toBeInTheDocument();
    if (COMMITTEE.length === 0) {
      expect(screen.getByText(/not published on this page yet/)).toBeInTheDocument();
    }
    for (const member of COMMITTEE) {
      expect(screen.getAllByText(member.name).length).toBeGreaterThan(0);
      if (member.email) {
        expect(screen.getByRole('link', { name: member.email })).toHaveAttribute('href', `mailto:${member.email}`);
      }
    }
    expect(screen.queryByText('Example Officer')).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/07\d{3}\s?\d{6}/);
  });

  it('names Costock Road as the ground for every section', () => {
    const visit = renderAt('/visit');
    expect(screen.getByText('Costock Road', { selector: 'address span' })).toBeInTheDocument();
    expect(screen.getByText(/Home games are at Costock Road/)).toBeInTheDocument();
    visit.unmount();

    renderAt('/teams/ladies');
    expect(screen.getByText('Costock Road, East Leake')).toBeInTheDocument();
  });

  it('says plainly that registration does not happen on this site', () => {
    renderAt('/privacy');
    expect(screen.getByText(/does not ask you to create an account/)).toBeInTheDocument();
    expect(screen.getByText(/no registration form/)).toBeInTheDocument();
  });

  it('misses unknown addresses, including a section that does not exist', () => {
    const { unmount } = renderAt('/no-such-page');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    unmount();
    renderAt('/teams/under-5s');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('opens the menu above the page, with the whole Home label', () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const menu = screen.getByRole('navigation', { name: 'Menu' });
    expect(menu.parentElement).toBe(document.body);
    expect(within(menu).getByRole('link', { name: 'Home' })).toBeVisible();
  });
});
