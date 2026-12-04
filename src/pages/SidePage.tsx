import { Navigate, useLocation, useParams } from 'react-router-dom';
import { SideDetails } from '../components/SideDetails';
import { useFixtures } from '../content/FixturesProvider';
import { fixturesFor, sectionShowsAges, shortTeam, sidesFor } from '../content/fixtures';
import { documentTitle, NOT_FOUND } from '../content/meta';
import { isSectionId, sectionById, teamPath, type SectionId } from '../content/site';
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
  const sides = status === 'ready' ? sidesFor(fixturesFor(fixtures, sectionId), now) : [];
  const side = sides.find((item) => item.slug === sideSlug);
  const onlySide = status === 'ready' && !sectionShowsAges(section.ages, sides.length) && sides.length === 1;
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
  // With the feed down there is no side to show: the section page still works.
  if (status === 'down') return <Navigate to={teamPath(sectionId)} replace />;
  if (onlySide && side && !side.fixturesHidden) return <Navigate to={teamPath(sectionId)} replace />;
  if (missing) return <NotFoundPage />;
  if (!side) return null;

  return (
    <div className="wrap page">
      <p className="kicker">{section.name}</p>
      <h1>{shortTeam(side.team)}</h1>
      <SideDetails side={side} />
    </div>
  );
}
