import React from "react";
import GuideSection from "@/components/home/GuideSection";
import SpriteIcon from "@/components/UI/SpriteIcon";
import Footer from "@/components/about-us/aoc";
import { SimpleAccordion } from "@/components/home/accordion";
import { parentResources, howToGuidesParent } from "@/components/home/const";
import Navbar from "@/components/navbar/home/Navbar";
import { useTranslation } from "react-i18next";
import Head from "next/head";


const ParentsResources = () => {
    const { t } = useTranslation("pages");
  const jsonLd = {
   "@context": "https://schema.org",
   "@type": "WebPage",
   name: "Parent Resources | CodeAlgo Academy",
   description:
      "Resources and guidance to help parents support their child's coding education and track their learning journey with CodeAlgo Academy.",
   url: "https://codealgoacademy.com/parents-resources",
   isPartOf: {
      "@type": "WebSite",
      name: "CodeAlgo Academy",
      url: "https://codealgoacademy.com",
   },
   audience: {
      "@type": "PeopleAudience",
      audienceType: "Parents and guardians",
   },
};
  return (
    <>
     <Head>
   <title>Parent Resources | CodeAlgo Academy</title>
   <meta
      name="description"
      content="Help your child learn to code at home: getting-started guides, online safety tips, screen time controls, progress tracking, and family coding activities."
   />
   <link
      rel="canonical"
      href="https://codealgoacademy.com/parents-resources"
   />

   <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
         __html: JSON.stringify(jsonLd),
      }}
   />
</Head>
    <div className="min-h-screen font-thabit">
      <Navbar />

      <section className="bg-gray-50 py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center gap-12 lg:flex-row">
            <div className="lg:w-1/2">
              <h1 className="mb-4 text-3xl font-black text-gray-900 md:text-5xl">
                {t("parentHub.heroTitle")}
              </h1>
              <p className="text-lg text-gray-600">
                {t("parentHub.heroBody")}
              </p>
            </div>
            <div className="lg:w-1/2">
              <div className="relative overflow-hidden rounded-xl">
                <video controls className="h-auto w-full rounded-3xl object-cover">
                  <source src="https://res.cloudinary.com/dg2vox5g0/video/upload/v1766998728/adparentsdashboard_qvnnju.mp4" type="video/mp4" />
                  {t("parentHub.videoFallback")}
                </video>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Getting Started Steps */}
      <section className="bg-white py-10 md:py-20">
        <div>
          <div className="mb-12 text-center">
            <span className="mb-4 inline-block rounded-full bg-mainColor/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-mainColor">
              {t("parentHub.quickStart")}
            </span>
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">
              {t("parentHub.startTitle")}
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-600">
              {t("parentHub.startBody")}
            </p>
          </div>
          <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-3">
            {[
              {
                step: "01",
                title: t("parentHub.step1Title"),
                description: t("parentHub.step1Body"),
              },
              {
                step: "02",
                title: t("parentHub.step2Title"),
                description: t("parentHub.step2Body"),
              },
              {
                step: "03",
                title: t("parentHub.step3Title"),
                description: t("parentHub.step3Body"),
              },
            ].map((item, index) => (
              <div key={index} className="group relative text-center">
                <div className="step-circle">
                  {item.step}
                </div>
                <h3 className="mb-4 text-2xl font-bold leading-tight text-gray-900">{item.title}</h3>
                <p className="leading-relaxed text-gray-600">{item.description}</p>
                {index < 2 && (
                  <div className="absolute top-10 left-[70%] hidden w-[60%] md:block">
                    <div className="border-t-2 border-dashed border-gray-300"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why It Matters Section */}
      <section className="bg-white py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">
              {t("parentHub.whyTitle")}
            </h2>
            <p className="mx-auto max-w-3xl text-lg text-gray-600">
              {t("parentHub.whyBody")}
            </p>
          </div>

          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
            <div className="info-card">
              <SpriteIcon name="check-circle" size={48} className="mx-auto mb-4 text-mainColor" />
              <h3 className="mb-2 text-xl font-bold">{t("parentHub.ageTitle")}</h3>
              <p className="text-gray-600">
                {t("parentHub.ageBody")}
              </p>
            </div>
            <div className="info-card">
              <SpriteIcon name="check-circle" size={48} className="mx-auto mb-4 text-mainColor" />
              <h3 className="mb-2 text-xl font-bold">{t("parentHub.safeTitle")}</h3>
              <p className="text-gray-600">
                {t("parentHub.safeBody")}
              </p>
            </div>
            <div className="info-card">
              <SpriteIcon name="check-circle" size={48} className="mx-auto mb-4 text-mainColor" />
              <h3 className="mb-2 text-xl font-bold">{t("parentHub.futureTitle")}</h3>
              <p className="text-gray-600">
                {t("parentHub.futureBody")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Resources Section */}
      <section className="bg-gray-50 py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">
              {t("parentHub.resourcesTitle")}
            </h2>
            <p className="mx-auto max-w-xl text-lg text-gray-600">
              {t("parentHub.resourcesBody")}
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {parentResources.map((resource) => (
  <div key={resource.id} className="resource-card group">
    <div className="resource-icon">
      <SpriteIcon name={resource.icon} className="h-6 w-6 text-white" />
    </div>
    <h3 className="mb-2 text-xl font-bold text-gray-900">{t(resource.id)}</h3>
    <p className="mb-4 text-gray-600">{t(`${resource.id}Desc`)}</p>
    <a href="/login" className="inline-flex items-center">
      <span className="resource-link">
        {t("explore")}
        <SpriteIcon name="chevron-right" className="resource-arrow" />
      </span>
    </a>
  </div>
))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-gray-50 py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-5xl">
              {t("parentHub.faqTitle")}
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-600">
              {t("parentHub.faqBody")}
            </p>
          </div>
          <div className="mx-auto max-w-3xl space-y-4">
            {howToGuidesParent.map((n, index) => (
              <SimpleAccordion
                key={index}
                guide={{ question: t(`parentFaqQ${n}`), answer: t(`parentFaqA${n}`) }}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>

      <GuideSection id="parents" />

      <Footer />
    </div>
    </>
  );
};

export default ParentsResources;