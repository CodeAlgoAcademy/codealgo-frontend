import { Provider } from "react-redux";
import { store } from "../store/store";
import Layout from "@/components/layouts/Layout";
import type { AppProps } from "next/app";
import "../styles/globals.css";
import "../styles/GeneralNav.css";
import "../styles/Calendar.css";
// react-big-calendar ships its own stylesheet. Next only allows a global
// CSS import from _app, so it lives here rather than next to the page.
import "react-big-calendar/lib/css/react-big-calendar.css";
import "react-big-calendar/lib/addons/dragAndDrop/styles.css";
import Head from "next/head";
import "swiper/css";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import "../i18n";
import { useEffect } from "react";
import Router, { useRouter } from "next/router";
import i18n, { detectLanguage, loadTranslations, syncLanguageToBackend } from "../i18n";
import { captureReferral } from "utils/referral";
import { trackSiteVisit } from "utils/siteVisit";
import { initAnalytics, onRouteChange } from "utils/siteTracker";
import { socials } from "@/components/home/new-home/footer";
import { organizationSchema, SITE_URL } from "constants/seo";

const organizationJsonLd = JSON.stringify(organizationSchema(socials.map((social) => social.link)));

const GA_ID = "G-80CZZG1HG5";

function MyApp({ Component, pageProps }: AppProps) {
   const router = useRouter();

   useEffect(() => {
      const detected = detectLanguage();
      // On the next tick, not inside this effect: an update started while
      // React is still finishing the first render can sit unapplied until
      // something else re-renders. Static pages got that re-render from the
      // router; server-rendered ones (/challenge) stayed in English.
      const id = window.setTimeout(() => {
         if (detected !== i18n.language) {
            i18n.changeLanguage(detected);
         }
      }, 0);
      loadTranslations(detected);
      return () => window.clearTimeout(id);
   }, []);

   useEffect(() => {
      const handleLanguageChange = (lng: string) => {
         loadTranslations(lng);
         syncLanguageToBackend(lng);
      };
      i18n.on("languageChanged", handleLanguageChange);
      return () => {
         i18n.off("languageChanged", handleLanguageChange);
      };
   }, []);

   useEffect(() => {
      const handleRouteChange = (url: string) => {
         if (typeof window !== "undefined" && (window as any).gtag) {
            (window as any).gtag("config", GA_ID, { page_path: url });
         }
      };
      router.events.on("routeChangeComplete", handleRouteChange);
      return () => {
         router.events.off("routeChangeComplete", handleRouteChange);
      };
   }, [router.events]);

   // A partner's ?ref= can land on any page, so this watches every navigation
   // rather than only the first load. Does nothing when the URL has no code.
   useEffect(() => {
      captureReferral();
      router.events.on("routeChangeComplete", captureReferral);
      return () => {
         router.events.off("routeChangeComplete", captureReferral);
      };
   }, [router.events]);

   // Site traffic for the marketing dashboard. Throttles itself to one call per
   // tab per day unless the url has utm tags, see utils/siteVisit.ts.
   useEffect(() => {
      trackSiteVisit();
      router.events.on("routeChangeComplete", trackSiteVisit);
      return () => {
         router.events.off("routeChangeComplete", trackSiteVisit);
      };
   }, [router.events]);

   // First party analytics for admin.codealgoacademy.com, see utils/siteTracker.ts.
   // Dynamic routes report their pattern (/change-password/[uid]) so tokens in
   // the url never reach the dashboard and the page groups as one row.
   useEffect(() => {
      initAnalytics(() => (Router.pathname.includes("[") ? Router.pathname : window.location.pathname));
      router.events.on("routeChangeComplete", onRouteChange);
      return () => {
         router.events.off("routeChangeComplete", onRouteChange);
      };
   }, [router.events]);

   // Every language is served from the same URL (the language is picked in the
   // browser), so the page is its own "en" and "x-default" alternate. Skipped
   // while a dynamic route still has its [placeholder] in the path.
   const path = router.asPath.split(/[?#]/)[0];
   const pageUrl = path.includes("[") ? null : `${SITE_URL}${path === "/" ? "" : path}`;

   return (
      <Provider store={store}>
         <Layout>
            <Head>
               <title>CodeAlgo Academy | Online Coding Classes for Kids</title>
               <meta name="viewport" content="width=device-width, initial-scale=1" />
               <meta name="description" content="CodeAlgo Academy teaches kids in grades K-8 coding, math, and AI literacy through 3D games. Start a 3-day free trial, no credit card required." />
               {/* Default share preview (WhatsApp, Facebook, X...). A page can
                   replace any of these with a tag that has the same key. */}
               <meta key="og:type" property="og:type" content="website" />
               <meta key="og:url" property="og:url" content={pageUrl || SITE_URL} />
               <meta key="og:title" property="og:title" content="CodeAlgo Academy" />
               <meta key="og:description" property="og:description" content="3D games from CodeAlgo academy will bring students to computer sciences where they can teach themselves as they play." />
               <meta key="og:image" property="og:image" content="https://res.cloudinary.com/denettr1i/image/upload/v1742451547/codealgo.png" />
               <meta key="og:image:alt" property="og:image:alt" content="CodeAlgo Home Page" />
               <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
               <meta key="twitter:domain" property="twitter:domain" content="codealgoacademy.com" />
               <meta key="twitter:url" property="twitter:url" content={pageUrl || SITE_URL} />
               <meta key="twitter:title" name="twitter:title" content="CodeAlgo Academy" />
               <meta key="twitter:description" name="twitter:description" content="3D games from CodeAlgo academy will bring students to computer sciences where they can teach themselves as they play." />
               <meta key="twitter:image" name="twitter:image" content="https://res.cloudinary.com/denettr1i/image/upload/v1742451547/codealgo.png" />
               {pageUrl && <link key="hreflang-en" rel="alternate" hrefLang="en" href={pageUrl} />}
               {pageUrl && <link key="hreflang-default" rel="alternate" hrefLang="x-default" href={pageUrl} />}
               {/* 20 thin press pages. Kept for people who follow a link, out of the index. */}
               {path.startsWith("/press/") && <meta key="robots" name="robots" content="noindex, follow" />}
               <script
                  key="organization-schema"
                  type="application/ld+json"
                  dangerouslySetInnerHTML={{ __html: organizationJsonLd }}
               />
            </Head>
            <Component {...pageProps} />
         </Layout>
      </Provider>
   );
}

export default MyApp;
