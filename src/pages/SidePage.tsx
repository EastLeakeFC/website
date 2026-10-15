import { useLocation, useParams } from 'react-router-dom';
import { ExternalLink } from '../components/ExternalLink';
import { MatchCard } from '../components/MatchCard';
import { useFixtures } from '../content/FixturesProvider';
import { fixturesFor, scoreLine, shortTeam, sidesFor, type SideSummary } from '../content/fixtures';
import { documentTitle, NOT_FOUND } from '../content/meta';
import { COPY, fill, isSectionId, sectionById, type SectionId } from '../content/site';
import { useDocumentMeta } from '../usePageMeta';
import { NotFoundPage } from './NotFoundPage';

export function SidePage() {
  const { sectionId, sideSlug } = useParams();
  if (!isSectionId(sectionId) || !sideSlug) return <NotFoundPage />;
  return <SideView sectionId={sectionId} sideSlug={sideSlug} />;
}

function SideView({ sectionId, sideSlug }: { sectionId: SectionId; sideSlug: string }) {
  const { pathname } = useLocation();
  const section = sectionById(sectionId);
  const { status, fixtures } = useFixtures();
  const now = new Date();
  const side =
    status === 'ready' ? sidesFor(fixturesFor(fixtures, sectionId), now).find((item) => item.slug === sideSlug) : undefined;
  const missing = status === 'ready' && (!side || side.fixturesHidden);
  useDocumentMeta(
    missing
      ? { ...NOT_FOUND, path: pathname }
      : side
        ? {
            path: pathname,
            title: documentTitle(shortTeam(side.team)),
            description: side.league || section.about,
            index: true,
          }
        : null,
    pathname,
  );
  if (missing || !side) {
    return missing ? <NotFoundPage /> : (
      <div className="wrap page">
        <p className="kicker">{section.name}</p>
        <h1>{COPY.fixtures.loading}</h1>
      </div>
    );
  }

  return (
    <div className="wrap page">
      <p className="kicker">{section.name}</p>
      <h1>{shortTeam(side.team)}</h1>
      <SideBody side={side} />
    </div>
  );
}

function SideBody({ side }: { side: SideSummary }) {
  const last = side.latest;
  const score = last ? scoreLine(last) : null;
  return (
    <>
      <dl className="facts">
        {side.league ? (
          <div>
            <dt>{COPY.team.league}</dt>
            <dd>
              {side.tableUrl ? <ExternalLink href={side.tableUrl}>{side.league}</ExternalLink> : side.league}
            </dd>
          </div>
        ) : null}
        {side.fulltimeUrl ? (
          <div>
            <dt>{COPY.team.fulltime}</dt>
            <dd>
              <ExternalLink href={side.fulltimeUrl}>{COPY.team.fulltime}</ExternalLink>
            </dd>
          </div>
        ) : null}
      </dl>
      <h2 className="block-title block-follow">{COPY.team.nextTitle}</h2>
      {side.next ? <MatchCard fixture={side.next} showSection={false} /> : <p className="empty">{COPY.team.noUpcoming}</p>}
      {last && score ? (
        <p className="lede">
          {fill(COPY.team.lastLine, {
            where: last.at === 'home' ? COPY.fixtures.home : COPY.fixtures.away,
            score,
            opponent: shortTeam(last.opponent),
          })}
        </p>
      ) : null}
    </>
  );
}
