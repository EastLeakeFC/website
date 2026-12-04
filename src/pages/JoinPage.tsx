import { Link } from 'react-router-dom';
import { ExternalLink } from '../components/ExternalLink';
import { COPY, FEES_URL, fill, LINKS, SUBS, subsByGroup } from '../content/site';

function FeesActions() {
  return (
    <div className="fees-actions">
      {FEES_URL ? (
        <ExternalLink className="fees-link" href={FEES_URL}>
          {COPY.join.continue}
        </ExternalLink>
      ) : (
        <p>{COPY.join.notConnected}</p>
      )}
      <Link className="contact-button" to={LINKS.routes.contact}>
        {COPY.contact.link}
      </Link>
    </div>
  );
}

/**
 * Fees: the intro, then every subs level as a card in a grid, grouped under
 * its heading (Youth football, Senior football), then the payment buttons.
 * Each group is a list named by its heading. With no subs listed, just the
 * buttons.
 */
export function JoinPage() {
  const groups = subsByGroup();
  return (
    <div className="wrap page">
      <h1>{COPY.join.title}</h1>
      <p className="lede">{COPY.join.intro}</p>
      {groups.length > 0 ? (
        <section className="fees-subs" aria-labelledby="subs-title">
          <h2 id="subs-title">{SUBS.season ? fill(COPY.join.subsSeason, { season: SUBS.season }) : COPY.join.subsTitle}</h2>
          <p className="fees-subs-lede">{COPY.join.subsLede}</p>
          {groups.map((group, index) => (
            <div key={group.title} className="fee-group">
              <h3 id={`fee-group-${index}`}>{group.title}</h3>
              <ul className="fee-cards" aria-labelledby={`fee-group-${index}`}>
                {group.levels.map((level) => (
                  <li key={`${level.label}-${level.period}`} className="fee-card">
                    <span className="fee-name">{level.label}</span>
                    <span className="fee-amount">
                      {level.amount} <span className="fee-period">{level.period}</span>
                    </span>
                    {level.note ? <span className="fee-note">{level.note}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ) : null}
      <FeesActions />
    </div>
  );
}
