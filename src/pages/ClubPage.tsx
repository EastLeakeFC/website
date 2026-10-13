import { COMMITTEE, DOCUMENTS } from '../content/site';
import { usePageTitle } from '../usePageTitle';

export function ClubPage() {
  usePageTitle('The club');

  return (
    <div className="wrap page">
      <h1>The club</h1>
      <p className="lede">Public documents, and the people who run East Leake FC.</p>

      <h2 className="block-title block-follow">Documents</h2>
      <p className="lede">Files the club has published. This site links them. It does not store a second copy.</p>
      <div className="doc-list">
        {DOCUMENTS.map((doc) => {
          const external = doc.href.startsWith('http');
          return (
            <article key={doc.href} className="doc-card">
              {doc.image ? (
                <img src={doc.href} alt={`${doc.title}. ${doc.note}`} />
              ) : null}
              <h3>{doc.title}</h3>
              <p>{doc.note}</p>
              <a href={doc.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {external ? `Open ${doc.title}` : doc.title}
              </a>
            </article>
          );
        })}
      </div>

      <h2 className="block-title block-follow">Committee</h2>
      {COMMITTEE.length === 0 ? (
        <p className="lede">
          Club officers use @eastleakefc.co.uk addresses. The names are not published on this page yet.
        </p>
      ) : (
        <ul className="committee">
          {COMMITTEE.map((member) => (
            <li key={member.email}>
              <span className="committee-role">{member.role}</span>
              <span className="committee-name">{member.name}</span>
              <a href={`mailto:${member.email}`}>{member.email}</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
