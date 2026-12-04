import { ExternalLink } from '../components/ExternalLink';
import { HUNDRED_CLUB } from '../content/site';

function JoinButton() {
  return (
    <div className="fees-actions">
      <ExternalLink className="fees-link" href={HUNDRED_CLUB.joinUrl}>
        {HUNDRED_CLUB.join}
      </ExternalLink>
    </div>
  );
}

/**
 * The 100 Club, kept general: what it is and where the money goes. Prizes, draw
 * dates, entry options, terms and licensing are on Team Fee Pay, which runs the
 * draw, so nothing here goes stale when they change.
 */
export function HundredClubPage() {
  return (
    <div className="wrap page page-wide">
      <h1>{HUNDRED_CLUB.title}</h1>
      <p className="lede">{HUNDRED_CLUB.lede}</p>
      <JoinButton />
      <p className="lede">{HUNDRED_CLUB.entry}</p>

      <h2 className="block-title block-follow">{HUNDRED_CLUB.moneyTitle}</h2>
      <div className="prose">
        <p>{HUNDRED_CLUB.moneyLede}</p>
        <ul>
          {HUNDRED_CLUB.money.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p>{HUNDRED_CLUB.recording}</p>
      </div>

      <h2 className="block-title block-follow">{HUNDRED_CLUB.teamTitle}</h2>
      <div className="prose">
        <p>{HUNDRED_CLUB.teamLine}</p>
        <p>
          <strong>{HUNDRED_CLUB.thanks}</strong>
        </p>
      </div>
      <JoinButton />
      <p className="welfare-records">{HUNDRED_CLUB.note}</p>
    </div>
  );
}
