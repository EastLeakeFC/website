import { SectionDoors } from '../components/SectionDoors';
import { COPY } from '../content/site';
import { usePageTitle } from '../usePageTitle';

export function TeamsPage() {
  usePageTitle(COPY.teams.title);
  return (
    <div className="wrap page">
      <h1>{COPY.teams.title}</h1>
      <p className="lede">{COPY.teams.lede}</p>
      <SectionDoors />
    </div>
  );
}
