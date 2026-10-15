import { useEffect } from 'react';
import { matchPath, Outlet, useLocation } from 'react-router-dom';
import { useFixtures } from '../content/FixturesProvider';
import { isSectionId, LINKS } from '../content/site';
import { usePageMeta } from '../usePageMeta';
import { Loader } from './Loader';
import { SectionSwitch } from './SectionSwitch';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function Shell() {
  const { pathname } = useLocation();
  const { status } = useFixtures();
  const section = matchPath({ path: LINKS.routes.team, end: false }, pathname);
  const onSection = isSectionId(section?.params.sectionId);
  const loading = status === 'loading';
  usePageMeta();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="shell">
      <SiteHeader />
      {!loading && onSection ? <SectionSwitch /> : null}
      <main id="content" className={loading ? 'shell-main is-loading' : 'shell-main'}>
        {loading ? <Loader /> : <Outlet />}
      </main>
      {loading ? null : <SiteFooter />}
    </div>
  );
}
