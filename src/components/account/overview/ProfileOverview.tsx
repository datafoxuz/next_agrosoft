import React from "react";
import { useTranslation } from "next-i18next";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import AgricultureOutlinedIcon from "@mui/icons-material/AgricultureOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VerifiedIcon from "@mui/icons-material/Verified";

import styles from "./overview.module.scss";

export type ProfileUser = {
  firstname?: string | null;
  lastname?: string | null;
  phone?: string | null;
  email?: string | null;
  photo?: string | null;
  profession?: string | null;
  territory?: number | null;
  company_name?: string | null;
  address?: string | null;
  region_name?: string | null;
  country_name?: string | null;
  created_at?: string | null;
};

/** +998996755576 -> +998 99 675 55 76 */
export function formatPhone(phone?: string | null) {
  if (!phone) return "";
  const d = phone.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("998")) {
    return `+998 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
  }
  return phone;
}

export function initials(u: ProfileUser) {
  const i = `${u.firstname?.[0] ?? ""}${u.lastname?.[0] ?? ""}`.toUpperCase();
  return i || "A";
}

/** Same rule as the mobile app: name, surname and address filled. */
export function isVerified(u: ProfileUser) {
  return Boolean(u.firstname && u.lastname && u.address);
}

const ProfileOverview = ({
  user,
  onEdit,
}: {
  user: ProfileUser;
  onEdit: (tabId: number) => void;
}) => {
  const { t } = useTranslation("common");
  const notSet = t("account.overview.not_set");

  const fullName =
    [user.firstname, user.lastname].filter(Boolean).join(" ") ||
    t("main_topics.default_name");

  const location = [user.region_name, user.country_name].filter(Boolean).join(", ");

  const checks = [
    user.firstname,
    user.lastname,
    user.photo,
    user.profession,
    user.territory,
    location,
    user.company_name,
    user.address,
  ];
  const percent = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  const otherInfo = [
    {
      icon: <WorkOutlineIcon />,
      label: t("account.other_info.profession"),
      value: user.profession,
    },
    {
      icon: <AgricultureOutlinedIcon />,
      label: t("account.other_info.farms_territory"),
      value: user.territory != null ? `${user.territory} ga` : "",
    },
    {
      icon: <PlaceOutlinedIcon />,
      label: t("account.other_info.region_country"),
      value: location,
    },
    {
      icon: <BusinessOutlinedIcon />,
      label: t("account.other_info.company_name"),
      value: user.company_name,
    },
    {
      icon: <HomeOutlinedIcon />,
      label: t("account.other_info.address"),
      value: user.address,
      wide: true,
    },
  ];

  return (
    <div className={styles.overview}>
      {/* Header card */}
      <section className={styles.hero}>
        <div
          className={styles.avatar}
          style={user.photo ? { backgroundImage: `url(${user.photo})` } : undefined}
          role="img"
          aria-label={fullName}
        >
          {!user.photo && initials(user)}
        </div>
        <div className={styles.hero_info}>
          <h2 className={styles.name}>
            {fullName}
            {isVerified(user) && (
              <VerifiedIcon
                className={styles.verified}
                titleAccess={`${t("account.overview.verified")}`}
              />
            )}
          </h2>
          <div className={styles.meta}>
            {user.phone && (
              <span>
                <PhoneOutlinedIcon /> {formatPhone(user.phone)}
              </span>
            )}
            {user.email && (
              <span>
                <MailOutlineIcon /> {user.email}
              </span>
            )}
            {user.created_at && (
              <span>
                <CalendarMonthOutlinedIcon /> {t("account.overview.member_since")}:{" "}
                {user.created_at.replace(/-/g, ".")}
              </span>
            )}
          </div>
        </div>
        <button type="button" className={styles.edit_btn} onClick={() => onEdit(2)}>
          <EditOutlinedIcon />
          {t("account.overview.edit")}
        </button>
      </section>

      {/* Completion */}
      {percent < 100 && (
        <section className={styles.progress_card}>
          <div className={styles.progress_head}>
            <p>{t("account.overview.complete_hint")}</p>
            <strong>{percent}%</strong>
          </div>
          <div className={styles.progress_bar}>
            <span style={{ width: `${percent}%` }} />
          </div>
        </section>
      )}

      {/* Other information */}
      <section className={styles.card}>
        <div className={styles.card_head}>
          <h3>{t("account.other_info.title")}</h3>
          <button type="button" className={styles.link_btn} onClick={() => onEdit(3)}>
            <EditOutlinedIcon />
            {t("account.overview.edit")}
          </button>
        </div>
        <div className={styles.grid}>
          {otherInfo.map((item) => (
            <div
              key={item.label}
              className={`${styles.item} ${item.wide ? styles.item_wide : ""}`}
            >
              <span className={styles.item_icon}>{item.icon}</span>
              <div>
                <p className={styles.item_label}>{item.label}</p>
                <p className={styles.item_value} data-empty={!item.value}>
                  {item.value || notSet}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ProfileOverview;
