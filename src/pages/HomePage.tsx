import { useFixtures } from '../content/FixturesProvider';
import { featuredFixtures, latestResults } from '../content/fixtures';
import { COPY, SECTIONS } from '../content/site';
import { Crest } from '../components/Crest';
import { FixtureRows } from '../components/FixtureRows';
import { SectionDoors } from '../components/SectionDoors';

export function HomePage() {
  const { status, fixtures } = useFixtures();
  const now = new Date();
  const featured = status === 'ready' ? featuredFixtures(fixtures, now) : [];
  const latest = status === 'ready' ? latestResults(fixtures) : [];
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
          <FixtureRows fixtures={featured} linked />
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
