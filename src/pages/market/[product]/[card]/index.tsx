import { card } from "@/data/interfaces";
import SEO from "@/layouts/seo/seo";
import { requestPage } from "@/lib/request";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import React from "react";

const SNavbar = dynamic(() => import("@/components/secondNavbar/SecondNavbar"))
const ProductInternalPage = dynamic(() => import("@/components/internalPage/ProductInternalPage"));

const index = ({ data }: { data: card }) => {
  const { t } = useTranslation("common");
  const router = useRouter();

  const siteWay = [
    {
      title: t("main_topics.main_page"),
      url: "/",
    },
    {
      title: t("main_topics.market"),
      url: "/market",
    },
    {
      title: `${router.query.product}`,
      url: `/market/${router.query.product}`,
    },
    {
      title: `${data?.title}`,
      url: `/market/${router.query.product}/${data?.slug}`,
    },
  ];
  // if(!data.success) return  (
  //   <ErrorPage />
  // );
  return (
    <SEO metaTitle={data.seo?.title || data.title} metaDescription={data.seo?.description || data.body} author={data.seo?.author}>
      <SNavbar siteWay={siteWay} innerPage />
      <ProductInternalPage data={data} />
    </SEO>
  );
};

export async function getServerSideProps({
  params,
  locale,
}: {
  params: { card: string };
  locale: string;
}) {
  const res = await requestPage(
    `/marketplace/product/${params.card}`, "GET", null, { locale }
  );
  if (!res) return { notFound: true };
  const { data } = res;
  // The API answers {success, data: {product}}; the page used the whole envelope as the
  // listing, so title, text and picture were empty (and Google saw an empty Product).
  const product = data?.data?.product;
  if (!product) return { notFound: true };

  return {
    props: {
      data: product,
      ...(await serverSideTranslations(locale, ["common"])),
    },
  };
}

export default index;
