import { useFixtures } from '../content/FixturesProvider';
import { featuredFixtures, formatMatchDate, inLastDays, inNextDays, latestResults, shortTeam, tie, type Fixture } from '../content/fixtures';
import { Link } from 'react-router-dom';
import { COPY, LINKS, sectionById, STAGE_LIST, type SectionId } from '../content/site';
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
            <div className="featured-card">
              <p className="door-kicker">{shortTeam(fixture.team)}</p>
              <p className="featured-tie">
                <span>{shortTeam(sides.home)}</span>
                <span className="fixture-vs">{COPY.fixtures.versus}</span>
                <span>{shortTeam(sides.away)}</span>
              </p>
              <p className="featured-meta">
                {formatMatchDate(fixture.date)} · {fixture.time} · {where}
              </p>
            </div>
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
  // Bantams and Robins only: the Ladies are part of the Robins.
  const crests = COPY.home.sectionCards
    .map((card) => sectionById(card.sectionId as SectionId).crest)
    .filter((crest) => crest !== null);

  return (
    <>
      <section className="hero">
        <div className="hero-bar" aria-hidden="true" />
        <div className="wrap hero-stack">
          <h1>{COPY.home.title}</h1>
          <p className="script">{COPY.home.weAre}</p>
          <div className="hero-crests">
            {crests.map((crest) => (
              <Crest key={crest.src} crest={crest} variant="hero" />
            ))}
          </div>
          <h2 className="slogan-line">{COPY.home.doorsTitle}</h2>
        </div>
      </section>

      <section className="wrap doors-section">
        <SectionDoors />
      </section>

      <section className="wrap find-band-section" aria-labelledby="find-band-title">
        <div className="find-band">
          <div className="find-band-head">
            <div>
              <h2 id="find-band-title">{COPY.home.findTitle}</h2>
              <p>{COPY.home.findLede}</p>
            </div>
            <Link className="find-band-button" to={LINKS.routes.findTeam}>
              {COPY.home.findButton} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ul className="stage-cards" aria-label={COPY.home.findTitle}>
            {STAGE_LIST.map((stage) => (
              <li key={stage.id}>
                <Link className="stage-card" to={`${LINKS.routes.findTeam}?stage=${stage.id}`}>
                  <span className="stage-card-kicker">
                    {stage.sectionIds.map((id) => sectionById(id).name).join(' & ')} · {stage.ages}
                  </span>
                  <span className="stage-card-name">{stage.name}</span>
                  <span className="stage-card-focus">{stage.teamsLine}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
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
          <FixtureRows fixtures={latest} />
        </section>
      ) : null}
    </>
  );
}
