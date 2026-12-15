import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Region, regionBySlug, regionForCountry } from "constants/regions";

const STORAGE_KEY = "ca_country";

// The visitor's country, from Cloudflare's /cdn-cgi/trace (its "loc=" line).
// Every page served through Cloudflare answers it, so no server code is needed.
// Remembered for the browser session so it is asked once. Empty when it cannot
// be found out: locally, or if the request fails.
async function visitorCountry(): Promise<string> {
   try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved !== null) return saved;
   } catch {
      // storage blocked: just ask again
   }
   let country = "";
   try {
      const res = await fetch("/cdn-cgi/trace", { cache: "no-store" });
      if (res.ok) country = (await res.text()).match(/^loc=([A-Z]{2})$/m)?.[1] ?? "";
   } catch {
      country = "";
   }
   try {
      window.sessionStorage.setItem(STORAGE_KEY, country);
   } catch {
      // ignore
   }
   return country;
}

/**
 * The region the visitor is in, or null. ?region=<slug> in the address shows a
 * region on demand, so the content can be checked from anywhere.
 * Always null during the server render: regional content appears after load.
 */
export function useVisitorRegion(): Region | null {
   const router = useRouter();
   const [region, setRegion] = useState<Region | null>(null);

   useEffect(() => {
      if (!router.isReady) return;
      const forced = typeof router.query.region === "string" ? router.query.region : "";
      if (forced) {
         setRegion(regionBySlug(forced));
         return;
      }
      let cancelled = false;
      visitorCountry().then((country) => {
         if (!cancelled) setRegion(country ? regionForCountry(country) : null);
      });
      return () => {
         cancelled = true;
      };
   }, [router.isReady, router.query.region]);

   return region;
}
