import { Link } from 'react-router-dom';
import { FeesLink, ShopLink, WhatsAppLink } from './ExternalLink';
import { COPY, LINKS } from '../content/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span>{COPY.chrome.footerPlace}</span>
        <span>
          <Link to={LINKS.routes.club}>{COPY.chrome.footerClub}</Link>
          {' · '}
          <Link to={LINKS.routes.contact}>{COPY.chrome.footerContact}</Link>
          {' · '}
          <Link to={LINKS.routes.welfare}>{COPY.chrome.footerWelfare}</Link>
          {' · '}
          <Link to={LINKS.routes.privacy}>{COPY.chrome.footerPrivacy}</Link>
          {' · '}
          <ShopLink />
          {' · '}
          <WhatsAppLink />
          {' · '}
          <FeesLink>{COPY.chrome.footerFees}</FeesLink>
        </span>
      </div>
    </footer>
  );
}
