import { CommunityApiResponse, communityData, questionTypes } from "@/data/interfaces";
import SEO from "@/layouts/seo/seo";
import { isEmptyExtraPage, request } from "@/lib/request";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { ParsedUrlQuery } from "querystring";
import React, { useState } from "react";
import dynamic from "next/dynamic";

const SNavbar = dynamic(() => import("@/components/secondNavbar/SecondNavbar"))
const Collections = dynamic(() => import("@/components/cardsCollection/CardsCollection"))
const NotFound = dynamic(() => import("@/components/notFound/NotFound"))
const ErrorPage = dynamic(() => import("../_error"))


const index = ({ communities }: { communities: CommunityApiResponse }) => {
  const { t } = useTranslation("common");
  const [question, setQuestion] = useState<questionTypes>({
    active: false,
    title: "",
    file: null,
    desc: "",
  });

  const siteWay = [
    {
      title: t("main_topics.main_page"),
      url: "/",
    },
    {
      title: t("main_topics.community"),
      url: "/community",
    },
  ];



  if (!communities.success) return (
    <ErrorPage />
  );
  return (
    <SEO metaTitle={t("seo.community.title")} metaDescription={t("seo.community.description")}>
      <SNavbar
        siteWay={siteWay}
        title={`${t("main_topics.community")}`}
        community
        filter
        state={question}
        setState={setQuestion}
      />

      {communities.data.problems.length ? (
        <Collections
          data={communities.data.problems as any}
          meta={{
            currentPage: communities.data.paginator.current_page,
            pageCount: communities.data.paginator.pages_count,
            perPage: communities.data.paginator.per_page,
            totalCount: communities.data.paginator.total_count,
          }}
          community
        />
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
  let communitiesData;

  // One list endpoint for paging, ?search= and ?sort= (the old *-search routes never existed -> 500).
  const qs = new URLSearchParams({ page: String(page), per_page: "10" });
  if (query.search) qs.set("search", String(query.search));
  if (query.sort) qs.set("sort", String(query.sort));
  communitiesData = await request(`/community/index?${qs.toString()}`, "GET", null, { locale });

  if (isEmptyExtraPage(query.page, communitiesData.data, "problems")) return { notFound: true };

  return {
    props: {
      communities: { ...communitiesData.data, status: communitiesData.response.status },
      ...(await serverSideTranslations(locale, ["common"])),
    },
  };
}

export default index;
