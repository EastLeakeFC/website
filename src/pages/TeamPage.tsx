import { Link, useParams } from 'react-router-dom';
import { Crest } from '../components/Crest';
import { MatchCard } from '../components/MatchCard';
import { useFixtures } from '../content/FixturesProvider';
import { fixturesFor, formatMatchDate, nextPosterFixture, scoreLine, shortTeam, sidesFor } from '../content/fixtures';
import { isSectionId, sectionById, type SectionId } from '../content/site';
import { usePageTitle } from '../usePageTitle';
import { NotFoundPage } from './NotFoundPage';

export function TeamPage() {
  const { sectionId } = useParams();
  if (!isSectionId(sectionId)) return <NotFoundPage />;
  return <TeamView sectionId={sectionId} />;
}

function TeamView({ sectionId }: { sectionId: SectionId }) {
  const section = sectionById(sectionId);
  usePageTitle(section.name);
  const { status, fixtures } = useFixtures();
  const now = new Date();
  const rows = fixturesFor(fixtures, section.id);
  const next = status === 'ready' ? nextPosterFixture(rows, now) : undefined;
  const sides = status === 'ready' ? sidesFor(rows, now) : [];

  return (
    <div className="wrap page">
      <div className="team-hero">
        {section.crest ? (
          <Crest crest={section.crest} variant="hero" />
        ) : (
          <span className="wordmark">{section.name}</span>
        )}
      </div>
      <p className="kicker">{section.kicker}</p>
      <h1>{section.tieName}</h1>
      <p className="lede">{section.about}</p>

      <dl className="facts">
        {section.league ? (
          <div>
            <dt>League</dt>
            <dd>{section.league}</dd>
          </div>
        ) : null}
        {section.ground ? (
          <div>
            <dt>Ground</dt>
            <dd>{section.ground}</dd>
          </div>
        ) : null}
        {section.email ? (
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${section.email}`}>{section.email}</a>
            </dd>
          </div>
        ) : null}
        <div>
          <dt>Facebook</dt>
          <dd>
            <a href={section.facebook.href} target="_blank" rel="noopener noreferrer">
              {section.facebook.label}
            </a>
          </dd>
        </div>
      </dl>

      <h2 className="block-title block-follow">Next</h2>
      {status === 'loading' ? <p className="empty">Loading fixtures…</p> : null}
      {status === 'error' ? <p className="empty">Fixtures could not be loaded.</p> : null}
      {status === 'ready' && next ? <MatchCard fixture={next} showSection={false} /> : null}
      {status === 'ready' && !next ? <p className="empty">Nothing listed here yet.</p> : null}

      <h2 className="block-title block-follow">Sides</h2>
      {status === 'ready' && sides.length > 0 ? (
        <ul className="side-grid">
          {sides.map((side) => {
            const last = side.latest;
            const score = last ? scoreLine(last) : null;
            return (
              <li key={side.team} className="side-card">
                <h3>{shortTeam(side.team)}</h3>
                {side.next ? (
                  <p>
                    Next · {formatMatchDate(side.next.date)} · {side.next.time} · {side.next.at === 'home' ? 'Home' : 'Away'}
                  </p>
                ) : (
                  <p>No upcoming fixture in the feed.</p>
                )}
                {last && score ? (
                  <p>
                    Last · {score} against {shortTeam(last.opponent)}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
      {status === 'ready' && sides.length === 0 ? <p className="empty">No sides in the feed yet.</p> : null}

      <p className="link-row">
        <Link to={`/fixtures?section=${section.id}`}>All {section.name} matchdays</Link>
      </p>
    </div>
  );
}
