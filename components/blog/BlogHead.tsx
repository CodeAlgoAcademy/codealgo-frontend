import Head from "next/head";
import { BLOG_SEO } from "constants/blogSeo";

const SITE_URL = "https://codealgoacademy.com";

/** Title, description, canonical and BlogPosting schema for a post in pages/blog. */
export default function BlogHead({ slug }: { slug: string }) {
   const seo = BLOG_SEO[slug];
   const url = `${SITE_URL}/blog/${slug}`;
   const jsonLd = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: seo.headline,
      description: seo.description,
      datePublished: seo.datePublished,
      image: `${SITE_URL}${seo.image}`,
      url,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "CodeAlgo Academy", url: SITE_URL },
      publisher: { "@type": "Organization", name: "CodeAlgo Academy", url: SITE_URL },
   };

   return (
      <Head>
         <title>{seo.title}</title>
         <meta name="description" content={seo.description} />
         <link rel="canonical" href={url} />
         <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </Head>
   );
}
