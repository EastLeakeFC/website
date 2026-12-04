import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { App } from './App';
import { fixturesFromFeed } from './content/fixtures';
import { FEED_CACHE_KEY } from './content/FixturesProvider';
import { COMMITTEE, COPY, FEES_URL, LINKS, memberEmails, SECTIONS, SUBS } from './content/site';
import type { ClubFeed } from './content/fixtures';

const FEED: ClubFeed = {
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
      league: 'YEL East Midlands Sunday 26/27',
      league_slug: 'yel-east-midlands-sunday-26-27',
      table_url: 'https://fulltime.thefa.com/table.html?selectedFixtureGroupKey=1_957545864',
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
      fixture_url: 'https://fulltime.thefa.com/displayFixture.html?id=881',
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
      fixture_url: 'https://fulltime.thefa.com/displayFixture.html?id=822',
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
  teams: [
    {
      name: 'East Leake Bantams White U12',
      team_slug: 'east-leake-bantams-white-u12',
      fulltime_url: 'https://fulltime.thefa.com/displayTeam.html?id=418',
    },
    {
      name: 'East Leake Robins',
      team_slug: 'east-leake-robins',
      fulltime_url: 'https://fulltime.thefa.com/displayTeam.html?id=881',
    },
    {
      name: 'East Leake FC Ladies',
      team_slug: 'east-leake-fc-ladies',
      fulltime_url: 'https://fulltime.thefa.com/displayTeam.html?id=822',
    },
  ],
};

/** Shows the router's current address, so tests can read what a visitor would share. */
function Address() {
  const { pathname, search, hash } = useLocation();
  return <span hidden data-testid="address">{`${pathname}${search}${hash}`}</span>;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <Address />
    </MemoryRouter>
  );
}

const address = () => screen.getByTestId('address').textContent;

