import React from "react";
import Head from "next/head";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useFaqSections } from "constants/faq";
import { howToGuides, howToGuidesParent } from "@/components/home/const";

// The site's FAQ, on the homepage: the questions from /faq, then the parent
// and teacher questions from the resources pages. Each answer is a native
// <details>, so it is in the server-rendered HTML but collapsed until a visitor
// opens it. All the styling comes from the one .home-faq class in
// styles/globals.css.
const HomeFaq = () => {
   const { t } = useTranslation("home");
   const { t: tPages } = useTranslation("pages");
   const faqSections = useFaqSections();

   const groups = [
      ...faqSections,
      {
         title: t("homeFaqParents"),
         items: howToGuidesParent.map((n) => ({ question: tPages(`parentFaqQ${n}`), answer: tPages(`parentFaqA${n}`) })),
      },
      {
         title: t("homeFaqTeachers"),
         items: howToGuides.map((n) => ({ question: tPages(`teacherFaqQ${n}`), answer: tPages(`teacherFaqA${n}`) })),
      },
   ];

   // Same questions as the markup below, so Google can show them as FAQ results.
   const faqJsonLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: groups.flatMap((group) =>
         group.items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
         })),
      ),
   };

   return (
      <section className="home-faq">
         <Head>
            <script key="home-faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
         </Head>
         <h2>{t("homeFaqHeading")}</h2>
         <p>{t("homeFaqIntro")}</p>
         <div>
            {groups.map((group) => (
               <React.Fragment key={group.title}>
                  <h3>{group.title}</h3>
                  {group.items.map((item) => (
                     <details key={item.question}>
                        <summary>{item.question}</summary>
                        <p>{item.answer}</p>
                     </details>
                  ))}
               </React.Fragment>
            ))}
         </div>
         <Link href="/faq">
            <a>{t("homeFaqMore")}</a>
         </Link>
      </section>
   );
};

export default HomeFaq;
