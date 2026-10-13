import { GROUND } from '../content/site';
import { usePageTitle } from '../usePageTitle';

export function VisitPage() {
  usePageTitle('Find us');
  return (
    <div className="wrap page prose">
      <h1>Find us</h1>
      <p>Costock Road is the ground published for the Robins. Check the section before travelling to a Bantams or Ladies game.</p>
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
      <p className="unconfirmed">Parking, changing rooms and a matchday routine are not written up yet.</p>
    </div>
  );
}
