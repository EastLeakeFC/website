import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PageBoundary } from '../components/PageBoundary';
import { MISS_CALL_MS, MissPage } from './MissPage';

function renderMiss() {
  return render(
    <MemoryRouter>
      <MissPage kind="missing" />
    </MemoryRouter>,
  );
}

describe('miss page', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows one match note at a time', () => {
    renderMiss();
    expect(screen.getByRole('heading', { name: 'Pitch not found' })).toBeInTheDocument();
    expect(screen.getByText('Striker not found')).toBeInTheDocument();
    expect(screen.getByText('Nobody in the box.')).toBeInTheDocument();
    expect(screen.queryByText('Wrong pass')).not.toBeInTheDocument();
    expect(screen.queryByText('Offside')).not.toBeInTheDocument();
    expect(screen.queryByText('Clean sheet not found')).not.toBeInTheDocument();
  });

  it('moves to the next note, and wraps after the last', () => {
    renderMiss();
    act(() => {
      vi.advanceTimersByTime(MISS_CALL_MS);
    });
    expect(screen.getByText('Wrong pass')).toBeInTheDocument();
    expect(screen.queryByText('Striker not found')).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(MISS_CALL_MS * 4);
    });
    expect(screen.getByText('Striker not found')).toBeInTheDocument();
  });

  it('lets you pick a note without showing the others', () => {
    renderMiss();
    fireEvent.click(screen.getByRole('button', { name: 'Offside' }));
    expect(screen.getByText('You’ve gone too far.')).toBeInTheDocument();
    expect(screen.queryByText('Striker not found')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next note' }));
    expect(screen.getByText('Clean sheet not found')).toBeInTheDocument();
  });

  it('stays on the first note when motion is reduced', () => {
    vi.useRealTimers();
    const original = window.matchMedia;
    window.matchMedia = (query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    renderMiss();
    act(() => {
      vi.advanceTimersByTime(MISS_CALL_MS * 3);
    });
    expect(screen.getByText('Striker not found')).toBeInTheDocument();
    expect(screen.queryByText('Wrong pass')).not.toBeInTheDocument();
    window.matchMedia = original;
  });
});

describe('page boundary', () => {
  it('shows the abandoned match when a page throws, and retries', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let armed = true;
    function Bomb() {
      if (armed) throw new Error('crossbar');
      return <p>Back on the pitch</p>;
    }
    function Harness() {
      const [fault, setFault] = useState(false);
      return (
        <MemoryRouter>
          <PageBoundary resetKey="x" onFault={setFault}>
            <Bomb />
          </PageBoundary>
          <p>{fault ? 'fault set' : 'ok'}</p>
        </MemoryRouter>
      );
    }
    render(<Harness />);
    expect(screen.getByRole('heading', { name: 'Match abandoned' })).toBeInTheDocument();
    expect(screen.getByText('Goal denied')).toBeInTheDocument();
    expect(screen.queryByText('VAR check')).not.toBeInTheDocument();
    expect(screen.getByText('fault set')).toBeInTheDocument();
    armed = false;
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Back on the pitch')).toBeInTheDocument();
    spy.mockRestore();
  });
});
