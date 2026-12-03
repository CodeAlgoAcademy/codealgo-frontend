import type { GetStaticPaths, GetStaticProps } from "next";
import EsaStatePage from "@/components/esa/EsaStatePage";
import { ESA_STATES, EsaState, esaStateBySlug } from "constants/esa";

// One page per ESA state in constants/esa.ts: /esa/arizona, ...
// EFA states (such as Arkansas) live under pages/efa/[state].tsx.
// Built ahead of time; any other /esa/<something> is a 404.
export const getStaticPaths: GetStaticPaths = async () => ({
   paths: ESA_STATES.filter((state) => state.acronym.toLowerCase() === "esa").map((state) => ({
      params: { state: state.slug },
   })),
   fallback: false,
});

export const getStaticProps: GetStaticProps<{ state: EsaState }> = async ({ params }) => {
   const state = esaStateBySlug(String(params?.state));
   if (!state || state.acronym.toLowerCase() !== "esa") return { notFound: true };
   return { props: { state } };
};

export default EsaStatePage;
