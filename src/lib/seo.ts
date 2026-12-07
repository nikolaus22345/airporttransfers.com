import { site } from '../data/site';
import { ui, type Lang } from '../i18n';
import { countryNames, type Airport, type Route } from '../data/airports';

type QA = { q: string; a: string };

export function routeFaq(lang: Lang, r: Route): QA[] {
  const t = ui[lang], a = r.airport, city = a.city[lang], dest = r.dest[lang];
  const items: QA[] = [
    { q: t.route.faqPriceQ(city, dest), a: t.route.faqPriceA(t.money(r.car), t.money(r.van)) },
    { q: t.route.faqTimeQ(city, dest), a: t.route.faqTimeA(r.km, t.dur(r.min)) },
  ];
  if (r.borderCheck) {
    items.push({ q: t.route.faqBorderQ, a: t.route.faqBorderA(countryNames[a.country][lang], countryNames[r.country][lang]) });
  }
  return [...items, ...t.faq.slice(0, 5)];
}

export function routeIntro(lang: Lang, r: Route): string[] {
  const t = ui[lang], a = r.airport;
  const parts = [t.route.intro1(a.city[lang], a.iata, r.dest[lang], r.km, t.dur(r.min))];
  const ca = countryNames[a.country][lang], cb = countryNames[r.country][lang];
  if (r.borderCheck) parts.push(t.route.introBorder(ca, cb));
  else if (r.crossBorder) parts.push(t.route.introSchengen(ca, cb));
  else if (r.km >= 120) parts.push(t.route.introLong);
  else if (r.km <= 15) parts.push(t.route.introShort);
  return parts;
}

export function hubFaq(lang: Lang, a: Airport): QA[] {
  const t = ui[lang];
  const top = a.routes.find((r) => r.dest.en.startsWith(a.city.en)) ?? a.routes[0];
  return [
    { q: t.hub.faqPriceQ(a.city[lang]), a: t.hub.faqPriceA(a.city[lang], top.dest[lang], t.money(top.car), t.money(top.van)) },
    ...t.faq,
  ];
}

export function jsonFaq(items: QA[]) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  };
}

export function jsonCrumbs(items: [string, string][]) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + path })),
  };
}
