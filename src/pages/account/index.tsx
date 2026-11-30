import React, { useState } from "react";
import { useRouter } from "next/router";
import SEO from "@/layouts/seo/seo";
import { useTranslation } from "next-i18next";
import { request } from "@/lib/request";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { parseCookies } from "nookies";
import dynamic from "next/dynamic";
import { ParsedUrlQuery } from "querystring";
import { data } from "@/data/interfaces";
import { useMyContext } from "@/hooks/useMyContext";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LogoutModal from "@/components/logoutModal/LogoutModal";
import ProfileOverview, {
  ProfileUser,
  formatPhone,
  initials,
} from "@/components/account/overview/ProfileOverview";

import styles from "./profile.module.scss";

const SNavbar = dynamic(
  () => import("@/components/secondNavbar/SecondNavbar"),
  { ssr: false }
);
const MyProducts = dynamic(() => import("../../components/account/myProducts/MyProducts"), {
  ssr: false,
});
const Saved = dynamic(() => import("../../components/account/mySaved/Saved"), {
  ssr: false,
});
const PersonalInfo = dynamic(
  () => import("../../components/account/personalInfo/PersonalInfo"),
  { ssr: false }
);
const AddintionalInfo = dynamic(
  () => import("../../components/account/addintionalInfo/AddintionalInfo"),
  { ssr: false }
);
const ErrorPage = dynamic(() => import("../_error"));

const index = ({
  user,
  status,
  saved,
}: {
  user: data;
  status: number;
  saved: data;
}) => {
  const { t } = useTranslation("common");
  const { user: ctxUser } = useMyContext();
  const router = useRouter();
  // ?tab=3 deep-links straight to a section (1..5)
  const [tabId, setTabId] = useState<number>(() => {
    const n = Number(router.query.tab);
    return n >= 1 && n <= 5 ? n : 1;
  });
  const [isLogoutOpen, setIsLogoutOpen] = useState<boolean>(false);
  const me: ProfileUser = ctxUser?.data?.user ?? user?.data?.user ?? {};
  const fullName =
    [me.firstname, me.lastname].filter(Boolean).join(" ") ||
    t("main_topics.default_name");

  const changeTab = (id: number) => {
    setTabId(id);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const siteWay = [
    {
      title: t("main_topics.main_page"),
      url: "/",
    },
    {
      title: t("main_topics.acc_info"),
      url: "/account",
    },
  ];

  const sidebarLinks = [
    { title: t("account.overview.title"), tabId: 1, icon: <PersonOutlineIcon /> },
    { title: t("account.personal_info.title"), tabId: 2, icon: <BadgeOutlinedIcon /> },
    { title: t("account.other_info.title"), tabId: 3, icon: <InfoOutlinedIcon /> },
    { title: t("account.saved.title"), tabId: 4, icon: <BookmarkBorderIcon /> },
    { title: t("account.my_products.title"), tabId: 5, icon: <Inventory2OutlinedIcon /> },
  ];

  return status === 200 ? (
    <SEO metaTitle={`${t("main_topics.acc_info")}`} noindex>
      <div className={styles.profile}>
        <SNavbar
          siteWay={siteWay}
          title={`${t("main_topics.acc_info")}`}
          account
        />

        <div className={styles.profile_wrapper}>
          <aside className={styles.sidebar}>
            <div className={styles.mini_profile}>
              <div
                className={styles.mini_avatar}
                style={me.photo ? { backgroundImage: `url(${me.photo})` } : undefined}
              >
                {!me.photo && initials(me)}
              </div>
              <div className={styles.mini_text}>
                <p className={styles.mini_name}>{fullName}</p>
                {me.phone && <p className={styles.mini_phone}>{formatPhone(me.phone)}</p>}
              </div>
            </div>

            <nav className={styles.nav}>
              {sidebarLinks.map((item) => (
                <button
                  type="button"
                  className={styles.item}
                  key={item.tabId}
                  data-active={item.tabId == tabId}
                  onClick={() => changeTab(item.tabId)}
                >
                  {item.icon}
                  <span>{item.title}</span>
                </button>
              ))}
            </nav>

            <div className={styles.logout}>
              <LogoutModal isOpen={isLogoutOpen} setIsOpen={setIsLogoutOpen} />
            </div>
          </aside>

          <div className={styles.main}>
            {tabId == 1 ? (
              <ProfileOverview user={me} onEdit={changeTab} />
            ) : tabId == 2 ? (
              <PersonalInfo />
            ) : tabId == 3 ? (
              <AddintionalInfo />
            ) : tabId == 4 ? (
              <Saved data={saved} />
            ) : tabId == 5 ? (
              <MyProducts />
            ) : null}
          </div>
        </div>
      </div>
    </SEO>
  ) : (
    <ErrorPage />
  );
};

export async function getServerSideProps({
  locale,
  req,
  query,
}: {
  locale: string;
  req: any;
  query: ParsedUrlQuery;
}) {
  const cookies = parseCookies({ req });
  const loginRedirect = {
    redirect: { destination: `/${locale}/login`, permanent: false },
  };
  if (!cookies.userToken) return loginRedirect;

  const auth = { Authorization: `Bearer ${cookies.userToken}` };
  try {
    const moduleName =
      query.type == "news" ? "articles" : ["blogs", "deceases", "products", "programs"].includes(String(query.type)) ? String(query.type) : "blogs";
    const [userData, mySaved] = await Promise.all([
      request(`/users/about-me`, "GET", null, { locale, headers: auth }),
      request(`/saved-modules/getByModule?module_name=${encodeURIComponent(moduleName)}`, "GET", null, {
        locale,
        headers: auth,
      }).catch(() => null),
    ]);

    return {
      props: {
        user: userData.data,
        status: userData?.response.status,
        ...(await serverSideTranslations(locale, ["common"])),
        saved: mySaved?.data ?? { success: true, data: {} },
      },
    };
  } catch {
    // expired/invalid token -> log in again
    return loginRedirect;
  }
}

export default index;
