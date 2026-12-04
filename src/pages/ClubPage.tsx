import { Link } from 'react-router-dom';
import { ExternalLink } from '../components/ExternalLink';
import { COPY, LINKS, TRAINING_APP_URL } from '../content/site';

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
        {TRAINING_APP_URL && (
          <li>
            <ExternalLink className="club-section club-section-external" href={TRAINING_APP_URL}>
              <span className="committee-name">{COPY.club.coachesCard.title}</span>
              <span className="club-section-line">{COPY.club.coachesCard.line}</span>
            </ExternalLink>
          </li>
        )}
      </ul>
    </div>
  );
}
