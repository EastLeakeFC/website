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
          <a href={GROUND.mapsHref} target="_blank" rel="noopener noreferrer">
            {COPY.visit.maps}
          </a>
        </p>
      </div>
      {MATCHDAY ? (
        <figure className="doc-card visit-sheet">
          <img src={MATCHDAY.href} alt={`${MATCHDAY.title}. ${MATCHDAY.note}`} />
          <figcaption>
            <a href={MATCHDAY.href} target="_blank" rel="noopener noreferrer">
              {fill(COPY.visit.openDoc, { title: MATCHDAY.title })}
            </a>
          </figcaption>
        </figure>
      ) : null}
    </div>
  );
}
