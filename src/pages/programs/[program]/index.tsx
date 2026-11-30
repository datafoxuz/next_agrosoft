import React from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

import { requestPage } from "@/lib/request";
import { LocaleSlugsContext, slugRedirect } from "@/layouts/seo/localeSlugs";
import { Program } from "@/components/programs/ProgramCard";

const SNavbar = dynamic(() => import("@/components/secondNavbar/SecondNavbar"));
const ArticleInternalPage = dynamic(() => import("@/components/internalPage/ArticleInternalPage"));

type ProgramDetail = Program & { body: string; images?: string[]; source_url?: string | null };
type Res = { success: boolean; data: { program: ProgramDetail; slugs: Record<string, string>; similar: Program[] } };

const ProgramPage = ({ res }: { res: Res }) => {
  const { t } = useTranslation("common");
  const p = res.data.program;
  const siteWay = [
    { title: t("main_topics.main_page"), url: "/" },
    { title: t("main_topics.programs"), url: "/programs" },
    { title: p.title, url: `/programs/${p.slug}` },
  ];

  return (
    <LocaleSlugsContext.Provider value={res.data.slugs ?? null}>
      <SNavbar siteWay={siteWay} innerPage />
      <ArticleInternalPage
        // the shared article layout: photo, save/share row, title, body
        data={{ ...p, seo: { title: p.title, description: p.summary }, created_at: undefined } as never}
        similar={res.data.similar as never}
        type="programs"
        badges={[p.place_label, p.crop_label, p.duration || ""].filter(Boolean)}
      />
    </LocaleSlugsContext.Provider>
  );
};

export async function getServerSideProps({ params, locale }: { params: { program: string }; locale: string }) {
  const r = await requestPage(`/programs/${encodeURIComponent(params.program)}/show`, "GET", null, { locale });
  if (!r || !r.data?.success) return { notFound: true };
  const redirect = slugRedirect("programs", locale, params.program, r.data?.data?.slugs);
  if (redirect) return redirect;

  return { props: { res: r.data, ...(await serverSideTranslations(locale, ["common"])) } };
}

export default ProgramPage;
