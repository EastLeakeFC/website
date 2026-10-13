import { Link } from 'react-router-dom';
import { useFixtures } from '../content/FixturesProvider';
import { formatMatchDate, latestResult, nextPosterFixture, scoreLine, tie } from '../content/fixtures';
import { COPY, fixturesPath, LINKS, SECTIONS } from '../content/site';
import { Crest } from '../components/Crest';
import { SectionDoors } from '../components/SectionDoors';
import { usePageTitle } from '../usePageTitle';

export function HomePage() {
  usePageTitle(COPY.home.title);
  const { status, fixtures } = useFixtures();
  const now = new Date();
  const next = status === 'ready' ? nextPosterFixture(fixtures, now) : undefined;
  const latest = status === 'ready' ? latestResult(fixtures) : undefined;
  const crests = SECTIONS.map((section) => section.crest).filter((crest) => crest !== null);
  const where = next?.at === 'home' ? COPY.fixtures.home : COPY.fixtures.away;

  return (
    <>
      <section className="hero">
        <div className="hero-bar" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div>
            {status === 'loading' ? (
              <h1>{COPY.home.loading}</h1>
            ) : status === 'error' ? (
              <h1>{COPY.home.error}</h1>
            ) : next ? (
              <>
                <p className="kicker">
                  {next.team} · {where}
                </p>
                <h1>
                  <span className="hero-us">{next.team}</span>
                  <span className="visually-hidden">{COPY.fixtures.versusWord}</span>
                  <span className="hero-them">{next.opponent}</span>
                </h1>
                <p className="hero-meta">
                  <span>{formatMatchDate(next.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{next.time}</span>
                  {next.venue ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{next.venue}</span>
                    </>
                  ) : null}
                  <span aria-hidden="true">·</span>
                  <Link to={fixturesPath()}>{COPY.home.allFixtures}</Link>
                </p>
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
        <p className="lede">{COPY.home.doorsLede}</p>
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
