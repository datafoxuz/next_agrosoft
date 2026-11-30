import React from "react";
import Link from "next/link";
import { useTranslation } from "next-i18next";

import styles from "./aboutPage.module.scss";

export type SiteStats = {
  questions?: number;
  answers?: number;
  articles?: number;
  groups?: number;
};

type Item = { title: string; text: string; link?: string };

const APP_STORE = "https://apps.apple.com/uz/app/agrosoft/id1658276462";
const GOOGLE_PLAY = "https://play.google.com/store/apps/details?id=com.uz.cyberbrains.agrolife";

/** Line icons for the feature cards, in the same order as about_page.features. */
const ICONS: React.ReactNode[] = [
  // AI doctor: leaf + sparkle
  <path key="0" d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7M17 15l.7 1.6L19 17l-1.3.6L17 19l-.7-1.4L15 17l1.3-.4Z" />,
  // community: chat bubbles
  <path key="1" d="M4 5h11v8H9l-3 3v-3H4V5Zm11 4h5v8h-2v3l-3-3h-5v-3" />,
  // encyclopedia: book
  <path key="2" d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Zm0 13a3 3 0 0 1 3-3h9M9 8h4" />,
  // articles: newspaper
  <path key="3" d="M4 5h13v14H6a2 2 0 0 1-2-2V5Zm13 4h3v8a2 2 0 0 1-2 2M7 9h7M7 12h7M7 15h4" />,
  // weather: sun + cloud
  <path key="4" d="M8 3v2M3 8h2M4.6 4.6 6 6M12 6.5A4 4 0 1 0 6.3 11M9 19h9a3 3 0 0 0 0-6 4.5 4.5 0 0 0-8.6 1A2.5 2.5 0 0 0 9 19Z" />,
  // market: shop
  <path key="5" d="M4 9 5.5 4h13L20 9M4 9h16M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M5 11v9h14v-9M10 20v-5h4v5" />,
  // greenhouse: house + sensor wave
  <path key="6" d="M3 11 12 4l9 7M5 10v10h14V10M9 16a3 3 0 0 1 6 0M7.5 13.5a6 6 0 0 1 9 0" />,
  // expert chat: person + bubble
  <path key="7" d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 9a5 5 0 0 1 10 0M15 4h6v5h-2l-2 2V9h-2V4Z" />,
];

const fmt = (n: number | undefined, locale: string) =>
  n === undefined ? "—" : n >= 1000 ? `${new Intl.NumberFormat(locale === "en" ? "en-US" : "ru-RU").format(Math.floor(n / 100) * 100)}+` : `${n}`;

const list = (v: unknown): Item[] => (Array.isArray(v) ? (v as Item[]) : []);

