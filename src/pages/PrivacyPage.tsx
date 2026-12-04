import { COPY, LINKS } from '../content/site';

/** A section marked `"when": "turnstile"` shows only once the contact form's spam check is on. */
function applies(section: { when?: string }): boolean {
  if (section.when === 'turnstile') return Boolean(LINKS.turnstileSiteKey);
  return true;
}

export function PrivacyPage() {
  return (
    <div className="wrap page">
      <h1>{COPY.privacy.title}</h1>
      <div className="prose prose-split">
        <p>{COPY.privacy.intro}</p>
        {COPY.privacy.sections.filter(applies).map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
