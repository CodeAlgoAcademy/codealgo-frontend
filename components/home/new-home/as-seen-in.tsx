import OptimizedImage from "@/components/UI/OptimizedImage";
import React from "react";
import { cn } from "utils";
import { useTranslation } from "react-i18next";

const AsSeenIs = () => {
   const { t } = useTranslation("home");

   const stripeColors = [
      "bg-mainColor",
      "bg-mainRed",
      "bg-mainPink",
      "bg-mainPink",
      "bg-mainRed",
      "bg-mainColor",
   ];

   const additionalLogos = [
      {
         src: "/assets/landing/amnition.png",
         alt: "Black Ambition",
      },
      {
         src: "/assets/landing/build.png",
         alt: "Build in Tulsa",
      },
      {
         src: "/assets/landing/startup.png",
         alt: "Startup World Cup",
      },
   ];

   return (
      <div className="mx-auto mt-10 max-w-[1200px] px-6 pb-12">
         {/* Stripe */}
         <div className="mx-auto mb-20 mt-8 flex h-[8px] w-[500px] max-w-[90vw] md:mb-28 md:mt-12">
            {stripeColors.map((bg, index) => (
               <span
                  key={index}
                  className={cn("block h-full flex-1", bg)}
               />
            ))}
         </div>

         {/* Heading */}
         <h2 className="text-center font-tiltWarp text-[2.1rem] max-md:text-[1.5rem]">
            {t("asSeenIn")}
         </h2>

         {/* Existing combined logos */}
         <div className="mx-auto mt-12 max-w-[1200px]">
            <OptimizedImage
               src="/assets/landing/as-seen-in.png"
               width={2000}
               height={600}
               alt={t("altAsSeenIn")}
               className="h-auto w-full object-contain"
            />
         </div>

         {/* New logos, same size boxes so the row lines up on every screen */}
         <div className="mx-auto mt-6 grid max-w-[900px] grid-cols-3 gap-3 sm:gap-6 md:mt-10 md:gap-10">
            {additionalLogos.map((logo) => (
               <div
                  key={logo.src}
                  className="relative aspect-[40/21] w-full overflow-hidden"
               >
                  <OptimizedImage
                     src={logo.src}
                     alt={logo.alt}
                     fill
                     widths={[256, 640]}
                     sizes="(max-width: 768px) 33vw, 280px"
                     className="object-cover"
                  />
               </div>
            ))}
         </div>
      </div>
   );
};

export default AsSeenIs;