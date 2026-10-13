import { COPY, sectionById } from '../content/site';
import { scoreLine, shortTeam, tidyPlace, tie, type Fixture } from '../content/fixtures';

export function MatchCard({ fixture, showSection }: { fixture: Fixture; showSection: boolean }) {
  const sides = tie(fixture);
  const score = scoreLine(fixture);
  const where = fixture.at === 'home' ? COPY.fixtures.home : COPY.fixtures.away;
  const section = showSection ? `${sectionById(fixture.sectionId).name} · ` : '';

  return (
    <article className="match-card">
      <div className="match-card-top">
        <span>{fixture.time}</span>
        <span>
          {section}
          {where}
        </span>
      </div>
      {fixture.kind === 'participation' ? (
        <div className="match-card-tie">
          <span>{shortTeam(fixture.team)}</span>
          <span className="match-card-vs">{COPY.fixtures.played}</span>
        </div>
      ) : (
        <div className="match-card-tie">
          <span>{shortTeam(sides.home)}</span>
          {score ? (
            <span className="match-card-score">{score}</span>
          ) : (
            <span className="match-card-vs">{COPY.fixtures.versus}</span>
          )}
          <span>{shortTeam(sides.away)}</span>
        </div>
      )}
      {fixture.competition || fixture.venue ? (
        <p className="match-card-meta">
          {fixture.competition}
          {fixture.competition && fixture.venue ? ' · ' : ''}
          {fixture.venue ? tidyPlace(fixture.venue) : ''}
        </p>
      ) : null}
    </article>
  );
}
