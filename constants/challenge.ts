// The free 7-minute challenge (Group Task 4). The challenge itself is played in
// the game; when a parent finishes, the game's "Share with friends" button
// shares a link to /challenge with the score, e.g.
//
//   https://codealgoacademy.com/challenge?s=82&lang=fr
//
//   s     score out of 100 (whole number). Anything else is ignored and the
//         page shows the plain invitation instead.
//   lang  en, fr or es (optional). The language of the WhatsApp / Facebook
//         preview, and of the page if the visitor has not picked one yet.
//
// No names or other personal details go in the link: it is forwarded around
// and the player may be a child.

export const CHALLENGE_PATH = "/challenge";

// Where "Take the challenge" sends people. The challenge is opened from the
// game's login screen, so for now this is the web game's home.
// TODO(Tristan): swap in the link that opens the challenge directly, if the
// game gets one (for example https://play.codealgoacademy.com/?mode=challenge).
export const CHALLENGE_PLAY_URL = "https://play.codealgoacademy.com";

export const CHALLENGE_LANGS = ["en", "fr", "es"] as const;
export type ChallengeLang = typeof CHALLENGE_LANGS[number];

/** Score bands. The preview image and the label shown on the page come from these. */
export const CHALLENGE_TIERS = [
   { id: "genius", min: 90 },
   { id: "master", min: 75 },
   { id: "sharp", min: 50 },
   { id: "rising", min: 0 },
] as const;
export type ChallengeTier = typeof CHALLENGE_TIERS[number]["id"];

export function parseScore(raw: unknown): number | null {
   const value = Array.isArray(raw) ? raw[0] : raw;
   if (typeof value !== "string" || !/^\d{1,3}$/.test(value)) return null;
   const score = Number(value);
   return score >= 0 && score <= 100 ? score : null;
}

export function parseLang(raw: unknown): ChallengeLang | null {
   const value = Array.isArray(raw) ? raw[0] : raw;
   return (CHALLENGE_LANGS as readonly string[]).includes(String(value)) ? (value as ChallengeLang) : null;
}

export function tierFor(score: number): ChallengeTier {
   return (CHALLENGE_TIERS.find((tier) => score >= tier.min) || CHALLENGE_TIERS[CHALLENGE_TIERS.length - 1]).id;
}

/** Preview image for WhatsApp, Facebook, iMessage... One per band and language, see scripts/build-challenge-og.py. */
export function challengeImage(tier: ChallengeTier | "invite", lang: ChallengeLang): string {
   return `/assets/challenge/og-${tier}-${lang}.jpg`;
}
