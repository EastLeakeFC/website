import { COPY, SECTIONS, teamPath } from '../content/site';
import { SubNav } from './SubNav';

export function SectionSwitch() {
  return (
    <SubNav
      label={COPY.club.sectionsTitle}
      items={SECTIONS.map((section) => ({ to: teamPath(section.id), label: section.name }))}
    />
  );
}
