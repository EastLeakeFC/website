import { DOCUMENTS, GROUND } from '../content/site';
import { usePageTitle } from '../usePageTitle';

const MATCHDAY = DOCUMENTS.find((doc) => doc.image);

export function VisitPage() {
  usePageTitle('Find us');
  return (
    <div className="wrap page">
      <div className="prose">
        <h1>Find us</h1>
        <p>
          Costock Road is published for the Robins. The Bantams’ matchday sheet uses the same pavilion and
          pitches. A Ladies ground is not on this site yet.
        </p>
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
            Open Costock Road in Google Maps
          </a>
        </p>
      </div>
      {MATCHDAY ? (
        <figure className="doc-card visit-sheet">
          <img src={MATCHDAY.href} alt={`${MATCHDAY.title}. ${MATCHDAY.note}`} />
          <figcaption>
            <a href={MATCHDAY.href} target="_blank" rel="noopener noreferrer">
              Open {MATCHDAY.title}
            </a>
          </figcaption>
        </figure>
      ) : null}
    </div>
  );
}
