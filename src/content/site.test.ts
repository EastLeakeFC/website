import { describe, expect, it } from 'vitest';
import { COMMITTEE, DOCUMENTS, LINKS, memberEmails, PUBLIC_ORIGIN, SECTION_IDS, SECTIONS, TRAINING } from './site';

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
      expect(member.name).not.toMatch(/\d/);
      const emails = memberEmails(member);
      for (const email of emails) {
        expect(email).toMatch(new RegExp(`^[^\\s@]+@${LINKS.emailDomain.replace(/\./g, '\\.')}$`));
        expect(email).not.toMatch(/^admin@/);
        expect(email).not.toMatch(/^(info|safeguarding)@/);
        expect(email).not.toMatch(/purelymail/);
      }
    }
  });

  it('lists training groups without attaching them to a fixture', () => {
    expect(TRAINING.map((group) => group.name)).toEqual([]);
    expect(TRAINING.some((group) => /casual/i.test(group.name))).toBe(false);
    for (const group of TRAINING) {
      expect(group.line.toLowerCase()).toContain('no fixtures');
      if (group.sectionId !== null) expect(SECTION_IDS).toContain(group.sectionId);
    }
  });

  it('keeps the three section ids and nothing else', () => {
    expect(SECTION_IDS).toEqual(['bantams', 'ladies', 'robins']);
  });

  it('gives each section its age groups, including an empty list', () => {
    const ages = Object.fromEntries(SECTIONS.map((section) => [section.id, section.ages]));
    expect(ages.bantams).toEqual(['U6', 'U7', 'U8', 'U9', 'U10', 'U11', 'U12', 'U13', 'U14', 'U15']);
    expect(ages.robins).toEqual(['U16', 'U18']);
    expect(ages.ladies).toEqual([]);
    expect(SECTIONS.find((section) => section.id === 'bantams')?.trainingAges).toEqual(['U6']);
    expect(SECTIONS.find((section) => section.id === 'ladies')?.trainingAges).toEqual([]);
    expect(SECTIONS.find((section) => section.id === 'robins')?.trainingAges).toEqual([]);
  });
});
