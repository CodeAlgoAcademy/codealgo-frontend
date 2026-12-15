import Banner from "@/components/home/new-home/banner";
import GuideSection from "@/components/home/GuideSection";
import Footer from "@/components/home/new-home/footer";
import Navbar from "@/components/navbar/home/Navbar";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getPricingPlans } from "services/pricingService";
import { toast } from "sonner";
import { RootState } from "store/store";
import Head from "next/head";
import { useTranslation } from "react-i18next";
import DistrictBulkPurchase from "@/components/pricing/DistrictBulkPurchase";
import ParentPlans from "@/components/pricing/ParentPlans";
import PricingShimmer from "@/components/pricing/PricingShimmer";
import PricingTabs from "@/components/pricing/PricingTabs";
import SchoolCard from "@/components/pricing/SchoolCard";
import { FREE_TRIAL_ENABLED } from "@/components/utils/subscriptionUtils";

const Pricing = () => {
   const { handlers: pricingHandlers, plans } = useSelector((state: RootState) => state.pricing);
   const dispatch = useDispatch();
   const { push } = useRouter();
   const { t } = useTranslation("pages");

   const [selectedPriceId, setSelectedPriceId] = useState<number | null>(null);
   const [activeCategory, setActiveCategory] = useState<"parents" | "school">("parents");
   // The slice starts with loading=false and no plans, which is also what "the
   // fetch came back empty" looks like. Without this the server-rendered page
   // (what crawlers read) and the first client frame both said "No Plan".
   const [plansRequested, setPlansRequested] = useState(false);
   const showShimmer = pricingHandlers.loading || (!plansRequested && plans.length === 0);
   const pricingFaq = (t("pricingFaq.items", { returnObjects: true }) as unknown as { question: string; answer: string; trial?: boolean }[]).filter(
      (item) => FREE_TRIAL_ENABLED || !item.trial
   );
   const pricingIncludes = t("pricingIncludes.items", { returnObjects: true }) as unknown as { title: string; description: string }[];

   useEffect(() => {
      dispatch(getPricingPlans());
      setPlansRequested(true);
   }, []);

   const handleGetStarted = () => {
      toast.success(t("loginToCompletePayment"));
      push(`/login/parent`);
   };

   const jsonLd = {
   "@context": "https://schema.org",
   "@type": "WebPage",
   name: "CodeAlgo Academy Pricing: Coding & Math Plans for Kids",
   description:
      "CodeAlgo Academy plans for families and schools: coding, math and AI games for grades K-8. Pay monthly or yearly. 3-day free trial, no credit card.",
   url: "https://codealgoacademy.com/pricing",
   isPartOf: {
      "@type": "WebSite",
      name: "CodeAlgo Academy",
      url: "https://codealgoacademy.com",
   },
};

   return (
      <div className="relative font-thabit bg-[#F5FAFF]">
<Head>
   <title>{t("pricingTitle")}</title>

   <meta
      name="description"
      content={t("pricingDescription")}
   />

   <link
      rel="canonical"
      href="https://codealgoacademy.com/pricing"
   />

   <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
         __html: JSON.stringify(jsonLd),
      }}
   />
</Head>
         <Navbar />
         <Banner />
         <section className="mt-20 px-6 py-16">
            <div className="mx-auto max-w-[1200px]">
               <h1 className="text-center text-[1.8rem] font-bold text-[#0B2C4A]">
                  {t("choosePlan")}
               </h1>
               <p className="mx-auto mt-4 max-w-[750px] text-center text-gray-700">{FREE_TRIAL_ENABLED ? t("pricingIntro") : t("pricingIntroNoTrial")}</p>

               <PricingTabs
                  activeCategory={activeCategory}
                  onChange={setActiveCategory}
                  t={t}
               />

               {showShimmer ? (
                  <div className="mt-16">
                     <PricingShimmer />
                  </div>
               ) : (
                  <div className="mt-16">
                     <div
                        className={`grid gap-6 mx-auto ${
                           activeCategory === "parents"
                              ? "grid-cols-1 md:grid-cols-2 max-w-[850px]"
                              : "grid-cols-1 max-w-[420px]"
                        }`}
                     >
                        {activeCategory === "parents" && plans.length > 0 && (
   <ParentPlans
      plans={plans}              // 👈 was empty {}
      t={t}
      onSelectPlan={(id) => {
         setSelectedPriceId(id);
         handleGetStarted();
      }}
   />
)}

{activeCategory === "parents" && plans.length === 0 && (
   <p className="col-span-2 text-center text-[1.2rem] text-gray-500">{t("noPlan")}</p>
)}

                        {activeCategory === "school" && <SchoolCard t={t} />}
                     </div>
                  </div>
               )}
            </div>
         </section>

         <section className="mx-auto mb-16 max-w-[1000px] px-6">
            <h2 className="text-center text-[1.5rem] font-bold text-[#0B2C4A]">{t("pricingIncludes.heading")}</h2>
            <p className="mx-auto mt-2 max-w-[750px] text-center text-gray-700">{t("pricingIncludes.intro")}</p>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
               {pricingIncludes.map((item) => (
                  <li key={item.title} className="rounded-lg border border-gray-200 bg-white p-5">
                     <h3 className="text-[1.1rem] font-bold text-[#0B2C4A]">{item.title}</h3>
                     <p className="mt-1 text-gray-700">{item.description}</p>
                  </li>
               ))}
            </ul>
         </section>

         <section className="mx-auto mb-16 max-w-[850px] px-6 text-center">
            <h2 className="text-[1.5rem] font-bold text-[#0B2C4A]">{t("pricingSchools.heading")}</h2>
            <p className="mt-2 text-gray-700">{t("pricingSchools.body")}</p>
         </section>

         <section className="mx-auto mb-16 max-w-[850px] px-6">
            <h2 className="text-center text-[1.5rem] font-bold text-[#0B2C4A]">{t("pricingFaq.heading")}</h2>
            <div className="mt-8 space-y-6">
               {pricingFaq.map((item) => (
                  <div key={item.question}>
                     <h3 className="text-[1.1rem] font-bold text-[#0B2C4A]">{item.question}</h3>
                     <p className="mt-1 text-gray-700">{item.answer}</p>
                  </div>
               ))}
            </div>
         </section>

         <GuideSection id="pricing" />

         <DistrictBulkPurchase />
         <Footer />
      </div>
   );
};

export default Pricing;