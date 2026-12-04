import React from "react";
import Head from "next/head";
import Link from "next/link";
import Navbar from "@/components/navbar/home/Navbar";
import Footer from "@/components/home/new-home/footer";
import SpriteIcon from "@/components/UI/SpriteIcon";
import { CallButton } from "@/components/esa/EsaStatePage";
import { SITE_URL } from "constants/seo";
import { ESA_LIVE, ESA_STATES, esaStatePath } from "constants/esa";

const TITLE = "Pay With ESA Funds: Arizona & Arkansas | CodeAlgo Academy";
const DESCRIPTION =
   "CodeAlgo Academy is a registered ESA vendor in ClassWallet. Choose your state to see how Arizona ESA and Arkansas EFA families pay for K-8 coding, math and AI.";

// The "Pay with ESA" hub: pick a state, land on its page.
const EsaHub = () => {
   const jsonLd = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: TITLE,
      description: DESCRIPTION,
      url: `${SITE_URL}/esa`,
      isPartOf: { "@type": "WebSite", name: "CodeAlgo Academy", url: SITE_URL },
   };

   return (
      <div className="esa-page">
         <Head>
            <title>{TITLE}</title>
            <meta name="description" content={DESCRIPTION} />
            <link rel="canonical" href={`${SITE_URL}/esa`} />
            {!ESA_LIVE && <meta name="robots" content="noindex, nofollow" />}
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
         </Head>
         <Navbar />

         <header className="esa-hero text-center">
            <div className="esa-wrap">
               <p className="esa-pill">Education savings accounts</p>
               <h1 className="esa-h1 mx-auto max-w-4xl">Pay for CodeAlgo with your ESA funds</h1>
               <p className="esa-lead">
                  CodeAlgo Academy is a registered vendor in ClassWallet. Choose your state to see exactly how to pay for game-based
                  coding, math and AI for grades K-8.
               </p>

               <div className="mx-auto mt-12 grid max-w-3xl gap-6 sm:grid-cols-2">
                  {ESA_STATES.map((state) => (
                     <Link key={state.slug} href={esaStatePath(state)}>
                        <a className="esa-card group bg-white text-left">
                           <span className="esa-card-icon">
                              <SpriteIcon name="map-pin" className="h-7 w-7 text-white" />
                           </span>
                           <h2 className="mt-5 font-tiltWarp text-3xl">{state.state}</h2>
                           <p className="mt-1 text-lg text-mainBlack/70">{state.programName}</p>
                           <span className="mt-5 flex items-center gap-2 text-lg font-bold text-mainRed">
                              How to pay with {state.acronym} funds
                              <SpriteIcon name="arrow-right" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                           </span>
                        </a>
                     </Link>
                  ))}
               </div>

               <p className="mt-8 text-lg font-semibold text-mainBlack/70">More states are on the way.</p>
            </div>
         </header>

         <section className="esa-dark text-center">
            <div className="esa-wrap">
               <p className="text-lg font-semibold text-mainPink">ClassWallet</p>
               <h2 className="esa-h2 mt-3 text-white">How paying with ESA funds works</h2>
               <p className="esa-lead text-white/70">
                  Your state puts your child&apos;s education funds into a ClassWallet account. You log in to ClassWallet, find CodeAlgo
                  Academy, and pay for your child&apos;s plan directly from those funds. Once the payment is approved, we email your
                  child&apos;s login the same day.
               </p>
               <p className="mt-10 text-xl font-bold">Don&apos;t see your state, or not sure where to start?</p>
               <div className="mt-5 flex justify-center">
                  <CallButton />
               </div>
            </div>
         </section>

         <Footer />
      </div>
   );
};

export default EsaHub;
