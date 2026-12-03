// "Pay with ESA / EFA" pages: /esa (state picker), /esa/<state> and /efa/<state>.
//
// To add a state, add an entry to ESA_STATES. The page, the picker on /esa and
// the sitemap all read from this list (using esaStatePath so ESA states live
// under /esa/<slug> and EFA states live under /efa/<slug>).
//
// Anything still waiting on details from the business is set to PENDING. The
// page shows those spots as a highlighted "[to be confirmed]" so they are easy
// to find in review. While ESA_LIVE is false the pages can be opened by URL but
// are kept out of Google, the sitemap, the navbar and the homepage, so a
// placeholder can never reach a parent by accident. Flip it to true once every
// PENDING below has a real value.
export const ESA_LIVE = true;

// Whether the "Pay with ESA" link in the navbar and the link under the homepage
// buttons are shown. Always on when running the site locally (npm run dev), so
// the links can be reviewed before launch; on the live site they appear when
// ESA_LIVE is turned on.
export const ESA_LINKS_VISIBLE = ESA_LIVE || process.env.NODE_ENV !== "production";

export const PENDING = "";

export const ESA_CONTACT = {
   // HubSpot Meetings link for "Book a 5-minute call". Falls back to /contact while empty.
   meetingsUrl: PENDING,
   phone: "(816) 237-8748",
   email: "info@codealgoacademy.com",
};

// Whether families can also pay by card and claim it back through ClassWallet.
// null = not decided yet (the card option is shown, marked as to be confirmed).
export const ESA_CARD_PAYMENTS: boolean | null = true;

export const ESA_REFUND_POLICY = PENDING;

export interface EsaPlan {
   name: string;
   /** What the family pays, per year. */
   yearly: string;
   /** The yearly price divided by twelve, shown as "works out to ... a month". */
   monthly: string;
}

// Same plans in every state unless a state lists its own.
// "Annual plan" is a working label: replace it with the plan's exact name as it
// is listed in ClassWallet once that is confirmed.
export const ESA_PLANS: EsaPlan[] = [{ name: "Annual plan", yearly: "$195", monthly: "$16.25" }];

export interface EsaPaymentWay {
   title: string;
   steps: string[];
   ctaLabel?: string;
   ctaHref?: string;
   /** True when ctaHref points outside codealgoacademy.com (opens in a new tab). */
   external?: boolean;
}

export interface EsaState {
   /** URL part: /esa/<slug> */
   slug: string;
   state: string;
   /** How families name the funds, e.g. "Arizona ESA". */
   fundName: string;
   /** The program's full name. */
   programName: string;
   /** Short form used mid-sentence, "ESA" or "EFA". */
   acronym: string;
   /** Where CodeAlgo appears in ClassWallet for this state, e.g. "Pay Vendor". */
   classWalletOption: string;
   /** The exact vendor name families search for in ClassWallet. */
   listingName: string;
   /** Direct link to this state's ClassWallet portal for parents, if available. */
   classWalletUrl?: string;
   /** Optional custom heading for the "How to pay" section when paymentWays is set. */
   paymentWaysHeading?: string;
   /** Optional expandable payment method cards shown in place of the default 3-step list. */
   paymentWays?: EsaPaymentWay[];
   plans?: EsaPlan[];
}

export const ESA_STATES: EsaState[] = [
   {
      slug: "arizona",
      state: "Arizona",
      fundName: "Arizona ESA",
      programName: "Arizona Empowerment Scholarship Account",
      acronym: "ESA",
      classWalletOption: PENDING,
      listingName: "CodeAlgo Academy",
      classWalletUrl: "https://classwallet.com/arizona-esa/",
      paymentWaysHeading: "Three easy ways to pay with ESA funds",
      paymentWays: [
         {
            title: "Pay with your ESA debit card",
            steps: [
               "Choose your child's CodeAlgo Academy plan on our pricing page and head to checkout.",
               "Enter your Arizona ESA prepaid debit card just like a regular debit card.",
               "Save your emailed itemized receipt in case you need to upload documentation in your Arizona ESA ClassWallet account.",
            ],
            ctaLabel: "View plans & sign up",
            ctaHref: "/pricing",
         },
         {
            title: "Pay out of pocket, get reimbursed",
            steps: [
               "Sign up and pay for your child's CodeAlgo plan with your personal credit or debit card.",
               "We email an itemized invoice and receipt listing our vendor name, address and contact, a unique invoice number and date, your student's full name, and each item with its dates and cost.",
               "Log in to your Arizona ESA ClassWallet account and upload the receipt to request reimbursement.",
            ],
            ctaLabel: "Open Arizona ESA ClassWallet",
            ctaHref: "https://classwallet.com/arizona-esa/",
            external: true,
         },
         {
            title: "Pay through the ClassWallet platform",
            steps: [
               "Open the Arizona ESA ClassWallet portal and sign in to your family account.",
               "Find CodeAlgo Academy in ClassWallet and submit payment directly from your ESA funds — no money out of your own pocket.",
               "Once your payment is approved, we email your child's login the same day.",
            ],
            ctaLabel: "Go to Arizona ESA ClassWallet",
            ctaHref: "https://classwallet.com/arizona-esa/",
            external: true,
         },
      ],
   },
   {
      slug: "arkansas",
      state: "Arkansas",
      fundName: "Arkansas EFA",
      programName: "Arkansas Education Freedom Account",
      acronym: "EFA",
      classWalletOption: PENDING,
      listingName: "CodeAlgo Academy",
   },
];

export const esaStateBySlug = (slug: string) => ESA_STATES.find((state) => state.slug === slug);

/** Route path for a state page: /esa/<slug> for ESA states, /efa/<slug> for EFA states. */
export const esaStatePath = (state: EsaState) => `/${state.acronym.toLowerCase()}/${state.slug}`;

// Short home videos of kids using CodeAlgo, shown on every state page. The
// one in the hero is muted; the four in "See CodeAlgo at home" play with sound.
export const ESA_CLIPS = [
   { file: "clip-03-whoa-look-at-you", title: "Screen time that builds real skills" },
   { file: "clip-04-kids-teach-kids", title: "Kids teaching kids to code" },
   { file: "clip-05-coding-and-math", title: "Coding and math, right at home" },
   { file: "clip-02-if-else-logic", title: "Listen to him explain if / else logic" },
];
