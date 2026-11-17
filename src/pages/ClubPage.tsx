import { Link } from 'react-router-dom';
import { ExternalLink, FeesLink, ShopLink, WhatsAppLink } from '../components/ExternalLink';
import { TrainingGroups } from '../components/TrainingGroups';
import { COMMITTEE, COPY, DOCUMENTS, fill, LINKS, memberEmails, SECTIONS, teamPath, TRAINING } from '../content/site';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function ClubPage() {
  return (
    <div className="wrap page">
      <h1>{COPY.club.title}</h1>
      <p className="lede">{COPY.club.lede}</p>

      <h2 className="block-title block-follow">{COPY.club.sectionsTitle}</h2>
      <ul className="club-sections">
        {SECTIONS.map((section) => (
          <li key={section.id}>
            <Link className="club-section" to={teamPath(section.id)} aria-label={section.name}>
              <span className="committee-role">{section.kicker}</span>
              <span className="committee-name">{section.name}</span>
              <span className="club-section-line">{section.line}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p>
        <Link to={LINKS.routes.pathways}>{COPY.club.pathways}</Link>
      </p>

      {TRAINING.length > 0 ? (
        <>
          <h2 className="block-title block-follow">{COPY.teams.trainingTitle}</h2>
          <p className="lede">{COPY.teams.trainingLede}</p>
          <TrainingGroups groups={TRAINING} />
        </>
      ) : null}

      <h2 className="block-title block-follow">{COPY.club.committeeTitle}</h2>
      {COMMITTEE.length === 0 ? (
        <p className="lede">{COPY.club.committeeEmpty}</p>
      ) : (
        <ul className="committee">
          {COMMITTEE.map((member) => (
            <li key={`${member.role}-${member.name}`}>
              <span className="committee-role">{member.role}</span>
              <span className="member-row">
                <span className="initials" aria-hidden="true">
                  {initials(member.name)}
                </span>
                <span className="committee-name">{member.name}</span>
              </span>
              {memberEmails(member).map((email) => (
                <a key={email} href={`mailto:${email}`}>
                  {email}
                </a>
              ))}
            </li>
          ))}
        </ul>
      )}

      <h2 className="block-title block-follow">{COPY.club.documentsTitle}</h2>
      <div className="doc-list">
        {DOCUMENTS.map((doc) => {
          const external = doc.href.startsWith('http');
          return (
            <article key={doc.href} className="doc-card">
              <h3>{doc.title}</h3>
              <p>{doc.note}</p>
              {external ? (
                <ExternalLink href={doc.href}>{fill(COPY.club.openDoc, { title: doc.title })}</ExternalLink>
              ) : (
                <Link to={doc.href}>{doc.title}</Link>
              )}
            </article>
          );
        })}
      </div>

      <ul className="club-next">
        <li>
          <Link to={LINKS.routes.visit}>{COPY.club.findUs}</Link>
        </li>
        <li>
          <Link to={LINKS.routes.contact}>{COPY.club.contact}</Link>
        </li>
        <li>
          <Link to={LINKS.routes.welfare}>{COPY.club.welfare}</Link>
        </li>
        <li>
          <ShopLink>{COPY.club.shop}</ShopLink>
        </li>
        <li>
          <WhatsAppLink>{COPY.club.whatsapp}</WhatsAppLink>
        </li>
        <li>
          <FeesLink>{COPY.club.fees}</FeesLink>
        </li>
      </ul>
    </div>
  );
}
