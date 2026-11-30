import { ArticlesApiResponse, data } from "@/data/interfaces";
import SEO from "@/layouts/seo/seo";
import { isEmptyExtraPage, request } from "@/lib/request";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import dynamic from "next/dynamic";
import { ParsedUrlQuery } from "querystring";
import React from "react";

const SNavbar = dynamic(() => import("@/components/secondNavbar/SecondNavbar"));
const Collections = dynamic(
  () => import("@/components/cardsCollection/CardsCollection")
);
const NotFound = dynamic(() => import("@/components/notFound/NotFound"));
const ErrorPage = dynamic(() => import("../_error"));

const index = ({ articles }: { articles: ArticlesApiResponse }) => {
  const { t } = useTranslation("common");
  const siteWay = [
    {
      title: t("main_topics.main_page"),
      url: "/",
    },
    {
      title: t("main_topics.news"),
      url: "/news",
    },
  ];
  if(!articles.success) return (
    <ErrorPage />
  );
  return (
    <SEO metaTitle={t("seo.news.title")} metaDescription={t("seo.news.description")}>
      <SNavbar siteWay={siteWay} title={`${t("main_topics.news")}`} filter article />
      {articles.data.articles.some((a) => a.title?.trim()) ? (
        <Collections data={articles.data.articles} 
        meta={{
            currentPage: articles.data.paginator.current_page,
            pageCount: articles.data.paginator.pages_count,
            perPage: articles.data.paginator.per_page,
            totalCount: articles.data.paginator.total_count,
         }} />
      ) : (
        <NotFound />
      )}
    </SEO>
  );
};

export async function getServerSideProps({
  query,
  locale,
}: {
  query: ParsedUrlQuery;
  locale: string;
}) {
  const page = query.page || 1;
  const searchVal = query.search || "";
  let articlesData;
  const qs = new URLSearchParams({ page: String(page), per_page: "10" });
  if (searchVal) qs.set("search", String(searchVal));
  if (query.sort) qs.set("sort", String(query.sort));
  articlesData = await request(`/articles/articles-with-pagination?${qs.toString()}`, "GET", null, { locale });

  if (isEmptyExtraPage(query.page, articlesData.data, "articles")) return { notFound: true };

  return {
    props: {
      articles: { ...articlesData.data, status: articlesData.response.status },
      ...(await serverSideTranslations(locale, ["common"])),
    },
  };
}

export default index;
