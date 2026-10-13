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

export function App() {
  return (
    <FixturesProvider>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/teams/:sectionId" element={<TeamPage />} />
          <Route path="/fixtures" element={<FixturesPage />} />
          <Route path="/visit" element={<VisitPage />} />
          <Route path="/club" element={<ClubPage />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </FixturesProvider>
  );
}
