import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { ParsedUrlQuery } from "querystring";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import Pagination from "@mui/material/Pagination";

import SEO from "@/layouts/seo/seo";
import { request } from "@/lib/request";
import ProgramCard, { Program } from "@/components/programs/ProgramCard";
import styles from "@/components/programs/programs.module.scss";

const SNavbar = dynamic(() => import("@/components/secondNavbar/SecondNavbar"));

type Option = { value: string; label: string };
type ProgramsResponse = {
  success: boolean;
  data?: {
    programs: Program[];
    crops: Option[];
    places: Option[];
    paginator: { current_page: number; pages_count: number };
  };
};

const ProgramsPage = ({ res }: { res: ProgramsResponse }) => {
  const { t } = useTranslation("common");
  const router = useRouter();
  const crop = String(router.query.crop || "");
  const place = String(router.query.place || "");
  const data = res?.data;

  const href = (next: { crop?: string; place?: string; page?: number }) => {
    const q = new URLSearchParams();
    const c = next.crop ?? crop;
    const p = next.place ?? place;
    if (c) q.set("crop", c);
    if (p) q.set("place", p);
    if (next.page && next.page > 1) q.set("page", String(next.page));
    const s = q.toString();
    return `/programs${s ? `?${s}` : ""}`;
  };

  const siteWay = [
    { title: t("main_topics.main_page"), url: "/" },
    { title: t("main_topics.programs"), url: "/programs" },
  ];

  return (
    <SEO metaTitle={`${t("programs.seo_title")}`} metaDescription={`${t("programs.lead")}`}>
      <SNavbar siteWay={siteWay} title={`${t("main_topics.programs")}`} account />
      <div className={styles.page}>
        <p className={styles.lead}>{t("programs.lead")}</p>

        <div className={styles.filters}>
          <div className={styles.chips} role="tablist" aria-label={`${t("programs.place")}`}>
            <Link href={href({ place: "" })} className={styles.chip} data-active={!place} scroll={false}>
              {t("programs.all_places")}
            </Link>
            {data?.places.map((o) => (
              <Link key={o.value} href={href({ place: o.value })} className={styles.chip} data-active={place === o.value} scroll={false}>
                {o.label}
              </Link>
            ))}
          </div>
          {data?.crops?.length ? (
            <div className={styles.chips} role="tablist" aria-label={`${t("programs.crop")}`}>
              <Link href={href({ crop: "" })} className={styles.chip} data-active={!crop} scroll={false}>
                {t("programs.all_crops")}
              </Link>
              {data.crops.map((o) => (
                <Link key={o.value} href={href({ crop: o.value })} className={styles.chip} data-active={crop === o.value} scroll={false}>
                  {o.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        {data?.programs?.length ? (
          <div className={styles.grid}>
            {data.programs.map((p) => (
              <ProgramCard key={p.id} item={p} />
            ))}
          </div>
        ) : (
          <p className={styles.empty}>{t("programs.empty")}</p>
        )}

        {data && data.paginator.pages_count > 1 ? (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 32 }}>
            <Pagination
              count={data.paginator.pages_count}
              page={data.paginator.current_page}
              onChange={(_, page) => router.push(href({ page }))}
            />
          </div>
        ) : null}
      </div>
    </SEO>
  );
};

export async function getServerSideProps({ query, locale }: { query: ParsedUrlQuery; locale: string }) {
  const q = new URLSearchParams();
  if (query.crop) q.set("crop", String(query.crop));
  if (query.place) q.set("place", String(query.place));
  q.set("page", String(query.page || 1));
  let res: ProgramsResponse = { success: false };
  try {
    const { data } = await request(`/programs?${q.toString()}`, "GET", null, { locale });
    res = data;
  } catch {
    // keep the page with an empty state
  }

  return { props: { res, ...(await serverSideTranslations(locale, ["common"])) } };
}

export default ProgramsPage;
