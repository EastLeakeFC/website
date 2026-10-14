import { ExternalLink } from '../components/ExternalLink';
import { COPY, DOCUMENTS, fill, GROUND } from '../content/site';
import { usePageTitle } from '../usePageTitle';

const MATCHDAY = DOCUMENTS.find((doc) => doc.image);

export function VisitPage() {
  usePageTitle(COPY.visit.title);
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
      </div>
      {MATCHDAY ? (
        <figure className="doc-card visit-sheet">
          <img src={MATCHDAY.href} alt={`${MATCHDAY.title}. ${MATCHDAY.note}`} />
          <figcaption>
            <ExternalLink href={MATCHDAY.href}>{fill(COPY.visit.openDoc, { title: MATCHDAY.title })}</ExternalLink>
          </figcaption>
        </figure>
      ) : null}
    </div>
  );
}
