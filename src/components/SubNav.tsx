import { NavLink } from 'react-router-dom';

export interface SubNavItem {
  to: string;
  label: string;
  end?: boolean;
}

/** The bar under the header on the team and club pages. The current page is marked by NavLink. */
export function SubNav({ label, items }: { label: string; items: readonly SubNavItem[] }) {
  return (
    <div className="section-bar">
      <nav className="wrap section-switch" aria-label={label}>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => (isActive ? 'section-switch-link active' : 'section-switch-link')}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
