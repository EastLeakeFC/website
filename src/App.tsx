import { Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shell';
import { FixturesProvider } from './content/FixturesProvider';
import { ClubPage } from './pages/ClubPage';
import { FixturesPage } from './pages/FixturesPage';
import { HomePage } from './pages/HomePage';
import { JoinPage } from './pages/JoinPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TeamPage } from './pages/TeamPage';
import { TeamsPage } from './pages/TeamsPage';
import { VisitPage } from './pages/VisitPage';
import { LINKS } from './content/site';

export function App() {
  return (
    <FixturesProvider>
      <Routes>
        <Route element={<Shell />}>
          <Route path={LINKS.routes.home} element={<HomePage />} />
          <Route path={LINKS.routes.teams} element={<TeamsPage />} />
          <Route path={LINKS.routes.team} element={<TeamPage />} />
          <Route path={LINKS.routes.fixtures} element={<FixturesPage />} />
          <Route path={LINKS.routes.visit} element={<VisitPage />} />
          <Route path={LINKS.routes.club} element={<ClubPage />} />
          <Route path={LINKS.routes.join} element={<JoinPage />} />
          <Route path={LINKS.routes.privacy} element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </FixturesProvider>
  );
}
