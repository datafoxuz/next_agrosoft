import { card, meta } from "@/data/interfaces";
import Card, { cardTitle } from "./components/card/Card";
import React, { useEffect, useState } from "react";
import Pagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import useMediaQuery from "@mui/material/useMediaQuery";
import Link from "next/link";
import CommunityCard from "./components/communityCard/CommunityCard";
import { useRouter } from "next/router";

import styles from "./cardscollection.module.scss";
import FilterSection from "../filterSection/FilterSection";

const CardsCollection = ({
  data,
  meta,
  community = false,
  account = "",
  product = false,
  similar = false

}: {
  data: any[];
  meta?: meta;
  community?: boolean;
  account?: string;
  market?: boolean;
  product?: boolean;
  similar?: boolean
}) => {
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState<number>(1);
  const isPhone = useMediaQuery("(max-width:600px)");

  // Page links keep the current search / sort.
  const pageHref = (page?: number | null) => {
    const base = router.pathname.includes("[") ? router.asPath.split("?")[0] : router.pathname;
    const q = new URLSearchParams();
    if (router.query.search) q.set("search", String(router.query.search));
    if (router.query.sort) q.set("sort", String(router.query.sort));
    if (page && page > 1) q.set("page", String(page));
    const qs = q.toString();
    return qs ? `${base}?${qs}` : base;
  };

  useEffect(() => {
    const currentPageValue = router.query.page ? Number(router.query.page) : 1;
    setCurrentPage(currentPageValue);
  }, [router.query.page]);




  return (
    <div
      className={styles.collections}
      data-account={!account == false}
      data-community={community}
      data-similar={similar}
    >
      <div className={styles.cards_grid}>
        {data.filter((item: card) => cardTitle(item)).map((item: card, index: number) =>
          community ? (
            <CommunityCard data={item} key={index} />
          ) : (
            <Card item={item} key={index} similar account={account} />
          )
        )}
      </div>
      {router.pathname.includes("/market") && (
        <FilterSection active={product} />
      )}

      {meta && (
        <Pagination
          count={meta.pageCount}
          page={meta.currentPage}
          className={styles.pagination}
          siblingCount={isPhone ? 0 : 1}
          size={isPhone ? "small" : "medium"}
          renderItem={(item) => (
            <PaginationItem
              component={Link}
              href={pageHref(item.page)}
              {...item}
            />
          )}
          />
      )}
    </div>
  );
};

export default CardsCollection;
