// Regions that get extra, region-only content (for now, a section of the FAQ).
//
// A visitor's region comes from their country, which the browser gets from
// Cloudflare (see hooks/useVisitorRegion.ts). Language is separate: the text
// follows the language picker, so a visitor in Senegal browsing in English
// reads the regional questions in English.
//
// To add a region, add an entry here and its text under "regionalFaq.<id>" in
// locales/*/pages.json.
export interface Region {
   /** Key of its text under "regionalFaq" in each language's pages.json. */
   id: string;
   /** Used in the address to show the region on demand: /faq?region=<slug>. */
   slug: string;
   /** ISO country codes, as Cloudflare reports them. */
   countries: string[];
}

export const REGIONS: Region[] = [
   {
      id: "afriqueFrancophone",
      slug: "afrique-francophone",
      // African countries with French as an official language. Morocco, Algeria
      // and Tunisia (MA, DZ, TN) and Mauritania (MR) use French widely too but
      // are left out; add them here if they should see these questions.
      countries: [
         "BJ", "BF", "BI", "CM", "CF", "TD", "KM", "CG", "CD", "CI", "DJ",
         "GQ", "GA", "GN", "MG", "ML", "NE", "RW", "SN", "SC", "TG",
      ],
   },
];

export const regionForCountry = (country: string) =>
   REGIONS.find((region) => region.countries.includes(country.toUpperCase())) ?? null;

export const regionBySlug = (slug: string) => REGIONS.find((region) => region.slug === slug) ?? null;
