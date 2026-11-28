"use client";
import { useState } from "react";
import { getBrowserClient, hasSupabase } from "@/lib/supabase";
import { SIZES, REGIONS, INDUSTRIES } from "@/lib/types";

const MAX_LOGO = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ShareForm() {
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
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Email 格式不正確");
    const other = String(f.get("industry_other") || "").trim();
    const industryValue = industry === "其他" && other ? `其他：${other}` : industry;
    if (!company) return setError("請填寫公司名稱");
    if (!f.get("consent")) return setError("請勾選同意公開顯示");
    if (!hasSupabase) return setError("網站尚未完成設定，請稍後再試");

    const file = f.get("logo") as File | null;
    if (file && file.size > 0) {
      if (!TYPES.includes(file.type)) return setError("Logo 請上傳 JPG、PNG 或 WebP 圖片");
      if (file.size > MAX_LOGO) return setError("Logo 檔案請小於 2MB");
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
        industry: industryValue,
        size: String(f.get("size") || ""),
        region: String(f.get("region") || ""),
        person_name: String(f.get("person_name") || "").trim(),
        person_title: String(f.get("person_title") || "").trim(),
        quote: String(f.get("quote") || "").trim(),
        logo_url,
        consent: true,
        status: "pending",
      });
      if (insErr) throw insErr;
      if (ref) {
        // 聯絡 Email 另存，不會公開；失敗不影響分享本身
        await db.from("story_contacts").insert({ ref, email });
      }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? `送出失敗：${err.message}` : "送出失敗，請稍後再試");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="form">
        <div className="msg ok">已收到您的分享，謝謝！審核通過後會刊登在網站上。</div>
        <a className="btn" href="/#share">回到網站</a>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="company">公司名稱 *</label>
        <input id="company" name="company" type="text" maxLength={80} required />
      </div>
      <div className="field">
        <label htmlFor="industry">產業別</label>
        <select id="industry" value={industry} onChange={(e) => setIndustry(e.target.value)}>
          <option value="">請選擇</option>
          {INDUSTRIES.filter((i) => i.name !== "其他").map((i) => (
            <option key={i.name} value={i.name}>{i.name}</option>
          ))}
          <option value="其他">其他</option>
        </select>
        {industry === "其他" && (
          <input name="industry_other" type="text" maxLength={30} placeholder="請說明您的產業" style={{ marginTop: 10 }} />
        )}
      </div>
      <div className="field">
        <label htmlFor="region">公司所在地區</label>
        <select id="region" name="region" defaultValue="">
          <option value="">請選擇</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="size">公司規模</label>
        <select id="size" name="size" defaultValue="">
          <option value="">請選擇</option>
          {SIZES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="person_name">姓名</label>
        <input id="person_name" name="person_name" type="text" maxLength={40} />
      </div>
      <div className="field">
        <label htmlFor="email">Email（僅供審核聯絡，不會公開）</label>
        <input id="email" name="email" type="text" inputMode="email" autoComplete="email" maxLength={120} />
      </div>
      <div className="field">
        <label htmlFor="person_title">職稱</label>
        <input id="person_title" name="person_title" type="text" maxLength={40} />
      </div>
      <div className="field">
        <label htmlFor="quote">學習心得</label>
        <textarea id="quote" name="quote" maxLength={500} placeholder="學習後，您與公司有什麼改變？" />
      </div>
      <div className="field">
        <label htmlFor="logo">公司 Logo 或照片（JPG / PNG / WebP，2MB 以內）</label>
        <input id="logo" name="logo" type="file" accept="image/jpeg,image/png,image/webp" style={{ color: "var(--mut-d)" }} />
      </div>
      <div className="hp" aria-hidden="true">
        <label>網站<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label className="check">
        <input type="checkbox" name="consent" />
        <span>我同意將以上填寫的內容公開顯示在吳銘峰博士的介紹網站上。 *</span>
      </label>
      {error && <div className="msg err" role="alert">{error}</div>}
      <button className="btn" type="submit" disabled={busy}>{busy ? "送出中…" : "送出分享"}</button>
    </form>
  );
}
