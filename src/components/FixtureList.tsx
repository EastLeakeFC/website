import { sectionById } from '../content/site';
import { formatMatchDate, scoreLine, tie, type Fixture } from '../content/fixtures';

export function FixtureList({
  fixtures,
  showSection,
}: {
  fixtures: readonly Fixture[];
  showSection: boolean;
}) {
  if (fixtures.length === 0) {
    return <p className="empty">Nothing listed here yet.</p>;
  }

  return (
    <ul className="programme">
      {fixtures.map((fixture) => {
        const sides = tie(fixture);
        const score = scoreLine(fixture);
        const section = sectionById(fixture.sectionId);
        const where = fixture.at === 'home' ? 'Home' : 'Away';
        const meta = showSection
          ? `${section.name} · ${where} · ${fixture.competition}`
          : `${where} · ${fixture.competition}`;
        const playedOnly = fixture.kind === 'participation';
        return (
          <li key={fixture.id} className="programme-row">
            <div className="programme-when">
              <div>{formatMatchDate(fixture.date)}</div>
              <div>{fixture.time}</div>
            </div>
            <div className="programme-tie">
              {playedOnly ? (
                <>
                  <span>{fixture.team}</span>
                  <span className="programme-vs">Played</span>
                </>
              ) : (
                <>
                  <span>{sides.home}</span>
                  {score ? (
                    <span className="programme-score">{score}</span>
                  ) : (
                    <span className="programme-vs">vs</span>
                  )}
                  <span>{sides.away}</span>
                </>
              )}
            </div>
            <div className="programme-meta">
              {meta}
              {fixture.venue ? <div>{fixture.venue}</div> : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
