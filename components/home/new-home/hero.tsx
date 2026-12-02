import OptimizedImage from "@/components/UI/OptimizedImage";
import Link from "next/link";
import { ESA_LINKS_VISIBLE } from "constants/esa";
import React from "react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";

const Hero = () => {
   const { push } = useRouter();
   const { t } = useTranslation("home");

   // Parents and homeschool families first. Schools have their own page.
   const toTrial = () => push("/signup/parent");
   const toEducators = () => push("/for-educators");

   return (
      <header className="relative isolate overflow-hidden bg-white py-8 sm:py-3">
         <div className="relative z-10 mx-auto max-w-7xl px-6 sm:py-2 py-16 md:py-10">
            <div className="flex flex-col-reverse items-center gap-12 lg:flex-row lg:justify-center lg:gap-16">
               {/* Left Column: Text & Buttons */}
               <div className="w-full max-w-lg sm:py-14 lg:w-full">
                  <h1 className="mb-4 text-3xl font-bold leading-[1.1] text-gray-900 sm:text-4xl md:text-5xl">{t("TheroTitle")}</h1>
                  <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#eaf2ff] px-4 py-1.5 text-base font-semibold text-mainColor">
                     {t("ThereDescription3")}
                  </p>
                  <h2 className="mb-4 text-xl font-bold leading-snug text-gray-900 md:text-2xl">{t("TheroTitle2")}</h2>

                  <p className="mb-2 text-lg text-gray-600">{t("TheroDescription")}</p>
                  <p className="mb-2 text-lg text-gray-600">{t("ThereDescription2")}</p>
                  <p className="relative mb-8 inline-block text-lg text-gray-600">
                     {t("TheroFreeLine")}
                     <svg
                        className="absolute -bottom-2 left-0 h-2 w-full text-mainRed"
                        viewBox="0 0 200 8"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                     >
                        <path d="M0 5 Q 50 0, 100 4 T 200 3" stroke="currentColor" strokeWidth="3" fill="none" />
                     </svg>
                  </p>

                  <div className="flex w-full max-w-sm flex-col gap-5">
                     <button
                        onClick={toTrial}
                        className="w-full rounded-xl bg-mainOrange px-8 py-4 text-base font-bold text-[#0F3D5C] shadow-sm transition-opacity hover:opacity-90"
                     >
                        {t("heroCtaTrial")}
                     </button>
                     <button
                        onClick={toEducators}
                        className="w-full rounded-xl border border-mainRed bg-[#f3dad9] px-8 py-4 text-base font-bold text-[#0F3D5C] transition-colors hover:bg-[#DCE9F3]"
                     >
                        {t("heroCtaEducators")}
                     </button>
                     {ESA_LINKS_VISIBLE && (
                        <Link href="/esa">
                           <a className="text-center text-base font-semibold text-mainColor underline">{t("heroEsaLink")}</a>
                        </Link>
                     )}
                  </div>
               </div>

               {/* Right Hero (Fixed Layout) */}
               <div className="relative mx-auto  flex min-h-[460px] w-full items-center justify-center lg:mt-0">
                  <div className="relative w-[95%] max-w-[550px]">
                     <div className="relative z-10 aspect-video w-full overflow-hidden rounded-lg border-[8px] border-black bg-black shadow-2xl sm:border-[10px]">
                        <video
                           src="/assets/landing/hero11.mp4"
                           className="h-full w-full object-cover"
                           autoPlay
                           muted
                           loop
                           playsInline
                           disablePictureInPicture
                        />
                     </div>

                     <div className="absolute -left-8 -top-20 z-20 sm:-left-16 sm:-top-16">
                        <OptimizedImage
                           src="/assets/landing/images16.png"
                           alt={t("heroAltMath")}
                           width={180}
                           height={180}
                           className="object-contain drop-shadow-lg"
                        />
                     </div>

                     <div className="absolute -right-10 -top-10 z-20 sm:-right-14 sm:-top-12">
                        <OptimizedImage
                           src="/assets/landing/image18.png"
                           alt={t("heroAltEla")}
                           width={180}
                           height={180}
                           className="object-contain drop-shadow-lg"
                        />
                     </div>

                     <div className="absolute left-1/2 top-full z-20 -translate-x-1/2 -translate-y-6">
                        <OptimizedImage
                           src="/assets/landing/image15.png"
                           alt={t("heroAltCoppa")}
                           width={180}
                           height={180}
                           className="object-contain drop-shadow-md"
                        />
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </header>
   );
};

export default Hero;
