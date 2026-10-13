import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from './App';
import { FEES_URL, SECTIONS } from './content/site';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

describe('public site', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 9, 13, 12, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens on the next fixture and gives the three sections equal doors', () => {
    renderAt('/');

    expect(screen.getByRole('heading', { level: 1, name: /East Leake Robins versus Sample United/ })).toBeInTheDocument();
    expect(screen.getByText(/Sample fixtures, for layout only/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bantams' })).toHaveAttribute('href', '/teams/bantams');
    expect(screen.getByRole('link', { name: 'Ladies' })).toHaveAttribute('href', '/teams/ladies');
    expect(screen.getByRole('link', { name: 'Robins' })).toHaveAttribute('href', '/teams/robins');
    expect(screen.getByRole('link', { name: 'Ladies' }).querySelector('img')).toBeNull();
    expect(screen.getByAltText('East Leake Bantams F.C. crest')).toBeInTheDocument();
    expect(screen.getByAltText('East Leake Robins Football Club crest')).toBeInTheDocument();
  });

  it('does not publish a squad, a form, or a payment link', () => {
    for (const path of ['/', '/teams', '/teams/bantams', '/fixtures', '/visit', '/join', '/privacy']) {
      const { unmount } = renderAt(path);
      expect(document.querySelector('form')).toBeNull();
      expect(screen.queryByRole('heading', { name: /squad/i })).not.toBeInTheDocument();
      if (!FEES_URL) {
        expect(document.body.innerHTML).not.toMatch(/https?:\/\/[^"']*teamfeepay/i);
      }
      unmount();
    }
  });

  it('sends Pay fees to the join page until a Team Fee Pay link exists', () => {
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

  it('filters the card without presenting sample opponents as a bare list of real clubs', () => {
    renderAt('/fixtures?section=ladies');
    expect(screen.getByRole('button', { name: 'Ladies' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Sample Rovers')).toBeInTheDocument();
    expect(screen.queryByText('Sample United')).not.toBeInTheDocument();
  });

  it('can switch the filter', () => {
    renderAt('/fixtures');
    fireEvent.click(screen.getByRole('button', { name: 'Bantams' }));
    expect(screen.getByText('Sample Villa')).toBeInTheDocument();
    expect(screen.queryByText('Sample Rovers')).not.toBeInTheDocument();
  });

  it('names the Robins ground and refuses to treat it as every section’s pitch', () => {
    renderAt('/visit');
    expect(screen.getByText('Costock Road', { selector: 'address span' })).toBeInTheDocument();
    expect(screen.getByText(/published for the Robins/)).toBeInTheDocument();
    expect(screen.queryByText('eastleakerobinsfc@gmail.com')).not.toBeInTheDocument();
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
});
