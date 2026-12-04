import { useFixtures } from '../content/FixturesProvider';
import { featuredTeams, formatMatchDate, inLastDays, latestResults, scoreLine, shortTeam, tie, type FeaturedTeam, type Fixture } from '../content/fixtures';
import { Link } from 'react-router-dom';
import { COPY, fill, HUNDRED_CLUB, LINKS, SECTIONS, sectionById, sidePath, STAGE_LIST, teamPath, type SectionId } from '../content/site';
import { Crest } from '../components/Crest';
import { FixtureRows } from '../components/FixtureRows';
import { SectionDoors } from '../components/SectionDoors';

function Tie({ fixture }: { fixture: Fixture }) {
  const sides = tie(fixture);
  const score = fixture.kind === 'result' ? scoreLine(fixture) : null;
  return (
    <p className="featured-tie">
      <span>{shortTeam(sides.home)}</span>
      {score ? <span className="fixture-score">{score}</span> : <span className="fixture-vs">{COPY.fixtures.versus}</span>}
      <span>{shortTeam(sides.away)}</span>
    </p>
  );
}

function FeaturedLine({ label, fixture, empty }: { label: string; fixture?: Fixture; empty: string }) {
  return (
    <div className="featured-line">
      <p className="featured-label">{label}</p>
      {fixture ? (
        <>
          <Tie fixture={fixture} />
          <p className="featured-meta">
            {formatMatchDate(fixture.date)} · {fixture.time} · {fixture.at === 'home' ? COPY.fixtures.home : COPY.fixtures.away}
          </p>
        </>
      ) : (
        <p className="featured-meta">{empty}</p>
      )}
    </div>
  );
}

function FeaturedTeams({ teams }: { teams: readonly FeaturedTeam[] }) {
  const copy = COPY.home.featured;
  return (
    <ul className="featured-next featured-teams">
      {teams.map((team) => {
        const name = shortTeam(team.team);
        return (
          <li key={team.team}>
            <article className="featured-card" aria-labelledby={`featured-${team.slug}`}>
              <h3 className="door-kicker featured-name" id={`featured-${team.slug}`}>
                {name}
              </h3>
              <FeaturedLine label={copy.last} fixture={team.latest} empty={copy.noResult} />
              <FeaturedLine label={copy.next} fixture={team.next} empty={copy.none} />
              <Link className="featured-more" to={sidePath(team.sectionId, team.slug)}>
                {fill(copy.more, { team: name })} <span aria-hidden="true">→</span>
              </Link>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

const DOWN_VARIANT = 'A' as 'A' | 'B' | 'C';

/**
 * The featured teams while the feed is down: no fixture lines, and each card
 * links to its section page, which works without the feed. A side page would not.
 */
function FeaturedTeamsDown() {
  const copy = COPY.home.featured;
  const teams = SECTIONS.filter((section) => section.lead && section.leadTeam).sort(
    (a, b) => Number(b.poster) - Number(a.poster),
  );
  return (
    <>
      {DOWN_VARIANT === 'C' ? <p className="featured-down-note">{copy.down}</p> : null}
      <ul className={`featured-next featured-teams featured-down featured-down-${DOWN_VARIANT}`}>
        {teams.map((section) => {
          const name = shortTeam(section.leadTeam!);
          return (
            <li key={section.id}>
              <article className="featured-card" aria-labelledby={`featured-${section.id}`}>
                {DOWN_VARIANT === 'B' && section.crest ? (
                  <span className="featured-crest">
                    <Crest crest={section.crest} variant="door" />
                  </span>
                ) : null}
                <h3 className="door-kicker featured-name" id={`featured-${section.id}`}>
                  {name}
                </h3>
                {DOWN_VARIANT === 'B' ? <p className="featured-meta featured-about">{section.about}</p> : null}
                <Link className="featured-more" to={teamPath(section.id)}>
                  {fill(copy.more, { team: name })} <span aria-hidden="true">→</span>
                </Link>
              </article>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function HomePage() {
  const { status, fixtures } = useFixtures();
  const now = new Date();
  const featured = status === 'ready' ? featuredTeams(fixtures, now) : [];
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

      {status === 'down' ? (
        <section className="wrap result-section" aria-labelledby="featured-title">
          <h2 className="block-title" id="featured-title">
            {COPY.home.featured.title}
          </h2>
          <p className="lede">{COPY.home.featured.lede}</p>
          <FeaturedTeamsDown />
        </section>
      ) : featured.length > 0 ? (
        <section className="wrap result-section" aria-labelledby="featured-title">
          <h2 className="block-title" id="featured-title">
            {COPY.home.featured.title}
          </h2>
          <p className="lede">{COPY.home.featured.lede}</p>
          <FeaturedTeams teams={featured} />
        </section>
      ) : null}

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

      <section className="wrap find-band-section" aria-labelledby="hundred-club-title">
        <div className="find-band">
          <div className="find-band-head">
            <div>
              <h2 id="hundred-club-title">{HUNDRED_CLUB.homeTitle}</h2>
              <p>{HUNDRED_CLUB.homeLede}</p>
            </div>
            <Link className="find-band-button" to={LINKS.routes.hundredClub}>
              {HUNDRED_CLUB.homeButton} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {latest.length > 0 ? (
        <section className="wrap result-section">
          <h2 className="block-title">{COPY.home.latest}</h2>
          <FixtureRows fixtures={latest} />
        </section>
      ) : null}
    </>
  );
}
