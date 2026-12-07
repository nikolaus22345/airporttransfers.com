import { price } from '../lib/pricing';
import { langs, slugify, type Lang, type L } from '../i18n/config';
import { ui } from '../i18n';

// Distances (km) and drive times (min) are ESTIMATES and must be verified
// (Google Maps / Distance Matrix) before launch.
// Destination format: [English name, km, minutes, country?, noteKey?] – country defaults to the airport's.
type Raw = [string, number, number, string?, string?];

interface AirportRaw {
  id: string; // English city slug, also used in URLs
  city: Partial<L> & { en: string };
  iata: string;
  country: string;
  blurb: L;
  dests: Raw[];
}

export const countryNames: Record<string, L> = {
  HR: { en: 'Croatia', hr: 'Hrvatska', de: 'Kroatien' },
  SI: { en: 'Slovenia', hr: 'Slovenija', de: 'Slowenien' },
  IT: { en: 'Italy', hr: 'Italija', de: 'Italien' },
  AT: { en: 'Austria', hr: 'Austrija', de: 'Österreich' },
  BA: { en: 'Bosnia and Herzegovina', hr: 'Bosna i Hercegovina', de: 'Bosnien und Herzegowina' },
  RS: { en: 'Serbia', hr: 'Srbija', de: 'Serbien' },
  ME: { en: 'Montenegro', hr: 'Crna Gora', de: 'Montenegro' },
  HU: { en: 'Hungary', hr: 'Mađarska', de: 'Ungarn' },
  SK: { en: 'Slovakia', hr: 'Slovačka', de: 'Slowakei' },
  CZ: { en: 'Czechia', hr: 'Češka', de: 'Tschechien' },
  RO: { en: 'Romania', hr: 'Rumunjska', de: 'Rumänien' },
  BG: { en: 'Bulgaria', hr: 'Bugarska', de: 'Bulgarien' },
  MK: { en: 'North Macedonia', hr: 'Sjeverna Makedonija', de: 'Nordmazedonien' },
};
export const countryOrder = ['HR', 'SI', 'IT', 'AT', 'BA', 'RS'];
// Countries outside the Schengen area: a border check applies when a route enters or leaves one.
const nonSchengen = new Set(['BA', 'ME', 'RS', 'MK']);

// Place names that differ by language. Anything not listed is the same in all three.
const X: Record<string, { hr?: string; de?: string }> = {
  'Dubrovnik Old Town': { hr: 'Dubrovnik Stari grad', de: 'Dubrovnik Altstadt' },
  'Gruž Port': { hr: 'Luka Gruž', de: 'Hafen Gruž' },
  'Plitvice Lakes': { hr: 'Plitvička jezera', de: 'Plitvicer Seen' },
  'Zagreb City Centre': { hr: 'Zagreb centar', de: 'Zagreb Zentrum' },
  'Zagreb Bus Station': { hr: 'Autobusni kolodvor Zagreb', de: 'Busbahnhof Zagreb' },
  'Gaženica Port': { hr: 'Luka Gaženica', de: 'Hafen Gaženica' },
  'Zrće Beach': { hr: 'Plaža Zrće', de: 'Strand Zrće' },
  'Krk Town': { hr: 'Krk grad', de: 'Krk Stadt' },
  'Valbiska Ferry Port': { hr: 'Trajektna luka Valbiska', de: 'Fährhafen Valbiska' },
  Venice: { hr: 'Venecija', de: 'Venedig' },
  Vienna: { hr: 'Beč', de: 'Wien' },
  'Vienna City Centre': { hr: 'Beč centar', de: 'Wien Zentrum' },
  'Vienna Central Station': { hr: 'Beč Glavni kolodvor', de: 'Wien Hauptbahnhof' },
  Budapest: { hr: 'Budimpešta' },
  Prague: { hr: 'Prag', de: 'Prag' },
  Trieste: { hr: 'Trst', de: 'Triest' },
  Padua: { hr: 'Padova' },
  Belgrade: { hr: 'Beograd', de: 'Belgrad' },
  'Belgrade City Centre': { hr: 'Beograd centar', de: 'Belgrad Zentrum' },
  'New Belgrade': { hr: 'Novi Beograd', de: 'Neu-Belgrad' },
  'Sarajevo City Centre': { hr: 'Sarajevo centar', de: 'Sarajevo Zentrum' },
  Sofia: { hr: 'Sofija' },
  Skopje: { hr: 'Skoplje' },
  Timișoara: { hr: 'Temišvar' },
};
const loc = (name: string): L => ({ en: name, hr: X[name]?.hr ?? name, de: X[name]?.de ?? name });

