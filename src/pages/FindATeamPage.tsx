import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useFixtures } from '../content/FixturesProvider';
import { ageGroup, fixturesFor, shortTeam, sidesFor } from '../content/fixtures';
import { COPY, FIND_A_TEAM, fill, LINKS, sectionById, SECTION_IDS, sidePath, STAGE_LIST, teamPath, TRAINING } from '../content/site';
import { TrainingGroups } from '../components/TrainingGroups';
import { buildPathway, finderAges, stageForAge, stageSections, tagTeam, type Team, type Who } from '../content/teams';

const AGES = finderAges();

/** The id of a stage in the pathway, e.g. `stage-inters`. */
function stageAnchor(id: string): string {
  return `stage-${id}`;
}

function isWho(value: string | null): value is Who {
  return value === 'girl' || value === 'boy';
}

function TeamChip({ team }: { team: Team }) {
  const label = shortTeam(team.name);
  if (team.side.fixturesHidden) return <span className="team-chip team-chip-name">{label}</span>;
  return (
    <Link className="team-chip" to={sidePath(team.side.sectionId, team.side.slug)}>
      {label}
    </Link>
  );
}

/**
 * Find a team: choose who's playing and their age group this season, and the
 * pathway below follows. It starts at the stage they're in now (that age's
 * teams), then every stage above it, each listing the teams they could play
 * in. `?who=girl|boy` and `?age=U10` preselect it, so shared links and the
 * homepage land on an answer; `?stage=` on its own highlights that stage.
 */