describe('public site', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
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

  it('sends people looking for a team into Find a team by stage, without listing teams', async () => {
    renderAt('/');
    const band = await screen.findByRole('region', { name: 'Looking for a team?' });
    expect(within(band).getByRole('link', { name: /Find a team/ })).toHaveAttribute('href', '/club/find-a-team');
    const cards = within(band).getAllByRole('link').filter((link) => link.classList.contains('stage-card'));
    expect(cards.map((card) => [card.textContent, card.getAttribute('href')])).toEqual([
      ['Bantams · U6 to U13JuniorsGirls’ and mixed teams', '/club/find-a-team?stage=juniors'],
      ['Bantams & Robins · U14 to U18IntersMixed 11-a-side teams', '/club/find-a-team?stage=inters'],
      ['Robins · AdultsSeniorsMen’s teams and the Ladies', '/club/find-a-team?stage=seniors'],
    ]);
    // No team names on the home page; they live on Find a team.
    expect(within(band).queryByText(/Bantams White U12/)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Teams by stage' })).not.toBeInTheDocument();
    // Find a team is signposted from here, so it isn't in the main nav.
    expect(screen.getByRole('navigation', { name: 'Primary' })).not.toHaveTextContent('Find a team');
  });

  it('keeps the last card when the feed does not answer', async () => {
    localStorage.setItem(
      FEED_CACHE_KEY,
      JSON.stringify({ fixtures: fixturesFromFeed(FEED) }),
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('down');
      }),
    );
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'East Leake FC' })).toBeInTheDocument();
    expect(screen.getByText('Ashland Rovers')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Ashland Rovers/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/could not be loaded/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Youth & Inters Bantams/ })).toBeInTheDocument();
  });

  it('keeps the featured teams, without fixtures, when the feed is down and nothing is saved', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('down');
      }),
    );
    renderAt('/');
    const featured = await screen.findByRole('region', { name: 'Featured teams' });
    expect(within(featured).getByRole('link', { name: /Robins page/ })).toHaveAttribute('href', '/teams/robins');
    expect(within(featured).getByRole('link', { name: /Ladies page/ })).toHaveAttribute('href', '/teams/ladies');
    expect(within(featured).queryByText('Last result')).not.toBeInTheDocument();
    expect(within(featured).queryByText('Next game')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Last 7 days' })).not.toBeInTheDocument();
  });

  it('sends a side page to its section page when the feed is down', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('down');
      }),
    );
    renderAt('/teams/robins/east-leake-robins');
    expect(await screen.findByRole('heading', { level: 1, name: 'East Leake Robins' })).toBeInTheDocument();
  });

  it('shows the crest while the feed is still coming', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
    const home = renderAt('/');
    const loader = screen.getByRole('status');
    expect(loader.querySelector('img')).toHaveAttribute('src', '/images/loader.gif');
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(screen.queryByText('East Leake, Nottinghamshire')).not.toBeInTheDocument();
    home.unmount();

    const visit = renderAt('/visit');
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Find us' })).not.toBeInTheDocument();
    visit.unmount();

    renderAt('/teams/bantams/east-leake-bantams-white-u12');
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Bantams White U12' })).not.toBeInTheDocument();
  });

  it('stays on the club front when there is no card yet', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('down');
      }),
    );
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'East Leake FC' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Youth & Inters Bantams/ })).toBeInTheDocument();
    expect(screen.queryByText(/could not be loaded/i)).not.toBeInTheDocument();
  });

  it('sends WhatsApp out to the club channel', async () => {
    renderAt('/');
    const links = await screen.findAllByRole('link', { name: /^WhatsApp/ });
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute('href', LINKS.whatsappUrl);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('sends Shop out to the club webshop', () => {
    renderAt('/');
    const links = screen.getAllByRole('link', { name: /^Shop/ });
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute('href', LINKS.shopUrl);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(link.querySelector('.external-mark')).not.toBeNull();
    }
  });

  it('sends Coaches out to the training app, from the footer and the club overview', async () => {
    const { unmount } = renderAt('/');
    const footer = await screen.findByRole('contentinfo');
    const coaches = within(footer).getByRole('link', { name: /^Coaches/ });
    expect(coaches).toHaveAttribute('href', LINKS.trainingAppUrl);
    expect(coaches).toHaveAttribute('target', '_blank');
    expect(coaches).toHaveAttribute('rel', 'noopener noreferrer');
    expect(coaches.querySelector('.external-mark')).not.toBeNull();
    unmount();

    renderAt('/club');
    const card = await screen.findByRole('link', { name: new RegExp(`^${COPY.club.coachesCard.title}`) });
    expect(card).toHaveAttribute('href', LINKS.trainingAppUrl);
    expect(card).toHaveAttribute('target', '_blank');
    expect(card).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('opens on the next named fixture and gives the Bantams and Robins a door each', async () => {
    renderAt('/');

    expect(await screen.findByRole('heading', { level: 1, name: 'East Leake FC' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Bantams & Robins.' })).toBeInTheDocument();
    expect(screen.getAllByText('We are')).toHaveLength(1);
    expect(screen.getByText('Ashland Rovers')).toBeInTheDocument();
    expect(screen.getByText('Ravenshead Reds')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Ashland Rovers/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Ravenshead/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Stapleford/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Keyworth United')).not.toBeInTheDocument();
    expect(screen.queryByText('Opposition')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Youth & Inters Bantams/ })).toHaveAttribute('href', '/teams/bantams');
    expect(screen.getByRole('link', { name: /^Inters & Seniors Robins/ })).toHaveAttribute('href', '/teams/robins');
    // The Ladies are part of the Robins: no door, crest or nav item of their own on the home page.
    expect(screen.queryByRole('link', { name: 'Ladies' })).not.toBeInTheDocument();
    expect(screen.queryByAltText('East Leake Ladies crest')).not.toBeInTheDocument();
    // Neutral about who plays: no Ladies, no leagues.
    expect(screen.getByText('U16 to U18 and seniors.')).toBeInTheDocument();
    expect(screen.getByText('Youth & Inters')).toBeInTheDocument();
    // Hero, section doors, featured teams, the Find a team band, then the last 7 days.
    const order = [
      screen.getByRole('heading', { level: 1, name: 'East Leake FC' }),
      screen.getByRole('link', { name: /^Youth & Inters Bantams/ }),
      screen.getByRole('heading', { level: 2, name: 'Featured teams' }),
      screen.getByRole('heading', { level: 2, name: 'Looking for a team?' }),
      screen.getByRole('heading', { level: 2, name: 'Last 7 days' }),
    ];
    for (let i = 1; i < order.length; i += 1) {
      expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(screen.queryByRole('link', { name: 'Fixtures' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Teams' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'All fixtures' })).not.toBeInTheDocument();
    expect(screen.getByAltText('East Leake Bantams F.C. crest')).toBeInTheDocument();
    expect(screen.getByAltText('East Leake Robins Football Club crest')).toBeInTheDocument();
  });

  it('features the senior teams: Robins first, each with a last result and a next game', async () => {
    renderAt('/');
    const block = await screen.findByRole('region', { name: 'Featured teams' });
    expect(screen.queryByRole('heading', { name: 'Next 7 days' })).not.toBeInTheDocument();
    const cards = within(block).getAllByRole('article');
    expect(cards.map((card) => within(card).getByRole('heading', { level: 3 }).textContent)).toEqual(['Robins', 'Ladies']);
    const [robins, ladies] = cards;
    expect(robins).toHaveTextContent('No result yet.');
    expect(robins).toHaveTextContent('Ashland Rovers');
    expect(robins).toHaveTextContent('Sat 17 Oct · 14:00 · Home');
    expect(within(robins).getByRole('link', { name: /Robins page/ })).toHaveAttribute('href', '/teams/robins/east-leake-robins');
    expect(ladies).toHaveTextContent('Stapleford Town FC Ladies');
    expect(ladies).toHaveTextContent('0–3');
    expect(ladies).toHaveTextContent('Ravenshead Reds');
    expect(within(ladies).getByRole('link', { name: /Ladies page/ })).toHaveAttribute('href', '/teams/ladies/east-leake-fc-ladies');
  });

  it('does not publish a squad, a form, or a payment link', async () => {
    for (const path of ['/', '/teams', '/teams/bantams', '/visit', '/club', '/club/fees', '/club/privacy', '/club/welfare', '/club/find-a-team']) {
      const { unmount } = renderAt(path);
      expect(document.querySelector('form')).toBeNull();
      expect(screen.queryByRole('heading', { name: /squad/i })).not.toBeInTheDocument();
      if (!FEES_URL) {
        expect(document.body.innerHTML).not.toMatch(/https?:\/\/[^"']*teamfeepay/i);
      }
      unmount();
    }
  });

  it('sends a contact message with the sender’s email for the reply', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('/api/contact')) {
          return new Response(JSON.stringify({ ok: true }), { status: 200 });
        }
        return new Response(JSON.stringify(FEED), { status: 200, headers: { 'content-type': 'application/json' } });
      }),
    );
    renderAt('/contact');
    expect(await screen.findByRole('heading', { name: 'Contact' })).toBeInTheDocument();
    expect(screen.getByText(/info@eastleakefc.co.uk/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Sam Taylor' } });
    fireEvent.change(screen.getByLabelText('Your email'), { target: { value: 'sam@example.com' } });
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Which pitch?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByRole('heading', { name: 'Message sent' })).toBeInTheDocument();
    expect(screen.getByText('sam@example.com')).toBeInTheDocument();
    const posted = vi.mocked(fetch).mock.calls.find((call) => String(call[0]).includes('/api/contact'));
    expect(posted).toBeTruthy();
    const body = JSON.parse(String((posted?.[1] as RequestInit | undefined)?.body));
    expect(body.email).toBe('sam@example.com');
    expect(body.name).toBe('Sam Taylor');
    expect(body.about).toBe('general');
    expect(body.message).toBe('Which pitch?');
    expect(body.to).toBeUndefined();
  });

  it('cycles the section themes and leaves the theme alone when you move', async () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Bantams theme. Switch to Robins.' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'robins');
    expect(localStorage.getItem('eastleake-theme')).toBe('robins');
    fireEvent.click(screen.getByRole('button', { name: 'Robins theme. Switch to Bantams.' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'bantams');
    fireEvent.click(await screen.findByRole('link', { name: /^Inters & Seniors Robins/ }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'bantams');
  });

  it('opens a shared link in the theme it names', () => {
    localStorage.setItem('eastleake-theme', 'bantams');
    renderAt('/visit?theme=Robins');
    expect(document.documentElement).toHaveAttribute('data-theme', 'robins');
    expect(localStorage.getItem('eastleake-theme')).toBe('robins');
    expect(address()).toBe('/visit?theme=robins');
  });

  it('lets a shared theme override the section address', () => {
    renderAt('/teams/ladies?theme=bantams');
    expect(document.documentElement).toHaveAttribute('data-theme', 'bantams');
    expect(address()).toBe('/teams/ladies?theme=bantams');
  });

  it('ignores a theme it does not know and writes the real one back', () => {
    localStorage.setItem('eastleake-theme', 'robins');
    renderAt('/?theme=purple&ref=fb');
    expect(document.documentElement).toHaveAttribute('data-theme', 'robins');
    expect(address()).toBe('/?theme=robins&ref=fb');
  });

  it('opens an old Ladies theme link as Robins and rewrites the address', () => {
    renderAt('/teams/ladies?theme=ladies');
    expect(document.documentElement).toHaveAttribute('data-theme', 'robins');
    expect(address()).toBe('/teams/ladies?theme=robins');
  });

  it('puts the theme in the address, follows switches, and keeps it as you move', async () => {
    renderAt('/');
    expect(address()).toBe('/?theme=bantams');
    fireEvent.click(screen.getByRole('button', { name: 'Bantams theme. Switch to Robins.' }));
    expect(address()).toBe('/?theme=robins');
    fireEvent.click(screen.getByRole('button', { name: 'Robins theme. Switch to Bantams.' }));
    expect(address()).toBe('/?theme=bantams');
    fireEvent.click(await screen.findByRole('link', { name: /^Inters & Seniors Robins/ }));
    expect(address()).toBe('/teams/robins?theme=bantams');
    expect(document.documentElement).toHaveAttribute('data-theme', 'bantams');
  });

  it('sends Pay fees to the current payments page', () => {
    renderAt('/');
    const fees = screen.getByRole('link', { name: /^Pay fees/ });
    if (FEES_URL && SUBS.levels.length > 0) {
      // With subs listed, Pay fees shows them on /join first. subs-filled.test.tsx covers this path.
      expect(fees).toHaveAttribute('href', '/club/fees');
    } else if (FEES_URL) {
      expect(fees).toHaveAttribute('href', FEES_URL);
      expect(fees).toHaveAttribute('target', '_blank');
    } else {
      expect(fees).toHaveAttribute('href', '/club/fees');
    }
  });

  it('keeps each section’s Facebook address exact', async () => {
    for (const section of SECTIONS) {
      const { unmount } = renderAt(`/teams/${section.id}`);
      const link = await screen.findByRole('link', { name: new RegExp(`^${section.facebook.label}`) });
      expect(link).toHaveAttribute('href', section.facebook.href);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      unmount();
    }
  });

  it('does not list casual football', async () => {
    const teams = renderAt('/teams');
    expect(await screen.findByRole('heading', { level: 1, name: 'East Leake FC' })).toBeInTheDocument();
    expect(screen.getByText(/Ashland Rovers/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Teams' })).not.toBeInTheDocument();
    expect(screen.queryByText(/casual football/i)).not.toBeInTheDocument();
    teams.unmount();

    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'East Leake FC' })).toBeInTheDocument();
    expect(screen.getByText(/Ashland Rovers/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'U6' })).not.toBeInTheDocument();
    expect(screen.queryByText(/casual football/i)).not.toBeInTheDocument();
  });

  it('does not turn the next match into a fixture list', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'East Leake FC' })).toBeInTheDocument();
    expect(screen.getByText(/Ashland Rovers/)).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Results' })).not.toBeInTheDocument();
    expect(screen.queryByText('Opposition')).not.toBeInTheDocument();
    expect(screen.queryByText('Bantams Black U11')).not.toBeInTheDocument();
    // In the Ladies' featured card and in the last 7 days.
    expect(screen.getAllByText(/Stapleford Town FC Ladies/)).toHaveLength(2);
  });

  it('lists every published next fixture on the section, and not the league line', async () => {
    renderAt('/teams/bantams');
    expect(await screen.findByText(/Keyworth United/)).toBeInTheDocument();
    expect(screen.getByText(/Cotgrave/)).toBeInTheDocument();
    expect(screen.queryByText('Opposition')).not.toBeInTheDocument();
    expect(screen.queryByText('SECRET GROUND')).not.toBeInTheDocument();
    expect(screen.queryByText('League')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Bantams White U12/ }).every((link) =>
      link.getAttribute('href') === '/teams/bantams/east-leake-bantams-white-u12',
    )).toBe(true);
    expect(screen.queryByRole('link', { name: /Bantams Black U8/ })).not.toBeInTheDocument();
  });

  it('gives a side its Full-Time page and league table', async () => {
    renderAt('/teams/bantams/east-leake-bantams-white-u12');
    expect(await screen.findByRole('heading', { level: 1, name: 'Bantams White U12' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^YEL East Midlands Sunday/ })).toHaveAttribute(
      'href',
      'https://fulltime.thefa.com/table.html?selectedFixtureGroupKey=1_957545864',
    );
    expect(screen.getByRole('link', { name: /^Full-Time/ })).toHaveAttribute(
      'href',
      'https://fulltime.thefa.com/displayTeam.html?id=418',
    );
    expect(screen.getByRole('link', { name: /^Download \.ics/ })).toHaveAttribute(
      'href',
      'https://fixtures.touchlinehq.co.uk/calendars/yel-east-midlands-sunday-26-27/east-leake-bantams-white-u12.ics',
    );
    expect(screen.getByRole('link', { name: /^Add to Google Calendar/ })).toHaveAttribute(
      'href',
      `https://calendar.google.com/calendar/r?cid=${encodeURIComponent('webcal://fixtures.touchlinehq.co.uk/calendars/yel-east-midlands-sunday-26-27/east-leake-bantams-white-u12.ics')}`,
    );
    expect(screen.getByText('Keyworth United')).toBeInTheDocument();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    fireEvent.click(screen.getByRole('button', { name: 'Share fixture' }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining('https://public.eastleakefc.co.uk/matchdays.jpeg')),
    );
  });

  it('says whether a last result was home or away', async () => {
    renderAt('/teams/ladies/east-leake-fc-ladies');
    const score = await screen.findByText('0–3');
    const names = [...(score.closest('.fixture-tie')?.querySelectorAll(':scope > span') ?? [])].map((node) => node.textContent);
    expect(names).toEqual(['Stapleford Town FC Ladies', '0–3', 'Ladies']);
    expect(screen.queryByText(/Last ·/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Stapleford Town FC Ladies/ })).toHaveAttribute(
      'href',
      'https://fulltime.thefa.com/displayFixture.html?id=822',
    );
  });

  it('lists the Robins ages even when those sides are not in the feed', async () => {
    renderAt('/teams/robins');
    expect(await screen.findByRole('heading', { name: 'U16' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'U18' })).toBeInTheDocument();
    const seniors = screen.getByRole('heading', { name: 'Seniors' }).closest('section');
    expect(seniors).not.toBeNull();
    expect(within(seniors as HTMLElement).getByRole('heading', { name: 'Robins' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'U6' })).not.toBeInTheDocument();
  });

  it('switches between the three sections from the page you are on', async () => {
    renderAt('/teams/bantams');
    const sections = await screen.findByRole('navigation', { name: 'Sections' });
    expect(within(sections).getByRole('link', { name: 'Bantams' })).toHaveAttribute('aria-current', 'page');
    expect(within(sections).getByRole('link', { name: 'Ladies' })).toHaveAttribute('href', '/teams/ladies');
    expect(within(sections).getByRole('link', { name: 'Robins' })).toHaveAttribute('href', '/teams/robins');
    expect(screen.queryByRole('link', { name: 'Teams' })).not.toBeInTheDocument();
  });

  it('gives a section its sides, not only a fixture list', async () => {
    renderAt('/teams/bantams');
    expect(await screen.findAllByRole('heading', { name: 'Bantams White U12' })).not.toHaveLength(0);
    expect(screen.getAllByRole('heading', { name: 'Bantams Black U15' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Bantams Black U8' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bantams Black U11' })).toBeInTheDocument();
    expect(screen.queryByText('Fixtures are not published for this age.')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'U6' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'U7' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'U15' })).toBeInTheDocument();
    const u6 = screen.getByRole('heading', { name: 'U6' }).closest('section');
    expect(u6).not.toBeNull();
    expect(u6).not.toHaveClass('has-teams');
    expect(within(u6 as HTMLElement).getByText('Training only.')).toBeInTheDocument();
    expect(within(u6 as HTMLElement).queryByText(/Next ·/)).not.toBeInTheDocument();
    const u8 = screen.getByRole('heading', { name: 'U8' }).closest('section');
    expect(u8).toHaveClass('has-teams');
    expect(within(u8 as HTMLElement).getByRole('heading', { name: 'Bantams Black U8' })).toBeInTheDocument();
    const u12 = screen
      .getAllByRole('heading', { name: 'Bantams White U12' })
      .map((heading) => heading.closest('li'))
      .find((item) => item !== null);
    expect(within(u12 as HTMLElement).getByText('Saturday')).toBeInTheDocument();
    expect(screen.queryByText('Opposition')).not.toBeInTheDocument();
    expect(screen.queryByText('SECRET GROUND')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'All Bantams matchdays' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact the club' })).toHaveAttribute('href', '/contact');
  });

  it('shows the matchday sheet on Find us, not on the club page', async () => {
    const visit = renderAt('/visit');
    expect(await screen.findByRole('img', { name: /pitches, parking and the pavilion/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Open Bantams matchday/ })).toHaveAttribute(
      'href',
      'https://public.eastleakefc.co.uk/matchdays.jpeg',
    );
    expect(screen.getByRole('link', { name: 'Contact the club' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('button', { name: 'Share matchday info' })).toBeInTheDocument();
    visit.unmount();

    renderAt('/club/committee');
    expect(await screen.findByRole('heading', { level: 1, name: 'Committee' })).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /pitches, parking and the pavilion/i })).not.toBeInTheDocument();
    if (COMMITTEE.length === 0) {
      expect(await screen.findByText(/not published on this page yet/)).toBeInTheDocument();
    }
    for (const member of COMMITTEE) {
      expect(screen.getAllByText(member.name).length).toBeGreaterThan(0);
      for (const email of memberEmails(member)) {
        expect(screen.getByRole('link', { name: email })).toHaveAttribute('href', `mailto:${email}`);
      }
    }
    expect(screen.queryByText('Example Officer')).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/07\d{3}\s?\d{6}/);
  });

  it('names Costock Road as the ground for every section', async () => {
    const visit = renderAt('/visit');
    expect(await screen.findByText('East Leake Playing Fields', { selector: 'address span' })).toBeInTheDocument();
    expect(screen.getByText('Costock Road', { selector: 'address span' })).toBeInTheDocument();
    expect(screen.getByText(/The Bantams’ matchday sheet/)).toBeInTheDocument();
    visit.unmount();

    renderAt('/teams/ladies');
    expect(await screen.findByRole('heading', { name: 'Next' })).toBeInTheDocument();
    expect(screen.getByText('East Leake Playing Fields, Costock Road, East Leake')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Share fixture' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Sides' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Full-Time/ })).toHaveAttribute(
      'href',
      'https://fulltime.thefa.com/displayTeam.html?id=822',
    );
  });

  it('names the Welfare Officer and the FA guidance on the welfare page', async () => {
    renderAt('/club/welfare');
    expect(await screen.findByRole('heading', { level: 1, name: 'Welfare and safeguarding' })).toBeInTheDocument();
    expect(document.title).toBe('Welfare and safeguarding — East Leake FC');
    expect(screen.getByText('Kerrie Grayman Smith')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'welfare-officer@eastleakefc.co.uk' })).toHaveAttribute(
      'href',
      'mailto:welfare-officer@eastleakefc.co.uk',
    );
    expect(screen.getByText(/call 999/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Club policies' })).not.toBeInTheDocument();
    // Draft wording waits for sign-off.
    expect(screen.queryByRole('heading', { name: 'What we expect' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open Respect Codes of Conduct/ })).toHaveAttribute(
      'href',
      'https://thefa.com/get-involved/respect/play-your-part',
    );
  });

  it('builds the pathway from who is playing and their age, and keeps the answer in the address', async () => {
    renderAt('/club/find-a-team');
    expect(await screen.findByRole('heading', { level: 1, name: 'Find a team' })).toBeInTheDocument();
    expect(document.title).toBe('Find a team — East Leake FC');
    const pathway = screen.getByRole('region', { name: 'The pathway' });
    const steps = () => [...pathway.querySelectorAll('.pathway-step h3')].map((node) => node.textContent);
    // Nothing chosen: the whole pathway, for everyone.
    expect(steps()).toEqual(['Juniors', 'Inters', 'Seniors']);
    expect(pathway.querySelector('[aria-live="polite"]')).toHaveTextContent('Every stage, for everyone.');

    fireEvent.click(screen.getByRole('button', { name: 'Girl' }));
    expect(screen.getByRole('button', { name: 'Girl' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.change(screen.getByLabelText('Age group this season'), { target: { value: 'U15' } });

    // U15 plays 11-a-side, so the pathway starts at Inters.
    expect(steps()).toEqual(['Inters', 'Seniors']);
    expect(pathway.querySelector('[aria-live="polite"]')).toHaveTextContent('For a girl at U15: from Inters to the senior side.');
    const [inters, seniors] = [...pathway.querySelectorAll<HTMLElement>('.pathway-step')];
    expect(inters).toHaveAttribute('aria-current', 'step');
    expect(inters).toHaveTextContent('You are here');
    expect(within(inters!).getByText('No girls-only team at U15 yet. Girls are welcome in every mixed team.')).toBeInTheDocument();
    expect(within(inters!).getByRole('link', { name: 'Bantams Black U15' })).toHaveAttribute(
      'href',
      '/teams/bantams/east-leake-bantams-black-u15',
    );
    // Further up, the formats open to her, not every older team.
    expect(within(seniors!).getByText('Women’s team')).toBeInTheDocument();
    expect(within(seniors!).queryByRole('link', { name: 'Ladies' })).not.toBeInTheDocument();
    expect(within(seniors!).queryByText('Men’s teams')).not.toBeInTheDocument();
    expect(within(seniors!).getByRole('link', { name: 'Ladies page' })).toHaveAttribute('href', '/teams/ladies');
    // The section links are crests, not words.
    expect(within(seniors!).getByRole('link', { name: 'Ladies page' }).querySelector('img')).toHaveAttribute('src', expect.stringMatching(/ladies/));
    expect(seniors).not.toHaveTextContent('Ladies page');
    expect(address()).toMatch(/who=girl/);
    expect(address()).toMatch(/age=U15/);
  });

  it('keeps team names behind the Show teams switch until an age is chosen', async () => {
    renderAt('/club/find-a-team');
    const pathway = await screen.findByRole('region', { name: 'The pathway' });
    const toggle = screen.getByRole('switch', { name: 'Show teams' });
    expect(toggle).not.toBeChecked();
    expect(pathway.querySelectorAll('.team-chip')).toHaveLength(0);

    fireEvent.click(toggle);
    expect(screen.getByRole('switch', { name: 'Show teams' })).toBeChecked();
    expect(within(pathway).getByRole('link', { name: 'Bantams White U12' })).toBeInTheDocument();
    expect(address()).toMatch(/teams=on/);

    // Choosing an age turns it on afresh; switching it off hides the names again.
    fireEvent.click(screen.getByRole('switch', { name: 'Show teams' }));
    fireEvent.change(screen.getByLabelText('Age group this season'), { target: { value: 'U12' } });
    expect(screen.getByRole('switch', { name: 'Show teams' })).toBeChecked();
    expect(address()).not.toMatch(/teams=/);
    expect(within(pathway).getByRole('link', { name: 'Bantams White U12' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('switch', { name: 'Show teams' }));
    expect(pathway.querySelectorAll('.team-chip')).toHaveLength(0);
    expect(address()).toMatch(/teams=off/);
  });

  it('opens on an answer from a shared link: an adult sees only the senior sides', async () => {
    renderAt('/club/find-a-team?who=boy&age=Adult');
    const pathway = await screen.findByRole('region', { name: 'The pathway' });
    expect([...pathway.querySelectorAll('.pathway-step h3')].map((node) => node.textContent)).toEqual(['Seniors']);
    expect(within(pathway).getByText('Men’s teams')).toBeInTheDocument();
    expect(within(pathway).getByRole('link', { name: 'Robins' })).toBeInTheDocument();
    expect(within(pathway).queryByText('Women’s team')).not.toBeInTheDocument();
  });

  it('highlights one stage from ?stage= on the whole pathway', async () => {
    renderAt('/club/find-a-team?stage=inters');
    const pathway = await screen.findByRole('region', { name: 'The pathway' });
    const steps = [...pathway.querySelectorAll<HTMLElement>('.pathway-step')];
    expect(steps.map((step) => step.querySelector('h3')?.textContent)).toEqual(['Juniors', 'Inters', 'Seniors']);
    expect(steps.map((step) => step.classList.contains('pathway-step-active'))).toEqual([false, true, false]);
    expect(steps[1]).toHaveTextContent('U14 to U18 · Bantams & Robins');
  });

  it('scrolls to the stage from ?stage=, not the top of the pathway', async () => {
    const scrolled: Element[] = [];
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this);
    };
    try {
      renderAt('/club/find-a-team?stage=seniors');
      await waitFor(() => expect(scrolled.map((element) => element.id)).toEqual(['stage-seniors']));
      expect(scrolled[0]).toHaveClass('pathway-step-active');
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it('keeps Find a team and the club pages under /club, with a club sub-nav on each', async () => {
    const pages: [string, string][] = [
      ['/club', 'The club'],
      ['/club/find-a-team', 'Find a team'],
      ['/club/committee', 'Committee'],
      ['/club/documents', 'Documents'],
      ['/club/welfare', 'Welfare and safeguarding'],
      ['/club/fees', 'Fees and registration'],
      ['/club/100-club', '100 Club'],
      ['/club/privacy', 'Privacy'],
    ];
    for (const [path, title] of pages) {
      const { unmount } = renderAt(path);
      expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
      const sub = screen.getByRole('navigation', { name: 'Club' });
      expect(within(sub).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
        '/club',
        '/club/find-a-team',
        '/club/committee',
        '/club/documents',
        '/club/welfare',
        '/club/fees',
        '/club/100-club',
      ]);
      const current = within(sub).queryByRole('link', { current: 'page' });
      expect(current?.getAttribute('href') ?? null, path).toBe(path === '/club/privacy' ? null : path);
      // Club stays lit in the main nav on every page under it.
      expect(within(screen.getByRole('navigation', { name: 'Primary' })).getByRole('link', { name: 'Club' })).toHaveClass('active');
      unmount();
    }
  });

  // `.prose` caps width at 40rem. On the page column itself it shrinks and
  // centres the whole page, so it belongs on an inner block, as on Welfare.
  it('gives every club page the full page column, with prose only inside it', async () => {
    for (const path of ['/club', '/club/find-a-team', '/club/committee', '/club/documents', '/club/welfare', '/club/fees', '/club/100-club', '/club/privacy']) {
      const { unmount } = renderAt(path);
      const heading = await screen.findByRole('heading', { level: 1 });
      expect(heading.closest('.wrap'), path).not.toBeNull();
      expect(heading.closest('.prose'), path).toBeNull();
      expect(document.querySelector('.wrap.prose'), path).toBeNull();
      unmount();
    }
  });

  it('has no old addresses: Find a team, welfare, fees and privacy live under /club only', async () => {
    for (const path of ['/find-a-team', '/pathways', '/welfare', '/join', '/privacy']) {
      const { unmount } = renderAt(path);
      expect(await screen.findByRole('link', { name: 'Back home' })).toBeInTheDocument();
      expect(screen.queryByRole('navigation', { name: 'Club' }), path).not.toBeInTheDocument();
      unmount();
    }
  });

  it('links every club page from the overview, and Find a team from the home page', async () => {
    const club = renderAt('/club');
    await screen.findByRole('heading', { level: 1, name: 'The club' });
    const cards = screen.getAllByRole('link').filter((link) => link.classList.contains('club-section'));
    expect(cards.map((card) => card.getAttribute('href'))).toEqual([
      '/club/find-a-team',
      '/club/committee',
      '/club/documents',
      '/club/welfare',
      '/club/fees',
      '/club/100-club',
      LINKS.trainingAppUrl,
    ]);
    club.unmount();
    renderAt('/');
    expect(await screen.findByRole('link', { name: /^Find a team/ })).toHaveAttribute('href', '/club/find-a-team');
  });

  it('promotes the 100 Club from the home page and the club, and sends entries to Team Fee Pay', async () => {
    const home = renderAt('/');
    const band = await screen.findByRole('region', { name: 'Support the club' });
    expect(within(band).getByRole('link', { name: /100 Club/ })).toHaveAttribute('href', '/club/100-club');
    home.unmount();

    renderAt('/club/100-club');
    expect(await screen.findByRole('heading', { level: 1, name: '100 Club' })).toBeInTheDocument();
    expect(document.title).toBe('100 Club — East Leake FC');
    const joins = screen.getAllByRole('link', { name: /Join the 100 Club/ });
    expect(joins).toHaveLength(2);
    for (const link of joins) {
      expect(link).toHaveAttribute('href', 'https://app2.teamfeepay.com/6481/fundraisers/prize_draw_campaigns/4720');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
    expect(screen.getByRole('heading', { name: 'Where the money goes' })).toBeInTheDocument();
    expect(screen.getByText(/match recording equipment/)).toBeInTheDocument();
    // Prizes and draw dates belong to Team Fee Pay, which runs the draw. Here they would go stale.
    const main = screen.getByRole('main').textContent ?? '';
    expect(main).not.toMatch(/£\s?\d/);
    expect(main).not.toMatch(/\d{1,2}(st|nd|rd|th)? (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)|\d{1,2}\/\d{1,2}\/\d{2,4}/);
    expect(document.querySelector('form')).toBeNull();
  });

  it('names no league on a section page with several sides', async () => {
    for (const path of ['/teams/robins', '/teams/bantams']) {
      const { unmount } = renderAt(path);
      expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
      expect(within(screen.getByRole('main')).queryByText(/league|division/i), path).not.toBeInTheDocument();
      unmount();
    }
  });

  it('lists the club documents on their own page', async () => {
    renderAt('/club/documents');
    expect(await screen.findByRole('heading', { level: 2, name: 'Bantams matchday' })).toBeInTheDocument();
    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/club/privacy');
  });

  it('says plainly that registration does not happen on this site', async () => {
    renderAt('/club/privacy');
    expect(await screen.findByText(/don’t need an account/)).toBeInTheDocument();
    expect(screen.getByText(/no registration form/)).toBeInTheDocument();
  });

  it('names who is responsible, people’s rights and the ICO, and no spam check while it is off', async () => {
    renderAt('/club/privacy');
    expect(await screen.findByText(/data controller/)).toBeInTheDocument();
    expect(screen.getByText(/ico\.org\.uk/)).toBeInTheDocument();
    expect(screen.getByText(/not from Google/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Spam check' })).not.toBeInTheDocument();
  });

  it('misses unknown addresses, including a section that does not exist', async () => {
    for (const path of ['/no-such-page', '/teams/under-5s', '/fixtures']) {
      const { unmount } = renderAt(path);
      expect(await screen.findByRole('link', { name: 'Back home' })).toBeInTheDocument();
      expect(document.title).toBe('Pitch not found — East Leake FC');
      const shown = COPY.notFound.calls.filter((call) => screen.queryByText(call.stat));
      expect(shown).toHaveLength(1);
      expect(screen.getByRole('heading', { name: shown[0]?.stat ?? '' })).toBeInTheDocument();
      expect(screen.getByText(shown[0]?.line ?? '')).toBeInTheDocument();
      unmount();
    }
  });

  it('orders the nav Club, Find us, Contact, Shop, Pay fees, with no Home link (the club name goes home)', () => {
    renderAt('/');
    const primary = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(primary).getAllByRole('link').map((link) => link.textContent?.replace(/opens in a new tab/, '').trim())).toEqual([
      'Club',
      'Find us',
      'Contact',
      'Shop',
      'Pay fees',
    ]);
    expect(screen.getByRole('link', { name: 'East Leake FC, home' })).toHaveAttribute('href', '/');
  });

  it('opens the menu above the page, with the whole Club label', () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const menu = screen.getByRole('navigation', { name: 'Menu' });
    expect(menu.parentElement).toBe(document.body);
    expect(within(menu).getByRole('link', { name: 'Club' })).toBeVisible();
    expect(within(menu).queryByRole('link', { name: 'Home' })).not.toBeInTheDocument();
  });

  it('closes the menu when the page you are already on is chosen', async () => {
    renderAt('/club');
    await screen.findByRole('heading', { level: 1, name: 'The club' });
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const menu = screen.getByRole('navigation', { name: 'Menu' });
    fireEvent.click(within(menu).getByRole('link', { name: 'Club' }));
    expect(screen.queryByRole('navigation', { name: 'Menu' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument();
  });

  it('closes the menu on the touch that selects the current page', async () => {
    renderAt('/club');
    await screen.findByRole('heading', { level: 1, name: 'The club' });
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const club = within(screen.getByRole('navigation', { name: 'Menu' })).getByRole('link', { name: 'Club' });
    fireEvent.touchEnd(club);
    expect(screen.queryByRole('navigation', { name: 'Menu' })).not.toBeInTheDocument();
  });
});
