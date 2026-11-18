import { useEffect, useState } from 'react';
import { matchPath, Outlet, useLocation } from 'react-router-dom';
import { useFixtures } from '../content/FixturesProvider';
import { COPY, isSectionId, LINKS } from '../content/site';
import { usePageMeta } from '../usePageMeta';
import { Loader } from './Loader';
import { PageBoundary } from './PageBoundary';
import { SectionSwitch } from './SectionSwitch';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { SubNav } from './SubNav';

export function Shell() {
  const { pathname } = useLocation();
  const { status } = useFixtures();
  const section = matchPath({ path: LINKS.routes.team, end: false }, pathname);
  const onSection = isSectionId(section?.params.sectionId);
  const onClub = matchPath({ path: LINKS.routes.club, end: false }, pathname) !== null;
  const loading = status === 'loading';
  const [fault, setFault] = useState(false);
  usePageMeta(fault);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="shell">
      <SiteHeader />
      {!loading && onSection && !fault ? <SectionSwitch /> : null}
      {!loading && onClub && !fault ? <SubNav label={COPY.club.subNav} items={LINKS.clubNav} /> : null}
      <main id="content" className={loading ? 'shell-main is-loading' : 'shell-main'}>
        <PageBoundary resetKey={pathname} onFault={setFault}>
          {loading ? <Loader /> : <Outlet />}
        </PageBoundary>
      </main>
      {loading ? null : <SiteFooter />}
    </div>
  );
}
