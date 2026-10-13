import { describe, expect, it } from 'vitest';
import { COMMITTEE, DOCUMENTS, LINKS, PUBLIC_ORIGIN, SECTION_IDS, TRAINING } from './site';

describe('club content', () => {
  it('only links documents that are on the public host or this site', () => {
    expect(DOCUMENTS.length).toBeGreaterThan(0);
    for (const doc of DOCUMENTS) {
      const allowed = doc.href.startsWith(`${PUBLIC_ORIGIN}/`) || doc.href.startsWith('/');
      expect(allowed, doc.href).toBe(true);
    }
  });

  it('only publishes committee mail on the club domain', () => {
    for (const member of COMMITTEE) {
      expect(member.name.trim().length).toBeGreaterThan(1);
      expect(member.role.trim().length).toBeGreaterThan(1);
      expect(member.email).toMatch(new RegExp(`^[^\\s@]+@${LINKS.emailDomain.replace(/\./g, '\\.')}$`));
    }
  });

  it('lists training groups without attaching them to a fixture', () => {
    expect(TRAINING.map((group) => group.name)).toEqual(['U6s', 'Casual football']);
    for (const group of TRAINING) {
      expect(group.line.toLowerCase()).toContain('no fixtures');
      if (group.sectionId !== null) expect(SECTION_IDS).toContain(group.sectionId);
    }
  });
});
