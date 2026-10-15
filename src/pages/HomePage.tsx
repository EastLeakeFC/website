import { Link } from 'react-router-dom';
import { useFixtures } from '../content/FixturesProvider';
import { featuredFixtures, formatMatchDate, inLastDays, inNextDays, latestResults, shortTeam, tie, type Fixture } from '../content/fixtures';
import { COPY, SECTIONS, sidePath } from '../content/site';
import { Crest } from '../components/Crest';
import { FixtureRows } from '../components/FixtureRows';
import { SectionDoors } from '../components/SectionDoors';

function FeaturedNext({ fixtures }: { fixtures: readonly Fixture[] }) {
  return (
    <ul className="featured-next">
      {fixtures.map((fixture) => {
        const sides = tie(fixture);
        const where = fixture.at === 'home' ? COPY.fixtures.home : COPY.fixtures.away;
        return (
          <li key={fixture.id}>
            <Link to={sidePath(fixture.sectionId, fixture.slug)}>
              <p className="door-kicker">{shortTeam(fixture.team)}</p>
              <p className="featured-tie">
                <span>{shortTeam(sides.home)}</span>
                <span className="fixture-vs">{COPY.fixtures.versus}</span>
                <span>{shortTeam(sides.away)}</span>
              </p>
              <p className="featured-meta">
                {formatMatchDate(fixture.date)} · {fixture.time} · {where}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function HomePage() {
  const { status, fixtures } = useFixtures();
  const now = new Date();
  const featured = status === 'ready' ? featuredFixtures(fixtures, now).filter((fixture) => inNextDays(fixture.date, now)) : [];
  const latest = status === 'ready' ? latestResults(fixtures).filter((fixture) => inLastDays(fixture.date, now)) : [];
  const crests = SECTIONS.map((section) => section.crest).filter((crest) => crest !== null);

  return (
    <>
      <section className="hero">
        <div className="hero-bar" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div>
            <h1>{status === 'loading' ? COPY.home.loading : COPY.home.title}</h1>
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

      {featured.length > 0 ? (
        <section className="wrap result-section">
          <h2 className="block-title">{COPY.home.next}</h2>
          <FeaturedNext fixtures={featured} />
        </section>
      ) : null}

      {latest.length > 0 ? (
        <section className="wrap result-section">
          <h2 className="block-title">{COPY.home.latest}</h2>
          <FixtureRows fixtures={latest} linked />
        </section>
      ) : null}
    </>
  );
}
