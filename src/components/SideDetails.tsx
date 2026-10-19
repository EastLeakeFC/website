import { ExternalLink } from './ExternalLink';
import { FixtureRows } from './FixtureRows';
import { ShareButton } from './ShareButton';
import { fixtureShareText, latestResults, type SideSummary } from '../content/fixtures';
import { COPY } from '../content/site';

/** League, Full-Time and this side's own next match and latest score. */
export function SideDetails({ side }: { side: SideSummary }) {
  const latest = latestResults(side.latest ? [side.latest] : []);
  const share = side.sectionId === 'bantams' && side.next?.opponent ? fixtureShareText(side.next) : '';
  return (
    <>
      <dl className="facts">
        {side.league ? (
          <div>
            <dt>{COPY.team.league}</dt>
            <dd>{side.tableUrl ? <ExternalLink href={side.tableUrl}>{side.league}</ExternalLink> : side.league}</dd>
          </div>
        ) : null}
        {side.fulltimeUrl ? (
          <div>
            <dt>{COPY.team.fulltime}</dt>
            <dd>
              <ExternalLink href={side.fulltimeUrl}>{COPY.team.fulltime}</ExternalLink>
            </dd>
          </div>
        ) : null}
      </dl>
      {side.calendar ? (
        <div className="calendar-row">
          <ExternalLink href={side.calendar.ics}>{COPY.team.calendarIcs}</ExternalLink>
          <ExternalLink href={side.calendar.google}>{COPY.team.calendarGoogle}</ExternalLink>
        </div>
      ) : null}
      <div className="section-head block-follow">
        <h2 className="block-title">{COPY.team.nextTitle}</h2>
        {share ? <ShareButton text={share} label={COPY.share.fixture} /> : null}
      </div>
      {side.next ? <FixtureRows fixtures={[side.next]} linkFixtures /> : <p className="empty">{COPY.team.noUpcoming}</p>}
      {latest.length > 0 ? (
        <>
          <h2 className="block-title block-follow">{COPY.team.latestTitle}</h2>
          <FixtureRows fixtures={latest} linkFixtures />
        </>
      ) : null}
    </>
  );
}
