import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { ComingSoon, CRESTS, TEAMS } from './ComingSoon';
import { theme } from './theme';

function renderPage() {
  return render(
    <MantineProvider theme={theme} forceColorScheme="dark">
      <ComingSoon />
    </MantineProvider>
  );
}

describe('ComingSoon', () => {
  it('names the club and says it is coming soon', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'East Leake FC' })).toBeInTheDocument();
    expect(screen.getByText('Coming Soon')).toBeInTheDocument();
    expect(screen.getByText('Something new is on its way.')).toBeInTheDocument();
  });

  it('shows both club crests', () => {
    renderPage();

    for (const crest of CRESTS) {
      expect(screen.getByAltText(crest.alt)).toHaveAttribute('src', crest.src);
    }
  });

  // The links are the one thing here a visitor can get wrong-footed by, and a
  // typo in a URL is invisible on the rendered page — so assert them exactly.
  it('links every team to its own page, opened safely', () => {
    renderPage();

    for (const team of TEAMS) {
      const link = screen.getByRole('link', { name: `${team.label} on Facebook` });
      expect(link).toHaveAttribute('href', team.href);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('covers all three teams, including the one with no crest', () => {
    renderPage();

    expect(screen.getAllByRole('link')).toHaveLength(3);
    expect(TEAMS.map((t) => t.label)).toEqual(['Bantams', 'Ladies', 'Robins']);
  });
});
