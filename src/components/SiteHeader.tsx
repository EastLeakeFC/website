import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { IconMenu2, IconX } from '@tabler/icons-react';
import { COPY, FEES_URL, LINKS, NAV, SECTIONS } from '../content/site';
import { Crest } from './Crest';

export function ShopLink({ className }: { className?: string }) {
  return (
    <a className={className} href={LINKS.shopUrl} target="_blank" rel="noopener noreferrer">
      {COPY.chrome.shop}
    </a>
  );
}

export function FeesLink({ className }: { className?: string }) {
  if (FEES_URL) {
    return (
      <a className={className} href={FEES_URL} target="_blank" rel="noopener noreferrer">
        {COPY.chrome.payFees}
      </a>
    );
  }
  return (
    <Link className={className} to={LINKS.routes.join}>
      {COPY.chrome.payFees}
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const crests = SECTIONS.map((section) => section.crest).filter((crest) => crest !== null);

  return (
    <header className="site-header">
      <a className="skip" href="#content">
        {COPY.chrome.skip}
      </a>
      <div className="wrap bar">
        <Link className="brand" to={LINKS.routes.home} aria-label={COPY.chrome.homeLabel}>
          {crests.map((crest) => (
            <Crest key={crest.src} crest={crest} variant="brand" />
          ))}
          <span className="brand-name">{COPY.chrome.brand}</span>
        </Link>
        <nav className="desktop-nav" aria-label={COPY.chrome.primaryNav}>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {item.label}
            </NavLink>
          ))}
          <ShopLink className="nav-link" />
          <FeesLink className="fees-link" />
        </nav>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <IconX size={22} /> : <IconMenu2 size={22} />}
          <span className="visually-hidden">{open ? COPY.chrome.closeMenu : COPY.chrome.openMenu}</span>
        </button>
      </div>
      {open
        ? createPortal(
            <nav id="site-menu" className="mobile-nav" aria-label={COPY.chrome.menuNav}>
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                >
                  {item.label}
                </NavLink>
              ))}
              <ShopLink className="nav-link" />
          <FeesLink className="fees-link" />
            </nav>,
            document.body,
          )
        : null}
    </header>
  );
}
