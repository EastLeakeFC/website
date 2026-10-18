import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PageBoundary } from '../components/PageBoundary';
import { COPY } from '../content/site';
import { MissPage, pickCall } from './MissPage';

function renderMiss() {
  return render(
    <MemoryRouter>
      <MissPage kind="missing" />
    </MemoryRouter>,
  );
}

describe('pickCall', () => {
  it('stays inside the list, including when random is 1', () => {
    const calls = COPY.notFound.calls;
    expect(pickCall(calls, () => 0)?.stat).toBe('Striker not found');
    expect(pickCall(calls, () => 0.999)?.stat).toBe('Shot wide');
    expect(pickCall(calls, () => 1)?.stat).toBe('Shot wide');
    expect(pickCall([], () => 0)).toBeUndefined();
  });
});

describe('miss page', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the one pun it drew, and none of the others', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    renderMiss();
    expect(screen.getByRole('heading', { name: 'Pitch not found' })).toBeInTheDocument();
    expect(screen.getByText('Shot wide')).toBeInTheDocument();
    expect(screen.getByText('None of them on target.')).toBeInTheDocument();
    expect(screen.queryByText('Striker not found')).not.toBeInTheDocument();
    expect(screen.queryByText('Wrong pass')).not.toBeInTheDocument();
    expect(screen.queryByText('Offside')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next note' })).not.toBeInTheDocument();
  });

  it('can draw the first pun', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    renderMiss();
    expect(screen.getByText('Striker not found')).toBeInTheDocument();
    expect(screen.getByText('Nobody in the box.')).toBeInTheDocument();
  });
});

describe('page boundary', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the abandoned match when a page throws, and retries', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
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
