import { site } from '../data/site';
import type { UI } from './en';

const W = site.freeWaitMinutes, C = site.freeCancelHours, D = site.depositPercent,
  R = site.returnDiscountPercent, N = site.nightSurchargePercent, LEAD = site.minLeadHours;

const money = (n: number) => `${n} €`;
const dur = (min: number) => {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};
// Croatian plural forms: 1 ruta, 2 rute, 5 ruta
const pl = (n: number, one: string, few: string, many: string) => {
  const d = n % 10, h = n % 100;
  if (d === 1 && h !== 11) return one;
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return few;
  return many;
};
// "Zračna luka" declines, the city name stays in the nominative.
const ap = (city: string) => `Zračna luka ${city}`;
const apGen = (city: string) => `Zračne luke ${city}`;
const apAcc = (city: string) => `Zračnu luku ${city}`;
// Destinations are never declined: routes are written as "Zračna luka X – Y".
const rel = (city: string, dest: string) => `${ap(city)} – ${dest}`;

const hr: UI = {
  htmlLang: 'hr', label: 'HR', cur: 'post',
  money, dur,
  slugs: { group: 'grupni-transferi', faq: 'pomoc', contact: 'kontakt', terms: 'uvjeti', privacy: 'privatnost', book: 'rezervacija' },
  airport: ap,
  hubSlug: (c: string) => `transfer-zracna-luka-${c}`,
  routeSlug: (c: string, d: string) => `transfer-zracna-luka-${c}-${d}`,
  routeName: rel,

  nav: { airports: 'Zračne luke', vehicles: 'Vozila', groups: 'Grupe', help: 'Pomoć', book: 'Rezerviraj', main: 'Glavni izbornik', language: 'Jezik' },
  foot: {
    about: 'Privatni transferi iz zračnih luka po fiksnoj cijeni u Hrvatskoj, Sloveniji, Italiji, Austriji, Bosni i Hercegovini i Srbiji.',
    airports: 'Zračne luke', routes: 'Rute', service: 'Usluga', allAirports: 'Sve zračne luke',
    group: 'Grupni transferi', help: 'Pomoć', contact: 'Kontakt', terms: 'Uvjeti poslovanja', privacy: 'Zaštita privatnosti',
    legal: 'Transfere dogovaramo u ime licenciranih lokalnih prijevoznika koji obavljaju vožnju.',
  },
  widget: {
    tripType: 'Vrsta putovanja', oneWay: 'U jednom smjeru', ret: 'Povratno', from: 'Polazište', to: 'Odredište', date: 'Datum', time: 'Vrijeme polaska', pax: 'Putnici',
    paxN: (n: number) => `${n} ${pl(n, 'putnik', 'putnika', 'putnika')}`, nineOrMore: '9 ili više',
    fixed: 'Fiksna cijena', choose: 'Odaberite odredište', prompt: 'Odaberite odredište i odmah vidite cijenu.',
    car: 'Automobil do 3 putnika', van: 'Kombi do 8 putnika', per: ', cijena po vozilu. Cestarine i porezi uključeni.',
    both: `, oba smjera, povratak ${R} % jeftiniji.`, onReq: 'Na upit',
    groupNote: 'Minibus ili autobus. Ponudu šaljemo u roku od sat vremena.',
    go: 'Nastavi na rezervaciju', goGroup: 'Zatraži ponudu za grupu',
    cancel: `Besplatno otkazivanje do ${C} sata prije polaska`,
  },
  promises: [
    { t: 'Cijena je fiksna', d: 'Ono što vidite pri rezervaciji, to i platite. Cestarine, gorivo i porezi su uključeni.' },
    { t: `${W} minuta besplatnog čekanja`, d: 'Računa se od trenutka kad vaš let stvarno sleti, a ne od reda letenja.' },
    { t: 'Besplatno otkazivanje', d: `Planovi se mijenjaju. Otkažite do ${C} sata prije polaska bez ikakvog troška.` },
    { t: 'Dječje sjedalice bez naplate', d: 'Javite nam dob djece i odgovarajuće sjedalice bit će postavljene prije vašeg dolaska.' },
  ],
  included: [
    'Fiksna cijena po vozilu, a ne po osobi',
    `${W} minuta besplatnog čekanja nakon slijetanja`,
    'Praćenje leta, pa se doček prilagođava stvarnom vremenu dolaska',
    'Vozač u dolaznoj dvorani s natpisom s vašim imenom',
    'Dječje sjedalice i podmetači na zahtjev',
    `Besplatno otkazivanje do ${C} sata prije polaska`,
    'Cestarine, gorivo i porezi',
  ],
  faq: [
    { q: 'Što ako moj let kasni?', a: `Pratimo broj vašeg leta i doček pomičemo na stvarno vrijeme slijetanja. Vozač čeka ${W} minuta nakon slijetanja bez naplate, što je obično dovoljno za kontrolu putovnica i preuzimanje prtljage.` },
    { q: 'Gdje me čeka vozač?', a: 'Vozač vas čeka u dolaznoj dvorani, odmah nakon izlaza iz prostora za preuzimanje prtljage, s natpisom s vašim imenom. Prije transfera dobivate ime i broj telefona vozača na WhatsApp ili e-poštom.' },
    { q: 'Kako se plaća?', a: `Birate pri rezervaciji: cijeli iznos karticom, ${D} % pologa karticom i ostatak vozaču, ili cijeli iznos vozaču u gotovini.` },
    { q: 'Mogu li otkazati ili promijeniti rezervaciju?', a: `Da. Otkazivanje je besplatno do ${C} sata prije polaska, a vrijeme ili adresu možete promijeniti bez naknade tako da nam pošaljete poruku.` },
    { q: 'Je li cijena po osobi ili po vozilu?', a: 'Po vozilu. Cijena automobila vrijedi za najviše 3 putnika, a cijena kombija za najviše 8, uključujući uobičajenu prtljagu. Cestarine, gorivo i porezi su uključeni.' },
    { q: 'Imate li dječje sjedalice?', a: 'Da, dječje sjedalice i podmetači su besplatni. Pri rezervaciji navedite dob svakog djeteta kako bismo postavili odgovarajuću sjedalicu.' },
    { q: 'Koliko unaprijed trebam rezervirati?', a: `Online rezervacija moguća je do ${LEAD} sati prije polaska. Za sve ranije od toga javite nam se na WhatsApp i provjerit ćemo raspoloživost.` },
    { q: 'Ima nas više od 8. Možete li pomoći?', a: 'Da. Za 9 ili više putnika organiziramo minibus ili autobus. Pošaljite upit za grupu i ponudu dobivate u roku od sat vremena.' },
  ],
  home: {
    title: 'Airport Transfers | Privatni transferi iz zračne luke po fiksnoj cijeni',
    desc: (n: number) => `Privatni transferi iz ${n} ${pl(n, 'zračne luke', 'zračne luke', 'zračnih luka')} u šest zemalja. Fiksna cijena vidljiva prije rezervacije, ${W} min besplatnog čekanja, besplatno otkazivanje.`,
    h1: 'Privatni transferi iz zračne luke. Cijenu znate prije slijetanja.',
    lead: (n: number) => `Vozač vas dočekuje u dolaznoj dvorani u ${n} ${pl(n, 'zračnoj luci', 'zračne luke', 'zračnih luka')} u šest zemalja, od Beča do Dubrovnika, i vozi vas do vrata. Automobil do 3 putnika, kombi do 8.`,
    airportsH2: (n: number, m: number) => `${n} ${pl(n, 'zračna luka', 'zračne luke', 'zračnih luka')}, ${m} ${pl(m, 'ruta', 'rute', 'ruta')} s cijenom.`,
    airportsP: 'Otvorite zračnu luku i pogledajte sva odredišta i cijene.',
    destinations: (n: number) => `${n} ${pl(n, 'odredište', 'odredišta', 'odredišta')}`,
    from: (p: string) => `od ${p}`,
    vehiclesH2: 'Birate prema broju putnika.',
    vehiclesP: 'Cijena vrijedi za cijelo vozilo, pa je ista putuje li jedna osoba ili je vozilo puno.',
    stepsH2: 'Kako izgleda dan putovanja.',
    steps: [
      { t: 'Rezervirate online', d: 'Odaberete rutu, datum i broj putnika. Cijena je na ekranu prije nego što upišete ijedan podatak.' },
      { t: 'Šaljemo podatke o vozaču', d: 'Potvrdu dobivate odmah, a ime i broj telefona vozača prije putovanja.' },
      { t: 'Susret u dolaznoj dvorani', d: 'Vozač prati vaš let, čeka s natpisom s vašim imenom i nosi prtljagu do vozila.' },
    ],
    examplesH2: 'Nekoliko ruta i njihove cijene.',
    examplesP: 'Cijene automobila do 3 putnika, u jednom smjeru.',
    faqH2: 'Prije rezervacije.',
    faqP: ['Još niste sigurni? Pišite nam na ', 'WhatsApp', '. Odgovaramo danju i noću.'],
    ctaH2: 'Znate svoj let? Pogledajte cijenu.',
    ctaBtn: 'Pronađi transfer',
  },
  fleet: {
    car: 'Automobil', van: 'Kombi', coach: 'Minibus i autobus',
    pax: 'Putnici', luggage: 'Prtljaga', vehicle: 'Vozilo',
    carPax: '1 do 3', carLug: '3 velika kovčega', carVeh: 'Limuzina ili karavan',
    vanPax: '4 do 8', vanLug: '8 velikih kovčega', vanVeh: 'Putnički kombi',
    coachPax: '9 do 55', coachLug: 'Jedan kovčeg po osobi', coachVeh: 'Minibus ili turistički autobus',
    fixedEvery: 'Fiksna cijena na svakoj ruti', perVehicle: 'po vozilu, u jednom smjeru',
    bookCar: 'Rezerviraj automobil', bookVan: 'Rezerviraj kombi', onReq: 'Na upit', quoteHour: 'ponuda u roku od sat vremena',
    requestQuote: 'Zatražite ponudu', tail: ' i odgovor stiže u roku od sat vremena',
  },
  hub: {
    home: 'Početna',
    title: (city: string, iata: string, min: number) => `Transfer ${ap(city)} (${iata}) | fiksna cijena od ${min} €`,
    desc: (city: string, n: number, min: number) => `Privatni transferi iz ${apGen(city)} do ${n} odredišta. Automobil do 3, kombi do 8 putnika. Fiksne cijene od ${min} €, ${W} min besplatnog čekanja, besplatno otkazivanje.`,
    h1: (city: string) => `Transferi iz ${apGen(city)}`,
    lead: (city: string, iata: string, n: number) => `Privatni transferi iz ${apGen(city)} (${iata}), koju mnogi zovu i aerodrom ${city}, do ${n} odredišta. Vozač vas dočekuje u dolaznoj dvorani, a cijena je fiksna prije rezervacije.`,
    carLabel: 'automobil do 3 putnika', destLabel: 'odredišta',
    pricesH2: (city: string) => `Cijene iz ${apGen(city)}.`,
    pricesP: ['Po vozilu, u jednom smjeru, s uključenim cestarinama i porezima. Za 9 ili više putnika ', 'zatražite ponudu za minibus ili autobus', '.'],
    th: { dest: 'Odredište', dist: 'Udaljenost', time: 'Trajanje vožnje', car: 'Automobil, 1 do 3', van: 'Kombi, 4 do 8' },
    arrivingH2: (city: string) => `Dolazak u ${apAcc(city)}.`,
    arrivingP2: `Nakon što preuzmete prtljagu, izađite u dolaznu dvoranu. Vozač vas ondje čeka s natpisom s vašim imenom. Pratimo broj vašeg leta, pa se doček pomiče ako sletite ranije ili kasnije, a prvih ${W} minuta čekanja nakon slijetanja je besplatno.`,
    arrivingP3: (city: string) => `Vraćate se kući? Vozimo vas i natrag do ${apGen(city)}. Odaberite povratno putovanje pri rezervaciji i povratak je ${R} % jeftiniji.`,
    includedH3: 'Uključeno u svaku cijenu',
    faqH2: (city: string) => `Transferi iz ${apGen(city)}: prije rezervacije.`,
    otherH2: 'Ostale zračne luke.',
    faqPriceQ: (city: string) => `Koliko košta transfer iz ${apGen(city)}?`,
    faqPriceA: (city: string, dest: string, car: string, van: string) => `Ovisi o udaljenosti. Na primjer, relacija ${rel(city, dest)} stoji ${car} automobilom (do 3 putnika) i ${van} kombijem (do 8). Svaka ruta na ovoj stranici ima istaknutu fiksnu cijenu.`,
    service: (city: string) => `Transferi iz ${apGen(city)}`,
  },
  route: {
    title: (city: string, dest: string, car: number) => `Transfer ${rel(city, dest)} | ${car} €`,
    desc: (city: string, dest: string, km: number, d: string, car: string, van: string) => `Privatni transfer na relaciji ${rel(city, dest)}: ${km} km, oko ${d}. Automobil ${car}, kombi ${van}, fiksna cijena. ${W} min besplatnog čekanja, besplatno otkazivanje.`,
    h1: (city: string, dest: string) => `Transfer ${rel(city, dest)}`,
    lead: (city: string, dest: string) => `Privatno i od vrata do vrata. Vozač vas dočekuje u dolaznoj dvorani ${apGen(city)} i vozi ravno na vašu adresu na odredištu ${dest}.`,
    carLabel: 'automobil do 3 putnika', vanLabel: 'kombi do 8 putnika', about: (d: string) => `oko ${d}`,
    vehiclesH2: 'Vozila i cijene.',
    vehiclesP: (city: string, dest: string) => `${rel(city, dest)}, u jednom smjeru. Cijena vrijedi za cijelo vozilo.`,
    gettingH2: (city: string, dest: string) => `Kako od ${apGen(city)} do odredišta ${dest}.`,
    intro1: (city: string, iata: string, dest: string, km: number, d: string) => `Privatni transfer na relaciji ${ap(city)} (${iata}) – ${dest} vožnja je od vrata do vrata u vozilu samo za vas. Vozač vas dočekuje u dolaznoj dvorani, pomaže s prtljagom i vozi ravno na vašu adresu. Put je dug oko ${km} km i obično traje oko ${d}.`,
    introBorder: (a: string, b: string) => `Na ovoj se ruti prelazi državna granica (${a} – ${b}) uz graničnu kontrolu. Pripremite putovnice, a u srpnju i kolovozu računajte na dulje čekanje.`,
    introSchengen: (a: string, b: string) => `Na ovoj se ruti prelazi državna granica (${a} – ${b}). Obje su zemlje u schengenskom prostoru, pa se na granici u pravilu ne staje, a vinjeta i cestarine uključene su u cijenu.`,
    introLong: 'Na duljoj vožnji poput ove vozač će rado stati na kratku pauzu. Samo recite.',
    introShort: 'Vožnja je kratka, a uz unaprijed dogovorenu cijenu nema taksimetra ni iznenađenja na kraju.',
    returnP: (city: string, _dest: string) => `Vraćate se istim putem? Odaberite povratno putovanje pri rezervaciji i vožnja natrag do ${apGen(city)} je ${R} % jeftinija.`,
    includedH3: 'Uključeno u cijenu',
    faqH2: (city: string, dest: string) => `${rel(city, dest)}: prije rezervacije.`,
    moreH2: (city: string) => `Više transfera iz ${apGen(city)}.`,
    moreP: 'Cijene automobila do 3 putnika.',
    moreLink: (n: number) => `Pogledajte svih ${n} odredišta`,
    faqPriceQ: (city: string, dest: string) => `Koliko košta transfer ${rel(city, dest)}?`,
    faqPriceA: (car: string, van: string) => `Privatni automobil do 3 putnika stoji ${car}, a kombi do 8 putnika ${van}. Cijena je fiksna, po vozilu, i uključuje cestarine, gorivo i poreze.`,
    faqTimeQ: (city: string, dest: string) => `Koliko traje vožnja ${rel(city, dest)}?`,
    faqTimeA: (km: number, d: string) => `Vožnja je duga oko ${km} km i obično traje oko ${d}, ovisno o prometu i sezoni.`,
    faqBorderQ: 'Prelazi li se na ovoj ruti granica?',
    faqBorderA: (a: string, b: string) => `Da. Ruta prelazi granicu (${a} – ${b}) na kojoj se obavlja granična kontrola, pa svaki putnik treba važeću putovnicu ili osobnu iskaznicu koja se ondje priznaje. Ljeti čekanje na granici može produljiti putovanje.`,
    service: (city: string, dest: string) => `Privatni transfer ${rel(city, dest)}`,
    offerCar: 'Automobil, do 3 putnika', offerVan: 'Kombi, do 8 putnika', serviceType: 'Privatni transfer iz zračne luke',
  },
  book: {
    title: 'Rezervacija transfera | Airport Transfers', desc: 'Dovršite rezervaciju transfera iz zračne luke.',
    h1: 'Rezervirajte transfer', sub: 'Tri kratka koraka. Slanjem zahtjeva ništa se ne naplaćuje.',
    missing: ['Ruta još nije odabrana. Najprije ', 'odaberite zračnu luku i odredište', '.'],
    step1: '1. Vaše putovanje', step2: '2. Vaši podaci', step3: '3. Plaćanje',
    date: 'Datum polaska', time: 'Vrijeme slijetanja ili polaska', pax: 'Putnici', vehicle: 'Vozilo',
    carOpt: 'Automobil, do 3', vanOpt: 'Kombi, do 8', flight: 'Broj leta', flightPh: 'Na primjer FR 1234',
    seats: 'Dječje sjedalice, besplatno', address: 'Adresa odredišta ili hotel', addressPh: 'Ulica i broj, naziv hotela ili apartmana',
    addReturn: 'Dodaj povratni transfer', returnOff: `${R} % popusta na povratak`, rdate: 'Datum povratka', rtime: 'Vrijeme polaska na povratku',
    name: 'Ime i prezime', email: 'E-pošta', phone: 'Mobitel ili WhatsApp, s pozivnim brojem države', phonePh: '+385', notes: 'Napomena za vozača, nije obavezno',
    payFull: 'Platite cijeli iznos karticom', payFullSub: 'Uz potvrdu šaljemo poveznicu za sigurno plaćanje.',
    payDeposit: `Platite ${D} % pologa karticom`, payDepositSub: 'Ostatak plaćate vozaču, gotovinom ili karticom.',
    payCash: 'Platite vozaču u gotovini', payCashSub: 'Sada ne plaćate ništa. Rezervaciju potvrđujemo na WhatsApp.',
    tipLabel: 'Napojnica za vozača, nije obavezno. Cijeli iznos ide vozaču.', noTip: 'Bez napojnice',
    sendWa: 'Pošalji rezervaciju na WhatsApp', sendEmail: 'Pošalji rezervaciju e-poštom',
    confirmNote: `Raspoloživost potvrđujemo obično u nekoliko minuta. Besplatno otkazivanje vrijedi do ${C} sata prije polaska.`,
    summary: 'Vaš transfer', dest: (d: string) => `odredište: ${d}`, about: (km: number, d: string) => `${km} km, oko ${d}`,
    night: `Noćni polazak, 22:00 do 06:00, +${N} %`, retLine: `Povratak, ${R} % popusta`, tip: 'Napojnica',
    freeItems: 'Dječje sjedalice, čekanje, cestarine', free: 'Besplatno', total: 'Ukupno',
    doneH2: 'Vaš zahtjev je spreman za slanje.',
    doneP: 'Otvorio se u novom prozoru. Ondje pritisnite pošalji i uskoro vam stiže potvrda. Ako se ništa nije otvorilo, upotrijebite gumb ispod.',
    doneBtn: 'Ponovno otvori poruku',
    js: {
      vehCar: 'Automobil, do 3', vehVan: 'Kombi, do 8',
      payCash: 'Vozaču plaćate {t} u gotovini.',
      payDeposit: 'Nakon potvrde plaćate {n} karticom, a {r} vozaču.',
      payFull: 'Nakon potvrde plaćate {t} karticom.',
      errMissing: 'Nedostaju neki podaci. Ispunite sva polja i provjerite adresu e-pošte.',
      errLead: ['Online rezervacija zatvara se {h} sati prije polaska. Za raniji transfer ', 'javite nam se na WhatsApp', '.'],
      m: {
        head: 'ZAHTJEV ZA REZERVACIJU', route: 'Ruta', pickup: 'Polazak', at: 'u', flight: 'let', address: 'Adresa', pax: 'Putnici',
        car: 'automobil', van: 'kombi', seats: 'dječje sjedalice', ret: 'Povratak', name: 'Ime', email: 'E-pošta', phone: 'Telefon', notes: 'Napomena',
        payment: 'Plaćanje', full: 'cijeli iznos karticom', deposit: `${D} % pologa karticom, ostatak vozaču`, cash: 'gotovina vozaču',
        tip: 'Napojnica', total: 'UKUPNO', subject: 'Zahtjev za rezervaciju',
      },
    },
  },
  group: {
    title: 'Grupni transferi | Ponuda za minibus i autobus',
    desc: 'Transferi minibusom i autobusom za 9 do 55 putnika. Pošaljite rutu i datum i ponudu dobivate u roku od sat vremena.',
    h1: 'Grupni transferi minibusom i autobusom',
    sub: 'Za vjenčanja, sportske ekipe, konferencije i turističke grupe od 9 do 55 putnika. Pošaljite rutu, datum i broj putnika, a fiksnu ponudu šaljemo u roku od sat vremena.',
    formH2: 'Zatražite ponudu', from: 'Polazište', elsewhere: 'Drugo mjesto (navedite u napomeni)', to: 'Odredište', toPh: 'Grad, hotel ili mjesto događaja',
    date: 'Datum', pax: 'Putnici', name: 'Ime', contact: 'E-pošta ili WhatsApp', notes: 'Napomena: povratak, prtljaga, više polazišta',
    sendWa: 'Pošalji upit na WhatsApp', sendEmail: 'Pošalji upit e-poštom',
    minibusH: 'Minibus, 9 do 20 putnika', minibusP: 'Klimatiziran, s prostorom za jedan kovčeg po osobi.',
    coachH: 'Autobus, 21 do 55 putnika', coachP: 'Turistički autobus pune veličine s prtljažnim prostorom.',
    small: ['Osam ili manje putnika? Kombi ima fiksnu cijenu na svakoj ruti. ', 'Rezervirajte ga online', '.'],
    m: { head: 'UPIT ZA GRUPNI TRANSFER', from: 'Polazište', to: 'Odredište', date: 'Datum', pax: 'Putnici', name: 'Ime', contact: 'Kontakt', notes: 'Napomena', subject: 'Upit za grupni transfer', route: 'Ruta' },
  },
  help: {
    title: 'Pomoć | Plaćanje, kašnjenja, otkazivanje',
    desc: 'Odgovori o kašnjenju leta, dočeku vozača, plaćanju, otkazivanju, dječjim sjedalicama i grupnim transferima.',
    h1: 'Pomoć', sub: 'Pitanja koja putnici najčešće postavljaju prije rezervacije.', btn: 'Pronađi transfer',
  },
  contact: {
    title: 'Kontakt | Airport Transfers', desc: 'Javite nam se na WhatsApp ili e-poštom, 24 sata dnevno.',
    h1: 'Kontakt', sub: 'Odgovaramo svaki dan, u bilo koje doba. WhatsApp je najbrži način da nas dobijete, osobito na dan putovanja.', email: 'E-pošta',
  },
  terms: {
    title: 'Uvjeti poslovanja | Airport Transfers', desc: 'Uvjeti rezervacije, plaćanja, otkazivanja i čekanja.',
    h1: 'Uvjeti poslovanja', sub: 'Rezervacija, plaćanje, otkazivanje i vrijeme čekanja.',
    draft: 'NACRT. Ovaj je tekst radna verzija i prije objave treba ga dopuniti podacima o poslovanju i dati na pregled odvjetniku.',
    sections: [
      { h: '1. Tko smo', p: `${site.domain} je usluga rezervacije. Privatne transfere dogovaramo u ime i za račun licenciranih lokalnih prijevoznika. Ugovor o prijevozu sklapa se između putnika i prijevoznika koji obavlja vožnju. [Dodati naziv, adresu, matični broj i OIB.]` },
      { h: '2. Cijene', p: `Cijene vrijede po vozilu i uključuju gorivo, cestarine i poreze. Cijena potvrđena pri rezervaciji je konačna, osim ako se promijene ruta, datum, vrijeme ili broj putnika. Za polaske između 22:00 i 06:00 obračunava se dodatak od ${N} %, prikazan prije rezervacije.` },
      { h: '3. Plaćanje', p: `Možete platiti cijeli iznos karticom, ${D} % pologa karticom i ostatak vozaču, ili cijeli iznos vozaču u gotovini.` },
      { h: '4. Izmjene i otkazivanje', p: `Otkazivanje je besplatno do ${C} sata prije polaska i sav uplaćeni iznos vraća se u cijelosti. Kasnija otkazivanja i nedolazak naplaćuju se [iznos treba odrediti].` },
      { h: '5. Čekanje i kašnjenja', p: `Kod dočeka u zračnoj luci vozač čeka ${W} minuta nakon stvarnog slijetanja bez naplate. [Dodati pravila za dulje čekanje i polaske s adrese.]` },
      { h: '6. Prtljaga, djeca i ponašanje', p: '[Treba dopuniti.]' },
      { h: '7. Odgovornost i prigovori', p: '[Treba dopuniti.]' },
    ],
  },
  privacy: {
    title: 'Zaštita privatnosti | Airport Transfers', desc: 'Kako Airport Transfers koristi i štiti vaše osobne podatke.',
    h1: 'Zaštita privatnosti', sub: 'Što prikupljamo, zašto i koja su vaša prava.',
    draft: 'NACRT. Ovaj je tekst radna verzija i prije objave treba ga dopuniti i uskladiti s GDPR-om.',
    sections: [
      { h: 'Što prikupljamo', p: 'Za organizaciju transfera trebamo vaše ime, e-poštu, broj telefona, broj leta, podatke o polazištu i odredištu te napomene koje dodate.' },
      { h: 'Kako to koristimo', p: 'Te podatke koristimo samo za organizaciju i izvršenje transfera te za kontakt s vama u vezi s njim. Potrebne podatke prosljeđujemo prijevozniku i vozaču koji su dodijeljeni vašoj rezervaciji.' },
      { h: 'Koliko dugo čuvamo podatke', p: '[Dodati rok čuvanja.]' },
      { h: 'Vaša prava', p: `U svakom trenutku možete zatražiti kopiju svojih podataka, ispravak ili brisanje tako da pišete na ${site.email}. [Dodati podatke o voditelju obrade.]` },
    ],
  },
};

export default hr;
