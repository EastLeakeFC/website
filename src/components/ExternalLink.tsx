import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { COPY, FEES_URL, LINKS } from '../content/site';

export function ExternalLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function ShopLink({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <ExternalLink className={className} href={LINKS.shopUrl}>
      {children ?? COPY.chrome.shop}
    </ExternalLink>
  );
}

export function FeesLink({ className, children }: { className?: string; children?: ReactNode }) {
  const label = children ?? COPY.chrome.payFees;
  if (FEES_URL) {
    return (
      <ExternalLink className={className} href={FEES_URL}>
        {label}
      </ExternalLink>
    );
  }
  return (
    <Link className={className} to={LINKS.routes.join}>
      {label}
    </Link>
  );
}
