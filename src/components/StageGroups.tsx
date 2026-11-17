import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFixtures } from '../content/FixturesProvider';
import { fixturesFor, shortTeam, sidesFor, type SideSummary } from '../content/fixtures';
import { fill, sectionById, sidePath, SECTION_IDS, teamPath } from '../content/site';
import { STAGES_COPY, stageGroups, type StageGroup } from '../content/stages';

function SideChip({ side }: { side: SideSummary }) {
  if (side.fixturesHidden) return <span className="stage-side stage-side-name">{shortTeam(side.team)}</span>;
  return (
    <Link className="stage-side" to={sidePath(side.sectionId, side.slug)}>
      {shortTeam(side.team)}
    </Link>
  );
}

/** Every side on the card, grouped the way the club talks about them. Each group opens on a click. */
export function StageGroups() {
  const { status, fixtures } = useFixtures();
  const now = new Date();
  const sides = status === 'ready' ? SECTION_IDS.flatMap((id) => sidesFor(fixturesFor(fixtures, id), now)) : [];
  const groups = stageGroups(sides);

  return (
    <section className="wrap stages-section" aria-labelledby="stages-title">
      <h2 id="stages-title" className="block-title">
        {STAGES_COPY.title}
      </h2>
      <p className="lede">{STAGES_COPY.lede}</p>
      <div className="stages">
        {groups.map((group) => (
          <StagePanel key={group.id} group={group} ready={status === 'ready'} />
        ))}
      </div>
    </section>
  );
}

/** The teams are only put on the page once the stage is opened. */
function StagePanel({ group, ready }: { group: StageGroup; ready: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className={group.highlight ? 'stage stage-highlight' : 'stage'}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <span className="stage-name">{group.name}</span>
        <span className="stage-line">{group.line}</span>
      </summary>
      {open ? (
        <>
          {group.sides.length > 0 ? (
            <ul className="stage-sides">
              {group.sides.map((side) => (
                <li key={side.team}>
                  <SideChip side={side} />
                </li>
              ))}
            </ul>
          ) : ready ? (
            <p className="empty">{STAGES_COPY.empty}</p>
          ) : null}
          <p className="stage-sections">
            {group.sectionIds.map((id) => (
              <Link key={id} to={teamPath(id)}>
                {fill(STAGES_COPY.sectionLink, { name: sectionById(id).name })}
              </Link>
            ))}
          </p>
        </>
      ) : null}
    </details>
  );
}
