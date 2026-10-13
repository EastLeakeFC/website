import { DOCUMENTS, GROUND } from '../content/site';
import { usePageTitle } from '../usePageTitle';

const MATCHDAY = DOCUMENTS.find((doc) => doc.image);

export function VisitPage() {
  usePageTitle('Find us');
  return (
    <div className="wrap page prose">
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
      {MATCHDAY ? (
        <p>
          <a href={MATCHDAY.href} target="_blank" rel="noopener noreferrer">
            Bantams matchday sheet
          </a>
          <span className="unconfirmed"> — pitches, parking and the pavilion.</span>
        </p>
      ) : null}
    </div>
  );
}
