import { Link } from 'react-router-dom';
import { ExternalLink } from '../components/ExternalLink';
import { COPY, FEES_URL, fill, LINKS, SECTIONS, SUBS, subsBySection } from '../content/site';

export function JoinPage() {
  return (
    <div className="wrap page prose">
      <h1>{COPY.join.title}</h1>
      <p>{COPY.join.intro}</p>
      <SubsTable />
      {FEES_URL ? (
        <p>
          <ExternalLink className="fees-link" href={FEES_URL}>
            {COPY.join.continue}
          </ExternalLink>
        </p>
      ) : (
        <p>{COPY.join.notConnected}</p>
      )}
      <h2>{COPY.join.reach}</h2>
      <p>
        {COPY.join.question} <Link to={LINKS.routes.contact}>{COPY.contact.link}</Link>
      </p>
      {FEES_URL ? null : <p>{COPY.join.until}</p>}
      <div className="link-row">
        {SECTIONS.map((section) => (
          <ExternalLink key={section.id} href={section.facebook.href}>
            {section.facebook.label}
          </ExternalLink>
        ))}
      </div>
    </div>
  );
}

function SubsTable() {
  const groups = subsBySection();
  if (groups.length === 0) return null;
  return (
    <section aria-labelledby="subs-title">
      <h2 id="subs-title">{SUBS.season ? fill(COPY.join.subsSeason, { season: SUBS.season }) : COPY.join.subsTitle}</h2>
      <p>{COPY.join.subsLede}</p>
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
    </section>
  );
}
