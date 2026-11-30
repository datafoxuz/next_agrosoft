import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { hasImage, imageOr } from "@/lib/image";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { toast } from "react-toastify";

import { request } from "@/lib/request";
import SEO from "@/layouts/seo/seo";
import { Collections } from "@/components";
import { useMyContext } from "@/hooks/useMyContext";

import { blog } from "@/data/interfaces/blogs";
import { article } from "@/data/interfaces/articles";


import styles from "./internalPage.module.scss";

import TurnedInNotIcon from "@mui/icons-material/TurnedInNot";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import logo from "@/assets/icons/logo_white.svg";
import ShareIcon from "@mui/icons-material/Share";

type ArticleInternalPageProps = {
  data: blog | article;
  similar?: (blog | article)[];
  type: "blogs" | "articles" | "programs";
  /** Small labels under the title (programs: place, crop, duration). */
  badges?: string[];
};

const stripHtml = (value?: string | null): string => {
  if (!value) return "";

  return value
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
};

const ArticleInternalPage = ({
  data,
  similar = [],
  type,
  badges = [],
}: ArticleInternalPageProps) => {
  const { user } = useMyContext();
  const { t } = useTranslation("common");
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Button state: is this item already in the user's saved list?
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("userToken") : null;
    if (!token) return;
    request(`/saved-modules/check?module_name=${type}&module_id=${data.id}`, "GET", null, {
      retries: 1,
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(({ data: res }) => setIsSaved(Boolean(res?.data?.saved)))
      .catch(() => undefined);
  }, [type, data.id]);

  // Images inside the article (news only), without repeating the main image.
  const innerImages = useMemo(
    () =>
      ("images" in data && Array.isArray(data.images) ? data.images : []).filter(
        (src): src is string => typeof src === "string" && src.length > 0 && src !== data.image,
      ),
    [data],
  );

  const content = useMemo(() => {
    if ("body" in data && typeof data.body === "string") {
      // The page already has an <h1> (title); demote headings inside the body.
      return data.body.replace(/<(\/?)h1(\s|>)/gi, "<$1h2$2");
    }

    if ("description" in data && typeof data.description === "string") {
      return data.description;
    }

    return "";
  }, [data]);

  const plainContent = useMemo(() => {
    return stripHtml(content);
  }, [content]);

  const metaTitle = stripHtml(data.seo?.title || data.title);

  // Body often starts with the title itself; don't repeat it in the description.
  const bodyText = plainContent.startsWith(stripHtml(data.title))
    ? plainContent.slice(stripHtml(data.title).length).trim()
    : plainContent;
  const metaDescription = stripHtml(data.seo?.description || bodyText).slice(0, 160);

  /** Save / remove from saved (needs login). */
  async function handleSave(): Promise<void> {
    const userToken = localStorage.getItem("userToken");
    if (!user?.success || !userToken) {
      await router.push("/login");
      return;
    }

    try {
      setIsLoading(true);
      await request(
        isSaved ? "/saved-modules/remove" : "/saved-modules/add",
        "POST",
        JSON.stringify({ module_name: type, module_id: data.id }),
        { locale: router.locale, retries: 1, headers: { Authorization: `Bearer ${userToken}` } }
      );
      setIsSaved(!isSaved);
      toast.success(isSaved ? t("messages.unsaved") : t("messages.saved"));
    } catch (error) {
      console.error(error);
      toast.error(t("messages.save_error"));
    } finally {
      setIsLoading(false);
    }
  }

  /** Native share sheet on phones; copy the link elsewhere. */
  async function handleShare(): Promise<void> {
    const url = `https://agrosoft.uz/${router.locale || "uz"}${router.asPath.split("?")[0]}`;
    const shareData = { title: stripHtml(data.title), text: stripHtml(data.title), url };
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success(t("messages.link_copied"));
    } catch {
      // user closed the share sheet
    }
  }

  return (
    <div className={styles.internal}>
      <SEO
        metaTitle={metaTitle}
        metaDescription={metaDescription}
        author={data.seo?.author}
        image={hasImage(data.image) ? data.image : undefined}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": type === "blogs" ? "BlogPosting" : type === "programs" ? "HowTo" : "NewsArticle",
          headline: metaTitle.slice(0, 110),
          description: metaDescription,
          image: hasImage(data.image) ? [data.image] : undefined,
          inLanguage: router.locale || "uz",
          mainEntityOfPage: `https://agrosoft.uz/${router.locale || "uz"}${router.asPath.split("?")[0]}`,
          publisher: { "@type": "Organization", name: "AgroSoft", url: "https://agrosoft.uz" },
        }}
      >
        <div className={`${styles.image_wrapper} ${styles.section}`}>
          <Image
            src={imageOr(data.image)}
            alt={stripHtml(data.title) || "Maqola rasmi"}
            className={styles.image}
            width={680}
            height={382}
          />

          <div className={styles.events}>
            <button
              type="button"
              className={styles.event_btn}
              data-active={isSaved}
              onClick={handleSave}
              disabled={isLoading}
              aria-pressed={isSaved}
            >
              {isSaved ? <BookmarkIcon className={styles.icon} /> : <TurnedInNotIcon className={styles.icon} />}
              <span>{isSaved ? t("buttons.saved") : t("buttons.save")}</span>
            </button>

            <span className={styles.event_logo} aria-hidden="true">
              <Image src={logo.src} alt="" width={44} height={48} />
            </span>

            <button type="button" className={styles.event_btn} onClick={handleShare}>
              <ShareIcon className={styles.icon} />
              <span>{t("buttons.share")}</span>
            </button>
          </div>
        </div>

        <h1 className={styles.title}>{stripHtml(data.title)}</h1>
        {badges.length ? (
          <div className={styles.badges}>
            {badges.map((b) => (
              <span key={b} className={styles.badge}>{b}</span>
            ))}
          </div>
        ) : null}

        <div className={styles.section}>
          {"created_at" in data && data.created_at ? (
            <span className={styles.date}>{data.created_at}</span>
          ) : null}

          <div
            className={styles.description}
            dangerouslySetInnerHTML={{
              __html: content,
            }}
          />

          {innerImages.length > 0 && (
            <div className={styles.inner_images}>
              {innerImages.map((src, i) => (
                <Image
                  key={src}
                  src={src}
                  alt={`${stripHtml(data.title)} — ${i + 2}`}
                  className={styles.inner_image}
                  width={680}
                  height={382}
                  loading="lazy"
                />
              ))}
            </div>
          )}
        </div>

        {similar.length > 0 && (
          <div className={styles.liked}>
            <h2 className={`${styles.title} ${styles.liked_title}`}>
              {t("inner_page.similar_articles")}
            </h2>

            <Collections data={similar} similar />
          </div>
        )}
      </SEO>
    </div>
  );
};

export default ArticleInternalPage;