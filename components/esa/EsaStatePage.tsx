import React from "react";
import Head from "next/head";
import Link from "next/link";
import Navbar from "@/components/navbar/home/Navbar";
import Footer from "@/components/home/new-home/footer";
import SpriteIcon from "@/components/UI/SpriteIcon";
import { SITE_URL } from "constants/seo";
import {
   ESA_CARD_PAYMENTS,
   ESA_CLIPS,
   ESA_CONTACT,
   ESA_LIVE,
   ESA_PLANS,
   ESA_REFUND_POLICY,
   EsaState,
   esaStatePath,
} from "constants/esa";

// A detail the business has not sent yet. Shown highlighted so it is easy to
// spot in review; see ESA_LIVE in constants/esa.ts.
const Pending = ({ what }: { what: string }) => <mark className="esa-pending">[{what}: to be confirmed]</mark>;

const orPending = (value: string, what: string) => (value ? value : <Pending what={what} />);

// "Book a 5-minute call". Until the Meetings link arrives it goes to /contact.
export const CallButton = ({ className = "esa-btn" }: { className?: string }) =>
   ESA_CONTACT.meetingsUrl ? (
      <a href={ESA_CONTACT.meetingsUrl} target="_blank" rel="noopener noreferrer" className={className}>
         <SpriteIcon name="calendar-check" className="h-5 w-5" />
         Book a 5-minute call
      </a>
   ) : (
      <Link href="/contact">
         <a className={className}>
            <SpriteIcon name="calendar-check" className="h-5 w-5" />
            Book a 5-minute call
         </a>
      </Link>
   );

const GRADE_BANDS = [
   {
      grades: "Grades K-2",
      title: "Logic and math through games",
      body: "Young learners solve puzzles by putting steps in order, spotting patterns and counting moves. They build early math and reasoning skills as they play.",
      art: "/assets/landing/images14.png",
      alt: "CodeAlgo donut character from the game",
   },
   {
      grades: "Grades 3-5",
      title: "Building their own games",
      body: "Students snap code blocks together to control characters, use loops and conditions, and start creating projects of their own.",
      art: "/assets/landing/images16.png",
      alt: "CodeAlgo donut character with block coding pieces",
   },
   {
      grades: "Grades 6-8",
      title: "Real coding, Python and AI",
      body: "Older students move from blocks to typed Python, write real programs, and learn how artificial intelligence works and how to use it responsibly.",
      art: "/assets/landing/image15.png",
      alt: "CodeAlgo donut character coding in Python",
   },
];

export const esaTitle = (state: EsaState) => `Use ${state.fundName} Funds for Kids Coding | CodeAlgo Academy`;
export const esaDescription = (state: EsaState) =>
   `Pay for CodeAlgo Academy with your ${state.fundName} funds through ClassWallet. See the steps, what your child learns in grades K-8, plans and common questions.`;

// The questions and answers, as plain text so the same list feeds the page and
// the FAQPage structured data. Answers that are still pending are left out of
// the structured data and marked on the page.
const faqFor = (state: EsaState) => [
   {
      question: `Is CodeAlgo approved for ${state.fundName} funds?`,
      answer: `Yes. CodeAlgo Academy is a registered ${state.fundName} vendor in ClassWallet, so you can pay for your child's plan with your ${state.acronym} funds.`,
   },
   {
      question: "Which ClassWallet option do I use?",
      answer: state.classWalletOption
         ? `Log in to ClassWallet, open ${state.classWalletOption} and search for ${state.listingName}.`
         : "",
      pending: "ClassWallet option",
   },
   {
      question: "How soon can my child start?",
      answer: "As soon as your ClassWallet payment is approved, we email your child's login the same day. They can start playing right away.",
   },
   {
      question: "My funds haven't arrived yet. Can I still sign up?",
      answer: `Yes. Book a short call with us and we will get your child set up, then walk you through the ClassWallet payment once your ${state.acronym} funds are available.`,
   },
   {
      question: "What grades is CodeAlgo for?",
      answer: "CodeAlgo Academy is built for grades K-8. Lessons adjust to each child, so a beginner and an experienced coder can both work at the right level.",
   },
   {
      question: "What device does my child need?",
      answer: "A computer or Chromebook with a web browser works, and the game is also available on iPhone, iPad and Android. Nothing complicated to install.",
   },
   {
      question: "Is it safe for kids?",
      answer: "Yes. CodeAlgo Academy is designed for children and follows COPPA. Parents get their own dashboard to see progress and manage screen time.",
   },
   {
      question: "What if it's not a fit?",
      answer: ESA_REFUND_POLICY,
      pending: "refund policy",
   },
];

