import { Link } from 'react-router-dom';
import { COPY, FEES_URL, LINKS } from '../content/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span>{COPY.chrome.footerPlace}</span>
        <span>
          <Link to={LINKS.routes.club}>{COPY.chrome.footerClub}</Link>
          {' · '}
          <Link to={LINKS.routes.privacy}>{COPY.chrome.footerPrivacy}</Link>
          {' · '}
          <a href={LINKS.shopUrl} target="_blank" rel="noopener noreferrer">
            {COPY.chrome.shop}
          </a>
          {' · '}
          {FEES_URL ? (
            <a href={FEES_URL} target="_blank" rel="noopener noreferrer">
              {COPY.chrome.footerFees}
            </a>
          ) : (
            <Link to={LINKS.routes.join}>{COPY.chrome.footerFees}</Link>
          )}
        </span>
      </div>
    </footer>
  );
}
