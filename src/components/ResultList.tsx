import { Link } from 'react-router-dom';
import { formatMatchDate, scoreLine, tie, type Fixture } from '../content/fixtures';
import { sidePath } from '../content/site';

function Scoreline({ fixture }: { fixture: Fixture }) {
  const sides = tie(fixture);
  return (
    <>
      <div className="scoreline-teams">
        <span>{sides.home}</span>
        <span className="scoreline-score">{scoreLine(fixture)}</span>
        <span>{sides.away}</span>
      </div>
      <p className="scoreline-meta">
        {fixture.team} · {formatMatchDate(fixture.date)}
        {fixture.venue ? ` · ${fixture.venue}` : ''}
      </p>
    </>
  );
}

/** The homepage scoreline, once per side. Home is on the left, because the score is home goals first. */
export function ResultList({ fixtures, linked }: { fixtures: readonly Fixture[]; linked: boolean }) {
  if (fixtures.length === 0) return null;
  return (
    <div className="scorelines">
      {fixtures.map((fixture) =>
        linked ? (
          <Link key={fixture.id} className="scoreline" to={sidePath(fixture.sectionId, fixture.slug)}>
            <Scoreline fixture={fixture} />
          </Link>
        ) : (
          <div key={fixture.id} className="scoreline">
            <Scoreline fixture={fixture} />
          </div>
        ),
      )}
    </div>
  );
}
