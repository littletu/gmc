"use client";
import { track } from "@/lib/track";
import { safeWebUrl } from "@/lib/types";
import { useState } from "react";
import { getBrowserClient, hasSupabase } from "@/lib/supabase";
import { SIZES, REGIONS, INDUSTRIES, CHANGE_TAGS } from "@/lib/types";
import { TAG_EN, TAG_CN, type UIStrings } from "@/lib/i18n";

const MAX_LOGO = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

type Labels = { region: Record<string, string>; industry: Record<string, string>; size: Record<string, string> };

export default function ShareForm({ t, labels, homeHref, lang }: { t: UIStrings; labels: Labels; homeHref: string; lang: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [industry, setIndustry] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    if (f.get("website")) return; // 防機器人欄位
    const company = String(f.get("company") || "").trim();
    const email = String(f.get("email") || "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError(t.errEmail);
    const other = String(f.get("industry_other") || "").trim();
    // 資料庫一律存繁中的分類值，方便各語言篩選
    const industryValue = industry === "其他" && other ? `其他：${other}` : industry;
    if (!company) return setError(t.errCompany);
    const story_before = String(f.get("story_before") || "").trim();
    const story_after = String(f.get("story_after") || "").trim();
    const quote = String(f.get("quote") || "").trim();
    if (!story_before || !story_after || !quote) return setError(t.errStory);
    if (!f.get("consent")) return setError(t.errConsent);
    if (!hasSupabase) return setError(t.errNotReady);

    const file = f.get("logo") as File | null;
    if (file && file.size > 0) {
      if (!TYPES.includes(file.type)) return setError(t.errLogoType);
      if (file.size > MAX_LOGO) return setError(t.errLogoSize);
    }

    setBusy(true);
    try {
      const db = getBrowserClient();
      let logo_url = "";
      if (file && file.size > 0) {
        const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const up = await db.storage.from("story-logos").upload(path, file, { contentType: file.type });
        if (up.error) throw up.error;
        logo_url = db.storage.from("story-logos").getPublicUrl(path).data.publicUrl;
      }
      const ref = email ? crypto.randomUUID() : null;
      const { error: insErr } = await db.from("stories").insert({
        ref,
        company,
        website: safeWebUrl(String(f.get("website") || "")) ?? "",
        industry: industryValue,
        size: String(f.get("size") || ""),
        region: String(f.get("region") || ""),
        person_name: String(f.get("person_name") || "").trim(),
        person_title: String(f.get("person_title") || "").trim(),
        quote,
        story_before,
        story_insight: String(f.get("story_insight") || "").trim(),
        story_after,
        change_tags: f.getAll("tags").map(String).filter((g) => CHANGE_TAGS.includes(g)),
        logo_url,
        consent: true,
        status: "pending",
      });
      if (insErr) throw insErr;
      if (ref) {
        // 聯絡 Email 另存，不會公開；失敗不影響分享本身
        await db.from("story_contacts").insert({ ref, email });
      }
      track("share_submit"); setDone(true);
    } catch (err) {
      setError(err instanceof Error ? `${t.errSubmit}（${err.message}）` : t.errSubmit);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="form">
        <div className="msg ok">{t.doneMsg}</div>
        <a className="btn" href={homeHref}>{t.backToSite}</a>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="company">{t.fCompany}</label>
        <input id="company" name="company" type="text" maxLength={80} required />
      </div>
      <div className="field">
        <label htmlFor="website">{t.fWebsite}</label>
        <input id="website" name="website" type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" maxLength={200} placeholder={t.fWebsitePh} />
      </div>
      <div className="field">
        <label htmlFor="industry">{t.fIndustryLbl}</label>
        <select id="industry" value={industry} onChange={(e) => setIndustry(e.target.value)}>
          <option value="">{t.pleaseSelect}</option>
          {INDUSTRIES.filter((i) => i.name !== "其他").map((i) => (
            <option key={i.name} value={i.name}>{labels.industry[i.name]}</option>
          ))}
          <option value="其他">{labels.industry["其他"]}</option>
        </select>
        {industry === "其他" && (
          <input name="industry_other" type="text" maxLength={30} placeholder={t.industryOtherPh} style={{ marginTop: 10 }} />
        )}
      </div>
      <div className="field">
        <label htmlFor="region">{t.fRegionLbl}</label>
        <select id="region" name="region" defaultValue="">
          <option value="">{t.pleaseSelect}</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>{labels.region[r]}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="size">{t.fSizeLbl}</label>
        <select id="size" name="size" defaultValue="">
          <option value="">{t.pleaseSelect}</option>
          {SIZES.map((s) => (
            <option key={s} value={s}>{labels.size[s]}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="person_name">{t.fName}</label>
        <input id="person_name" name="person_name" type="text" maxLength={40} />
      </div>
      <div className="field">
        <label htmlFor="email">{t.fEmail}</label>
        <input id="email" name="email" type="text" inputMode="email" autoComplete="email" maxLength={120} />
      </div>
      <div className="field">
        <label htmlFor="person_title">{t.fPersonTitle}</label>
        <input id="person_title" name="person_title" type="text" maxLength={40} />
      </div>
      <div className="story-intro">{t.fStoryIntro}</div>
      <div className="field">
        <label htmlFor="story_before">{t.fBefore}</label>
        <div className="hint">{t.fBeforeHint}</div>
        <textarea id="story_before" name="story_before" rows={5} maxLength={800} placeholder={t.fBeforePh} />
      </div>
      <div className="field">
        <label htmlFor="story_insight">{t.fInsight}</label>
        <div className="hint">{t.fInsightHint}</div>
        <textarea id="story_insight" name="story_insight" rows={4} maxLength={800} placeholder={t.fInsightPh} />
      </div>
      <div className="field">
        <label htmlFor="story_after">{t.fAfter}</label>
        <div className="hint">{t.fAfterHint}</div>
        <textarea id="story_after" name="story_after" rows={5} maxLength={800} placeholder={t.fAfterPh} />
      </div>
      <div className="field">
        <label>{t.fTags}</label>
        <div className="tagpick">
          {CHANGE_TAGS.map((g) => (
            <label key={g} className="tagopt">
              <input type="checkbox" name="tags" value={g} />
              <span>{lang === "en" ? TAG_EN[g] : lang === "zh-cn" ? TAG_CN[g] : g}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="field">
        <label htmlFor="quote">{t.fQuote}</label>
        <textarea id="quote" name="quote" rows={2} maxLength={150} placeholder={t.fQuotePh} />
      </div>
      <div className="field">
        <label htmlFor="logo">{t.fLogo}</label>
        <input id="logo" name="logo" type="file" accept="image/jpeg,image/png,image/webp" style={{ color: "var(--mut-d)" }} />
      </div>
      <div className="hp" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label className="check">
        <input type="checkbox" name="consent" />
        <span>{t.fConsent}</span>
      </label>
      {error && <div className="msg err" role="alert">{error}</div>}
      <button className="btn" type="submit" disabled={busy}>{busy ? t.submitting : t.submit}</button>
    </form>
  );
}
