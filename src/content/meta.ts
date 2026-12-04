import copy from './copy.json';
import links from './links.json';
import sections from './sections.json';
import welfare from './welfare.json';
import findATeam from './findATeam.json';
import hundredClub from './hundredClub.json';

export const OG_IMAGE_PATH = '/images/og.png';
export const OG_IMAGE_WIDTH = '1200';
export const OG_IMAGE_HEIGHT = '630';

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  index: boolean;
}

export function documentTitle(title: string): string {
  return title === copy.meta.title ? title : `${title} — ${copy.meta.title}`;
}

export function publicPages(): readonly PageMeta[] {
  return [
    {
      path: links.routes.home,
      title: copy.meta.title,
      description: copy.meta.description,
      index: true,
    },
    ...sections.map((section) => ({
      path: links.routes.team.replace(':sectionId', section.id),
      title: documentTitle(section.name),
      description: section.about,
      index: true,
    })),
    {
      path: links.routes.visit,
      title: documentTitle(copy.visit.title),
      description: copy.visit.intro,
      index: true,
    },
    {
      path: links.routes.contact,
      title: documentTitle(copy.contact.title),
      description: copy.contact.lede,
      index: true,
    },
    {
      path: links.routes.club,
      title: documentTitle(copy.club.title),
      description: copy.club.lede,
      index: true,
    },
    {
      path: links.routes.findTeam,
      title: documentTitle(findATeam.title),
      description: findATeam.lede,
      index: true,
    },
    {
      path: links.routes.committee,
      title: documentTitle(copy.club.committeeTitle),
      description: copy.club.cards.find((card) => card.to === 'committee')!.line,
      index: true,
    },
    {
      path: links.routes.documents,
      title: documentTitle(copy.club.documentsTitle),
      description: copy.club.documentsLede,
      index: true,
    },
    {
      path: links.routes.welfare,
      title: documentTitle(welfare.title),
      description: welfare.lede,
      index: true,
    },
    {
      path: links.routes.join,
      title: documentTitle(copy.join.title),
      description: copy.join.intro,
      index: true,
    },
    {
      path: links.routes.hundredClub,
      title: documentTitle(hundredClub.title),
      description: hundredClub.lede,
      index: true,
    },
    {
      path: links.routes.privacy,
      title: documentTitle(copy.privacy.title),
      description: copy.privacy.intro,
      index: true,
    },
  ];
}

export const NOT_FOUND: PageMeta = {
  path: '',
  title: documentTitle(copy.notFound.title),
  description: copy.notFound.body,
  index: false,
};

export const FAULT: PageMeta = {
  path: '',
  title: documentTitle(copy.fault.title),
  description: copy.fault.body,
  index: false,
};

export function normalisePath(pathname: string): string {
  if (pathname === '') return '/';
  const withSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (withSlash.length > 1 && withSlash.endsWith('/')) return withSlash.slice(0, -1);
  return withSlash;
}

export function metaForPath(pathname: string): PageMeta | null {
  const path = normalisePath(pathname);
  return publicPages().find((page) => page.path === path) ?? null;
}

/** `/teams/bantams/east-leake-bantams-green-u12`. The slug comes from the feed, so these are not built ahead. */
export function isSidePath(pathname: string): boolean {
  const match = /^\/teams\/([^/]+)\/([^/]+)$/.exec(normalisePath(pathname));
  if (!match) return false;
  return sections.some((section) => section.id === match[1]);
}

export function canonicalUrl(pathname: string): string {
  const path = normalisePath(pathname);
  return `${links.canonicalOrigin}${path === '/' ? '/' : path}`;
}

export function ogImageUrl(): string {
  return `${links.canonicalOrigin}${OG_IMAGE_PATH}`;
}

/** Addresses with no page of their own, on whatever host served them: `/teams` goes home. */
export function redirectTarget(pathname: string, origin: string): string | null {
  const path = normalisePath(pathname);
  if (path === links.routes.teams) return `${origin}/`;
  return null;
}

export function isAssetPath(pathname: string): boolean {
  const path = normalisePath(pathname);
  if (path.startsWith('/assets/') || path.startsWith('/images/') || path.startsWith('/api/')) return true;
  if (path === '/sitemap.xml' || path === '/robots.txt') return true;
  return /\.[a-z0-9]+$/i.test(path);
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&').replace(/"/g, '"').replace(/</g, '<');
}

function upsertMeta(html: string, attr: 'name' | 'property', key: string, content: string): string {
  const tag = `<meta ${attr}="${key}" content="${escapeAttr(content)}" />`;
  const pattern = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`);
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

/** Rewrite the head tags crawlers read. Works on the source template and on built HTML. */
export function rewriteMeta(html: string, page: PageMeta, pathname = page.path || '/'): string {
  const url = canonicalUrl(pathname);
  const image = ogImageUrl();
  let next = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(page.title)}</title>`);
  next = upsertMeta(next, 'name', 'description', page.description);
  next = upsertMeta(next, 'property', 'og:title', page.title);
  next = upsertMeta(next, 'property', 'og:description', page.description);
  next = upsertMeta(next, 'property', 'og:url', url);
  next = upsertMeta(next, 'property', 'og:image', image);
  next = upsertMeta(next, 'name', 'twitter:title', page.title);
  next = upsertMeta(next, 'name', 'twitter:description', page.description);
  next = upsertMeta(next, 'name', 'twitter:image', image);
  const canonical = `<link rel="canonical" href="${escapeAttr(url)}" />`;
  if (/<link rel="canonical" href="[^"]*"\s*\/?>/.test(next)) {
    next = next.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, canonical);
  } else {
    next = next.replace('</head>', `    ${canonical}\n  </head>`);
  }
  const robots = /<meta name="robots" content="[^"]*"\s*\/?>/;
  if (page.index) {
    next = next.replace(robots, '');
  } else if (robots.test(next)) {
    next = next.replace(robots, '<meta name="robots" content="noindex" />');
  } else {
    next = next.replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>');
  }
  return next;
}

export function sitemapXml(): string {
  const urls = publicPages()
    .map((page) => `  <url><loc>${escapeAttr(canonicalUrl(page.path))}</loc></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${links.canonicalOrigin}/sitemap.xml\n`;
}