const StoreButtons = ({ light = false }: { light?: boolean }) => (
  <div className={styles.stores}>
    <a href={APP_STORE} target="_blank" rel="noopener" className={`${styles.store} ${light ? styles.store_light : ""}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4 1-1.4 1.3-2.7 1.4-2.8-.1 0-2.4-.9-2.4-3.6ZM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.2-.6 2.9-1.4Z" />
      </svg>
      <span>
        <small>Download on the</small>App Store
      </span>
    </a>
    <a href={GOOGLE_PLAY} target="_blank" rel="noopener" className={`${styles.store} ${light ? styles.store_light : ""}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M4 2.8c-.2.2-.3.6-.3 1v16.4c0 .4.1.8.3 1l.1.1 9.2-9.2v-.2L4.1 2.7 4 2.8Zm12.4 12.4-3.1-3.1v-.2l3.1-3.1.1.1 3.6 2.1c1 .6 1 1.6 0 2.2l-3.6 2-.1 0Zm-.1.1L13.2 12 4 21.2c.3.4.9.4 1.6 0l10.7-5.9M16.3 8.7 5.6 2.7c-.7-.4-1.3-.3-1.6 0l9.2 9.3 3.1-3.3Z" />
      </svg>
      <span>
        <small>Get it on</small>Google Play
      </span>
    </a>
  </div>
);

const AboutPage = ({ stats }: { stats?: SiteStats }) => {
  const { t, i18n } = useTranslation("common");
  const locale = i18n.language || "uz";
  const problems = list(t("about_page.problems", { returnObjects: true }));
  const features = list(t("about_page.features", { returnObjects: true }));
  const steps = list(t("about_page.steps", { returnObjects: true }));

  const counters = [
    { value: fmt(stats?.questions, locale), label: t("about_page.stats.questions") },
    { value: fmt(stats?.answers, locale), label: t("about_page.stats.answers") },
    { value: fmt(stats?.articles, locale), label: t("about_page.stats.articles") },
    { value: stats?.groups ? `${stats.groups}` : "—", label: t("about_page.stats.groups") },
    { value: "3", label: t("about_page.stats.langs") },
  ];

  return (
    <div className={styles.page}>
      {/* ---------- hero */}
      <section className={styles.hero}>
        <div className={styles.hero_text}>
          <span className={styles.eyebrow}>{t("about_page.eyebrow")}</span>
          <h1>{t("about_page.title")}</h1>
          <p>{t("about_page.lead")}</p>
          <div className={styles.hero_actions}>
            <a href="#download" className={styles.btn_primary}>
              {t("about_page.cta_app")}
            </a>
            <Link href="/community" className={styles.btn_ghost}>
              {t("about_page.cta_ask")} →
            </Link>
          </div>
        </div>

        {/* phone mock: a question and the AI answer */}
        <div className={styles.hero_visual} aria-hidden="true">
          <div className={styles.blob} />
          <div className={styles.phone}>
            <div className={styles.phone_bar}>
              <span>AgroSoft</span>
            </div>
            <div className={`${styles.bubble} ${styles.bubble_q}`}>
              <b>Dilshod</b>
              {t("about_page.mock_q")}
              <div className={styles.leaf_photo} />
            </div>
            <div className={`${styles.bubble} ${styles.bubble_a}`}>
              <b>✨ AgroSoft AI</b>
              {t("about_page.mock_a")}
            </div>
            <div className={`${styles.bubble} ${styles.bubble_b}`}>
              <b>{t("about_page.mock_agronom")}</b>
              {t("about_page.mock_b")}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- stats */}
      <section className={styles.stats}>
        {counters.map((c) => (
          <div key={c.label} className={styles.stat}>
            <strong>{c.value}</strong>
            <span>{c.label}</span>
          </div>
        ))}
      </section>

      {/* ---------- why */}
      <section className={styles.section}>
        <div className={styles.section_head}>
          <h2>{t("about_page.why_title")}</h2>
          <p>{t("about_page.why_lead")}</p>
        </div>
        <div className={styles.problems}>
          {problems.map((p, i) => (
            <div key={p.title} className={styles.problem}>
              <span className={styles.problem_num}>0{i + 1}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- features */}
      <section className={styles.section}>
        <div className={styles.section_head}>
          <h2>{t("about_page.features_title")}</h2>
        </div>
        <div className={styles.features}>
          {features.map((f, i) => {
            const body = (
              <>
                <span className={styles.icon}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    {ICONS[i]}
                  </svg>
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                {f.link ? <span className={styles.more}>→</span> : null}
              </>
            );
            return f.link ? (
              <Link key={f.title} href={f.link} className={`${styles.feature} ${styles.feature_link}`}>
                {body}
              </Link>
            ) : (
              <div key={f.title} className={styles.feature}>
                {body}
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- steps */}
      <section className={`${styles.section} ${styles.steps_wrap}`}>
        <div className={styles.section_head}>
          <h2>{t("about_page.steps_title")}</h2>
        </div>
        <ol className={styles.steps}>
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className={styles.step_num}>{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- telegram + team */}
      <section className={`${styles.section} ${styles.duo}`}>
        <div className={styles.tg}>
          <h2>{t("about_page.tg_title")}</h2>
          <p>{t("about_page.tg_text")}</p>
          <a href="https://t.me/agrosoftuz" target="_blank" rel="noopener" className={styles.btn_tg}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M9.04 15.47 8.9 19.4c.41 0 .59-.18.8-.39l1.93-1.84 4 2.93c.73.4 1.25.19 1.45-.68l2.63-12.33c.24-1.08-.39-1.5-1.1-1.24L3.17 9.6c-1.05.41-1.03 1-.18 1.26l3.95 1.23 9.17-5.78c.43-.28.83-.13.5.16z" />
            </svg>
            {t("about_page.tg_button")}
          </a>
        </div>
        <div className={styles.team}>
          <h2>{t("about_page.team_title")}</h2>
          <p>{t("about_page.team_text")}</p>
          <h3>{t("about_page.contacts_title")}</h3>
          <ul className={styles.contacts}>
            <li>
              <span>{t("about_page.phone")}</span>
              <a href="tel:+998996755576">+998 99 675 55 76</a>
            </li>
            <li>
              <span>{t("about_page.email")}</span>
              <a href="mailto:info@agrosoft.uz">info@agrosoft.uz</a>
            </li>
            <li>
              <span>Telegram</span>
              <a href="https://t.me/agrosoftuz" target="_blank" rel="noopener">
                @agrosoftuz
              </a>
            </li>
            <li>
              <span>Instagram</span>
              <a href="https://www.instagram.com/agrosoftuz" target="_blank" rel="noopener">
                @agrosoftuz
              </a>
            </li>
            <li>
              <span>DataFox</span>
              <a href="https://datafox.uz" target="_blank" rel="noopener">
                datafox.uz
              </a>
            </li>
          </ul>
        </div>
      </section>

      {/* ---------- final CTA */}
      <section id="download" className={styles.final}>
        <h2>{t("about_page.final_title")}</h2>
        <p>{t("about_page.final_text")}</p>
        <StoreButtons light />
      </section>
    </div>
  );
};

export default AboutPage;
