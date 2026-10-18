import { ExternalLink } from '../components/ExternalLink';
import { ShareButton } from '../components/ShareButton';
import { COPY, DOCUMENTS, fill, GROUND, LINKS } from '../content/site';
import { Link } from 'react-router-dom';

const MATCHDAY = DOCUMENTS.find((doc) => doc.image);

export function VisitPage() {
  const sheet = MATCHDAY ? fill(COPY.share.visit, { url: MATCHDAY.href }) : '';
  return (
    <div className="wrap page">
      <div className="prose">
        <h1>{COPY.visit.title}</h1>
        <p>{COPY.visit.intro}</p>
        <address>
          {GROUND.lines.map((line) => (
            <span key={line}>
              {line}
              <br />
            </span>
          ))}
        </address>
        <p>
          <ExternalLink href={GROUND.mapsHref}>{COPY.visit.maps}</ExternalLink>
        </p>
        <p>
          {COPY.visit.contact} <Link to={LINKS.routes.contact}>{COPY.contact.link}</Link>
        </p>
      </div>
      {MATCHDAY ? (
        <figure className="doc-card visit-sheet">
          <img src={MATCHDAY.href} alt={`${MATCHDAY.title}. ${MATCHDAY.note}`} />
          <figcaption>
            <div className="share-row">
              <ShareButton text={sheet} label={COPY.share.sheet} />
              <ExternalLink href={MATCHDAY.href}>{fill(COPY.visit.openDoc, { title: MATCHDAY.title })}</ExternalLink>
            </div>
          </figcaption>
        </figure>
      ) : null}
    </div>
  );
}
