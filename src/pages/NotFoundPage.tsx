import { Link } from 'react-router-dom';
import { COPY, LINKS } from '../content/site';
import { usePageTitle } from '../usePageTitle';

export function NotFoundPage() {
  usePageTitle(COPY.notFound.title);
  return (
    <div className="wrap page prose">
      <h1>{COPY.notFound.title}</h1>
      <p>{COPY.notFound.body}</p>
      <p>
        <Link to={LINKS.routes.home}>{COPY.notFound.back}</Link>
      </p>
    </div>
  );
}
