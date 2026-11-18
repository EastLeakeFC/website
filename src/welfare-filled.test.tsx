import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// The welfare page once Kerrie has signed off the wording and uploaded a policy.
vi.mock('./content/welfare.json', async (importOriginal) => {
  const real = (await importOriginal<{ default: Record<string, unknown> }>()).default;
  return {
    default: {
      ...real,
      signedOff: true,
      documents: [
        {
          title: 'Safeguarding policy',
          href: 'https://public.eastleakefc.co.uk/safeguarding-policy.pdf',
          note: 'Sample entry for the test.',
        },
      ],
    },
  };
});

const { App } = await import('./App');

describe('welfare page once filled in', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({}) })));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the signed-off expectations and the club’s own policies', async () => {
    render(
      <MemoryRouter initialEntries={['/club/welfare']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: 'What we expect' })).toBeInTheDocument();
    expect(screen.getByText(/never put winning ahead of a person’s welfare/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Club policies' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open Safeguarding policy/ })).toHaveAttribute(
      'href',
      'https://public.eastleakefc.co.uk/safeguarding-policy.pdf',
    );
  });
});
