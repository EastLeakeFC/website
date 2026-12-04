import { Link } from 'react-router-dom';
import { COPY, sectionById, teamPath, type SectionId } from '../content/site';
import { Crest } from './Crest';

/**
 * The homepage's section cards: Bantams and Robins. The Ladies are part of the
 * Robins, so they have no card of their own; their page is reached through
 * the Robins, Seniors and Find a team. The cards are listed in copy.json.
 */
export function SectionDoors() {
  return (
    <div className="doors doors-two">
      {COPY.home.sectionCards.map((card) => {
        const section = sectionById(card.sectionId as SectionId);
        // No aria-label: the link is named by its visible words (kicker, name,
        // line), so what a screen reader or voice control hears matches the card.
        return (
          <Link key={section.id} to={teamPath(section.id)} className="door">
            <span className="door-kicker">
              {card.kicker}
            </span>
            <span className="door-mark">
              {section.crest ? (
                <Crest crest={section.crest} variant="door" />
              ) : (
                <span className="wordmark" aria-hidden="true">
                  {section.name}
                </span>
              )}
            </span>
            {section.crest ? (
              <span className="door-name">
                {section.name}
              </span>
            ) : null}
            <span className="door-line">
              {card.line}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
