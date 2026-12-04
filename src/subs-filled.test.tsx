import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Stand-in amounts, to test the page once the club fills in subs.json.
vi.mock('./content/subs.json', () => ({
  default: {
    season: '2026/27',
    levels: [
      { group: 'Bantams', label: 'U7 to U11', amount: '£15', period: 'a month', note: 'Sample' },
      { group: 'Robins', label: 'First team', amount: '£20', period: 'a month' },
    ],
  },
}));

const { App } = await import('./App');
const { COPY, FEES_URL } = await import('./content/site');

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('fees page with subs listed', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({}) })));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows each section’s subs, with the payment buttons beside them and again after', async () => {
    renderAt('/club/fees');
    expect(await screen.findByRole('heading', { name: 'Current subs, 2026/27' })).toBeInTheDocument();
    // Each group is a list of fee cards, named by its heading.
    const bantams = screen.getByRole('list', { name: 'Bantams' });
    expect(within(bantams).getByText('U7 to U11')).toBeInTheDocument();
    expect(within(bantams).getByText(/£15/)).toBeInTheDocument();
    expect(within(bantams).getByText('Sample')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Robins' })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Ladies' })).not.toBeInTheDocument();
    // Once beside the intro (on the right of a wide screen) and once after the fees, for a phone.
    const actions = [...document.querySelectorAll<HTMLElement>('.fees-actions')];
    expect(actions).toHaveLength(2);
    for (const group of actions) {
      if (FEES_URL) {
        expect(within(group).getByRole('link', { name: new RegExp(COPY.join.continue) })).toHaveAttribute('href', FEES_URL);
      }
      expect(within(group).getByRole('link', { name: COPY.contact.link })).toHaveAttribute('href', '/contact');
    }
    expect(screen.queryByText('Sections on Facebook')).not.toBeInTheDocument();
  });

  it('sends every Pay fees link to the subs first, as an ordinary link', async () => {
    renderAt('/club');
    await screen.findByRole('heading', { level: 1, name: COPY.club.title });
    const fees = [
      ...screen.getAllByRole('link', { name: COPY.chrome.payFees }),
      // The footer link and the club overview card both start "Fees and registration".
      ...screen.getAllByRole('link', { name: new RegExp(`^${COPY.chrome.footerFees}`) }),
    ];
    expect(fees.length).toBeGreaterThanOrEqual(3);
    for (const link of fees) {
      expect(link).toHaveAttribute('href', '/club/fees');
      expect(link).not.toHaveAttribute('target');
      expect(link.querySelector('.external-mark')).toBeNull();
    }
  });
});
