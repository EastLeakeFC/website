import { useEffect } from 'react';
import { matchPath, Outlet, useLocation } from 'react-router-dom';
import { isSectionId, LINKS } from '../content/site';
import { usePageMeta } from '../usePageMeta';
import { SectionSwitch } from './SectionSwitch';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function Shell() {
  const { pathname } = useLocation();
  const section = matchPath({ path: LINKS.routes.team, end: false }, pathname);
  const onSection = isSectionId(section?.params.sectionId);
  usePageMeta();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="shell">
      <SiteHeader />
      {onSection ? <SectionSwitch /> : null}
      <main id="content" className="shell-main">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}