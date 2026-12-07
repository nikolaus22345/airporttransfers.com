export const langs = ['en', 'hr', 'de'] as const;
export type Lang = (typeof langs)[number];
export type L = Record<Lang, string>;

export function slugify(s: string, lang: Lang = 'en') {
  let t = s;
  if (lang === 'de') {
    t = t.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
      .replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss');
  }
  return t
    .replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
