import { Link } from 'react-router-dom';
import { COPY, LINKS } from '../content/site';

type ClubRoute = keyof typeof LINKS.routes;

/** The club overview: one card for each page under /club. */
export function ClubPage() {
  return (
    <div className="wrap page">
      <h1>{COPY.club.title}</h1>
      <p className="lede">{COPY.club.lede}</p>

      <ul className="club-sections club-cards">
        {COPY.club.cards.map((card) => (
          <li key={card.to}>
            <Link className="club-section" to={LINKS.routes[card.to as ClubRoute]}>
              <span className="committee-name">{card.title}</span>
              <span className="club-section-line">{card.line}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
