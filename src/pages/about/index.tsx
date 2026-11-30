import SEO from "@/layouts/seo/seo";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import dynamic from "next/dynamic";
import React from "react";

const SNavbar = dynamic(() => import("@/components/secondNavbar/SecondNavbar"))
import AboutPage, { SiteStats } from "@/components/internalPage/about/AboutPage";
import { request } from "@/lib/request";

const index = ({ stats }: { stats: SiteStats | null }) => {
  const { t } = useTranslation("common");

  const siteWay = [
    {
      title: t("main_topics.main_page"),
      url: "/",
    },
    {
      title: t("inner_page.about_us"),
      url: "/about",
    },
  ];
  return (
    <SEO metaTitle={t("seo.about.title")} metaDescription={t("seo.about.description")}>
      <SNavbar siteWay={siteWay} title={`${t("inner_page.about_us")}`} about />
      <AboutPage stats={stats ?? undefined} />
    </SEO>
  );
};

export async function getStaticProps({ locale }: { locale: string }) {
  let stats: SiteStats | null = null;
  try {
    const { data } = await request("/stats", "GET", null, { locale });
    stats = data?.data ?? null;
  } catch {
    stats = null; // counters show "—"; the page still renders
  }
  return {
    props: {
      stats,
      ...(await serverSideTranslations(locale, ["common"])),
    },
    revalidate: 3600,
  };
}

export default index;
