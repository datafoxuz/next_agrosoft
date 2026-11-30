import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DEFAULT_COVER, imageOr } from "@/lib/image";
import ScheduleIcon from "@mui/icons-material/Schedule";

import styles from "./programs.module.scss";

export type Program = {
  id: number;
  title: string;
  slug: string;
  summary?: string;
  crop: string;
  crop_label: string;
  place: string;
  place_label: string;
  duration?: string | null;
  image?: string | null;
};

const ProgramCard = ({ item }: { item: Program }) => {
  const [err, setErr] = useState(false);
  return (
    <Link href={`/programs/${item.slug}`} className={styles.card}>
      <div className={styles.card_media}>
        <Image
          src={err ? DEFAULT_COVER : imageOr(item.image)}
          alt={item.title}
          width={420}
          height={260}
          className={styles.card_image}
          onError={() => setErr(true)}
        />
        <span className={styles.badge} data-place={item.place}>
          {item.place_label}
        </span>
      </div>
      <div className={styles.card_body}>
        <span className={styles.crop}>{item.crop_label}</span>
        <h2 className={styles.card_title}>{item.title}</h2>
        {item.summary ? <p className={styles.card_summary}>{item.summary}</p> : null}
        {item.duration ? (
          <span className={styles.duration}>
            <ScheduleIcon /> {item.duration}
          </span>
        ) : null}
      </div>
    </Link>
  );
};

export default ProgramCard;
