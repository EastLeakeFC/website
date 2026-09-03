import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { BADGE_SRC, ComingSoon } from './ComingSoon';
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
  });

  it('shows the crest from the path index.html also uses for the favicon', () => {
    renderPage();

    expect(screen.getByAltText('East Leake FC crest')).toHaveAttribute('src', BADGE_SRC);
  });
});
