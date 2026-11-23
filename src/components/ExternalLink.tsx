import type { ReactNode } from 'react';
import { IconExternalLink } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { COPY, FEES_URL, LINKS, SUBS, TRAINING_APP_URL } from '../content/site';

export function ExternalLink({
  href,
  className,
  children,
  onClick,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      {children}
      <IconExternalLink className="external-mark" aria-hidden="true" />
      <span className="visually-hidden"> {COPY.chrome.external}</span>
    </a>
  );
}

export function ShopLink({
  className,
  children,
  onClick,
}: {
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  return (
    <ExternalLink className={className} href={LINKS.shopUrl} onClick={onClick}>
      {children ?? COPY.chrome.shop}
    </ExternalLink>
  );
}

export function WhatsAppLink({
  className,
  children,
  onClick,
}: {
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  return (
    <ExternalLink className={className} href={LINKS.whatsappUrl} onClick={onClick}>
      {children ?? COPY.chrome.whatsapp}
    </ExternalLink>
  );
}

/** The coaches' training app, on trial. Renders nothing when `trainingAppUrl` is null. */
export function TrainingAppLink({
  className,
  children,
  onClick,
}: {
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  if (!TRAINING_APP_URL) return null;
  return (
    <ExternalLink className={className} href={TRAINING_APP_URL} onClick={onClick}>
      {children ?? COPY.chrome.footerCoaches}
    </ExternalLink>
  );
}

export function FeesLink({
  className,
  children,
  onClick,
}: {
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  const label = children ?? COPY.chrome.payFees;
  // With subs listed, Pay fees shows them first on the fees page, which links on to payments.
  if (FEES_URL && SUBS.levels.length === 0) {
    return (
      <ExternalLink className={className} href={FEES_URL} onClick={onClick}>
        {label}
      </ExternalLink>
    );
  }
  return (
    <Link className={className} to={LINKS.routes.join} onClick={onClick}>
      {label}
    </Link>
  );
}
