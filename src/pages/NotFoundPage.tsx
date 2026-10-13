import { Link } from 'react-router-dom';
import { usePageTitle } from '../usePageTitle';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <div className="wrap page prose">
      <h1>Page not found</h1>
      <p>That page is not on this site.</p>
      <p>
        <Link to="/">Back to the club</Link>
      </p>
    </div>
  );
}
