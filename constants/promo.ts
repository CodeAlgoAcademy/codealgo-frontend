// The current sale. One place drives both:
//   - the banner above the public navbar (components/home/new-home/SaleBanner.tsx)
//   - the discount on the ad signup pages (/join/midwest, /join/mo, /join/ks)
//
// This only names the code. The discount itself comes from a coupon and
// promotion code with this exact name created in the backend admin. If the code
// does not exist there, the join pages fall back to their usual code and the
// banner would be advertising something checkout rejects, so create it first.
//
// When `endsAt` passes, the banner disappears and the join pages go back to
// their usual code on their own. To end the sale early, set `endsAt` to a past
// date. To run another sale, change the values here and the banner text
// (saleBannerText) in locales/*/home.json.
export const SALE = {
   code: "HOLIDAY",
   percentOff: 50,
   // Where "Claim offer" goes: the one-page signup built for the ad campaign.
   claimUrl: "/join/midwest",
   // End of Monday Nov 30, 2026 (US Central).
   endsAt: "2026-12-01T06:00:00Z",
};

/** True while the sale is running. Only meaningful in the browser. */
export const saleIsOn = () => Date.now() < Date.parse(SALE.endsAt);
