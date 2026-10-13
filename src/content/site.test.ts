import { describe, expect, it } from 'vitest';
import { COMMITTEE, DOCUMENTS, LINKS, PUBLIC_ORIGIN } from './site';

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
});
