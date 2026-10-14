import { NavLink } from 'react-router-dom';
import { COPY, SECTIONS, teamPath } from '../content/site';

export function SectionSwitch() {
  return (
    <div className="section-bar">
      <nav className="wrap section-switch" aria-label={COPY.club.sectionsTitle}>
        {SECTIONS.map((section) => (
          <NavLink
            key={section.id}
            to={teamPath(section.id)}
            className={({ isActive }) => (isActive ? 'section-switch-link active' : 'section-switch-link')}
          >
            {section.name}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}