import { Link, useParams } from 'react-router-dom';
import { Crest } from '../components/Crest';
import { ExternalLink } from '../components/ExternalLink';
import { TrainingGroups } from '../components/TrainingGroups';
import { useFixtures } from '../content/FixturesProvider';
import { fixturesFor, formatMatchDate, groupSidesByAge, latestResults, sectionNextFixtures, shortTeam, sidesFor, tie, type Fixture, type SideSummary } from '../content/fixtures';
import { COPY, isSectionId, sectionById, sidePath, trainingFor, type SectionId } from '../content/site';
import { ResultList } from '../components/ResultList';
import { NotFoundPage } from './NotFoundPage';

function playingDayLabel(days: readonly number[]): string {
  return days
    .map((day) => COPY.team.weekdays[day] ?? '')
    .filter(Boolean)
    .join(' · ');
}

function SideList({ sides }: { sides: readonly SideSummary[] }) {
  if (sides.length === 0) return null;
  return (
    <ul className="side-grid">
      {sides.map((side) => (
        <SideCard key={side.team} side={side} />
      ))}
    </ul>
  );
}

function SideCard({ side }: { side: SideSummary }) {
  const days = playingDayLabel(side.playingDays);
  const body = (
    <>
      {days ? <p className="playing-days">{days}</p> : null}
      <h4>{shortTeam(side.team)}</h4>
    </>
  );
  if (side.fixturesHidden) {
    return (
      <li>
        <div className="side-card">{body}</div>
      </li>
    );
  }
  return (
    <li>
      <Link className="side-card" to={sidePath(side.sectionId, side.slug)}>
        {body}
      </Link>
    </li>
  );
}

function NextList({ fixtures }: { fixtures: readonly Fixture[] }) {
  return (
    <ul className="next-list">
      {fixtures.map((fixture) => {
        const sides = tie(fixture);
        const where = fixture.at === 'home' ? COPY.fixtures.home : COPY.fixtures.away;
        return (
          <li key={fixture.id}>
            <Link to={sidePath(fixture.sectionId, fixture.slug)}>
              <span>
                {formatMatchDate(fixture.date)} · {fixture.time} · {where}
              </span>
              <span>
                {shortTeam(sides.home)} {COPY.fixtures.versus} {shortTeam(sides.away)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function TeamPage() {
  const { sectionId } = useParams();
  if (!isSectionId(sectionId)) return <NotFoundPage />;
  return <TeamView sectionId={sectionId} />;
}

function TeamView({ sectionId }: { sectionId: SectionId }) {
  const section = sectionById(sectionId);
  const { status, fixtures } = useFixtures();
  const now = new Date();
  const rows = fixturesFor(fixtures, section.id);
  const sides = status === 'ready' ? sidesFor(rows, now) : [];
  const next = sectionNextFixtures(sides);
  const latest = latestResults(rows);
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
            <ExternalLink href={section.facebook.href}>{section.facebook.label}</ExternalLink>
          </dd>
        </div>
      </dl>

      {training.length > 0 ? (
        <>
          <h2 className="block-title block-follow">{COPY.team.trainingTitle}</h2>
          <TrainingGroups groups={training} />
        </>
      ) : null}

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
                {group.teams.length > 0 ? <SideList sides={group.teams} /> : null}
              </section>
            ))}
          </div>
          {grouped.rest.length > 0 ? <SideList sides={grouped.rest} /> : null}
        </>
      ) : status === 'ready' && sides.length > 0 ? (
        <SideList sides={sides} />
      ) : status === 'ready' ? (
        <p className="empty">{COPY.team.noSides}</p>
      ) : null}

      {next.length > 0 ? (
        <>
          <h2 className="block-title block-follow">{COPY.team.nextTitle}</h2>
          <NextList fixtures={next} />
        </>
      ) : null}

      {latest.length > 0 ? (
        <>
          <h2 className="block-title block-follow">{COPY.home.latest}</h2>
          <ResultList fixtures={latest} linked />
        </>
      ) : null}
    </div>
  );
}
