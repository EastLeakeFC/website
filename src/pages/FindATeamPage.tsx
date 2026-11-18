import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useFixtures } from '../content/FixturesProvider';
import { fixturesFor, shortTeam, sidesFor } from '../content/fixtures';
import {
  COPY,
  FIND_A_TEAM,
  fill,
  LINKS,
  sectionById,
  SECTION_IDS,
  sidePath,
  STAGE_LIST,
  stageById,
  teamPath,
  type SectionId,
} from '../content/site';
import { findTeams, finderAges, tagTeam, type Team, type Who } from '../content/teams';

const AGES = finderAges();

/** Consecutive stages run by the same section share one bracket. */
function sectionSpans(): { sectionId: SectionId; span: number }[] {
  const spans: { sectionId: SectionId; span: number }[] = [];
  for (const stage of STAGE_LIST) {
    const last = spans.at(-1);
    if (last && last.sectionId === stage.sectionId) last.span += 1;
    else spans.push({ sectionId: stage.sectionId, span: 1 });
  }
  return spans;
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
 * Find a team: a finder (who's playing, and their age group this season) that
 * names the stage, the section and the teams that fit, then the three stages
 * and how players move up. `?who=girl|boy`, `?age=U10` and `?stage=juniors`
 * preselect it, so the homepage and shared links can land on an answer.
 */
export function FindATeamPage() {
  const [params, setParams] = useSearchParams();
  const { status, fixtures } = useFixtures();
  const whoParam = params.get('who');
  const who = isWho(whoParam) ? whoParam : null;
  const ageParam = params.get('age');
  const age = AGES.find((item) => item.toLowerCase() === ageParam?.toLowerCase()) ?? '';
  const stageParam = params.get('stage');
  const highlighted = STAGE_LIST.find((stage) => stage.id === stageParam)?.id ?? null;
  const stagesRef = useRef<HTMLElement>(null);

  const teams = useMemo(() => {
    if (status !== 'ready') return [];
    const now = new Date();
    return SECTION_IDS.flatMap((id) => sidesFor(fixturesFor(fixtures, id), now)).map(tagTeam);
  }, [status, fixtures]);

  useEffect(() => {
    // `?stage=` on its own points at that stage's card.
    if (highlighted && !age) stagesRef.current?.scrollIntoView?.({ block: 'start' });
  }, [highlighted, age]);

  function update(key: 'who' | 'age', value: string) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }

  const result = age ? findTeams(teams, age, who) : null;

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
        </div>

        <div className="finder-result" aria-live="polite">
          {!result ? (
            <p className="empty">{FIND_A_TEAM.prompt}</p>
          ) : (
            <>
              <p className="finder-stage">
                <strong>{result.stage.name}</strong> · {sectionById(result.stage.sectionId).name}
              </p>
              {status !== 'ready' ? (
                <p className="empty">{FIND_A_TEAM.loading}</p>
              ) : (
                result.groups.map((group) => (
                  <div key={group.format} className="finder-group">
                    <h3>{group.label}</h3>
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
              <div className="finder-next">
                <p>
                  <strong>{FIND_A_TEAM.nextLabel}</strong> {result.next}
                </p>
                <Link to={teamPath(result.allTeamsSection)}>
                  {fill(FIND_A_TEAM.allTeams, { section: sectionById(result.allTeamsSection).name })}
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <section id="stages" ref={stagesRef} className="stage-cards-section" aria-labelledby="stages-title">
        <div className="stage-cards-head">
          <h2 id="stages-title" className="block-title">
            {FIND_A_TEAM.stagesTitle}
          </h2>
          <a href="#how-players-move-up">{FIND_A_TEAM.moveUpLink}</a>
        </div>
        {/* Section brackets over the cards: Bantams over Juniors, Robins over Inters and Seniors. */}
        <div className="stage-brackets">
          {sectionSpans().map(({ sectionId, span }) => (
            <Link
              key={sectionId}
              to={teamPath(sectionId)}
              className={`stage-bracket stage-bracket-${sectionId} stage-bracket-span-${span}`}
            >
              <span>{sectionById(sectionId).name}</span>
              <span className="stage-bracket-link">{fill(FIND_A_TEAM.sectionLink, { name: sectionById(sectionId).name })} →</span>
            </Link>
          ))}
        </div>
        <ul className="stage-cards">
          {STAGE_LIST.map((stage) => (
            <li key={stage.id}>
              <Link
                to={teamPath(stage.sectionId)}
                className={stage.id === highlighted ? 'stage-card stage-card-active' : 'stage-card'}
                aria-current={stage.id === highlighted ? 'true' : undefined}
              >
                <span className="stage-card-kicker">
                  {sectionById(stage.sectionId).name} · {stage.ages}
                </span>
                <span className="stage-card-name">{stage.name}</span>
                <span className="stage-card-focus">{stage.focus}</span>
                <span className="stage-card-formats">
                  {stage.formats.map((format) => (
                    <span key={format}>{format}</span>
                  ))}
                </span>
                <span className="stage-card-cta">{fill(FIND_A_TEAM.stageCta, { name: stage.name })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="how-players-move-up" aria-labelledby="move-up-title">
        <h2 id="move-up-title" className="block-title">
          {FIND_A_TEAM.moveUpTitle}
        </h2>
        <p className="lede">{FIND_A_TEAM.moveUpLede}</p>
        <div className="pathways">
          {FIND_A_TEAM.tracks.map((track) => (
            <section key={track.id} className="pathway" aria-labelledby={`pathway-${track.id}`}>
              <h3 id={`pathway-${track.id}`} className="pathway-track">
                {track.name}
              </h3>
              <ol className="pathway-steps">
                {track.steps.map((step, index) => {
                  const stage = stageById(step.stage);
                  return (
                    <li key={step.stage} className="pathway-step">
                      <span className="pathway-label">
                        {fill(FIND_A_TEAM.stepLabel, { n: String(index + 1) })} · {stage.ages}
                      </span>
                      <h4>{stage.name}</h4>
                      <p>{step.line}</p>
                      <p className="pathway-focus">{stage.focus}</p>
                      <p className="pathway-links">
                        {step.sectionIds.map((id) => (
                          <Link key={id} to={teamPath(id)}>
                            {fill(FIND_A_TEAM.sectionLink, { name: sectionById(id).name })}
                          </Link>
                        ))}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
        <p className="lede">{FIND_A_TEAM.equal}</p>
        <p className="pathway-links">
          <Link to={LINKS.routes.contact}>{COPY.club.contact}</Link>
        </p>
      </section>
    </div>
  );
}
