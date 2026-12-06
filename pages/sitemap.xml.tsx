import { GetServerSideProps } from "next";
import { ESA_LIVE, ESA_STATES, esaStatePath } from "constants/esa";
import { posts } from "public/blog.data";

const SITE_URL = "https://codealgoacademy.com";

// Public, indexable pages. Dashboards, payment, email verification and referral
// links are left out on purpose and disallowed in public/robots.txt. The press
// detail pages are noindex (see _app.tsx) so only /press itself is listed.
// Blog posts come from two places: the few older posts still built in this repo,
// and Grandranker's sitemap, which the Worker serves under /blog.
const staticPaths = [
   "/",
   "/about",
   "/for-parents",
   "/for-educators",
   "/pricing",
   "/case-studies",
   "/learn-more",
   "/parents-resources",
   "/teachers-resources",
   "/dev-forum",
   "/student-internships",
   "/faq",
   "/contact",
   "/press",
   "/blog",
   "/privacy-policy",
   "/signup",
   "/login",
];

const GRANDRANKER_SITEMAP = "https://blog.codealgoacademy.com/sitemap.xml";

// Grandranker posts, rewritten to /blog/<slug>. A slow or broken blog must not
// take the sitemap down with it, so any failure just leaves them out this time.
async function grandrankerPaths(): Promise<string[]> {
   const controller = new AbortController();
   const timer = setTimeout(() => controller.abort(), 3000);
   try {
      const res = await fetch(GRANDRANKER_SITEMAP, { signal: controller.signal });
      if (!res.ok) return [];
      const xml = await res.text();
      // DEC4-1 (off for visibility testing): also accept codealgoacademy.com/blog
      // links, needed only while Grandranker's blog URL is set to the main domain.
      // return Array.from(
      //    xml.matchAll(/<loc>\s*https?:\/\/(?:www\.)?(?:blog\.codealgoacademy\.com|codealgoacademy\.com\/blog)(\/[^<\s]*)?\s*<\/loc>/g),
      // )
      return Array.from(xml.matchAll(/<loc>\s*https?:\/\/blog\.codealgoacademy\.com(\/[^<\s]*)?\s*<\/loc>/g))
         .map((m) => m[1] || "")
         .filter((slug) => slug && slug !== "/")
         .map((slug) => `/blog${slug}`);
   } catch {
      return [];
   } finally {
      clearTimeout(timer);
   }
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
   const localPosts = posts.filter((post) => post.detailPage).map((post) => `/blog${post.detailPage}`);
   // The ESA pages join the sitemap when they go public, see constants/esa.ts.
   const esaPaths = ESA_LIVE ? ["/esa", ...ESA_STATES.map((state) => esaStatePath(state))] : [];
   const paths = Array.from(new Set([...staticPaths, ...esaPaths, ...localPosts, ...(await grandrankerPaths())]));

   const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...paths.map((path) => `  <url><loc>${SITE_URL}${path === "/" ? "" : path}</loc></url>`),
      "</urlset>",
      "",
   ].join("\n");

   res.setHeader("Content-Type", "application/xml; charset=utf-8");
   res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
   res.end(xml);

   return { props: {} };
};

export default function Sitemap() {
   return null;
}
