import type { GetStaticPaths, GetStaticProps } from "next";
import EsaStatePage from "@/components/esa/EsaStatePage";
import { ESA_STATES, EsaState, esaStateBySlug } from "constants/esa";

// One page per state in constants/esa.ts: /esa/arizona, /esa/arkansas, ...
// Built ahead of time; any other /esa/<something> is a 404.
export const getStaticPaths: GetStaticPaths = async () => ({
   paths: ESA_STATES.map((state) => ({ params: { state: state.slug } })),
   fallback: false,
});

export const getStaticProps: GetStaticProps<{ state: EsaState }> = async ({ params }) => {
   const state = esaStateBySlug(String(params?.state));
   if (!state) return { notFound: true };
   return { props: { state } };
};

export default EsaStatePage;
