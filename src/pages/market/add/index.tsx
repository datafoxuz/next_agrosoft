import React, { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { baseUrl } from "@/data";
import { useTranslation } from "next-i18next";
import SEO from "@/layouts/seo/seo";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { toast } from "react-toastify";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";

const SNavbar = dynamic(() => import("@/components/secondNavbar/SecondNavbar"));

import styles from "./add.module.scss";

type Option = { id: number; name: string };
type Photo = { file: File; url: string };
type Field = "photos" | "name" | "category" | "desc" | "price" | "amount" | "region";

const MAX_PHOTOS = 5;
const MAX_SIZE = 10 * 1024 * 1024;

const fmtNum = (v: string) => (v ? new Intl.NumberFormat("ru-RU").format(Number(v)) : "");

const AddProduct = ({ categories, units, countries }: { categories: Option[]; units: Option[]; countries: Option[] }) => {
  const { t } = useTranslation("common");
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [authed, setAuthed] = useState<boolean | null>(null);
  const [typeId, setTypeId] = useState<1 | 2>(1); // 1 = sell, 2 = buy
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [desc, setDesc] = useState("");
  const [lowPrice, setLowPrice] = useState("");
  const [highPrice, setHighPrice] = useState("");
  const [isNegotiable, setIsNegotiable] = useState(false);
  const [lowAmount, setLowAmount] = useState("");
  const [highAmount, setHighAmount] = useState("");
  const [unitId, setUnitId] = useState(units[0] ? String(units[0].id) : "1");
  const [countryId, setCountryId] = useState(countries[0] ? String(countries[0].id) : "");
  const [regions, setRegions] = useState<Option[]>([]);
  const [regionId, setRegionId] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      setAuthed(!!localStorage.getItem("userToken"));
    } catch {
      setAuthed(false);
    }
  }, []);

  // Regions of the selected country.
  useEffect(() => {
    if (!countryId) return;
    setRegionId("");
    fetch(`${baseUrl}/data/${countryId}/regions`, { headers: { "Accept-Language": router.locale || "uz" } })
      .then((r) => r.json())
      .then((j) => setRegions(j?.data?.regions ?? []))
      .catch(() => setRegions([]));
  }, [countryId, router.locale]);

  // Free the preview URLs.
  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const siteWay = [
    { title: t("main_topics.main_page"), url: "/" },
    { title: t("main_topics.market"), url: "/market" },
    { title: t("add_form.title"), url: router.pathname },
  ];

  const unitName = units.find((u) => String(u.id) === unitId)?.name ?? "";
  const categoryName = categories.find((c) => String(c.id) === categoryId)?.name ?? "";
  const regionName = regions.find((r) => String(r.id) === regionId)?.name ?? "";

  const previewPrice = useMemo(() => {
    if (isNegotiable) return t("add_form.negotiable");
    if (!lowPrice) return t("add_form.preview_price");
    const range = highPrice && highPrice !== lowPrice ? `${fmtNum(lowPrice)} – ${fmtNum(highPrice)}` : fmtNum(lowPrice);
    return `${range} ${t("add_form.currency")}${unitName ? ` / ${unitName}` : ""}`;
  }, [isNegotiable, lowPrice, highPrice, unitName, t]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...photos];
    for (const f of Array.from(list)) {
      if (next.length >= MAX_PHOTOS) break;
      if (!f.type.startsWith("image/")) continue;
      if (f.size > MAX_SIZE) {
        toast.error(`${t("add_form.too_big")}: ${f.name}`);
        continue;
      }
      next.push({ file: f, url: URL.createObjectURL(f) });
    }
    setPhotos(next);
    setErrors((e) => ({ ...e, photos: undefined }));
  };

  const removePhoto = (i: number) => {
    URL.revokeObjectURL(photos[i].url);
    setPhotos(photos.filter((_, k) => k !== i));
  };

  const makeMain = (i: number) => setPhotos([photos[i], ...photos.filter((_, k) => k !== i)]);

  const validate = () => {
    const req = `${t("add_form.required")}`;
    const e: Partial<Record<Field, string>> = {};
    if (!photos.length) e.photos = `${t("add_form.need_photo")}`;
    if (!name.trim()) e.name = req;
    if (!categoryId) e.category = req;
    if (!desc.trim()) e.desc = req;
    if (!isNegotiable && !lowPrice) e.price = req;
    if (!lowAmount) e.amount = req;
    if (!regionId) e.region = req;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const reset = () => {
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setPhotos([]);
    setName("");
    setCategoryId("");
    setDesc("");
    setLowPrice("");
    setHighPrice("");
    setIsNegotiable(false);
    setLowAmount("");
    setHighAmount("");
    setErrors({});
    setDone(false);
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) {
      toast.error(t("add_form.fix_errors"));
      return;
    }
    const token = localStorage.getItem("userToken");
    if (!token) {
      router.push("/login?back=/market/add");
      return;
    }
    const auth = { Authorization: `Bearer ${token}`, Accept: "application/json" };
    setSending(true);
    try {
      // 1) photos
      const ids: number[] = [];
      for (const p of photos) {
        const fd = new FormData();
        fd.append("file", p.file);
        const up = await fetch(`${baseUrl}/file/upload`, { method: "POST", headers: auth, body: fd });
        const upJson = await up.json().catch(() => null);
        const id = upJson?.data?.file?.id;
        if (!up.ok || !id) throw new Error(upJson?.error?.message || `Upload error ${up.status}`);
        ids.push(id);
      }

      // 2) the listing (goes to moderation)
      const body = {
        name: name.trim(),
        description: desc.trim(),
        low_price: isNegotiable ? null : Number(lowPrice),
        high_price: isNegotiable ? null : Number(highPrice || lowPrice),
        low_amount: Number(lowAmount),
        high_amount: Number(highAmount || lowAmount),
        is_negotiable: isNegotiable ? 1 : 0,
        amount_type_id: unitId,
        category_id: Number(categoryId),
        country_id: Number(countryId),
        region_id: Number(regionId),
        type_id: typeId,
        main_image_id: ids[0],
        image_list: ids,
      };
      const res = await fetch(`${baseUrl}/marketplace/create-product`, {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => null);
      if (res.status === 401) {
        router.push("/login?back=/market/add");
        return;
      }
      if (!res.ok || json?.success === false) throw new Error(json?.error?.message || `Error ${res.status}`);
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("messages.unexpected_error"));
    } finally {
      setSending(false);
    }
  }

  const err = (f: Field) => (errors[f] ? <span className={styles.error}>{errors[f]}</span> : null);

  let content: React.ReactNode;
  if (authed === false) {
    content = (
      <div className={styles.state_card}>
        <div className={styles.state_icon}>🔒</div>
        <h2>{t("add_form.login_title")}</h2>
        <p>{t("add_form.login_text")}</p>
        <Link href="/login?back=/market/add" className={styles.btn_primary}>
          {t("add_form.login_btn")}
        </Link>
      </div>
    );
  } else if (done) {
    content = (
      <div className={styles.state_card}>
        <div className={`${styles.state_icon} ${styles.state_ok}`}>✓</div>
        <h2>{t("add_form.done_title")}</h2>
        <p>{t("add_form.done_text")}</p>
        <div className={styles.state_actions}>
          <Link href="/market" className={styles.btn_primary}>
            {t("add_form.to_market")}
          </Link>
          <button type="button" className={styles.btn_ghost} onClick={reset}>
            {t("add_form.add_more")}
          </button>
        </div>
      </div>
    );
  } else {
    content = (
      <form className={styles.layout} onSubmit={handleSubmit} noValidate>
        <div className={styles.main}>
          {/* type */}
          <div className={styles.segment} role="radiogroup">
            {([1, 2] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={typeId === v}
                className={typeId === v ? styles.segment_on : ""}
                onClick={() => setTypeId(v)}
              >
                {v === 1 ? t("add_form.sell") : t("add_form.buy")}
              </button>
            ))}
          </div>

          {/* photos */}
          <section className={styles.card}>
            <div className={styles.card_head}>
              <span className={styles.step}>1</span>
              <div>
                <h3>{t("add_form.photos")}</h3>
                <p>{t("add_form.photos_hint")}</p>
              </div>
            </div>
            <div className={styles.photos}>
              {photos.map((p, i) => (
                <div key={p.url} className={styles.thumb}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt="" onClick={() => makeMain(i)} />
                  {i === 0 ? <span className={styles.badge}>{t("add_form.main")}</span> : null}
                  <button type="button" className={styles.thumb_remove} onClick={() => removePhoto(i)} aria-label={`${t("add_form.remove")}`}>
                    ×
                  </button>
                </div>
              ))}
              {photos.length < MAX_PHOTOS ? (
                <div
                  className={`${styles.drop} ${dragOver ? styles.drop_over : ""} ${errors.photos ? styles.invalid : ""} ${photos.length ? styles.drop_small : ""}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    addFiles(e.dataTransfer.files);
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 16l4-4 3 3 5-5 4 4M4 6h16v12H4z" />
                  </svg>
                  {!photos.length ? (
                    <>
                      <b>{t("add_form.photos_drop")}</b>
                      <small>{t("add_form.photos_formats")}</small>
                    </>
                  ) : (
                    <b>+</b>
                  )}
                </div>
              ) : null}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/png, image/jpeg, image/webp"
              multiple
              hidden
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
            {err("photos")}
          </section>

          {/* product */}
          <section className={styles.card}>
            <div className={styles.card_head}>
              <span className={styles.step}>2</span>
              <div>
                <h3>{t("add_form.product")}</h3>
              </div>
            </div>
            <label className={styles.field}>
              <span>{t("add_form.name")}</span>
              <input
                className={errors.name ? styles.invalid : ""}
                value={name}
                maxLength={120}
                placeholder={`${t("add_form.name_ph")}`}
                onChange={(e) => setName(e.target.value)}
              />
              <em className={styles.counter}>{name.length}/120</em>
              {err("name")}
            </label>
            <label className={styles.field}>
              <span>{t("add_form.category")}</span>
              <select className={errors.category ? styles.invalid : ""} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="" disabled>
                  {t("add_form.category_ph")}
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {err("category")}
            </label>
            <label className={styles.field}>
              <span>{t("add_form.desc")}</span>
              <textarea
                className={errors.desc ? styles.invalid : ""}
                value={desc}
                rows={5}
                maxLength={2000}
                placeholder={`${t("add_form.desc_ph")}`}
                onChange={(e) => setDesc(e.target.value)}
              />
              {err("desc")}
            </label>
          </section>

          {/* price & amount */}
          <section className={styles.card}>
            <div className={styles.card_head}>
              <span className={styles.step}>3</span>
              <div>
                <h3>{t("add_form.price_amount")}</h3>
              </div>
            </div>
            <div className={styles.row}>
              <label className={styles.field}>
                <span>{t("add_form.price_from")}</span>
                <div className={styles.suffix}>
                  <input
                    className={errors.price ? styles.invalid : ""}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    disabled={isNegotiable}
                    value={lowPrice}
                    onChange={(e) => setLowPrice(e.target.value)}
                  />
                  <i>{t("add_form.currency")}</i>
                </div>
                {err("price")}
              </label>
              <label className={styles.field}>
                <span>{t("add_form.price_to")}</span>
                <div className={styles.suffix}>
                  <input type="number" inputMode="numeric" min={0} disabled={isNegotiable} value={highPrice} onChange={(e) => setHighPrice(e.target.value)} />
                  <i>{t("add_form.currency")}</i>
                </div>
              </label>
            </div>
            <label className={styles.toggle}>
              <input type="checkbox" checked={isNegotiable} onChange={(e) => setIsNegotiable(e.target.checked)} />
              <span className={styles.toggle_track} />
              {t("add_form.negotiable")}
            </label>

            <div className={`${styles.row} ${styles.row3}`}>
              <label className={styles.field}>
                <span>{t("add_form.amount_from")}</span>
                <input
                  className={errors.amount ? styles.invalid : ""}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  value={lowAmount}
                  onChange={(e) => setLowAmount(e.target.value)}
                />
                {err("amount")}
              </label>
              <label className={styles.field}>
                <span>{t("add_form.amount_to")}</span>
                <input type="number" inputMode="decimal" min={0} value={highAmount} onChange={(e) => setHighAmount(e.target.value)} />
              </label>
              <label className={styles.field}>
                <span>{t("add_form.unit")}</span>
                <select value={unitId} onChange={(e) => setUnitId(e.target.value)}>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* location */}
          <section className={styles.card}>
            <div className={styles.card_head}>
              <span className={styles.step}>4</span>
              <div>
                <h3>{t("add_form.location")}</h3>
              </div>
            </div>
            <div className={styles.row}>
              <label className={styles.field}>
                <span>{t("add_form.country")}</span>
                <select value={countryId} onChange={(e) => setCountryId(e.target.value)}>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                <span>{t("add_form.region")}</span>
                <select className={errors.region ? styles.invalid : ""} value={regionId} onChange={(e) => setRegionId(e.target.value)}>
                  <option value="" disabled>
                    {t("add_form.region_ph")}
                  </option>
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                {err("region")}
              </label>
            </div>
          </section>

          <div className={styles.actions}>
            <button type="submit" className={styles.btn_primary} disabled={sending}>
              {sending ? t("add_form.sending") : t("add_form.submit")}
            </button>
            <Link href="/market" className={styles.btn_ghost}>
              {t("add_form.cancel")}
            </Link>
          </div>
          <p className={styles.terms}>{t("add_form.terms")}</p>
        </div>

        {/* live preview */}
        <aside className={styles.aside}>
          <div className={styles.sticky}>
            <span className={styles.aside_label}>{t("add_form.preview")}</span>
            <div className={styles.preview}>
              <div className={styles.preview_img}>
                {photos[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photos[0].url} alt="" />
                ) : (
                  <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                    <path d="M4 16l4-4 3 3 5-5 4 4M4 6h16v12H4z" />
                  </svg>
                )}
                <span className={`${styles.preview_type} ${typeId === 2 ? styles.preview_buy : ""}`}>
                  {typeId === 1 ? t("add_form.sell") : t("add_form.buy")}
                </span>
              </div>
              <div className={styles.preview_body}>
                {categoryName ? <span className={styles.preview_cat}>{categoryName}</span> : null}
                <h4>{name.trim() || t("add_form.preview_name")}</h4>
                <b>{previewPrice}</b>
                <small>
                  {[lowAmount && `${fmtNum(lowAmount)}${highAmount && highAmount !== lowAmount ? `–${fmtNum(highAmount)}` : ""} ${unitName}`, regionName]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
              </div>
            </div>

            <div className={styles.tips}>
              <h4>{t("add_form.tips_title")}</h4>
              <ul>
                {([] as string[]).concat((t("add_form.tips", { returnObjects: true }) as unknown as string[]) || []).map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </form>
    );
  }

  return (
    <SEO metaTitle={`${t("add_form.title")} - AgroSoft`} noindex>
      <SNavbar siteWay={siteWay} title={`${t("main_topics.market")}`} />
      <div className={styles.page}>
        <header className={styles.header}>
          <h1>{t("add_form.title")}</h1>
          <p>{t("add_form.subtitle")}</p>
        </header>
        {authed === null ? <div className={styles.placeholder} /> : content}
      </div>
    </SEO>
  );
};

export async function getServerSideProps({ locale }: { locale: string }) {
  const headers = { "Accept-Language": locale, Accept: "application/json" };
  const get = (url: string) =>
    fetch(url, { headers }).then((r) => r.json()).catch(() => null);

  const [cats, countriesRes, unitsRes] = await Promise.all([
    get(`${baseUrl}/marketplace/categories?perPage=100`),
    get(`${baseUrl}/data/countries`),
    get("https://api.agrosoft.uz/units.json"),
  ]);

  return {
    props: {
      categories: (cats?.data?.categories ?? []).map(
        (c: { id: number; title?: string; name?: string }) => ({ id: c.id, name: c.title ?? c.name ?? "" })
      ),
      countries: countriesRes?.data?.countries ?? [],
      units: Array.isArray(unitsRes) ? unitsRes : [{ id: 1, name: "kg" }],
      ...(await serverSideTranslations(locale, ["common"])),
    },
  };
}

export default AddProduct;
