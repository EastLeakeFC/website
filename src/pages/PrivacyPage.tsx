import { COPY } from '../content/site';

export function PrivacyPage() {
  return (
    <div className="wrap page">
      <h1>{COPY.privacy.title}</h1>
      <div className="prose">
        <p>{COPY.privacy.intro}</p>
        {COPY.privacy.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