export function FindATeamPage() {
  const [params, setParams] = useSearchParams();
  const { status, fixtures } = useFixtures();
  const whoParam = params.get('who');
  const who = isWho(whoParam) ? whoParam : null;
  const ageParam = params.get('age');
  const age = AGES.find((item) => item.toLowerCase() === ageParam?.toLowerCase()) ?? '';
  const teamsParam = params.get('teams');
  // Off until an age is chosen, then on; either way the switch can override it.
  const showTeams = teamsParam === 'on' ? true : teamsParam === 'off' ? false : Boolean(age);
  const stageParam = params.get('stage');
  const highlighted = !age ? (STAGE_LIST.find((stage) => stage.id === stageParam)?.id ?? null) : null;

  const teams = useMemo(() => {
    if (status !== 'ready') return [];
    const now = new Date();
    return SECTION_IDS.flatMap((id) => sidesFor(fixturesFor(fixtures, id), now)).map(tagTeam);
  }, [status, fixtures]);

  useEffect(() => {
    // `?stage=` on its own scrolls to that stage. Wait a frame: the shell
    // scrolls a new page to the top after this effect has run.
    if (!highlighted) return;
    const frame = requestAnimationFrame(() => {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      document.getElementById(stageAnchor(highlighted))?.scrollIntoView?.({
        block: 'start',
        behavior: reduce ? 'auto' : 'smooth',
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [highlighted]);

  function update(key: 'who' | 'age' | 'teams', value: string) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(key, value);
        else next.delete(key);
        // A new age group sets the teams switch afresh: on with an age, off without.
        if (key === 'age') next.delete('teams');
        return next;
      },
      { replace: true },
    );
  }

  const pathway = buildPathway(teams, age, who, showTeams);
  const startName = age ? stageForAge(ageGroup(age)).name : '';
  const whoWord = who ? FIND_A_TEAM.whoWords[who] : '';
  const summary =
    age && who
      ? fill(FIND_A_TEAM.summaryBoth, { who: whoWord, age, stage: startName })
      : age
        ? fill(FIND_A_TEAM.summaryAge, { age, stage: startName })
        : who
          ? fill(FIND_A_TEAM.summaryWho, { who: whoWord })
          : FIND_A_TEAM.summaryAll;

  return (
    <div className="wrap page find-team">
      <h1>{FIND_A_TEAM.title}</h1>
      <p className="lede">{FIND_A_TEAM.lede}</p>

      <section className="finder" aria-labelledby="finder-title">
        <h2 id="finder-title" className="finder-title">
          {FIND_A_TEAM.finderTitle}
        </h2>
        <div className="finder-controls">
          <div className="finder-who" role="group" aria-label={FIND_A_TEAM.who.label}>
            {(['girl', 'boy'] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={who === option}
                onClick={() => update('who', who === option ? '' : option)}
              >
                {FIND_A_TEAM.who[option]}
              </button>
            ))}
          </div>
          <label className="finder-age">
            <span>{FIND_A_TEAM.ageLabel}</span>
            <select value={age} onChange={(event) => update('age', event.target.value)}>
              <option value="">{FIND_A_TEAM.agePlaceholder}</option>
              {AGES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="finder-switch">
            <input
              type="checkbox"
              role="switch"
              checked={showTeams}
              onChange={(event) => update('teams', event.target.checked ? 'on' : 'off')}
            />
            <span>{FIND_A_TEAM.showTeams}</span>
          </label>
        </div>
      </section>

      <section id="pathway" className="pathway-section" aria-labelledby="pathway-title">
        <h2 id="pathway-title" className="block-title">
          {FIND_A_TEAM.pathwayTitle}
        </h2>
        {/* Only the one-line summary is announced; the stages below follow it. */}
        <p className="lede" aria-live="polite">
          {summary}
        </p>
        <ol className="pathway-steps">
          {pathway.stages.map(({ stage, current, listsTeams, groups }, index) => {
            const active = current || stage.id === highlighted;
            return (
              <li
                key={stage.id}
                id={stageAnchor(stage.id)}
                className={active ? 'pathway-step pathway-step-active' : 'pathway-step'}
                aria-current={current ? 'step' : undefined}
              >
                <div className="pathway-step-head">
                  <span className="pathway-label">
                    {fill(FIND_A_TEAM.stepLabel, { n: String(index + 1) })} · {stage.ages} ·{' '}
                    {stage.sectionIds.map((id) => sectionById(id).name).join(' & ')}
                  </span>
                  {current ? <span className="pathway-here">{FIND_A_TEAM.youAreHere}</span> : null}
                </div>
                <h3>{stage.name}</h3>
                <p className="pathway-focus">
                  {stage.focus} {stage.playing}
                </p>
                {status !== 'ready' ? (
                  <p className="empty">{FIND_A_TEAM.loading}</p>
                ) : !listsTeams ? (
                  groups.length === 0 ? null : (
                    <ul className="stage-card-formats" aria-label={FIND_A_TEAM.formatsLabel}>
                      {groups.map((group) => (
                        <li key={group.format}>{group.label}</li>
                      ))}
                    </ul>
                  )
                ) : (
                  groups.map((group) => (
                    <div key={group.format} className="pathway-group">
                      <h4>{current && stage.minAge !== null ? `${group.label} · ${age}` : group.label}</h4>
                      {group.teams.length > 0 ? (
                        <ul className="team-chips">
                          {group.teams.map((team) => (
                            <li key={team.name}>
                              <TeamChip team={team} />
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {group.hint ? <p className="finder-hint">{group.hint}</p> : null}
                    </div>
                  ))
                )}
                <p className="pathway-crests">
                  {stageSections(stage, who).map((id) => {
                    const section = sectionById(id);
                    const label = fill(FIND_A_TEAM.sectionLink, { name: section.name });
                    // Each section's crest is the link to its page; the name is its label.
                    return (
                      <Link key={id} to={teamPath(id)} aria-label={label} title={label}>
                        {section.crest ? <img src={section.crest.src} alt="" /> : section.name}
                      </Link>
                    );
                  })}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      {TRAINING.length > 0 ? (
        <section aria-labelledby="training-title">
          <h2 id="training-title" className="block-title block-follow">
            {COPY.teams.trainingTitle}
          </h2>
          <p className="lede">{COPY.teams.trainingLede}</p>
          <TrainingGroups groups={TRAINING} />
        </section>
      ) : null}

      <p className="lede">{FIND_A_TEAM.equal}</p>
      <p className="pathway-links">
        <Link to={LINKS.routes.contact}>{COPY.club.contact}</Link>
      </p>
    </div>
  );
}
