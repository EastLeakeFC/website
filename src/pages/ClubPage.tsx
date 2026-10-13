import { COMMITTEE, COPY, DOCUMENTS, fill } from '../content/site';
import { usePageTitle } from '../usePageTitle';

export function ClubPage() {
  usePageTitle(COPY.club.title);

  return (
    <div className="wrap page">
      <h1>{COPY.club.title}</h1>
      <p className="lede">{COPY.club.lede}</p>

      <h2 className="block-title block-follow">{COPY.club.documentsTitle}</h2>
      <p className="lede">{COPY.club.documentsLede}</p>
      <div className="doc-list">
        {DOCUMENTS.filter((doc) => !doc.image).map((doc) => {
          const external = doc.href.startsWith('http');
          return (
            <article key={doc.href} className="doc-card">
              <h3>{doc.title}</h3>
              <p>{doc.note}</p>
              <a href={doc.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {external ? fill(COPY.club.openDoc, { title: doc.title }) : doc.title}
              </a>
            </article>
          );
        })}
      </div>

      <h2 className="block-title block-follow">{COPY.club.committeeTitle}</h2>
      {COMMITTEE.length === 0 ? (
        <p className="lede">{COPY.club.committeeEmpty}</p>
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
