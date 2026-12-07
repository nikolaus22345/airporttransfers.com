import { routes } from '../../data/airports';
import { ui, langs, type Lang } from '../../i18n';

// Compact route list for the booking page, one file per language.
export function getStaticPaths() {
  return langs.map((lang) => ({ params: { lang } }));
}

export function GET({ params }: { params: { lang: Lang } }) {
  const lang = params.lang, t = ui[lang];
  const body = Object.fromEntries(
    routes.map((r) => [r.id, {
      from: `${r.airport.name[lang]} (${r.airport.iata})`,
      to: r.dest[lang],
      toLabel: t.book.dest(r.dest[lang]),
      meta: t.book.about(r.km, t.dur(r.min)),
      car: r.car, van: r.van,
    }])
  );
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
}
