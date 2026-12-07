// Price formula. Change the numbers here and every page updates on the next build.
const round5 = (n: number) => Math.round(n / 5) * 5;

export const pricing = {
  car: { base: 15, perKm: 1.0, min: 35, crossBorder: 20, seats: 3 },
  van: { base: 25, perKm: 1.3, min: 50, crossBorder: 25, seats: 8 },
};

export function price(kind: 'car' | 'van', km: number, crossBorder: boolean) {
  const p = pricing[kind];
  const raw = Math.max(p.min, round5(p.base + p.perKm * km));
  return raw + (crossBorder ? p.crossBorder : 0);
}

export function fmtDuration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
