import { Link } from 'react-router-dom';
import { SECTIONS, teamPath } from '../content/site';
import { Crest } from './Crest';

export function SectionDoors() {
  return (
    <div className="doors">
      {SECTIONS.map((section) => (
        <Link key={section.id} to={teamPath(section.id)} className="door" aria-label={section.name}>
          <span className="door-kicker">{section.kicker}</span>
          <span className="door-mark">
            {section.crest ? (
              <Crest crest={section.crest} variant="door" />
            ) : (
              <span className="wordmark" aria-hidden="true">
                {section.name}
              </span>
            )}
          </span>
          {section.crest ? <span className="door-name">{section.name}</span> : null}
          <span className="door-line">{section.line}</span>
        </Link>
      ))}
    </div>
  );
}
