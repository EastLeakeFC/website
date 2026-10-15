import { Link } from 'react-router-dom';
import { useFixtures } from '../content/FixturesProvider';
import { featuredFixtures, formatMatchDate, latestResult, scoreLine, shortTeam, tie } from '../content/fixtures';
import { COPY, LINKS, SECTIONS, sidePath } from '../content/site';
import { Crest } from '../components/Crest';
import { SectionDoors } from '../components/SectionDoors';

export function HomePage() {
  const { status, fixtures } = useFixtures();
  const now = new Date();
  const featured = status === 'ready' ? featuredFixtures(fixtures, now) : [];
  const latest = status === 'ready' ? latestResult(fixtures) : undefined;
  const crests = SECTIONS.map((section) => section.crest).filter((crest) => crest !== null);

  return (
    <>
      <section className="hero">
        <div className="hero-bar" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div>
            {status === 'loading' ? (
              <h1>{COPY.home.loading}</h1>
            ) : featured.length > 0 ? (
              <>
                <p className="kicker">{COPY.home.next}</p>
                <h1>{COPY.home.title}</h1>
                <div className="featured-list">
                  {featured.map((fixture) => {
                    const where = fixture.at === 'home' ? COPY.fixtures.home : COPY.fixtures.away;
                    return (
                      <Link
                        key={fixture.id}
                        className="featured-fixture"
                        to={sidePath(fixture.sectionId, fixture.slug)}
                      >
                        <p className="kicker">{shortTeam(fixture.team)}</p>
                        <p className="fixture-line">
                          <span>{fixture.team}</span>
                          <span className="fixture-vs">{COPY.fixtures.versus}</span>
                          <span>{fixture.opponent}</span>
                        </p>
                        <p className="hero-meta">
                          <span>{formatMatchDate(fixture.date)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{fixture.time}</span>
                          <span aria-hidden="true">·</span>
                          <span>{where}</span>
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <p className="kicker">{LINKS.clubName}</p>
                <h1>{COPY.home.none}</h1>
              </>
            )}
          </div>
          <div className="hero-crests">
            {crests.map((crest) => (
              <Crest key={crest.src} crest={crest} variant="hero" />
            ))}
          </div>
        </div>
      </section>

      <section className="wrap doors-section">
        <h2 className="doors-title">{COPY.home.doorsTitle}</h2>
        <SectionDoors />
      </section>

      {latest ? (
        <section className="wrap result-section">
          <h2 className="block-title">{COPY.home.latest}</h2>
          <div className="scoreline">
            <div className="scoreline-teams">
              <span>{tie(latest).home}</span>
              <span className="scoreline-score">{scoreLine(latest)}</span>
              <span>{tie(latest).away}</span>
            </div>
            <p className="scoreline-meta">
              {latest.team} · {formatMatchDate(latest.date)}
              {latest.venue ? ` · ${latest.venue}` : ''}
            </p>
          </div>
        </section>
      ) : null}
    </>
  );
}
