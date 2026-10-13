import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { IconMenu2, IconX } from '@tabler/icons-react';
import { FEES_URL, NAV, SECTIONS } from '../content/site';
import { Crest } from './Crest';

export function FeesLink({ className }: { className?: string }) {
  if (FEES_URL) {
    return (
      <a className={className} href={FEES_URL} target="_blank" rel="noopener noreferrer">
        Pay fees
      </a>
    );
  }
  return (
    <Link className={className} to="/join">
      Pay fees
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
        Skip to content
      </a>
      <div className="wrap bar">
        <Link className="brand" to="/" aria-label="East Leake FC, home">
          {crests.map((crest) => (
            <Crest key={crest.src} crest={crest} variant="brand" />
          ))}
          <span className="brand-name">East Leake FC</span>
        </Link>
        <nav className="desktop-nav" aria-label="Primary">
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
          <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>
      {open
        ? createPortal(
            <nav id="site-menu" className="mobile-nav" aria-label="Menu">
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
              <FeesLink className="fees-link" />
            </nav>,
            document.body,
          )
        : null}
    </header>
  );
}
