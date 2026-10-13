import { Link, useParams } from 'react-router-dom';
import { Crest } from '../components/Crest';
import { FixtureList } from '../components/FixtureList';
import { PlaceholderBanner } from '../components/PlaceholderBanner';
import { FIXTURES, fixturesFor, resultFixtures, upcomingFixtures } from '../content/fixtures';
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
  const now = new Date();
  const rows = fixturesFor(FIXTURES, section.id);
  const listed = [...upcomingFixtures(rows, now), ...resultFixtures(rows)];

  return (
    <>
      <PlaceholderBanner />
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

        <h2 className="block-title block-follow">Fixtures</h2>
        <FixtureList fixtures={listed} showSection={false} />
        <p>
          <Link to="/fixtures">Whole club card</Link>
        </p>
      </div>
    </>
  );
}
