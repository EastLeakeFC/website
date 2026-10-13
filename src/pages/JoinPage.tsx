import { FEES_URL, SECTIONS } from '../content/site';
import { usePageTitle } from '../usePageTitle';

export function JoinPage() {
  usePageTitle('Fees and registration');
  return (
    <div className="wrap page prose">
      <h1>Fees and registration</h1>
      <p>
        This website does not take payments, and it does not register players. Membership, safeguarding
        and parent messages are moving to Team Fee Pay.
      </p>
      {FEES_URL ? (
        <p>
          <a className="fees-link" href={FEES_URL} target="_blank" rel="noopener noreferrer">
            Continue to Team Fee Pay
          </a>
        </p>
      ) : (
        <p>The club’s Team Fee Pay link is not connected yet.</p>
      )}
      <h2>Reach a section</h2>
      <p>Until that link is live, the section Facebook pages are the way in.</p>
      <div className="link-row">
        {SECTIONS.map((section) => (
          <a key={section.id} href={section.facebook.href} target="_blank" rel="noopener noreferrer">
            {section.facebook.label}
          </a>
        ))}
      </div>
    </div>
  );
}
