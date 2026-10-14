import { Link } from 'react-router-dom';
import { COPY, LINKS } from '../content/site';

export function NotFoundPage() {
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
