import { Link } from 'react-router-dom';
import { COPY, sidePath } from '../content/site';
import { formatMatchDate, scoreLine, shortTeam, tie, type Fixture } from '../content/fixtures';

function Row({ fixture }: { fixture: Fixture }) {
  const sides = tie(fixture);
  const score = fixture.kind === 'result' ? scoreLine(fixture) : null;
  const where = fixture.at === 'home' ? COPY.fixtures.home : COPY.fixtures.away;
  return (
    <>
      <span className="fixture-when">
        {formatMatchDate(fixture.date)} · {fixture.time}
      </span>
      <span className="fixture-tie">
        <span>{shortTeam(sides.home)}</span>
        {score ? <span className="fixture-score">{score}</span> : <span className="fixture-vs">{COPY.fixtures.versus}</span>}
        <span>{shortTeam(sides.away)}</span>
      </span>
      <span className="fixture-where">{where}</span>
    </>
  );
}

/** One quiet row per match. Home is on the left, because a score is home goals first. */
export function FixtureRows({ fixtures, linked }: { fixtures: readonly Fixture[]; linked: boolean }) {
  if (fixtures.length === 0) return null;
  return (
    <ul className="fixture-rows">
      {fixtures.map((fixture) => (
        <li key={fixture.id}>
          {linked ? (
            <Link className="fixture-row" to={sidePath(fixture.sectionId, fixture.slug)}>
              <Row fixture={fixture} />
            </Link>
          ) : (
            <div className="fixture-row">
              <Row fixture={fixture} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