const notes: Record<string, L> = {
  drvenik: {
    en: 'Drvenik is the ferry port for Sućuraj on the island of Hvar. The ferry ticket is not included.',
    hr: 'Drvenik je trajektna luka za Sućuraj na otoku Hvaru. Trajektna karta nije uključena u cijenu.',
    de: 'Drvenik ist der Fährhafen für Sućuraj auf der Insel Hvar. Das Fährticket ist nicht im Preis enthalten.',
  },
  skradin: {
    en: 'Skradin is the main entrance to Krka National Park.',
    hr: 'Skradin je glavni ulaz u Nacionalni park Krka.',
    de: 'Skradin ist der Haupteingang zum Nationalpark Krka.',
  },
  korcula: {
    en: 'The price covers the drive to the Orebić ferry port. The short ferry crossing to Korčula is not included.',
    hr: 'Cijena pokriva vožnju do trajektne luke Orebić. Kratka trajektna vožnja do Korčule nije uključena.',
    de: 'Der Preis deckt die Fahrt bis zum Fährhafen Orebić. Die kurze Überfahrt nach Korčula ist nicht enthalten.',
  },
  venice: {
    en: 'Cars cannot enter the historic centre. The drive ends at Piazzale Roma, where you continue on foot or by vaporetto.',
    hr: 'Automobili ne mogu u povijesnu jezgru. Vožnja završava na Piazzale Roma, odakle nastavljate pješice ili vaporettom.',
    de: 'Autos dürfen nicht in die historische Altstadt. Die Fahrt endet am Piazzale Roma, von dort geht es zu Fuß oder mit dem Vaporetto weiter.',
  },
};

