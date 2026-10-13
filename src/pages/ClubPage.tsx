import { Link } from 'react-router-dom';
import { TrainingGroups } from '../components/TrainingGroups';
import { COMMITTEE, COPY, DOCUMENTS, FEES_URL, fill, fixturesPath, LINKS, SECTIONS, teamPath, TRAINING } from '../content/site';
import { usePageTitle } from '../usePageTitle';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function ClubPage() {
  usePageTitle(COPY.club.title);

  return (
    <div className="wrap page">
      <h1>{COPY.club.title}</h1>
      <p className="lede">{COPY.club.lede}</p>

      <h2 className="block-title block-follow">{COPY.club.sectionsTitle}</h2>
      <p className="lede">{COPY.club.sectionsLede}</p>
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
              {member.email ? <a href={`mailto:${member.email}`}>{member.email}</a> : null}
            </li>
          ))}
        </ul>
      )}

      <h2 className="block-title block-follow">{COPY.club.documentsTitle}</h2>
      <p className="lede">{COPY.club.documentsLede}</p>
      <div className="doc-list">
        {DOCUMENTS.map((doc) => {
          const external = doc.href.startsWith('http');
          return (
            <article key={doc.href} className="doc-card">
              <h3>{doc.title}</h3>
              <p>{doc.note}</p>
              <a href={doc.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {external ? fill(COPY.club.openDoc, { title: doc.title }) : doc.title}
              </a>
            </article>
          );
        })}
      </div>

      <h2 className="block-title block-follow">{COPY.club.nextTitle}</h2>
      <ul className="club-next">
        <li>
          <Link to={LINKS.routes.visit}>{COPY.club.findUs}</Link>
        </li>
        <li>
          <Link to={fixturesPath()}>{COPY.club.fixtures}</Link>
        </li>
        <li>
          <a href={LINKS.shopUrl} target="_blank" rel="noopener noreferrer">
            {COPY.club.shop}
          </a>
        </li>
        <li>
          {FEES_URL ? (
            <a href={FEES_URL} target="_blank" rel="noopener noreferrer">
              {COPY.club.fees}
            </a>
          ) : (
            <Link to={LINKS.routes.join}>{COPY.club.fees}</Link>
          )}
        </li>
      </ul>
    </div>
  );
}
