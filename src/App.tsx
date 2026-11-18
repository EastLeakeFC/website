import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Shell } from './components/Shell';
import { FixturesProvider } from './content/FixturesProvider';
import { ClubPage } from './pages/ClubPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { JoinPage } from './pages/JoinPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { FindATeamPage } from './pages/FindATeamPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TeamPage } from './pages/TeamPage';
import { SidePage } from './pages/SidePage';
import { VisitPage } from './pages/VisitPage';
import { WelfarePage } from './pages/WelfarePage';
import { LINKS } from './content/site';

export function App() {
  return (
    <FixturesProvider>
      <Routes>
        <Route element={<Shell />}>
          <Route path={LINKS.routes.home} element={<HomePage />} />
          <Route path={LINKS.routes.teams} element={<Navigate to={LINKS.routes.home} replace />} />
          <Route path={LINKS.routes.side} element={<SidePage />} />
          <Route path={LINKS.routes.team} element={<TeamPage />} />
          <Route path={LINKS.routes.visit} element={<VisitPage />} />
          <Route path={LINKS.routes.club} element={<ClubPage />} />
          <Route path={LINKS.routes.join} element={<JoinPage />} />
          <Route path={LINKS.routes.contact} element={<ContactPage />} />
          <Route path={LINKS.routes.privacy} element={<PrivacyPage />} />
          <Route path={LINKS.routes.welfare} element={<WelfarePage />} />
          <Route path={LINKS.routes.findTeam} element={<FindATeamPage />} />
          <Route path={LINKS.routes.pathways} element={<PathwaysRedirect />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </FixturesProvider>
  );
}

/** The old pathways page is part of Find a team now. Keep the query, so `?theme=` survives. */
function PathwaysRedirect() {
  const { search } = useLocation();
  return <Navigate to={{ pathname: LINKS.routes.findTeam, search }} replace />;
}
