import { formatMatchDate, groupByDate, type Fixture } from '../content/fixtures';
import { MatchCard } from './MatchCard';

export function MatchdayBoard({
  fixtures,
  showSection,
}: {
  fixtures: readonly Fixture[];
  showSection: boolean;
}) {
  const days = groupByDate(fixtures);
  if (days.length === 0) return <p className="empty">Nothing listed here yet.</p>;

  return (
    <div className="matchdays">
      {days.map((day) => (
        <section key={day.date} className="matchday" aria-label={formatMatchDate(day.date)}>
          <h3 className="matchday-date">{formatMatchDate(day.date)}</h3>
          <ul className="match-grid">
            {day.fixtures.map((fixture) => (
              <li key={fixture.id}>
                <MatchCard fixture={fixture} showSection={showSection} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
