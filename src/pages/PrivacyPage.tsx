import { COPY } from '../content/site';

export function PrivacyPage() {
  return (
    <div className="wrap page prose">
      <h1>{COPY.privacy.title}</h1>
      <p>{COPY.privacy.intro}</p>
      {COPY.privacy.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          <p>{section.body}</p>
        </section>
      ))}
    </div>
  );
}
