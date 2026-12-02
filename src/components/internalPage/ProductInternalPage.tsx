import React from "react";
import Image from "next/image";
import { hasImage, imageOr } from "@/lib/image";
import SEO from "@/layouts/seo/seo";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import { card } from "@/data/interfaces";

import styles from "./internalPage.module.scss";

const ProductInternalPage = ({ data }: { data: card }) => {
  const { t } = useTranslation("common");
  const router = useRouter();
  const p = data as card & {
    name?: string;
    description?: string;
    image_list?: string[];
    low_price?: number | null;
    high_price?: number | null;
    amount_type_name?: string;
  };
  const title = p.title || p.name || "";
  const text = p.description || p.body || "";
  const images = [data.image, ...(p.image_list || [])].filter((i): i is string => hasImage(i)).map(String);
  const mainImage = images[0];

  // Prices are in so'm (site form and Telegram listings); the page used to say "USD".
  const low = Number(p.low_price) || 0;
  const high = Number(p.high_price) || 0;
  const fmt = (n: number) => n.toLocaleString("ru-RU").replace(/,/g, " ");
  const unit = p.amount_type_name ? ` / ${p.amount_type_name}` : "";
  const priceText = low || high
    ? `${low && high && low !== high ? `${fmt(low)} – ${fmt(high)}` : fmt(high || low)} ${t("add_form.currency")}${unit}`
    : "";

  // Product rich result only with a price: Google reports a Product without offers as an error.
  const url = `https://agrosoft.uz/${router.locale || "uz"}${router.asPath.split("?")[0]}`;
  const jsonLd = low || high
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: title,
        description: (text || title).slice(0, 5000),
        image: images.length ? images : undefined,
        offers: low && high && low !== high
          ? { "@type": "AggregateOffer", priceCurrency: "UZS", lowPrice: low, highPrice: high, offerCount: 1 }
          : { "@type": "Offer", priceCurrency: "UZS", price: high || low, availability: "https://schema.org/InStock", url },
      }
    : undefined;

  return (
    <div className={styles.internal}>
      <SEO
        metaTitle={data.seo?.title || title}
        metaDescription={data.seo?.description || text}
        author={data.seo?.author}
        image={mainImage}
        jsonLd={jsonLd}
      >
        <div className={`${styles.image_wrapper} ${styles.section}`}>
          <Image
            src={imageOr(mainImage)}
            alt={title}
            className={styles.image}
            width={680}
            height={382}
          />
        </div>

        <h1 className={styles.title}>{title}</h1>

        <div className={styles.section}>
          <div className={styles.infos_wrapper}>
            {data.author_name && (
              <p className={styles.infos}>
                {t("inner_page.author")}: <span>{data.author_name}</span>
              </p>
            )}
            {data.author_phone && (
              <p className={styles.infos}>
                {t("inner_page.tell")}: <span>{data.author_phone}</span>
              </p>
            )}
            {data.country_name && (
              <p className={styles.infos}>
                {t("inner_page.country")}: <span>{data.country_name}</span>
              </p>
            )}
            {data.region_name && (
              <p className={styles.infos}>
                {t("inner_page.region")}: <span>{data.region_name}</span>
              </p>
            )}
            {priceText && (
              <p className={styles.infos}>
                {t("inner_page.price")}: <span>{priceText}</span>
              </p>
            )}
          </div>
          <div className={styles.description} style={{ whiteSpace: "pre-line" }}>{text}</div>
          {images.length > 1 && (
            <div className={styles.inner_images}>
              {images.slice(1).map((src, i) => (
                <Image key={src} src={src} alt={`${title} — ${i + 2}`} className={styles.inner_image} width={680} height={382} loading="lazy" />
              ))}
            </div>
          )}
        </div>
      </SEO>
    </div>
  );
};

export default ProductInternalPage;