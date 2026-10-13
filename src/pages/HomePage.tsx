import { Link } from 'react-router-dom';
import { FIXTURES, formatMatchDate, latestResult, nextFixture, scoreLine, tie } from '../content/fixtures';
import { sectionById } from '../content/site';
import { Crest } from '../components/Crest';
import { PlaceholderBanner } from '../components/PlaceholderBanner';
import { SectionDoors } from '../components/SectionDoors';
import { usePageTitle } from '../usePageTitle';

export function HomePage() {
  usePageTitle('East Leake FC');
  const now = new Date();
  const next = nextFixture(FIXTURES, now);
  const latest = latestResult(FIXTURES);
  const crests = ['bantams', 'robins']
    .map((id) => sectionById(id as 'bantams' | 'robins').crest)
    .filter((crest) => crest !== null);

  return (
    <>
      <PlaceholderBanner />
      <section className="hero">
        <div className="hero-bar" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div>
            {next ? (
              <>
                <p className="kicker">
                  {sectionById(next.sectionId).name} · {next.at === 'home' ? 'Home' : 'Away'}
                </p>
                <h1>
                  <span className="hero-us">{sectionById(next.sectionId).tieName}</span>
                  <span className="visually-hidden"> versus </span>
                  <span className="hero-them">{next.opponent}</span>
                </h1>
                <p className="hero-meta">
                  <span>{formatMatchDate(next.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{next.time}</span>
                  <span aria-hidden="true">·</span>
                  <span>{next.venue}</span>
                  <span aria-hidden="true">·</span>
                  <Link to="/fixtures">All fixtures</Link>
                </p>
              </>
            ) : (
              <>
                <p className="kicker">East Leake FC</p>
                <h1>No fixture published yet.</h1>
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
        <h2 className="doors-title">Bantams, Ladies and Robins.</h2>
        <p className="lede">
          The public site for all three. Fees, registrations and team chat are not on here.
        </p>
        <SectionDoors />
      </section>

      {latest ? (
        <section className="wrap result-section">
          <h2 className="block-title">Latest result</h2>
          <div className="scoreline">
            <div className="scoreline-teams">
              <span>{tie(latest).home}</span>
              <span className="scoreline-score">{scoreLine(latest)}</span>
              <span>{tie(latest).away}</span>
            </div>
            <p className="scoreline-meta">
              {sectionById(latest.sectionId).name} · {formatMatchDate(latest.date)} · {latest.venue}
            </p>
          </div>
        </section>
      ) : null}
    </>
  );
}
