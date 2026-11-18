import { COMMITTEE, COPY, memberEmails } from '../content/site';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function CommitteePage() {
  return (
    <div className="wrap page">
      <h1>{COPY.club.committeeTitle}</h1>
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
    </div>
  );
}