const raw: AirportRaw[] = [
  {
    id: 'split', city: { en: 'Split' }, iata: 'SPU', country: 'HR',
    blurb: {
      en: 'Split Airport sits between Trogir and Kaštela, about 24 km west of Split. It is the main gateway to central Dalmatia, the Makarska Riviera and the ferry ports for Brač, Hvar and Vis.',
      hr: 'Zračna luka Split nalazi se između Trogira i Kaštela, oko 24 km zapadno od Splita. Glavna je ulazna točka za srednju Dalmaciju, Makarsku rivijeru i trajektne luke za Brač, Hvar i Vis.',
      de: 'Der Flughafen Split liegt zwischen Trogir und Kaštela, rund 24 km westlich von Split. Er ist das wichtigste Tor nach Mitteldalmatien, an die Makarska Riviera und zu den Fährhäfen für Brač, Hvar und Vis.',
    },
    dests: [
      ['Split', 24, 30], ['Trogir', 6, 10], ['Kaštela', 8, 12], ['Čiovo', 12, 20], ['Solin', 18, 22],
      ['Stobreč', 30, 35], ['Podstrana', 33, 40], ['Omiš', 48, 50], ['Brela', 73, 65], ['Baška Voda', 78, 70],
      ['Makarska', 88, 75], ['Tučepi', 93, 80], ['Podgora', 97, 85], ['Drvenik', 118, 100, 'HR', 'drvenik'],
      ['Rogoznica', 30, 35], ['Primošten', 35, 40], ['Šibenik', 60, 50], ['Skradin', 70, 55, 'HR', 'skradin'],
      ['Vodice', 70, 55], ['Sinj', 45, 45], ['Imotski', 100, 75], ['Zadar', 135, 90], ['Plitvice Lakes', 245, 160],
      ['Dubrovnik', 250, 180], ['Zagreb', 400, 240], ['Mostar', 165, 135, 'BA'], ['Međugorje', 150, 120, 'BA'],
    ],
  },
  {
    id: 'dubrovnik', city: { en: 'Dubrovnik' }, iata: 'DBV', country: 'HR',
    blurb: {
      en: 'Dubrovnik Airport is in Čilipi, about 21 km south-east of the Old Town and a few minutes from Cavtat. It serves Dubrovnik, the Pelješac peninsula, Korčula and nearby Montenegro and Herzegovina.',
      hr: 'Zračna luka Dubrovnik nalazi se u Čilipima, oko 21 km jugoistočno od Starog grada i nekoliko minuta od Cavtata. Odavde se putuje u Dubrovnik, na Pelješac i Korčulu te u obližnju Crnu Goru i Hercegovinu.',
      de: 'Der Flughafen Dubrovnik liegt in Čilipi, rund 21 km südöstlich der Altstadt und wenige Minuten von Cavtat entfernt. Von hier geht es nach Dubrovnik, auf die Halbinsel Pelješac, nach Korčula sowie ins nahe Montenegro und in die Herzegowina.',
    },
    dests: [
      ['Dubrovnik Old Town', 21, 25], ['Lapad', 24, 30], ['Babin Kuk', 25, 35], ['Gruž Port', 23, 30],
      ['Cavtat', 6, 10], ['Plat', 9, 12], ['Mlini', 11, 15], ['Srebreno', 12, 15], ['Zaton', 32, 40],
      ['Orašac', 36, 45], ['Slano', 55, 60], ['Ston', 75, 75], ['Orebić', 135, 120], ['Korčula', 137, 135, 'HR', 'korcula'],
      ['Makarska', 170, 140], ['Split', 250, 190], ['Neum', 85, 85, 'BA'], ['Trebinje', 45, 50, 'BA'],
      ['Mostar', 160, 150, 'BA'], ['Međugorje', 160, 150, 'BA'], ['Herceg Novi', 30, 45, 'ME'],
      ['Kotor', 70, 90, 'ME'], ['Tivat', 62, 80, 'ME'], ['Budva', 90, 110, 'ME'],
    ],
  },
  {
    id: 'zagreb', city: { en: 'Zagreb' }, iata: 'ZAG', country: 'HR',
    blurb: {
      en: 'Zagreb Airport (Franjo Tuđman) is in Velika Gorica, about 17 km south of the city centre. It is busy all year and is a practical starting point for Plitvice Lakes, northern Croatia, Slovenia and southern Austria.',
      hr: 'Zračna luka Franjo Tuđman nalazi se u Velikoj Gorici, oko 17 km južno od središta Zagreba. Prometna je cijele godine i dobra je polazna točka za Plitvička jezera, sjevernu Hrvatsku, Sloveniju i južnu Austriju.',
      de: 'Der Flughafen Zagreb (Franjo Tuđman) liegt in Velika Gorica, rund 17 km südlich des Stadtzentrums. Er ist ganzjährig stark frequentiert und ein guter Ausgangspunkt für die Plitvicer Seen, Nordkroatien, Slowenien und Südösterreich.',
    },
    dests: [
      ['Zagreb City Centre', 17, 25], ['Zagreb Bus Station', 15, 20], ['Velika Gorica', 6, 10], ['Samobor', 40, 35],
      ['Sisak', 50, 45], ['Karlovac', 60, 45], ['Krapinske Toplice', 60, 50], ['Varaždin', 95, 65], ['Čakovec', 110, 75],
      ['Plitvice Lakes', 135, 110], ['Rijeka', 175, 110], ['Opatija', 190, 120], ['Krk', 205, 135],
      ['Slavonski Brod', 195, 115], ['Osijek', 290, 170], ['Rovinj', 265, 170], ['Poreč', 265, 170], ['Pula', 280, 175],
      ['Zadar', 295, 170], ['Split', 410, 240], ['Maribor', 130, 85, 'SI'], ['Ljubljana', 155, 100, 'SI'],
      ['Bled', 205, 130, 'SI'], ['Graz', 195, 120, 'AT'], ['Vienna', 385, 230, 'AT'], ['Budapest', 355, 210, 'HU'],
      ['Banja Luka', 200, 150, 'BA'],
    ],
  },
  {
    id: 'zadar', city: { en: 'Zadar' }, iata: 'ZAD', country: 'HR',
    blurb: {
      en: 'Zadar Airport is in Zemunik Donji, about 12 km east of Zadar. It is the closest airport to Pag and Zrće beach, the Biograd Riviera and Paklenica, and a good base for Plitvice Lakes.',
      hr: 'Zračna luka Zadar nalazi se u Zemuniku Donjem, oko 12 km istočno od Zadra. Najbliža je zračna luka za Pag i plažu Zrće, biogradsku rivijeru i Paklenicu te dobra baza za Plitvička jezera.',
      de: 'Der Flughafen Zadar liegt in Zemunik Donji, rund 12 km östlich von Zadar. Er ist der nächstgelegene Flughafen für die Insel Pag mit dem Strand Zrće, die Riviera von Biograd und Paklenica und ein guter Ausgangspunkt für die Plitvicer Seen.',
    },
    dests: [
      ['Zadar', 12, 15], ['Borik', 14, 20], ['Gaženica Port', 9, 12], ['Sukošan', 8, 10], ['Bibinje', 9, 12],
      ['Petrčane', 22, 25], ['Zaton', 25, 30], ['Nin', 27, 30], ['Privlaka', 30, 35], ['Vir', 37, 40],
      ['Sveti Filip i Jakov', 24, 22], ['Biograd na Moru', 28, 25], ['Pakoštane', 33, 30], ['Starigrad Paklenica', 50, 45],
      ['Pag', 58, 55], ['Novalja', 85, 75], ['Zrće Beach', 83, 75], ['Tisno', 58, 48], ['Murter', 60, 50],
      ['Vodice', 70, 50], ['Šibenik', 75, 55], ['Plitvice Lakes', 130, 95], ['Split', 160, 100],
    ],
  },
  {
    id: 'pula', city: { en: 'Pula' }, iata: 'PUY', country: 'HR',
    blurb: {
      en: 'Pula Airport is about 8 km north-east of Pula and is the main airport for Istria. Most visitors continue to the resort towns on the west coast such as Rovinj, Poreč and Umag, or to Medulin in the south.',
      hr: 'Zračna luka Pula nalazi se oko 8 km sjeveroistočno od Pule i glavna je zračna luka Istre. Većina gostiju nastavlja prema ljetovalištima na zapadnoj obali, poput Rovinja, Poreča i Umaga, ili prema Medulinu na jugu.',
      de: 'Der Flughafen Pula liegt rund 8 km nordöstlich von Pula und ist der wichtigste Flughafen Istriens. Die meisten Gäste fahren weiter in die Ferienorte an der Westküste wie Rovinj, Poreč und Umag oder nach Medulin im Süden.',
    },
    dests: [
      ['Pula', 8, 15], ['Vodnjan', 8, 12], ['Fažana', 10, 15], ['Medulin', 12, 20], ['Banjole', 12, 20],
      ['Premantura', 16, 25], ['Bale', 28, 30], ['Rovinj', 40, 40], ['Labin', 40, 45], ['Rabac', 45, 50],
      ['Pazin', 45, 40], ['Vrsar', 50, 50], ['Funtana', 55, 50], ['Poreč', 60, 50], ['Tar', 65, 55],
      ['Motovun', 70, 60], ['Novigrad', 75, 60], ['Umag', 90, 70], ['Savudrija', 98, 80], ['Lovran', 90, 75],
      ['Opatija', 95, 75], ['Rijeka', 105, 80], ['Krk', 130, 105], ['Trieste', 125, 100, 'IT'], ['Ljubljana', 205, 150, 'SI'],
    ],
  },
  {
    id: 'rijeka', city: { en: 'Rijeka' }, iata: 'RJK', country: 'HR',
    blurb: {
      en: 'Rijeka Airport is on the island of Krk, near Omišalj, linked to the mainland by the Krk Bridge. It is the nearest airport to the Opatija Riviera, the resorts of Krk and the Crikvenica coast.',
      hr: 'Zračna luka Rijeka nalazi se na otoku Krku, kod Omišlja, a s kopnom je povezuje Krčki most. Najbliža je zračna luka za opatijsku rivijeru, ljetovališta na Krku i crikveničko primorje.',
      de: 'Der Flughafen Rijeka liegt auf der Insel Krk bei Omišalj und ist über die Krk-Brücke mit dem Festland verbunden. Er ist der nächstgelegene Flughafen für die Riviera von Opatija, die Ferienorte auf Krk und die Küste um Crikvenica.',
    },
    dests: [
      ['Omišalj', 4, 8], ['Njivice', 8, 12], ['Malinska', 14, 18], ['Krk Town', 27, 30], ['Punat', 30, 35],
      ['Vrbnik', 30, 35], ['Valbiska Ferry Port', 30, 32], ['Baška', 45, 50], ['Kraljevica', 12, 15], ['Rijeka', 28, 30],
      ['Crikvenica', 28, 30], ['Selce', 32, 35], ['Novi Vinodolski', 38, 40], ['Opatija', 42, 40], ['Lovran', 48, 45],
      ['Senj', 60, 60], ['Pula', 130, 105], ['Zagreb', 175, 115], ['Ljubljana', 145, 110, 'SI'],
    ],
  },
  {
    id: 'ljubljana', city: { en: 'Ljubljana' }, iata: 'LJU', country: 'SI',
    blurb: {
      en: 'Ljubljana Airport (Jože Pučnik) is at Brnik, about 26 km north of the capital. It is well placed for Lake Bled, the Julian Alps and the Slovenian coast, and for onward travel to Istria and Kvarner in Croatia.',
      hr: 'Zračna luka Jožeta Pučnika nalazi se na Brniku, oko 26 km sjeverno od Ljubljane. Blizu su Bled, Julijske Alpe i slovenska obala, a odavde se lako nastavlja i prema Istri i Kvarneru.',
      de: 'Der Flughafen Ljubljana (Jože Pučnik) liegt in Brnik, rund 26 km nördlich der Hauptstadt. Von hier sind der Bleder See, die Julischen Alpen und die slowenische Küste gut erreichbar, ebenso Istrien und die Kvarner Bucht in Kroatien.',
    },
    dests: [
      ['Ljubljana', 26, 25], ['Kranj', 9, 12], ['Škofja Loka', 20, 22], ['Kamnik', 22, 25], ['Bled', 35, 30],
      ['Bohinj', 60, 55], ['Kranjska Gora', 65, 50], ['Postojna', 75, 50], ['Celje', 95, 65], ['Bovec', 125, 110],
      ['Koper', 130, 80], ['Portorož', 145, 90], ['Piran', 148, 95], ['Rogaška Slatina', 130, 95], ['Maribor', 150, 95],
      ['Klagenfurt', 75, 65, 'AT'], ['Villach', 90, 65, 'AT'], ['Graz', 215, 135, 'AT'], ['Trieste', 120, 80, 'IT'],
      ['Venice', 265, 165, 'IT', 'venice'], ['Zagreb', 165, 110, 'HR'], ['Rijeka', 140, 100, 'HR'], ['Opatija', 140, 100, 'HR'],
      ['Umag', 175, 125, 'HR'], ['Poreč', 205, 145, 'HR'], ['Rovinj', 225, 160, 'HR'],
    ],
  },
  {
    id: 'trieste', city: { en: 'Trieste', hr: 'Trst', de: 'Triest' }, iata: 'TRS', country: 'IT',
    blurb: {
      en: 'Trieste Airport is at Ronchi dei Legionari, about 35 km north-west of Trieste. Besides Friuli Venezia Giulia, it is one of the closest airports to the Slovenian coast and to Umag, Poreč and Rovinj in Croatian Istria.',
      hr: 'Zračna luka Trst nalazi se u mjestu Ronchi dei Legionari, oko 35 km sjeverozapadno od Trsta. Osim Furlanije-Julijske krajine, jedna je od najbližih zračnih luka za slovensku obalu te Umag, Poreč i Rovinj u Istri.',
      de: 'Der Flughafen Triest liegt in Ronchi dei Legionari, rund 35 km nordwestlich von Triest. Neben Friaul-Julisch Venetien ist er einer der nächstgelegenen Flughäfen für die slowenische Küste sowie für Umag, Poreč und Rovinj in Istrien.',
    },
    dests: [
      ['Trieste', 35, 35], ['Monfalcone', 5, 10], ['Grado', 22, 25], ['Gorizia', 22, 25], ['Udine', 40, 35],
      ['Lignano Sabbiadoro', 60, 55], ['Venice', 125, 85, 'IT', 'venice'], ['Nova Gorica', 25, 30, 'SI'], ['Lipica', 45, 40, 'SI'],
      ['Koper', 55, 45, 'SI'], ['Izola', 62, 52, 'SI'], ['Portorož', 70, 60, 'SI'], ['Piran', 73, 65, 'SI'],
      ['Postojna', 80, 55, 'SI'], ['Ljubljana', 130, 85, 'SI'], ['Bled', 175, 120, 'SI'], ['Umag', 80, 70, 'HR'],
      ['Novigrad', 95, 80, 'HR'], ['Poreč', 110, 90, 'HR'], ['Rovinj', 135, 105, 'HR'], ['Pula', 155, 120, 'HR'],
      ['Rijeka', 110, 85, 'HR'], ['Opatija', 115, 90, 'HR'],
    ],
  },
  {
    id: 'venice', city: { en: 'Venice', hr: 'Venecija', de: 'Venedig' }, iata: 'VCE', country: 'IT',
    blurb: {
      en: 'Venice Marco Polo Airport is at Tessera, on the edge of the lagoon about 13 km by road from Piazzale Roma. Besides Venice and the Veneto beaches, it is a common arrival point for Slovenia and for Istria in Croatia.',
      hr: 'Zračna luka Marco Polo nalazi se u mjestu Tessera, uz rub lagune, oko 13 km cestom od Piazzale Roma. Osim Venecije i plaža Veneta, čest je dolazni aerodrom za Sloveniju i Istru.',
      de: 'Der Flughafen Venedig Marco Polo liegt in Tessera am Rand der Lagune, rund 13 km auf der Straße vom Piazzale Roma entfernt. Neben Venedig und den Stränden Venetiens ist er ein häufiger Ankunftsflughafen für Slowenien und Istrien.',
    },
    dests: [
      ['Venice', 13, 20, 'IT', 'venice'], ['Mestre', 10, 15], ['Treviso', 30, 30], ['Jesolo', 35, 40], ['Padua', 45, 40],
      ['Caorle', 55, 50], ['Bibione', 85, 65], ['Lignano Sabbiadoro', 90, 70], ['Udine', 120, 80], ['Verona', 125, 80],
      ['Cortina d\'Ampezzo', 150, 120], ['Trieste', 150, 95], ['Koper', 175, 110, 'SI'], ['Portorož', 190, 125, 'SI'],
      ['Ljubljana', 240, 150, 'SI'], ['Bled', 260, 165, 'SI'], ['Umag', 195, 130, 'HR'], ['Novigrad', 210, 140, 'HR'],
      ['Poreč', 225, 150, 'HR'], ['Rovinj', 250, 165, 'HR'], ['Pula', 270, 180, 'HR'], ['Rijeka', 225, 145, 'HR'],
      ['Opatija', 230, 150, 'HR'],
    ],
  },
  {
    id: 'treviso', city: { en: 'Treviso' }, iata: 'TSF', country: 'IT',
    blurb: {
      en: 'Treviso Airport (Antonio Canova) is about 5 km from the centre of Treviso and around 40 km from Venice. It is used mainly by low-cost airlines and serves Venice, the Veneto coast and the Dolomites.',
      hr: 'Zračna luka Treviso (Antonio Canova) nalazi se oko 5 km od središta Trevisa i oko 40 km od Venecije. Koriste je uglavnom niskotarifni prijevoznici, a odavde se putuje u Veneciju, na obalu Veneta i u Dolomite.',
      de: 'Der Flughafen Treviso (Antonio Canova) liegt rund 5 km vom Zentrum Trevisos und etwa 40 km von Venedig entfernt. Er wird vor allem von Billigfluggesellschaften genutzt und bedient Venedig, die Küste Venetiens und die Dolomiten.',
    },
    dests: [
      ['Treviso', 5, 10], ['Mestre', 30, 30], ['Venice', 40, 40, 'IT', 'venice'], ['Jesolo', 45, 45], ['Padua', 55, 50],
      ['Caorle', 60, 55], ['Bibione', 90, 70], ['Lignano Sabbiadoro', 95, 75], ['Cortina d\'Ampezzo', 130, 110],
      ['Trieste', 150, 100], ['Ljubljana', 235, 150, 'SI'], ['Umag', 200, 135, 'HR'], ['Poreč', 230, 155, 'HR'],
      ['Rovinj', 255, 170, 'HR'],
    ],
  },
  {
    id: 'vienna', city: { en: 'Vienna', hr: 'Beč', de: 'Wien' }, iata: 'VIE', country: 'AT',
    blurb: {
      en: 'Vienna Airport is in Schwechat, about 20 km south-east of the city centre. It is Austria\'s largest airport and a practical starting point for Bratislava, Budapest, Brno and the south of the country.',
      hr: 'Zračna luka Beč nalazi se u Schwechatu, oko 20 km jugoistočno od središta grada. Najveća je austrijska zračna luka i praktična polazna točka za Bratislavu, Budimpeštu, Brno i jug zemlje.',
      de: 'Der Flughafen Wien liegt in Schwechat, rund 20 km südöstlich des Stadtzentrums. Er ist der größte Flughafen Österreichs und ein praktischer Ausgangspunkt für Bratislava, Budapest, Brünn und den Süden des Landes.',
    },
    dests: [
      ['Vienna City Centre', 20, 25], ['Vienna Central Station', 18, 22], ['Parndorf', 30, 25], ['Baden bei Wien', 35, 30],
      ['Eisenstadt', 45, 40], ['Wiener Neustadt', 55, 40], ['Semmering', 95, 65], ['Krems', 95, 65], ['Melk', 105, 70],
      ['Graz', 200, 120], ['Linz', 205, 125], ['Salzburg', 315, 180], ['Bratislava', 60, 45, 'SK'], ['Sopron', 75, 60, 'HU'],
      ['Győr', 110, 70, 'HU'], ['Budapest', 230, 140, 'HU'], ['Brno', 150, 100, 'CZ'], ['Prague', 330, 210, 'CZ'],
      ['Maribor', 255, 150, 'SI'], ['Ljubljana', 385, 225, 'SI'], ['Zagreb', 375, 225, 'HR'],
    ],
  },
  {
    id: 'graz', city: { en: 'Graz' }, iata: 'GRZ', country: 'AT',
    blurb: {
      en: 'Graz Airport is at Feldkirchen, about 10 km south of the city. It is close to the Slovenian border, so it also works well for Maribor and north-east Slovenia and for the Styrian spa towns.',
      hr: 'Zračna luka Graz nalazi se u Feldkirchenu, oko 10 km južno od grada. Blizu je slovenske granice pa je praktična i za Maribor i sjeveroistočnu Sloveniju te za štajerske toplice.',
      de: 'Der Flughafen Graz liegt in Feldkirchen, rund 10 km südlich der Stadt. Er liegt nahe der slowenischen Grenze und eignet sich daher auch für Maribor und Nordostslowenien sowie für die steirischen Thermenorte.',
    },
    dests: [
      ['Graz', 10, 15], ['Leibnitz', 30, 25], ['Bad Gleichenberg', 60, 50], ['Bad Waltersdorf', 60, 45], ['Loipersdorf', 70, 55],
      ['Bad Radkersburg', 75, 60], ['Klagenfurt', 135, 85], ['Villach', 170, 105], ['Schladming', 190, 125], ['Vienna', 200, 120],
      ['Maribor', 65, 45, 'SI'], ['Ptuj', 90, 60, 'SI'], ['Ljubljana', 195, 120, 'SI'], ['Bled', 220, 135, 'SI'],
      ['Varaždin', 130, 90, 'HR'], ['Zagreb', 185, 115, 'HR'],
    ],
  },
  {
    id: 'klagenfurt', city: { en: 'Klagenfurt' }, iata: 'KLU', country: 'AT',
    blurb: {
      en: 'Klagenfurt Airport is about 5 km north of the city centre, near Lake Wörthersee. It serves Carinthia\'s lakes and ski areas and is a short drive from the Slovenian Alps.',
      hr: 'Zračna luka Klagenfurt nalazi se oko 5 km sjeverno od središta grada, blizu jezera Wörthersee. Odavde se putuje na koruška jezera i skijališta, a slovenske Alpe su na kratkoj vožnji.',
      de: 'Der Flughafen Klagenfurt liegt rund 5 km nördlich des Stadtzentrums, nahe dem Wörthersee. Er bedient die Kärntner Seen und Skigebiete und ist nur eine kurze Fahrt von den slowenischen Alpen entfernt.',
    },
    dests: [
      ['Klagenfurt', 5, 10], ['Pörtschach', 18, 18], ['Velden am Wörthersee', 25, 22], ['Villach', 45, 35],
      ['Bad Kleinkirchheim', 65, 55], ['Nassfeld', 100, 75], ['Graz', 135, 85], ['Kranjska Gora', 75, 55, 'SI'],
      ['Bled', 80, 60, 'SI'], ['Ljubljana', 85, 70, 'SI'],
    ],
  },
  {
    id: 'sarajevo', city: { en: 'Sarajevo' }, iata: 'SJJ', country: 'BA',
    blurb: {
      en: 'Sarajevo Airport is in Butmir, about 10 km south-west of the old town. It is the main airport of Bosnia and Herzegovina and the closest one to the Jahorina and Bjelašnica ski resorts.',
      hr: 'Zračna luka Sarajevo nalazi se u Butmiru, oko 10 km jugozapadno od Baščaršije. Glavna je zračna luka Bosne i Hercegovine i najbliža skijalištima Jahorina i Bjelašnica.',
      de: 'Der Flughafen Sarajevo liegt in Butmir, rund 10 km südwestlich der Altstadt. Er ist der wichtigste Flughafen von Bosnien und Herzegowina und der nächstgelegene für die Skigebiete Jahorina und Bjelašnica.',
    },
    dests: [
      ['Sarajevo City Centre', 10, 20], ['Ilidža', 4, 10], ['Baščaršija', 12, 25], ['Bjelašnica', 25, 35], ['Pale', 25, 30],
      ['Jahorina', 30, 40], ['Visoko', 35, 30], ['Konjic', 55, 55], ['Zenica', 75, 55], ['Foča', 75, 85], ['Travnik', 90, 75],
      ['Višegrad', 115, 120], ['Mostar', 125, 120], ['Tuzla', 125, 125], ['Međugorje', 150, 145], ['Jajce', 160, 150],
      ['Banja Luka', 195, 180], ['Neum', 195, 190], ['Makarska', 200, 200, 'HR'], ['Split', 240, 230, 'HR'],
      ['Dubrovnik', 240, 240, 'HR'], ['Belgrade', 300, 300, 'RS'],
    ],
  },
  {
    id: 'tuzla', city: { en: 'Tuzla' }, iata: 'TZL', country: 'BA',
    blurb: {
      en: 'Tuzla Airport is at Dubrave, about 12 km south-east of Tuzla. It is used mainly by low-cost airlines and serves north-east Bosnia as well as nearby parts of Croatia and Serbia.',
      hr: 'Zračna luka Tuzla nalazi se u Dubravama, oko 12 km jugoistočno od Tuzle. Koriste je uglavnom niskotarifni prijevoznici, a pokriva sjeveroistočnu Bosnu te obližnje dijelove Hrvatske i Srbije.',
      de: 'Der Flughafen Tuzla liegt in Dubrave, rund 12 km südöstlich von Tuzla. Er wird vor allem von Billigfluggesellschaften genutzt und bedient Nordostbosnien sowie nahe Teile Kroatiens und Serbiens.',
    },
    dests: [
      ['Tuzla', 12, 15], ['Živinice', 5, 8], ['Lukavac', 25, 25], ['Srebrenik', 35, 35], ['Gračanica', 50, 50],
      ['Zvornik', 55, 55], ['Brčko', 60, 65], ['Bijeljina', 70, 75], ['Doboj', 70, 65], ['Orašje', 85, 80],
      ['Zenica', 115, 120], ['Sarajevo', 120, 125], ['Banja Luka', 175, 170], ['Županja', 90, 85, 'HR'],
      ['Slavonski Brod', 120, 120, 'HR'], ['Osijek', 125, 130, 'HR'], ['Belgrade', 195, 190, 'RS'],
    ],
  },
  {
    id: 'banja-luka', city: { en: 'Banja Luka' }, iata: 'BNX', country: 'BA',
    blurb: {
      en: 'Banja Luka Airport is at Mahovljani, about 23 km north of the city. It serves the north-west of Bosnia and Herzegovina and is close to the Croatian border at Gradiška.',
      hr: 'Zračna luka Banja Luka nalazi se u Mahovljanima, oko 23 km sjeverno od grada. Pokriva sjeverozapad Bosne i Hercegovine i blizu je graničnog prijelaza s Hrvatskom kod Gradiške.',
      de: 'Der Flughafen Banja Luka liegt in Mahovljani, rund 23 km nördlich der Stadt. Er bedient den Nordwesten von Bosnien und Herzegowina und liegt nahe der kroatischen Grenze bei Gradiška.',
    },
    dests: [
      ['Banja Luka', 23, 25], ['Laktaši', 8, 10], ['Gradiška', 28, 25], ['Prnjavor', 45, 40], ['Prijedor', 70, 60],
      ['Mrkonjić Grad', 75, 65], ['Teslić', 90, 85], ['Doboj', 95, 75], ['Jajce', 95, 85], ['Bihać', 160, 150],
      ['Tuzla', 160, 150], ['Sarajevo', 215, 190], ['Slavonski Brod', 110, 90, 'HR'], ['Zagreb', 185, 130, 'HR'],
    ],
  },
  {
    id: 'mostar', city: { en: 'Mostar' }, iata: 'OMO', country: 'BA',
    blurb: {
      en: 'Mostar Airport is at Ortiješ, about 7 km south of the city. It is the nearest airport to Međugorje and a convenient arrival point for Herzegovina and the southern Dalmatian coast.',
      hr: 'Zračna luka Mostar nalazi se u Ortiješu, oko 7 km južno od grada. Najbliža je zračna luka Međugorju i praktična za Hercegovinu i južnu dalmatinsku obalu.',
      de: 'Der Flughafen Mostar liegt in Ortiješ, rund 7 km südlich der Stadt. Er ist der nächstgelegene Flughafen für Međugorje und ein praktischer Ankunftsort für die Herzegowina und die süddalmatinische Küste.',
    },
    dests: [
      ['Mostar', 7, 12], ['Blagaj', 8, 12], ['Međugorje', 25, 30], ['Počitelj', 25, 25], ['Čapljina', 30, 30],
      ['Stolac', 35, 35], ['Neum', 65, 65], ['Konjic', 75, 70], ['Trebinje', 110, 105], ['Sarajevo', 130, 125],
      ['Ploče', 60, 55, 'HR'], ['Makarska', 95, 95, 'HR'], ['Dubrovnik', 135, 135, 'HR'], ['Split', 165, 135, 'HR'],
    ],
  },
  {
    id: 'belgrade', city: { en: 'Belgrade', hr: 'Beograd', de: 'Belgrad' }, iata: 'BEG', country: 'RS',
    blurb: {
      en: 'Belgrade Nikola Tesla Airport is in Surčin, about 18 km west of the city centre. It is Serbia\'s main airport, open and busy all year, with Novi Sad about an hour away.',
      hr: 'Zračna luka Nikola Tesla nalazi se u Surčinu, oko 18 km zapadno od središta Beograda. Glavna je zračna luka Srbije, prometna cijele godine, a Novi Sad je udaljen oko sat vremena.',
      de: 'Der Flughafen Belgrad Nikola Tesla liegt in Surčin, rund 18 km westlich des Stadtzentrums. Er ist der wichtigste Flughafen Serbiens und ganzjährig stark frequentiert; Novi Sad ist etwa eine Stunde entfernt.',
    },
    dests: [
      ['Belgrade City Centre', 18, 25], ['New Belgrade', 12, 18], ['Zemun', 12, 18], ['Pančevo', 35, 40],
      ['Sremska Mitrovica', 60, 45], ['Šabac', 75, 60], ['Novi Sad', 80, 60], ['Zrenjanin', 90, 80], ['Vršac', 105, 90],
      ['Kragujevac', 150, 100], ['Subotica', 185, 115], ['Vrnjačka Banja', 205, 150], ['Zlatibor', 215, 190],
      ['Niš', 250, 150], ['Kopaonik', 290, 240], ['Bijeljina', 125, 110, 'BA'], ['Tuzla', 205, 190, 'BA'],
      ['Sarajevo', 300, 300, 'BA'], ['Banja Luka', 325, 240, 'BA'], ['Osijek', 185, 130, 'HR'], ['Zagreb', 390, 230, 'HR'],
      ['Timișoara', 160, 140, 'RO'], ['Budapest', 380, 230, 'HU'],
    ],
  },
  {
    id: 'nis', city: { en: 'Niš' }, iata: 'INI', country: 'RS',
    blurb: {
      en: 'Niš Constantine the Great Airport is about 5 km north-west of the city centre. It serves southern Serbia, including the Kopaonik ski area, and travellers heading on to Bulgaria and North Macedonia.',
      hr: 'Zračna luka Konstantin Veliki nalazi se oko 5 km sjeverozapadno od središta Niša. Odavde se putuje po južnoj Srbiji, uključujući skijalište Kopaonik, te dalje prema Bugarskoj i Sjevernoj Makedoniji.',
      de: 'Der Flughafen Niš Konstantin der Große liegt rund 5 km nordwestlich des Stadtzentrums. Er bedient Südserbien samt dem Skigebiet Kopaonik sowie Reisende, die nach Bulgarien und Nordmazedonien weiterfahren.',
    },
    dests: [
      ['Niš', 5, 10], ['Niška Banja', 12, 15], ['Prokuplje', 35, 35], ['Leskovac', 45, 40], ['Sokobanja', 60, 60],
      ['Pirot', 75, 55], ['Kruševac', 85, 65], ['Stara Planina', 85, 100], ['Vranje', 110, 75], ['Kopaonik', 125, 135],
      ['Belgrade', 240, 150], ['Sofia', 160, 140, 'BG'], ['Skopje', 205, 135, 'MK'],
    ],
  },
];

