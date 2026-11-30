import React, { useState, KeyboardEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { request, ApiError } from "@/lib/request";
import { toast } from "react-toastify";
import { useTranslation } from "next-i18next";

//assets
import logo from "@/assets/icons/logo_white.svg";

import styles from "./footer.module.scss";

const APP_STORE = "https://apps.apple.com/uz/app/agrosoft/id1658276462";
const GOOGLE_PLAY =
  "https://play.google.com/store/apps/details?id=com.uz.cyberbrains.agrolife";

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      fill="currentColor"
      d="M21.94 4.3 18.7 19.6c-.24 1.08-.88 1.35-1.79.84l-4.94-3.64-2.38 2.3c-.26.26-.49.49-1 .49l.36-5.03 9.15-8.27c.4-.36-.09-.55-.62-.2L6.17 13.2l-4.87-1.52c-1.06-.33-1.08-1.06.22-1.57L20.55 2.8c.88-.32 1.65.2 1.39 1.5Z"
    />
  </svg>
);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 2.2c3.2 0 3.58 0 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58 0-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.2 15.2 2.2 12s0-3.58.07-4.85C2.42 3.92 3.94 2.38 7.15 2.27 8.42 2.2 8.8 2.2 12 2.2Zm0 4.86a4.94 4.94 0 1 0 0 9.88 4.94 4.94 0 0 0 0-9.88Zm0 8.15a3.21 3.21 0 1 1 0-6.42 3.21 3.21 0 0 1 0 6.42Zm5.14-9.5a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Z"
    />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      fill="currentColor"
      d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14A28.5 28.5 0 0 0 14.64 2C11.93 2 10 3.66 10 6.7v2.8H7v4h3V22h4v-8.5Z"
    />
  </svg>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path
      fill="currentColor"
      d="M16.37 12.6c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.09-2.01-3.76-2.04-1.6-.16-3.12.94-3.93.94-.81 0-2.06-.92-3.39-.89-1.74.03-3.35 1.01-4.25 2.57-1.81 3.14-.46 7.8 1.3 10.35.86 1.25 1.89 2.65 3.23 2.6 1.3-.05 1.79-.84 3.36-.84 1.57 0 2.01.84 3.38.81 1.4-.02 2.28-1.27 3.13-2.52.99-1.45 1.39-2.85 1.42-2.92-.03-.01-2.72-1.04-2.75-4.14ZM13.79 4.97c.71-.86 1.19-2.06 1.06-3.25-1.02.04-2.26.68-3 1.54-.66.76-1.23 1.98-1.08 3.15 1.14.09 2.31-.58 3.02-1.44Z"
    />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      fill="currentColor"
      d="M3.6 1.8c-.37.2-.6.6-.6 1.1v18.2c0 .5.23.9.6 1.1l10.2-10.2L3.6 1.8Zm11.6 11.6 2.6 2.6-11.7 6.7 9.1-9.3Zm0-2.8L6.1 1.3l11.7 6.7-2.6 2.6Zm3.9-2.2 3 1.7c.95.55.95 1.45 0 2l-3 1.7-2.8-2.7 2.8-2.7Z"
    />
  </svg>
);

const ArrowUpIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      d="M12 19V5m0 0-6 6m6-6 6 6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Footer = () => {
  const { t } = useTranslation("common");
  const [email, setEmail] = useState<string>("");
  const [isError, setIsError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubscribe = async (value: string) => {
    const clean = value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setIsError(true);
      return;
    }
    setIsLoading(true);
    setIsError(false);
    try {
      await request(`/email-subscribe`, "POST", JSON.stringify({ email: clean }), {
        retries: 1,
      });
      toast.success(t("messages.email_subscribed"));
      setEmail("");
    } catch (error) {
      // The API answers validation errors as HTTP 200 + {success:false, meta.validation_errors.email}.
      // The format is checked above, so an email validation error here means "already subscribed".
      if (
        error instanceof ApiError &&
        (error.validationErrors?.email || (error.status >= 400 && error.status < 500))
      ) {
        toast.warning(t("messages.email_exists"));
      } else {
        toast.error(t("messages.unexpected_error"));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSubscribe(email);
    }
  };

  const sections = [
    { href: "/community", label: t("main_topics.community") },
    { href: "/deceases", label: t("main_topics.diseases") },
    { href: "/blogs", label: t("main_topics.blogs") },
    { href: "/programs", label: t("main_topics.programs") },
    { href: "/market", label: t("main_topics.market") },
  ];

  const company = [
    { href: "/about", label: t("main_topics.about") },
    { href: "/news", label: t("main_topics.news") },
    { href: "/weather", label: t("main_topics.weather") },
  ];

  const socials = [
    { href: "https://t.me/agrosoftuz", label: "Telegram", icon: <TelegramIcon /> },
    {
      href: "https://www.instagram.com/agrosoftuz",
      label: "Instagram",
      icon: <InstagramIcon />,
    },
    {
      href: "https://www.facebook.com/agrosoftuz",
      label: "Facebook",
      icon: <FacebookIcon />,
    },
  ];

  return (
    <footer className={styles.footer}>
      <div className={styles.footer_wrapper}>
        {/* Newsletter */}
        <div className={styles.newsletter}>
          <div className={styles.newsletter_text}>
            <h3 className={styles.newsletter_title}>{t("main.footer.title")}</h3>
            <p className={styles.newsletter_sub}>{t("footer.newsletter_sub")}</p>
          </div>
          <div className={styles.input_section} data-err={isError}>
            <input
              type="email"
              placeholder={`${t("main.footer.inp_placeholder")}`}
              className={styles.footer_input}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (isError) setIsError(false);
              }}
              onKeyDown={handleKeyDown}
              aria-label={`${t("main.footer.inp_placeholder")}`}
              required
            />
            <button
              type="button"
              className={styles.footer_button}
              onClick={() => handleSubscribe(email)}
              disabled={isLoading}
            >
              {t("buttons.subscribe")}
            </button>
          </div>
        </div>

        {/* Main grid */}
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo}>
              <Image src={logo.src} alt="AgroSoft" width={40} height={43} />
              <span>AgroSoft</span>
            </Link>
            <p className={styles.desc}>{t("main.footer.desc")}</p>
            <div className={styles.socials}>
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener"
                  aria-label={s.label}
                  className={styles.social}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <nav className={styles.column} aria-label={`${t("footer.sections")}`}>
            <h4 className={styles.column_title}>{t("footer.sections")}</h4>
            {sections.map((l) => (
              <Link key={l.href} href={l.href} className={styles.link}>
                {l.label}
              </Link>
            ))}
          </nav>

          <nav className={styles.column} aria-label={`${t("footer.company")}`}>
            <h4 className={styles.column_title}>{t("footer.company")}</h4>
            {company.map((l) => (
              <Link key={l.href} href={l.href} className={styles.link}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className={styles.column}>
            <h4 className={styles.column_title}>{t("main.footer.contact")}</h4>
            <a className={styles.contact} href="tel:+998996755576">
              +998 99 675 55 76
            </a>
            <a className={styles.contact_mail} href="mailto:info@agrosoft.uz">
              info@agrosoft.uz
            </a>
            <div className={styles.stores}>
              <a href={APP_STORE} target="_blank" rel="noopener" className={styles.store}>
                <AppleIcon />
                <span>App Store</span>
              </a>
              <a href={GOOGLE_PLAY} target="_blank" rel="noopener" className={styles.store}>
                <PlayIcon />
                <span>Google Play</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className={styles.bottom}>
          <p>
            © {new Date().getFullYear()} AgroSoft. {t("main.footer.reserved")}
          </p>
          <p>
            {t("footer.developed_by")}{" "}
            <a
              href="https://datafox.uz"
              target="_blank"
              rel="noopener"
              className={styles.credit_link}
            >
              DataFox
            </a>
          </p>
          <button
            type="button"
            onClick={handleClick}
            className={styles.to_top_button}
            aria-label="Scroll to top"
          >
            <ArrowUpIcon />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
