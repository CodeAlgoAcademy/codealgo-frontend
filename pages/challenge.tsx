import Footer from "@/components/home/new-home/footer";
import Navbar from "@/components/navbar/home/Navbar";
import type { GetServerSideProps } from "next";
import Head from "next/head";
import Link from "next/link";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SITE_URL } from "constants/seo";
import {
   CHALLENGE_PATH,
   CHALLENGE_PLAY_URL,
   ChallengeLang,
   ChallengeTier,
   challengeImage,
   parseLang,
   parseScore,
   tierFor,
} from "constants/challenge";
import { track } from "utils/siteTracker";

/**
 * Landing page for the free 7-minute challenge (Group Task 4).
 *
 * A parent plays the challenge in the game, then shares a link to this page
 * with their score: /challenge?s=82&lang=fr (see constants/challenge.ts).
 * Friends who open it see the score and take the challenge themselves.
 *
 * Server rendered so the WhatsApp / Facebook preview (og:title with the score,
 * og:image for the score band) is in the HTML their crawlers fetch; they do not
 * run JavaScript.
 */

interface Props {
   score: number | null;
   tier: ChallengeTier | null;
   lang: ChallengeLang | null;
   meta: { title: string; description: string; image: string; imageAlt: string; url: string };
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ query, res }) => {
   const score = parseScore(query.s);
   const lang = parseLang(query.lang);
   const tier = score === null ? null : tierFor(score);
   const metaLang = lang || "en";
   const copy = (await import(`../locales/${metaLang}/pages.json`)).default.challenge;
   const title = score === null ? copy.metaTitleInvite : copy.metaTitleScore.replace("{{score}}", String(score));
   // og:url must be this exact link: Facebook fetches og:url for the preview,
   // so the plain /challenge would show the invitation instead of the score.
   const params = new URLSearchParams();
   if (score !== null) params.set("s", String(score));
   if (lang) params.set("lang", lang);
   const url = `${SITE_URL}${CHALLENGE_PATH}${params.toString() ? `?${params}` : ""}`;
   // The same link is opened by many friends; let Cloudflare keep it briefly.
   res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");
   return {
      props: {
         score,
         tier,
         lang,
         meta: {
            title,
            description: copy.metaDescription,
            image: `${SITE_URL}${challengeImage(tier || "invite", metaLang)}`,
            imageAlt: tier ? copy.tiers[tier] : copy.inviteHeadline,
            url,
         },
      },
   };
};

