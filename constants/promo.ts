// The current sale. One place drives both:
//   - the banner above the public navbar (components/home/new-home/SaleBanner.tsx)
//   - the discount on the ad signup pages (/join/midwest, /join/mo, /join/ks)
//
// This only names the code. The discount itself comes from a coupon and
// promotion code with this exact name created in the backend admin. If the code
// does not exist there, the join pages fall back to their usual code and the
// banner would be advertising something checkout rejects, so create it first.
//
// When `endsAt` is set and passes, the banner disappears and the join pages go
// back to their usual code on their own. Leave `endsAt` as null to keep the
// sale active indefinitely, or set it to a past date to end the sale. To run
// another sale, change the values here and the banner text (saleBannerText) in
// locales/*/home.json.
export const SALE: {
   code: string;
   percentOff: number;
   claimUrl: string;
   endsAt: string | null;
} = {
   code: "HOLIDAY20",
   percentOff: 20,
   // Where "Claim offer" goes: the one-page signup built for the ad campaign.
   claimUrl: "/join/midwest",
   // null keeps the banner and sale code active without auto-expiring.
   endsAt: null,
};

/** True while the sale is running. Only meaningful in the browser. */
export const saleIsOn = () => !SALE.endsAt || Date.now() < Date.parse(SALE.endsAt);
