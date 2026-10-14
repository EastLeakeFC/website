import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { IconMenu2, IconX } from '@tabler/icons-react';
import { COPY, LINKS, NAV, SECTIONS } from '../content/site';
import { Crest } from './Crest';
import { FeesLink, ShopLink } from './ExternalLink';
import { ThemeSwitch } from './ThemeSwitch';

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const closedAt = useRef(0);

  function closeMenu() {
    closedAt.current = performance.now();
    flushSync(() => setOpen(false));
  }

  function toggleMenu() {
    if (performance.now() - closedAt.current < 700) return;
    setOpen((value) => !value);
  }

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
        <div className="bar-end">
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
          <ThemeSwitch />
          <button
            type="button"
            className="menu-button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={toggleMenu}
          >
            {open ? <IconX size={22} /> : <IconMenu2 size={22} />}
            <span className="visually-hidden">{open ? COPY.chrome.closeMenu : COPY.chrome.openMenu}</span>
          </button>
        </div>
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
                  onClick={closeMenu}
                  onTouchEnd={(event) => {
                    if (event.currentTarget.getAttribute('aria-current') !== 'page') return;
                    event.preventDefault();
                    closeMenu();
                  }}
                >
                  {item.label}
                </NavLink>
              ))}
              <ShopLink className="nav-link" onClick={closeMenu} />
              <FeesLink className="fees-link" onClick={closeMenu} />
            </nav>,
            document.body,
          )
        : null}
    </header>
  );
}
