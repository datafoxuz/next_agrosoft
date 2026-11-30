import { SORT_MOTION_CONFIGS } from "@/data";
import { AnimatePresence, motion } from "framer-motion";
import React from "react";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";

import styles from "./filtermenu.module.scss";

export const SORT_OPTIONS = [
  { key: "new", label: "second_navbar.sort_modal.item_1" },
  { key: "best", label: "second_navbar.sort_modal.item_2" },
  { key: "popular", label: "second_navbar.sort_modal.item_3" },
];

/** Sets ?sort= (new | best | popular) on the current list page, keeping the search. */
export function applySort(router: ReturnType<typeof useRouter>, sort: string) {
  const q: Record<string, string> = {};
  if (router.query.search) q.search = String(router.query.search);
  if (sort !== "new") q.sort = sort;
  router.push({ pathname: router.pathname, query: q });
}

const FilterMenu = ({ active = true, onClose }: { active?: boolean; onClose?: () => void }) => {
  const { t } = useTranslation("common");
  const router = useRouter();
  const current = String(router.query.sort || "new");

  return (
    <AnimatePresence>
      {active ? (
        <motion.div className={styles.menu} {...SORT_MOTION_CONFIGS}>
          {SORT_OPTIONS.map((item) => (
            <div
              className={styles.sort_item}
              key={item.key}
              role="button"
              tabIndex={0}
              onClick={() => {
                applySort(router, item.key);
                onClose?.();
              }}
            >
              <div className={styles.circle} data-active={item.key === current}></div>
              <h5 className={styles.text}>{t(item.label)}</h5>
            </div>
          ))}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

export default FilterMenu;
