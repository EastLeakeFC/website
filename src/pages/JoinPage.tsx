import { Link } from 'react-router-dom';
import { ExternalLink } from '../components/ExternalLink';
import { COPY, FEES_URL, LINKS, SECTIONS } from '../content/site';

export function JoinPage() {
  return (
    <div className="wrap page prose">
      <h1>{COPY.join.title}</h1>
      <p>{COPY.join.intro}</p>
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
