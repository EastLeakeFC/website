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
 *
 * On a wide screen the story is on the left and the Join card stays in view on
 * the right. On a phone the card follows the intro, and a second Join button
 * closes the story (hidden on a wide screen, where the card is always beside it).
 */
export function HundredClubPage() {
  return (
    <div className="wrap page">
      <h1>{HUNDRED_CLUB.title}</h1>
      <div className="aside-layout">
        <div className="aside-intro">
          <p className="lede">{HUNDRED_CLUB.lede}</p>
          <p className="lede">{HUNDRED_CLUB.entry}</p>
        </div>

        <aside className="aside-card" aria-labelledby="hundred-join">
          <h2 id="hundred-join">{HUNDRED_CLUB.join}</h2>
          <p>{HUNDRED_CLUB.note}</p>
          <JoinButton />
        </aside>

        <div className="aside-body prose">
          <h2>{HUNDRED_CLUB.moneyTitle}</h2>
          <p>{HUNDRED_CLUB.moneyLede}</p>
          <ul>
            {HUNDRED_CLUB.money.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p>{HUNDRED_CLUB.recording}</p>

          <h2>{HUNDRED_CLUB.teamTitle}</h2>
          <p>{HUNDRED_CLUB.teamLine}</p>
          <p>
            <strong>{HUNDRED_CLUB.thanks}</strong>
          </p>
          <div className="aside-repeat">
            <JoinButton />
          </div>
        </div>
      </div>
    </div>
  );
}
