import { useFixtures } from '../content/FixturesProvider';
import { formatMatchDate, latestResult, nextPosterFixture, scoreLine, tie } from '../content/fixtures';
import { COPY, LINKS, SECTIONS } from '../content/site';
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
            ) : next ? (
              <>
                <p className="kicker">{COPY.home.next}</p>
                <h1 className="fixture-line">
                  <span>{next.team}</span>
                  <span className="fixture-vs">{COPY.fixtures.versus}</span>
                  <span>{next.opponent}</span>
                </h1>
                <p className="hero-meta">
                  <span>{formatMatchDate(next.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{next.time}</span>
                  <span aria-hidden="true">·</span>
                  <span>{where}</span>
                  {next.venue ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{next.venue}</span>
                    </>
                  ) : null}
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
