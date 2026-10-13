import { SectionDoors } from '../components/SectionDoors';
import { usePageTitle } from '../usePageTitle';

export function TeamsPage() {
  usePageTitle('Teams');
  return (
    <div className="wrap page">
      <h1>Teams</h1>
      <p className="lede">
        Three sections, one club. Squad lists are not published here — coaches and parents use Team Fee
        Pay for that.
      </p>
      <SectionDoors />
    </div>
  );
}
