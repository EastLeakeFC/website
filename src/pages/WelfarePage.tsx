import { ExternalLink } from '../components/ExternalLink';
import { COMMITTEE, fill, memberEmails, COPY, WELFARE, type WelfareLink } from '../content/site';

function DocumentCards({ docs }: { docs: readonly WelfareLink[] }) {
  return (
    <div className="doc-list">
      {docs.map((doc) => (
        <article key={doc.href} className="doc-card">
          <h3>{doc.title}</h3>
          <p>{doc.note}</p>
          <ExternalLink href={doc.href}>{fill(COPY.club.openDoc, { title: doc.title })}</ExternalLink>
        </article>
      ))}
    </div>
  );
}

/** Public welfare information only. Records and checks live in Team Fee Pay, not here. */
export function WelfarePage() {
  const officer = COMMITTEE.find((member) => member.role === WELFARE.officerRole);
  const emails = officer ? memberEmails(officer) : [];
  return (
    <div className="wrap page">
      <h1>{WELFARE.title}</h1>
      <p className="lede">{WELFARE.lede}</p>

      {officer ? (
        <>
          <h2 className="block-title block-follow">{WELFARE.officerTitle}</h2>
          <ul className="committee welfare-officer">
            <li>
              <span className="committee-name">{officer.name}</span>
              {emails.map((email) => (
                <a key={email} href={`mailto:${email}`}>
                  {email}
                </a>
              ))}
            </li>
          </ul>
          <p className="lede">{WELFARE.officerLine}</p>
        </>
      ) : null}
      <p className="lede">
        <strong>{WELFARE.emergency}</strong>
      </p>

      {/* Draft wording from the core values. It stays off the page until the Welfare Officer and chair sign it off. */}
      {WELFARE.signedOff ? (
        <>
          <h2 className="block-title block-follow">{WELFARE.expectTitle}</h2>
          <div className="prose">
            <ul>
              {WELFARE.expect.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </>
      ) : null}

      {WELFARE.documents.length > 0 ? (
        <>
          <h2 className="block-title block-follow">{WELFARE.documentsTitle}</h2>
          <DocumentCards docs={WELFARE.documents} />
        </>
      ) : null}

      <h2 className="block-title block-follow">{WELFARE.guidanceTitle}</h2>
      <DocumentCards docs={WELFARE.guidance} />

      <p className="welfare-records">{WELFARE.records}</p>
    </div>
  );
}