export default function Challenge({ score, tier, lang, meta }: Props) {
   const { t } = useTranslation("pages");
   const tests = t("challenge.tests", { returnObjects: true }) as unknown as { title: string; body: string }[];

   // ?lang= picks the page language too, unless the visitor already chose
   // one: see detectLanguage in i18n/index.ts.
   useEffect(() => {
      track("challenge_page_view", { band: tier || "invite", score, lang: lang || null });
   }, []);

   const playClicked = () => track("challenge_play_click", { band: tier || "invite", score });
   const signupClicked = () => track("challenge_signup_click", { band: tier || "invite", score });

   return (
      <>
         <Head>
            <title>{t("challenge.pageTitle")}</title>
            <meta name="description" content={meta.description} />
            <link rel="canonical" href={`${SITE_URL}${CHALLENGE_PATH}`} />
            {/* Every score is its own URL; only the plain invitation should be indexed. */}
            {score !== null && <meta key="robots" name="robots" content="noindex, follow" />}
            <meta key="og:url" property="og:url" content={meta.url} />
            <meta key="twitter:url" property="twitter:url" content={meta.url} />
            <meta key="og:title" property="og:title" content={meta.title} />
            <meta key="og:description" property="og:description" content={meta.description} />
            <meta key="og:image" property="og:image" content={meta.image} />
            <meta key="og:image:width" property="og:image:width" content="1200" />
            <meta key="og:image:height" property="og:image:height" content="630" />
            <meta key="og:image:alt" property="og:image:alt" content={meta.imageAlt} />
            <meta key="twitter:title" name="twitter:title" content={meta.title} />
            <meta key="twitter:description" name="twitter:description" content={meta.description} />
            <meta key="twitter:image" name="twitter:image" content={meta.image} />
         </Head>
         <Navbar />

         <main className="font-workSans text-gray-900">
            {/* Hero: text on the left, the friend's score (or the invitation) on a card */}
            <section className="bg-[#F5FAFF] px-6 py-14 md:py-20">
               <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-14">
                  <div className="text-center md:text-left">
                     <span className="inline-block rounded-full bg-mainColor/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-mainColor">
                        {t("challenge.badge")}
                     </span>
                     <h1 className="mt-5 font-tiltWarp text-4xl leading-tight md:text-5xl">
                        {score !== null ? t("challenge.scoreHeadline") : t("challenge.inviteHeadline")}
                     </h1>
                     <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-gray-600 md:mx-0">{t("challenge.inviteBody")}</p>
                     <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
                        <a
                           href={CHALLENGE_PLAY_URL}
                           onClick={playClicked}
                           className="inline-block rounded-xl bg-mainRed px-10 py-4 text-lg font-semibold text-white shadow-sm transition hover:opacity-90"
                        >
                           {t("challenge.play")}
                        </a>
                        <Link href="/signup/parent">
                           <a
                              onClick={signupClicked}
                              className="inline-block rounded-xl border-2 border-gray-900 px-8 py-[14px] text-lg font-semibold text-gray-900 transition-colors hover:border-mainColor hover:text-mainColor"
                           >
                              {t("challenge.parentCta")}
                           </a>
                        </Link>
                     </div>
                     <p className="mt-3 text-sm text-gray-500">{t("challenge.playNote")}</p>
                  </div>

                  {/* On phones the score card comes first: the friend's score is the hook. */}
                  <div
                     className={`mx-auto w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-lg ${
                        score !== null ? "order-first md:order-none" : ""
                     }`}
                  >
                     <img src="/assets/challenge/character.webp" alt="" width={900} height={715} className="h-auto w-full" />
                     {score !== null && tier ? (
                        <div className="px-8 pb-8 pt-6 text-center">
                           <p className="text-sm font-medium uppercase tracking-wide text-gray-500">{t("challenge.scoreIntro")}</p>
                           <p className="mt-1 font-tiltWarp leading-none">
                              <span className="text-7xl">{score}</span>
                              <span className="ml-1 text-2xl text-gray-400">/100</span>
                           </p>
                           <span className="mt-4 inline-block rounded-full bg-mainOrange/15 px-4 py-1.5 text-sm font-semibold text-[#9a5b00]">
                              {t(`challenge.tiers.${tier}`)}
                           </span>
                        </div>
                     ) : (
                        <ul className="flex flex-wrap justify-center gap-2 px-6 pb-7 pt-5">
                           {Array.isArray(tests) &&
                              tests.map((test) => (
                                 <li key={test.title} className="rounded-full bg-[#F5FAFF] px-3 py-1.5 text-sm font-medium text-gray-700">
                                    {test.title}
                                 </li>
                              ))}
                        </ul>
                     )}
                  </div>
               </div>
            </section>

            {/* What the challenge tests */}
            <section className="bg-white px-6 py-16 md:py-20">
               <div className="mx-auto max-w-5xl">
                  <h2 className="mb-10 text-center font-tiltWarp text-3xl md:text-4xl">{t("challenge.testsTitle")}</h2>
                  <div className="grid gap-6 md:grid-cols-3">
                     {Array.isArray(tests) &&
                        tests.map((test, index) => (
                           <div key={test.title} className="rounded-2xl bg-[#F5FAFF] p-6">
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mainColor text-sm font-bold text-white">
                                 {index + 1}
                              </span>
                              <h3 className="mt-4 mb-2 text-xl font-bold">{test.title}</h3>
                              <p className="leading-relaxed text-gray-600">{test.body}</p>
                           </div>
                        ))}
                  </div>
               </div>
            </section>
         </main>

         <Footer />
      </>
   );
}
