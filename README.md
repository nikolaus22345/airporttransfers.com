# euairporttransfers.com

Static site built with Astro. Every airport and route page is generated from one data file, in three languages (English, Croatian, German).

## Commands
- `npm install` – once
- `npm run dev` – local preview at http://localhost:4321
- `npm run build` – builds the site into `dist/`

## Where to change things
- `src/data/site.ts` – WhatsApp number, phone, email, booking rules (TODO values must be replaced before launch)
- `src/data/airports.ts` – airports, destinations, km and minutes (estimates, verify before launch), place names per language
- `src/lib/pricing.ts` – price formula for car and van
- `src/i18n/en.ts`, `hr.ts`, `de.ts` – every text on the site, one file per language
- `src/styles/global.css` – design

## Adding a language
Copy `src/i18n/en.ts`, translate it, register it in `src/i18n/config.ts` and `src/i18n/index.ts`, and add the place names that differ to `src/data/airports.ts`.

## Deploy
Connect the repository to Vercel, Netlify or Cloudflare Pages (build command `npm run build`, output folder `dist`) and point the domain to it.
