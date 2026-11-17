import { Link } from 'react-router-dom';
import { COPY, fill, LINKS, PATHWAYS, sectionById, stageById, teamPath } from '../content/site';

/** Junior to senior football, one track for boys and one for girls. Stage words come from stages.json, the rest from pathways.json. */
export function PathwaysPage() {
  return (
    <div className="wrap page">
      <h1>{PATHWAYS.title}</h1>
      <p className="lede">{PATHWAYS.lede}</p>
      <div className="pathways">
        {PATHWAYS.tracks.map((track) => (
          <section key={track.id} className="pathway" aria-labelledby={`pathway-${track.id}`}>
            <h2 id={`pathway-${track.id}`} className="block-title">
              {track.name}
            </h2>
            <ol className="pathway-steps">
              {track.steps.map((step, index) => {
                const stage = stageById(step.stage);
                return (
                  <li key={step.stage} className="pathway-step">
                    <span className="pathway-label">
                      {fill(PATHWAYS.stepLabel, { n: String(index + 1) })} · {stage.ages}
                    </span>
                    <h3>{stage.name}</h3>
                    <p>{step.line}</p>
                    <p className="pathway-focus">{stage.focus}</p>
                    <p className="pathway-links">
                      {step.sectionIds.map((id) => (
                        <Link key={id} to={teamPath(id)}>
                          {fill(PATHWAYS.sectionLink, { name: sectionById(id).name })}
                        </Link>
                      ))}
                    </p>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
      <p className="lede">{PATHWAYS.equal}</p>
      <p className="pathway-links">
        <Link to={LINKS.routes.contact}>{COPY.club.contact}</Link>
      </p>
    </div>
  );
}
