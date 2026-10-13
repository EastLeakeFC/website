import { useParams } from 'react-router-dom';
import { Crest } from '../components/Crest';
import { MatchCard } from '../components/MatchCard';
import { TrainingGroups } from '../components/TrainingGroups';
import { useFixtures } from '../content/FixturesProvider';
import { fixturesFor, formatMatchDate, groupSidesByAge, nextPosterFixture, scoreLine, shortTeam, sidesFor, type SideSummary } from '../content/fixtures';
import { COPY, fill, isSectionId, sectionById, trainingFor, type SectionId } from '../content/site';
import { usePageTitle } from '../usePageTitle';
import { NotFoundPage } from './NotFoundPage';

function playingDayLabel(days: readonly number[]): string {
  return days
    .map((day) => COPY.team.weekdays[day] ?? '')
    .filter(Boolean)
    .join(' · ');
}

function SideCard({ side }: { side: SideSummary }) {
  const last = side.latest;
  const score = last ? scoreLine(last) : null;
  const days = playingDayLabel(side.playingDays);
  return (
    <li className="side-card">
      {days ? <p className="playing-days">{days}</p> : null}
      <h4>{shortTeam(side.team)}</h4>
      {side.fixturesHidden ? null : side.next ? (
        <p>
          {fill(COPY.team.nextLine, {
            date: formatMatchDate(side.next.date),
            time: side.next.time,
            where: side.next.at === 'home' ? COPY.fixtures.home : COPY.fixtures.away,
          })}
        </p>
      ) : (
        <p>{COPY.team.noUpcoming}</p>
      )}
      {!side.fixturesHidden && last && score ? (
        <p>
          {fill(COPY.team.lastLine, {
            where: last.at === 'home' ? COPY.fixtures.home : COPY.fixtures.away,
            score,
            opponent: shortTeam(last.opponent),
          })}
        </p>
      ) : null}
    </li>
  );
}

export function TeamPage() {
  const { sectionId } = useParams();
  if (!isSectionId(sectionId)) return <NotFoundPage />;
  return <TeamView sectionId={sectionId} />;
}

function TeamView({ sectionId }: { sectionId: SectionId }) {
  const section = sectionById(sectionId);
  usePageTitle(section.name);
  const { status, fixtures } = useFixtures();
  const now = new Date();
  const rows = fixturesFor(fixtures, section.id);
  const next = status === 'ready' ? nextPosterFixture(rows, now) : undefined;
  const sides = status === 'ready' ? sidesFor(rows, now) : [];
  const training = trainingFor(section.id);
  const grouped = groupSidesByAge(sides, section.ages, section.trainingAges);

  return (
    <div className="wrap page">
      <div className="team-hero">
        {section.crest ? (
          <Crest crest={section.crest} variant="hero" />
        ) : (
          <span className="wordmark">{section.name}</span>
        )}
      </div>
      <p className="kicker">{section.kicker}</p>
      <h1>{section.tieName}</h1>
      <p className="lede">{section.about}</p>

      <dl className="facts">
        {section.league ? (
          <div>
            <dt>{COPY.team.league}</dt>
            <dd>{section.league}</dd>
          </div>
        ) : null}
        {section.ground ? (
          <div>
            <dt>{COPY.team.ground}</dt>
            <dd>{section.ground}</dd>
          </div>
        ) : null}
        {section.email ? (
          <div>
            <dt>{COPY.team.email}</dt>
            <dd>
              <a href={`mailto:${section.email}`}>{section.email}</a>
            </dd>
          </div>
        ) : null}
        <div>
          <dt>{COPY.team.facebook}</dt>
          <dd>
            <a href={section.facebook.href} target="_blank" rel="noopener noreferrer">
              {section.facebook.label}
            </a>
          </dd>
        </div>
      </dl>

      {training.length > 0 ? (
        <>
          <h2 className="block-title block-follow">{COPY.team.trainingTitle}</h2>
          <TrainingGroups groups={training} />
        </>
      ) : null}

      <h2 className="block-title block-follow">{COPY.team.nextTitle}</h2>
      {status === 'loading' ? <p className="empty">{COPY.fixtures.loading}</p> : null}
      {status === 'ready' && next ? <MatchCard fixture={next} showSection={false} /> : null}
      {status === 'ready' && !next ? <p className="empty">{COPY.team.nothingYet}</p> : null}

      <h2 className="block-title block-follow">{COPY.team.sidesTitle}</h2>
      {section.ages.length > 0 ? (
        <>
          <div className="age-board">
            {grouped.ages.map((group) => (
              <section
                key={group.label}
                className={['age-group', group.teams.length > 0 ? 'has-teams' : '', group.trainingOnly ? 'is-training' : '']
                  .filter(Boolean)
                  .join(' ')}
              >
                <h3>{group.label}</h3>
                {group.trainingOnly ? <p className="age-note">{COPY.team.trainingOnly}</p> : null}
                {group.teams.length > 0 ? (
                  <ul className="side-grid">
                    {group.teams.map((side) => (
                      <SideCard key={side.team} side={side} />
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
          {grouped.rest.length > 0 ? (
            <ul className="side-grid">
              {grouped.rest.map((side) => (
                <SideCard key={side.team} side={side} />
              ))}
            </ul>
          ) : null}
        </>
      ) : status === 'ready' && sides.length > 0 ? (
        <ul className="side-grid">
          {sides.map((side) => (
            <SideCard key={side.team} side={side} />
          ))}
        </ul>
      ) : status === 'ready' ? (
        <p className="empty">{COPY.team.noSides}</p>
      ) : null}
    </div>
  );
}
