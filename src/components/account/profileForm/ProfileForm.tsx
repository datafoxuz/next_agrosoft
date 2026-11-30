import React, { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { toast } from "react-toastify";
import { baseUrl } from "@/data";
import { useMyContext } from "@/hooks/useMyContext";
import { fetchMe, updateMe, uploadFile } from "@/lib/userApi";

import styles from "@/pages/account/profile.module.scss";
import defaultImg from "@/assets/images/default_image.png";

type Option = { id: number; name: string };

type Me = {
  firstname?: string | null;
  lastname?: string | null;
  phone?: string | null;
  email?: string | null;
  photo?: string | null;
  profession?: string | null;
  territory?: number | null;
  country_id?: number | null;
  region_id?: number | null;
  company_name?: string | null;
  address?: string | null;
};

/** Personal + other information in one form, saved with one button (was two tabs). */
const ProfileForm = () => {
  const { t } = useTranslation("common");
  const router = useRouter();
  const { user, setUser } = useMyContext();
  const me = (user?.data?.user ?? {}) as Me;

  const [fname, setFName] = useState("");
  const [lname, setLName] = useState("");
  const [profession, setProfession] = useState("");
  const [territory, setTerritory] = useState("");
  const [countryId, setCountryId] = useState("");
  const [regionId, setRegionId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [countries, setCountries] = useState<Option[]>([]);
  const [regions, setRegions] = useState<Option[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  function reset() {
    setFName(me.firstname ?? "");
    setLName(me.lastname ?? "");
    setProfession(me.profession ?? "");
    setTerritory(me.territory != null ? String(me.territory) : "");
    setCountryId(me.country_id ? String(me.country_id) : "");
    setRegionId(me.region_id ? String(me.region_id) : "");
    setCompanyName(me.company_name ?? "");
    setAddress(me.address ?? "");
    setImage(null);
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reset, [user]);

  useEffect(() => {
    fetch(`${baseUrl}/data/countries`, { headers: { "Accept-Language": router.locale || "uz" } })
      .then((r) => r.json())
      .then((j) => {
        const list: Option[] = j?.data?.countries ?? [];
        setCountries(list);
        setCountryId((prev) => prev || (list[0] ? String(list[0].id) : ""));
      })
      .catch(() => setCountries([]));
  }, [router.locale]);

  useEffect(() => {
    if (!countryId) return setRegions([]);
    fetch(`${baseUrl}/data/${countryId}/regions`, { headers: { "Accept-Language": router.locale || "uz" } })
      .then((r) => r.json())
      .then((j) => setRegions(j?.data?.regions ?? []))
      .catch(() => setRegions([]));
  }, [countryId, router.locale]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    try {
      const body: Record<string, string | number | null> = {
        firstname: fname.trim(),
        lastname: lname.trim(),
        profession: profession.trim() || null,
        territory: territory ? Number(territory) : null,
        country_id: countryId ? Number(countryId) : null,
        region_id: regionId ? Number(regionId) : null,
        company_name: companyName.trim() || null,
        address: address.trim() || null,
      };
      if (image) body.photo_file_id = await uploadFile(image);
      const res = await updateMe(body, router.locale);
      setUser(await fetchMe(router.locale));
      setImage(null);
      toast.success(typeof res?.data === "string" ? res.data : t("messages.saved"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error");
    } finally {
      setIsLoading(false);
    }
  }

  const photo = image ? URL.createObjectURL(image) : me.photo || defaultImg.src;

  return (
    <div className={styles.content}>
      <h3 className={styles.title}>{t("account.personal_info.title")}</h3>

      <div className={styles.image_container}>
        <label className={styles.image_label} htmlFor="imageUpload">
          <div className={styles.account_image} style={{ backgroundImage: `url(${photo})` }} />
          <p>{t("buttons.add_img")}</p>
        </label>
        <input
          id="imageUpload"
          accept="image/png, image/gif, image/jpeg"
          type="file"
          onChange={(e) => setImage(e.target.files?.[0] ?? null)}
        />
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.input_label}>
          <label htmlFor="fname">{t("account.personal_info.firstname")}</label>
          <input id="fname" value={fname} onChange={(e) => setFName(e.target.value)} autoComplete="given-name" />
        </div>
        <div className={styles.input_label}>
          <label htmlFor="lname">{t("account.personal_info.lastname")}</label>
          <input id="lname" value={lname} onChange={(e) => setLName(e.target.value)} autoComplete="family-name" />
        </div>
        <div className={styles.input_label}>
          <label htmlFor="phone">{t("account.personal_info.phone")}</label>
          <input id="phone" value={me.phone ?? ""} type="tel" disabled />
        </div>
        <div className={styles.input_label}>
          <label htmlFor="email">{t("account.personal_info.email")}</label>
          <input id="email" value={me.email ?? ""} type="email" disabled />
        </div>

        <div className={styles.input_label}>
          <label htmlFor="prof">{t("account.other_info.profession")}</label>
          <input id="prof" maxLength={100} value={profession} onChange={(e) => setProfession(e.target.value)} />
        </div>
        <div className={styles.input_label}>
          <label htmlFor="farm">{t("account.other_info.farms_territory")}</label>
          <input id="farm" type="number" min={0} step="0.01" value={territory} onChange={(e) => setTerritory(e.target.value)} />
        </div>
        <div className={styles.input_label}>
          <label htmlFor="country">{t("account.other_info.region_country")}</label>
          <select
            id="country"
            value={countryId}
            onChange={(e) => {
              setCountryId(e.target.value);
              setRegionId("");
            }}
          >
            {countries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.input_label}>
          <label htmlFor="region">&nbsp;</label>
          <select id="region" aria-label={`${t("account.other_info.region_country")}`} value={regionId} onChange={(e) => setRegionId(e.target.value)}>
            <option value="">—</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.input_label}>
          <label htmlFor="company">{t("account.other_info.company_name")}</label>
          <input id="company" maxLength={150} value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </div>
        <div className={styles.input_label}>
          <label htmlFor="address">{t("account.other_info.address")}</label>
          <input
            id="address"
            maxLength={255}
            placeholder={`${t("account.other_info.address_placeholder")}`}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        <div className={styles.button_wrapper}>
          <button type="submit" className={isLoading ? styles.load_btn : ""} disabled={isLoading}>
            {t("buttons.save_changes")}
          </button>
          <button type="button" className={styles.cancel_button} onClick={reset}>
            {t("buttons.cancel")}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileForm;
