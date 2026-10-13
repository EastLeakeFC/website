import { SectionDoors } from '../components/SectionDoors';
import { TrainingGroups } from '../components/TrainingGroups';
import { COPY, TRAINING } from '../content/site';
import { usePageTitle } from '../usePageTitle';

export function TeamsPage() {
  usePageTitle(COPY.teams.title);
  return (
    <div className="wrap page">
      <h1>{COPY.teams.title}</h1>
      <p className="lede">{COPY.teams.lede}</p>
      <SectionDoors />
      {TRAINING.length > 0 ? (
        <>
          <h2 className="block-title block-follow">{COPY.teams.trainingTitle}</h2>
          <p className="lede">{COPY.teams.trainingLede}</p>
          <TrainingGroups groups={TRAINING} />
        </>
      ) : null}
    </div>
  );
}
