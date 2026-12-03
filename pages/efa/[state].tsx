import type { GetStaticPaths, GetStaticProps } from "next";
import EsaStatePage from "@/components/esa/EsaStatePage";
import { ESA_STATES, EsaState, esaStateBySlug } from "constants/esa";

// One page per EFA state in constants/esa.ts: /efa/arkansas, ...
// Built ahead of time; any other /efa/<something> is a 404.
export const getStaticPaths: GetStaticPaths = async () => ({
   paths: ESA_STATES.filter((state) => state.acronym.toLowerCase() === "efa").map((state) => ({
      params: { state: state.slug },
   })),
   fallback: false,
});

export const getStaticProps: GetStaticProps<{ state: EsaState }> = async ({ params }) => {
   const state = esaStateBySlug(String(params?.state));
   if (!state || state.acronym.toLowerCase() !== "efa") return { notFound: true };
   return { props: { state } };
};

export default EsaStatePage;
