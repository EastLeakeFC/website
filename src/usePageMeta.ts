import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { canonicalUrl, FAULT, isSidePath, metaForPath, NOT_FOUND, ogImageUrl, type PageMeta } from './content/meta';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.append(tag);
  }
  tag.setAttribute('content', content);
}

function apply(page: PageMeta, pathname: string) {
  document.title = page.title;
  const url = canonicalUrl(page.path || pathname);
  const image = ogImageUrl();
  setMeta('name', 'description', page.description);
  setMeta('property', 'og:title', page.title);
  setMeta('property', 'og:description', page.description);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:image', image);
  setMeta('name', 'twitter:title', page.title);
  setMeta('name', 'twitter:description', page.description);
  setMeta('name', 'twitter:image', image);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.append(canonical);
  }
  canonical.href = url;
  const robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (page.index) {
    robots?.remove();
  } else {
    setMeta('name', 'robots', 'noindex');
  }
}

/** Tab title and the tags a crawler would have been served for this address. */
export function useDocumentMeta(page: PageMeta | null, pathname: string) {
  useEffect(() => {
    if (page) apply(page, pathname);
  }, [page, pathname]);
}

export function usePageMeta(fault = false) {
  const { pathname } = useLocation();
  const known = metaForPath(pathname);
  const page = fault ? { ...FAULT, path: pathname } : (known ?? (isSidePath(pathname) ? null : NOT_FOUND));
  useDocumentMeta(page, pathname);
}
