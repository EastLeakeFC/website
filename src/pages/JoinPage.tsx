import { Link } from 'react-router-dom';
import { ExternalLink } from '../components/ExternalLink';
import { COPY, FEES_URL, fill, LINKS, SUBS, subsByGroup } from '../content/site';

export function JoinPage() {
  return (
    <div className="wrap page page-wide">
      <h1>{COPY.join.title}</h1>
      <p className="lede">{COPY.join.intro}</p>
      <SubsTable />
      <div className="prose subs-block">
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
      </div>
    </div>
  );
}

function SubsTable() {
  const groups = subsByGroup();
  if (groups.length === 0) return null;
  return (
    <section className="prose" aria-labelledby="subs-title">
      <h2 id="subs-title">{SUBS.season ? fill(COPY.join.subsSeason, { season: SUBS.season }) : COPY.join.subsTitle}</h2>
      <p>{COPY.join.subsLede}</p>
      <div className="subs-block">
        {groups.map((group) => (
          <table key={group.title} className="subs-table">
            <caption>{group.title}</caption>
            <tbody>
              {group.levels.map((level) => (
                <tr key={`${level.label}-${level.period}`}>
                  <th scope="row">
                    {level.label}
                    {level.note ? <span className="subs-note">{level.note}</span> : null}
                  </th>
                  <td>
                    {level.amount} <span className="subs-period">{level.period}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
    </section>
  );
}