export interface Route {
  id: string; // language-independent key (English slug)
  slug: L;
  airport: Airport;
  dest: L;
  km: number;
  min: number;
  country: string;
  crossBorder: boolean;
  borderCheck: boolean;
  note?: L;
  car: number;
  van: number;
}
export interface Airport {
  id: string;
  iata: string;
  country: string;
  city: L;
  name: L;
  hubSlug: L;
  blurb: L;
  routes: Route[];
}

const each = (fn: (l: Lang) => string) => Object.fromEntries(langs.map((l) => [l, fn(l)])) as L;

export const airports: Airport[] = raw.map((a) => {
  const city: L = { en: a.city.en, hr: a.city.hr ?? a.city.en, de: a.city.de ?? a.city.en };
  const airport: Airport = {
    id: a.id, iata: a.iata, country: a.country, city, blurb: a.blurb, routes: [],
    name: each((l) => ui[l].airport(city[l])),
    hubSlug: each((l) => ui[l].hubSlug(slugify(city[l], l))),
  };
  airport.routes = a.dests
    .map(([name, km, min, country, noteKey]) => {
      const c = country ?? a.country;
      const crossBorder = c !== a.country;
      const dest = loc(name);
      return {
        id: `${a.id}-airport-to-${slugify(name)}-transfer`,
        slug: each((l) => ui[l].routeSlug(slugify(city[l], l), slugify(dest[l], l))),
        airport, dest, km, min, country: c, crossBorder,
        borderCheck: crossBorder && (nonSchengen.has(c) || nonSchengen.has(a.country)),
        note: noteKey ? notes[noteKey] : undefined,
        car: price('car', km, crossBorder), van: price('van', km, crossBorder),
      };
    })
    .sort((x, y) => x.km - y.km);
  return airport;
});

export const routes: Route[] = airports.flatMap((a) => a.routes);
export const routeById = (id: string) => routes.find((r) => r.id === id)!;
