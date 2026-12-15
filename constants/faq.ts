import { useTranslation } from "react-i18next";
import { FREE_TRIAL_ENABLED } from "@/components/utils/subscriptionUtils";
import { Region } from "constants/regions";

export type FaqSection = { title: string; items: { question: string; answer: string }[] };

type FaqItemSource = { question: string; answer: string; trial?: boolean };
type FaqSectionSource = { title: string; items: FaqItemSource[] };

// The site's frequently asked questions. The text lives under "faqSections" in
// locales/*/pages.json so it follows the language picker. Rendered on /faq (as
// accordions and as FAQPage JSON-LD, so the structured data always matches what
// visitors see) and in the FAQ section at the bottom of the homepage.
// Items marked "trial" only show while the free trial is on.
export function useFaqSections(): FaqSection[] {
   const { t } = useTranslation("pages");
   const sections = t("faqSections", { returnObjects: true }) as unknown;
   if (!Array.isArray(sections)) return [];
   return (sections as FaqSectionSource[]).map((section) => ({
      title: section.title,
      items: section.items
         .filter((item) => FREE_TRIAL_ENABLED || !item.trial)
         .map(({ question, answer }) => ({ question, answer })),
   }));
}

export type RegionalFaq = FaqSection & { intro: string };

// The extra FAQ section for a region (see constants/regions.ts), in the
// current language, or null when there is no region or no text for it.
export function useRegionalFaq(region: Region | null): RegionalFaq | null {
   const { t } = useTranslation("pages");
   if (!region) return null;
   const faq = t(`regionalFaq.${region.id}`, { returnObjects: true }) as unknown as RegionalFaq;
   return faq && Array.isArray(faq.items) ? faq : null;
}
