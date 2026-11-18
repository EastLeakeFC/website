import { Link } from 'react-router-dom';
import { ExternalLink } from '../components/ExternalLink';
import { COPY, DOCUMENTS, fill } from '../content/site';

export function DocumentsPage() {
  return (
    <div className="wrap page">
      <h1>{COPY.club.documentsTitle}</h1>
      <p className="lede">{COPY.club.documentsLede}</p>
      <div className="doc-list">
        {DOCUMENTS.map((doc) => {
          const external = doc.href.startsWith('http');
          return (
            <article key={doc.href} className="doc-card">
              <h2>{doc.title}</h2>
              <p>{doc.note}</p>
              {external ? (
                <ExternalLink href={doc.href}>{fill(COPY.club.openDoc, { title: doc.title })}</ExternalLink>
              ) : (
                <Link to={doc.href}>{doc.title}</Link>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
