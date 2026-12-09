"use client";
import { track } from "@/lib/track";
import { safeWebUrl } from "@/lib/types";
import { useRef, useState, useEffect } from "react";
import { getBrowserClient, hasSupabase } from "@/lib/supabase";
import { SIZES, REGIONS, INDUSTRIES } from "@/lib/types";
import type { UIStrings } from "@/lib/i18n";

const MAX_LOGO = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

type Draft = {
  company: string; website: string; industryValue: string; region: string; size: string;
  person_name: string; person_title: string; quote: string; story_before: string; story_insight: string; story_after: string;
  tags: string[]; email: string; logoPreview: string;
};

function Edit({ value, onChange, rows = 1, max, label, className }: { value: string; onChange: (v: string) => void; rows?: number; max: number; label: string; className?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const el = ref.current; if (el) { el.style.height = "auto"; el.style.height = el.scrollHeight + "px"; } }, [value]);
  return <textarea ref={ref} className={"pv-edit " + (className ?? "")} rows={rows} maxLength={max} value={value} aria-label={label} onChange={(e) => onChange(e.target.value)} />;
}

type Labels = { region: Record<string, string>; industry: Record<string, string>; size: Record<string, string> };

export default function ShareForm({ t, labels, homeHref, tagOpts }: { t: UIStrings; labels: Labels; homeHref: string; tagOpts: { value: string; label: string }[] }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [industry, setIndustry] = useState("");

  const formRef = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState<Draft | null>(null);

  // 第一步：檢查欄位，沒問題就進入預覽（還不會送出）
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    if (f.get("hp_field")) return; // 防機器人欄位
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
    let logoPreview = "";
    if (file && file.size > 0) {
      if (!TYPES.includes(file.type)) return setError(t.errLogoType);
      if (file.size > MAX_LOGO) return setError(t.errLogoSize);
      logoPreview = URL.createObjectURL(file);
    }
    setDraft({
      company,
      website: String(f.get("website") || "").trim(),
      industryValue,
      region: String(f.get("region") || ""),
      size: String(f.get("size") || ""),
      person_name: String(f.get("person_name") || "").trim(),
      person_title: String(f.get("person_title") || "").trim(),
      quote,
      story_before,
      story_insight: String(f.get("story_insight") || "").trim(),
      story_after,
      tags: f.getAll("tags").map(String).filter((g) => tagOpts.some((o) => o.value === g)),
      email,
      logoPreview,
    });
    window.scrollTo({ top: 0 });
  }

  // 回到表單：把預覽裡改過的內容寫回表單欄位
  function backToEdit() {
    const form = formRef.current;
    if (form && draft) {
      const set = (name: string, v: string) => {
        const el = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
        if (el) el.value = v;
      };
      set("company", draft.company); set("website", draft.website);
      set("person_name", draft.person_name); set("person_title", draft.person_title);
      set("quote", draft.quote); set("story_before", draft.story_before);
      set("story_insight", draft.story_insight); set("story_after", draft.story_after);
      form.querySelectorAll<HTMLInputElement>('input[name="tags"]').forEach((c) => { c.checked = draft.tags.includes(c.value); });
    }
    setError("");
    setDraft(null);
    window.scrollTo({ top: 0 });
  }

  // 第二步：確認預覽後才真正送出
  async function confirmSend() {
    if (!draft) return;
    setError("");
    const d = { ...draft, company: draft.company.trim(), quote: draft.quote.trim(), story_before: draft.story_before.trim(), story_after: draft.story_after.trim() };
    if (!d.company) return setError(t.errCompany);
    if (!d.story_before || !d.story_after || !d.quote) return setError(t.errStory);
    setBusy(true);
    try {
      const db = getBrowserClient();
      let logo_url = "";
      const file = (formRef.current?.elements.namedItem("logo") as HTMLInputElement | null)?.files?.[0];
      if (file && file.size > 0) {
        const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const up = await db.storage.from("story-logos").upload(path, file, { contentType: file.type });
        if (up.error) throw up.error;
        logo_url = db.storage.from("story-logos").getPublicUrl(path).data.publicUrl;
      }
      const ref = d.email ? crypto.randomUUID() : null;
      const { error: insErr } = await db.from("stories").insert({
        ref,
        company: d.company,
        website: safeWebUrl(d.website) ?? "",
        industry: d.industryValue,
        size: d.size,
        region: d.region,
        person_name: d.person_name,
        person_title: d.person_title,
        quote: d.quote,
        story_before: d.story_before,
        story_insight: d.story_insight,
        story_after: d.story_after,
        change_tags: d.tags,
        logo_url,
        consent: true,
        status: "pending",
      });
      if (insErr) throw insErr;
      if (ref) {
        // 聯絡 Email 另存，不會公開；失敗不影響分享本身
        await db.from("story_contacts").insert({ ref, email: d.email });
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

  const set = (k: keyof Draft, v: string) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const meta = draft ? [labels.region[draft.region], draft.industryValue ? (labels.industry[draft.industryValue] ?? draft.industryValue) : "", labels.size[draft.size]].filter(Boolean).join("　·　") : "";

  return (
    <>
    {draft && (
      <div className="form pv">
        <div className="story-intro"><strong>{t.pvTitle}</strong><br />{t.pvHint}</div>
        <div className="card">
          <div className="head">
            {draft.logoPreview && (
              <div className="logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={draft.logoPreview} alt="" />
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <Edit className="co" value={draft.company} onChange={(v) => set("company", v)} max={80} label={t.fCompany} />
              {meta && <div className="meta">{meta}</div>}
            </div>
          </div>
          <div className="q"><i>“</i><Edit className="q-body" value={draft.quote} onChange={(v) => set("quote", v)} max={150} label={t.fQuote} /></div>
          {tagOpts.length > 0 && (
            <div className="story-tags pv-tags">
              {tagOpts.map((o) => {
                const on = draft.tags.includes(o.value);
                return (
                  <button type="button" key={o.value} className={on ? "on" : ""} aria-pressed={on} onClick={() => setDraft({ ...draft, tags: on ? draft.tags.filter((x) => x !== o.value) : [...draft.tags, o.value] })}>{o.label}</button>
                );
              })}
            </div>
          )}
          <div className="story-ba open">
            <div className="story-blk"><div className="story-lbl">{t.cardBefore}</div><Edit className="story-txt" rows={3} value={draft.story_before} onChange={(v) => set("story_before", v)} max={800} label={t.fBefore} /></div>
            <div className="story-blk mid"><div className="story-lbl">{t.cardInsight}</div><Edit className="story-txt" rows={2} value={draft.story_insight} onChange={(v) => set("story_insight", v)} max={800} label={t.fInsight} /></div>
            <div className="story-blk after"><div className="story-lbl">{t.cardAfter}</div><Edit className="story-txt" rows={3} value={draft.story_after} onChange={(v) => set("story_after", v)} max={800} label={t.fAfter} /></div>
          </div>
          <div className="who pv-who">
            <input className="pv-edit" value={draft.person_name} maxLength={40} placeholder={t.fName} aria-label={t.fName} onChange={(e) => set("person_name", e.target.value)} />
            <input className="pv-edit" value={draft.person_title} maxLength={40} placeholder={t.fPersonTitle} aria-label={t.fPersonTitle} onChange={(e) => set("person_title", e.target.value)} />
          </div>
          <input className="pv-edit pv-web" value={draft.website} maxLength={200} inputMode="url" autoCapitalize="none" placeholder={t.fWebsitePh} aria-label={t.fWebsite} onChange={(e) => set("website", e.target.value)} />
        </div>
        {error && <div className="msg err" role="alert">{error}</div>}
        <div className="pv-actions">
          <button className="btn ghost" type="button" onClick={backToEdit} disabled={busy}>{t.pvBack}</button>
          <button className="btn" type="button" onClick={confirmSend} disabled={busy}>{busy ? t.submitting : t.pvConfirm}</button>
        </div>
      </div>
    )}
    <form className="form" ref={formRef} hidden={!!draft} onSubmit={onSubmit} noValidate>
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
          {tagOpts.map((o) => (
            <label key={o.value} className="tagopt">
              <input type="checkbox" name="tags" value={o.value} />
              <span>{o.label}</span>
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
        <label>Leave empty<input name="hp_field" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label className="check">
        <input type="checkbox" name="consent" />
        <span>{t.fConsent}</span>
      </label>
      {error && <div className="msg err" role="alert">{error}</div>}
      <button className="btn" type="submit" disabled={busy}>{t.pvNext}</button>
    </form>
    </>
  );
}