const EsaStatePage = ({ state }: { state: EsaState }) => {
   const url = `${SITE_URL}${esaStatePath(state)}`;
   const title = esaTitle(state);
   const description = esaDescription(state);
   const plans = state.plans ?? ESA_PLANS;
   const faq = faqFor(state);

   const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
         {
            "@type": "WebPage",
            name: title,
            description,
            url,
            isPartOf: { "@type": "WebSite", name: "CodeAlgo Academy", url: SITE_URL },
         },
         {
            "@type": "FAQPage",
            mainEntity: faq
               .filter((item) => item.answer)
               .map((item) => ({
                  "@type": "Question",
                  name: item.question,
                  acceptedAnswer: { "@type": "Answer", text: item.answer },
               })),
         },
      ],
   };

   return (
      <div className="esa-page">
         <Head>
            <title>{title}</title>
            <meta name="description" content={description} />
            <link rel="canonical" href={url} />
            {!ESA_LIVE && <meta name="robots" content="noindex, nofollow" />}
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
         </Head>
         <Navbar />

         {/* 1. Hero */}
         <header className="esa-hero">
            <div className="esa-wrap grid items-center gap-12 lg:grid-cols-2">
               <div>
                  <p className="esa-eyebrow">
                     <SpriteIcon name="map-pin" className="h-5 w-5" />
                     {state.state} {state.acronym} families
                  </p>
                  <h1 className="esa-h1">Use your {state.fundName} funds for CodeAlgo</h1>
                  <p className="mt-6 max-w-xl text-xl text-mainBlack/80">
                     Game-based coding, math and AI for grades K-8. CodeAlgo Academy is a registered {state.fundName} vendor in
                     ClassWallet.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-4">
                     <CallButton />
                     <a href="#how-to-pay" className="esa-btn esa-btn-outline">
                        See how to pay
                     </a>
                  </div>
                  <p className="mt-6 font-semibold text-mainBlack/70">56,000+ Coding problems solved by students on the CodeAlgo platform to date.</p>
               </div>

               <div className="esa-blob">
                  <video
                     className="esa-phone"
                     src={`/assets/esa/${ESA_CLIPS[0].file}.mp4`}
                     poster={`/assets/esa/${ESA_CLIPS[0].file}.jpg`}
                     controls
                     muted
                     playsInline
                     preload="none"
                     aria-label={ESA_CLIPS[0].title}
                  />
                  <img src="/assets/landing/image18.png" alt="" width={150} height={150} className="esa-float -left-6 top-4" />
                  <img src="/assets/landing/image15.png" alt="" width={160} height={160} className="esa-float -right-6 bottom-2" />
               </div>
            </div>
         </header>

         {/* 2. Trust strip */}
         <section className="esa-strip">
            <ul className="esa-wrap flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
               <li className="esa-seal">
                  <span className="esa-seal-icon">
                     <SpriteIcon name="badge-check" className="h-7 w-7" />
                  </span>
                  <span>
                     <strong>Registered {state.state} vendor</strong>
                     <small>
                        {state.fundName} · ClassWallet
                     </small>
                  </span>
               </li>
               <li className="esa-trust">
                  <SpriteIcon name="graduation-cap" className="h-6 w-6" />
                  Grades K-8
               </li>
               <li className="esa-trust">
                  <SpriteIcon name="laptop" className="h-6 w-6" />
                  100% online
               </li>
            </ul>
         </section>

         {/* 3. How to pay */}
         <section id="how-to-pay" className="esa-section">
            <div className="esa-wrap">
               {state.paymentWays ? (
                  <>
                     <p className="esa-eyebrow mx-auto">
                        <SpriteIcon name="wallet" className="h-5 w-5" />
                        {state.state} {state.acronym} families
                     </p>
                     <h2 className="esa-h2">
                        {state.paymentWaysHeading || `How to pay with your ${state.acronym} funds`}
                     </h2>

                     <div className="mt-12 grid items-start gap-6 md:grid-cols-3">
                        {state.paymentWays.map((way) => (
                           <details key={way.title} className="esa-way">
                              <summary>
                                 <span className="esa-way-title">{way.title}</span>
                                 <SpriteIcon name="chevron-right" className="esa-way-chevron" />
                              </summary>
                              <div className="esa-way-body">
                                 <ol className="esa-way-steps">
                                    {way.steps.map((step, index) => (
                                       <li key={index}>
                                          <span className="esa-way-num">{index + 1}</span>
                                          <span>{step}</span>
                                       </li>
                                    ))}
                                 </ol>
                                 {way.ctaHref && way.ctaLabel && (
                                    <div className="mt-6">
                                       {way.external ? (
                                          <a
                                             href={way.ctaHref}
                                             target="_blank"
                                             rel="noopener noreferrer"
                                             className="esa-btn w-full justify-center text-sm md:text-base"
                                          >
                                             {way.ctaLabel}
                                             <SpriteIcon name="arrow-right" className="h-4 w-4" />
                                          </a>
                                       ) : (
                                          <Link href={way.ctaHref}>
                                             <a className="esa-btn w-full justify-center text-sm md:text-base">
                                                {way.ctaLabel}
                                                <SpriteIcon name="arrow-right" className="h-4 w-4" />
                                             </a>
                                          </Link>
                                       )}
                                    </div>
                                 )}
                              </div>
                           </details>
                        ))}
                     </div>
                  </>
               ) : (
                  <>
                     <p className="esa-eyebrow mx-auto">
                        <SpriteIcon name="wallet" className="h-5 w-5" />
                        Pay through ClassWallet
                     </p>
                     <h2 className="esa-h2">How to pay with your {state.acronym} funds</h2>
                     <p className="esa-lead">Three steps, and no money out of your own pocket.</p>

                     <ol className="mt-12 grid gap-6 md:grid-cols-3">
                        <li className="esa-step">
                           <h3>Log in to ClassWallet</h3>
                           <p>Sign in to ClassWallet from your {state.fundName} account.</p>
                        </li>
                        <li className="esa-step">
                           <h3>Find CodeAlgo Academy</h3>
                           <p>
                              Find {state.listingName} under {state.classWalletOption || "[Pay Vendor / Direct Pay / Marketplace]"}
                           </p>
                        </li>
                        <li className="esa-step">
                           <h3>Submit the payment</h3>
                           <p>Once it is approved, we email your child&apos;s login the same day.</p>
                        </li>
                     </ol>

                     {ESA_CARD_PAYMENTS !== false && (
                        <div className="esa-note">
                           <h3 className="font-tiltWarp text-2xl">
                              Prefer to pay by card? {ESA_CARD_PAYMENTS === null && <Pending what="card payments" />}
                           </h3>
                           <p className="mt-2 text-lg text-mainBlack/80">
                              Pay by card and we&apos;ll email an itemized invoice and receipt to upload in ClassWallet for reimbursement. It
                              lists our vendor name, address and contact, a unique invoice number and date, your student&apos;s full name, and
                              each item with its dates and cost.
                           </p>
                        </div>
                     )}
                  </>
               )}

               <div className="mt-12 flex flex-col items-center gap-5 text-center">
                  <p className="text-xl font-bold">Need help? We&apos;ll walk you through it on a 5-minute call.</p>
                  <div className="flex flex-wrap items-center justify-center gap-4">
                     <CallButton />
                     {state.classWalletUrl && (
                        <a
                           href={state.classWalletUrl}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="esa-btn esa-btn-outline"
                        >
                           <SpriteIcon name="wallet" className="h-5 w-5" />
                           Open {state.fundName} ClassWallet
                        </a>
                     )}
                  </div>
               </div>
            </div>
         </section>

         {/* 4. See it at home */}
         <section className="esa-section esa-videos">
            <div className="esa-wrap">
               <p className="esa-pill">Real kids. Real living rooms.</p>
               <h2 className="esa-h2">See CodeAlgo at home</h2>
               <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-6 md:grid-cols-4">
                  {ESA_CLIPS.map((clip) => (
                     <figure key={clip.file}>
                        <video
                           className="esa-clip"
                           src={`/assets/esa/${clip.file}.mp4`}
                           poster={`/assets/esa/${clip.file}.jpg`}
                           controls
                           playsInline
                           preload="none"
                           aria-label={clip.title}
                        />
                        <figcaption className="mt-4 text-center text-base font-bold">{clip.title}</figcaption>
                     </figure>
                  ))}
               </div>
            </div>
         </section>

         {/* 5. What your child learns */}
         <section className="esa-section">
            <div className="esa-wrap">
               <h2 className="esa-h2">What your child learns</h2>
               <p className="esa-lead">One game that grows with them, from first puzzles to real Python.</p>
               <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
                  {GRADE_BANDS.map((band) => (
                     <article key={band.grades} className="esa-learn">
                        <p className="text-sm font-bold uppercase tracking-widest text-mainColor">{band.grades}</p>
                        <h3 className="mt-1">{band.title}</h3>
                        <p className="mt-3 flex-1 text-lg text-mainBlack/80">{band.body}</p>
                        <div className="esa-learn-art">
                           <img src={band.art} alt={band.alt} loading="lazy" />
                        </div>
                     </article>
                  ))}
               </div>
            </div>
         </section>

         {/* 6. Plans and pricing */}
         <section className="esa-dark mb-16 md:mb-24">
            <div className="esa-wrap">
               <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
                  <div>
                     <p className="text-lg font-semibold text-mainPink">
                        {state.state} {state.acronym} families
                     </p>
                     <h2 className="mt-3 font-tiltWarp text-4xl leading-tight md:text-5xl">Plans and pricing</h2>
                     <p className="mt-4 text-xl text-white/70">Paid from your {state.acronym} funds, not your pocket.</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-6">
                     {plans.map((plan, index) => (
                        <article key={index} className="esa-plan">
                           <h3 className="font-tiltWarp text-2xl">{orPending(plan.name, "plan name")}</h3>
                           <p className="mt-4 font-tiltWarp text-4xl text-mainColor">{orPending(plan.yearly, "yearly price")}</p>
                           <p className="mt-1 text-mainBlack/70">per year. That works out to {orPending(plan.monthly, "monthly price")} a month.</p>
                           <ul className="mt-6 space-y-2 text-left text-mainBlack/80">
                              <li className="flex gap-2">
                                 <SpriteIcon name="check-circle" className="mt-1 h-4 w-4 flex-shrink-0 text-mainGreen" />
                                 The full CodeAlgo game: coding, math and AI
                              </li>
                              <li className="flex gap-2">
                                 <SpriteIcon name="check-circle" className="mt-1 h-4 w-4 flex-shrink-0 text-mainGreen" />
                                 Parent dashboard to follow progress
                              </li>
                              <li className="flex gap-2">
                                 <SpriteIcon name="check-circle" className="mt-1 h-4 w-4 flex-shrink-0 text-mainGreen" />
                                 Works on computers, tablets and phones
                              </li>
                           </ul>
                           <a href="#how-to-pay" className="esa-btn mt-8 w-full justify-center">
                              Pay with {state.acronym} funds
                           </a>
                        </article>
                     ))}
                  </div>
               </div>
            </div>
         </section>

         {/* 7. FAQ */}
         <section className="pb-16 md:pb-24">
            <div className="esa-wrap max-w-3xl">
               <h2 className="esa-h2">Questions from {state.state} families</h2>
               <div className="esa-faq mt-10">
                  {faq.map((item) => (
                     <details key={item.question}>
                        <summary>{item.question}</summary>
                        <p>{item.answer || <Pending what={item.pending || "answer"} />}</p>
                     </details>
                  ))}
               </div>
            </div>
         </section>

         {/* 8. Closing call to action */}
         <section className="px-4">
            <div className="esa-closing">
               <p className="mb-4 text-lg font-bold">
                  {state.state} {state.acronym} families
               </p>
               <h2 className="esa-h2 text-white">Questions about using your {state.acronym}? Let&apos;s talk.</h2>
               <div className="mt-8 flex justify-center">
                  <CallButton className="esa-btn esa-btn-light" />
               </div>
               <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-lg font-semibold">
                  <li className="flex items-center gap-2">
                     <SpriteIcon name="phone" className="h-5 w-5" />
                     {ESA_CONTACT.phone ? (
                        <a href={`tel:+1${ESA_CONTACT.phone.replace(/\D/g, "")}`}>{ESA_CONTACT.phone}</a>
                     ) : (
                        <Pending what="phone" />
                     )}
                  </li>
                  <li className="flex items-center gap-2">
                     <SpriteIcon name="mail" className="h-5 w-5" />
                     <a href={`mailto:${ESA_CONTACT.email}`} className="underline">
                        {ESA_CONTACT.email}
                     </a>
                  </li>
               </ul>
               <p className="mt-8 text-white/90">
                  In a different state?{" "}
                  <Link href="/esa">
                     <a className="font-bold underline">See all states</a>
                  </Link>
               </p>
            </div>
         </section>

         <Footer />
      </div>
   );
};

export default EsaStatePage;
