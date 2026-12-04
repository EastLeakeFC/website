import { COPY, LINKS } from '../content/site';

/** The crest, while the fixture feed is still on its way. */
export function Loader() {
  return (
    <div className="loader" role="status">
      <img src={LINKS.loader} alt="" />
      <span className="visually-hidden">{COPY.fixtures.loading}</span>
    </div>
  );
}
