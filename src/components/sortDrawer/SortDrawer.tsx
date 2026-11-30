import { useTranslation } from "next-i18next";
import { SwipeableDrawer } from "@mui/material";
import React, { useState } from "react";
import { useRouter } from "next/router";
import { SORT_OPTIONS, applySort } from "../secondNavbar/components/filterManu/FilterMenu";

//style
import styles from "./sortdrawer.module.scss";

import FilterAltIcon from "@mui/icons-material/FilterAlt";

const SortDrawer = () => {
  const { t } = useTranslation("common");
  const router = useRouter();
  const current = String(router.query.sort || "new");

  //navigate

  const [state, setState] = useState({
    bottom: false,
  });

  const toggleDrawer =
    (anchor: string, open: boolean) =>
    (event: React.KeyboardEvent | React.MouseEvent) => {
      if (
        event &&
        event.type === "keydown" &&
        ((event as React.KeyboardEvent).key === "Tab" ||
          (event as React.KeyboardEvent).key === "Shift")
      ) {
        return;
      }

      setState({ ...state, [anchor]: open });
    };


  return (
    <div className={styles.burger_menu}>
      <React.Fragment key={"bottom"}>
        <button onClick={toggleDrawer("bottom", true)}>
          <FilterAltIcon className={styles.icon} />
        </button>
        <SwipeableDrawer
          anchor={"bottom"}
          open={state["bottom"]}
          onClose={toggleDrawer("bottom", false)}
          onOpen={toggleDrawer("bottom", true)}
        >
          <div className={styles.sort_drawer}>
            <h3 className={styles.title}>{t("second_navbar.sort_modal.title")}</h3>

            <div className={styles.sort_items}>
              {SORT_OPTIONS.map((item) => (
                <p
                  key={item.key}
                  role="button"
                  className={`${styles.item} ${current === item.key ? styles.item_active : ``} `}
                  onClick={() => {
                    applySort(router, item.key);
                    setState({ bottom: false });
                  }}
                >
                  {t(item.label)}
                </p>
              ))}
            </div>
            <div className="top-line"></div>
          </div>
        </SwipeableDrawer>
      </React.Fragment>
    </div>
  );
};

export default SortDrawer;
