import { Link, useParams } from 'react-router-dom';
import { Crest } from '../components/Crest';
import { ExternalLink } from '../components/ExternalLink';
import { FixtureRows } from '../components/FixtureRows';
import { SideDetails } from '../components/SideDetails';
import { TrainingGroups } from '../components/TrainingGroups';
import { useFixtures } from '../content/FixturesProvider';
import { fixturesFor, groupSidesByAge, inLastDays, inNextDays, latestResults, sectionNextFixtures, sectionShowsAges, shortTeam, sidesFor, type SideSummary } from '../content/fixtures';
import { COPY, isSectionId, sectionById, sidePath, trainingFor, LINKS, type SectionId } from '../content/site';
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
  const next = sectionNextFixtures(sides).filter((fixture) => inNextDays(fixture.date, now));
  const latest = latestResults(rows).filter((fixture) => inLastDays(fixture.date, now));
  const training = trainingFor(section.id);
  const grouped = groupSidesByAge(sides, section.ages, section.trainingAges);
  const showAges = sectionShowsAges(section.ages, sides.length);
  const solo = !showAges && sides.length === 1 && sides[0] && !sides[0].fixturesHidden ? sides[0] : undefined;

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
        <div>
          <dt>{COPY.team.club}</dt>
          <dd>
            <Link to={LINKS.routes.contact}>{COPY.team.contact}</Link>
          </dd>
        </div>
      </dl>

      {training.length > 0 ? (
        <>
          <h2 className="block-title block-follow">{COPY.team.trainingTitle}</h2>
          <TrainingGroups groups={training} />
        </>
      ) : null}

      {solo ? (
        <SideDetails side={solo} />
      ) : (
        <>
          <h2 className="block-title block-follow">{COPY.team.sidesTitle}</h2>
          {showAges ? (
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
              <h2 className="block-title block-follow">{COPY.home.next}</h2>
              <FixtureRows fixtures={next} />
            </>
          ) : null}

          {latest.length > 0 ? (
            <>
              <h2 className="block-title block-follow">{COPY.home.latest}</h2>
              <FixtureRows fixtures={latest} />
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
