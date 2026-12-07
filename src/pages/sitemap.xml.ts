import { airports, routes } from '../data/airports';
import { site } from '../data/site';
import { ui, langs, type Lang } from '../i18n';
import { homePath, hubPath, routePath, pagePath, type PageKey } from '../lib/paths';

export function GET() {
  const pages: ((l: Lang) => string)[] = [
    homePath,
    ...(['group', 'faq', 'contact', 'terms', 'privacy'] as PageKey[]).map((k) => (l: Lang) => pagePath(l, k)),
    ...airports.map((a) => (l: Lang) => hubPath(l, a)),
    ...routes.map((r) => (l: Lang) => routePath(l, r)),
  ];
  const urls = pages.flatMap((fn) => {
    const links = langs.map((l) => `<xhtml:link rel="alternate" hreflang="${ui[l].htmlLang}" href="${site.url}${fn(l)}"/>`).join('');
    return langs.map((l) => `  <url><loc>${site.url}${fn(l)}</loc>${links}</url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
