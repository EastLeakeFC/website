import { Link } from 'react-router-dom';
import { FEES_URL } from '../content/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span>East Leake, Nottinghamshire</span>
        <span>
          <Link to="/club">Club</Link>
          {' · '}
          <Link to="/privacy">Privacy</Link>
          {' · '}
          {FEES_URL ? (
            <a href={FEES_URL} target="_blank" rel="noopener noreferrer">
              Fees and registration
            </a>
          ) : (
            <Link to="/join">Fees and registration</Link>
          )}
        </span>
      </div>
    </footer>
  );
}
