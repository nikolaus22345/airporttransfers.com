import { ui, langs, type Lang } from '../i18n';
import type { Airport, Route } from '../data/airports';

export type PageKey = 'group' | 'faq' | 'contact' | 'terms' | 'privacy' | 'book';
export const pageKeys: PageKey[] = ['group', 'faq', 'contact', 'terms', 'privacy', 'book'];

export const homePath = (l: Lang) => `/${l}/`;
export const hubPath = (l: Lang, a: Airport) => `/${l}/${a.hubSlug[l]}/`;
export const routePath = (l: Lang, r: Route) => `/${l}/${r.slug[l]}/`;
export const pagePath = (l: Lang, k: PageKey) => `/${l}/${ui[l].slugs[k]}/`;

// The same page in every language, for hreflang and the language switcher.
export const alts = (fn: (l: Lang) => string) =>
  Object.fromEntries(langs.map((l) => [l, fn(l)])) as Record<Lang, string>;
