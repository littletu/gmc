"use client";
import { useEffect, useRef, useState } from "react";
import { getBrowserClient, hasSupabase } from "@/lib/supabase";
import { track } from "@/lib/track";
import type { UIStrings } from "@/lib/i18n";

export type FeedbackT = Pick<UIStrings, "fbOpen" | "fbTitle" | "fbDesc" | "fbKind" | "fbSuggest" | "fbBug" | "fbMsg" | "fbMsgPh" | "fbName" | "fbEmail" | "fbSend" | "fbCancel" | "fbOk" | "fbOkBody" | "fbClose" | "fbErr" | "fbEmpty">;

const KEY = "fb-last";

export default function Feedback({ t, lang }: { t: FeedbackT; lang: string }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"suggestion" | "bug">("suggestion");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const first = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", k); };
  }, [open]);

  function show() { track("feedback_open"); setDone(false); setError(""); setOpen(true); setTimeout(() => first.current?.focus(), 50); }
  function close() { setOpen(false); }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (String(f.get("website_url") || "")) return; // 防機器人
    const message = String(f.get("message") || "").trim();
    if (!message) return setError(t.fbEmpty);
    try {
      const last = Number(localStorage.getItem(KEY) || 0);
      if (Date.now() - last < 20000) return setError(t.fbErr);
    } catch { /* ignore */ }
    const db = hasSupabase ? getBrowserClient() : null;
    if (!db) return setError(t.fbErr);
    setBusy(true);
    setError("");
    try {
      const { error: err } = await db.from("feedback").insert({
        kind,
        message: message.slice(0, 2000),
        name: String(f.get("name") || "").trim().slice(0, 80),
        email: String(f.get("email") || "").trim().slice(0, 200),
        page: (location.pathname + location.search).slice(0, 300),
        lang,
        user_agent: navigator.userAgent.slice(0, 400),
        viewport: `${window.innerWidth}x${window.innerHeight}`,
      });
      if (err) throw err;
      try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ }
      track("feedback_submit", { kind });
      setDone(true);
    } catch {
      setError(t.fbErr);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && (
        <button type="button" className="fb-fab" onClick={show} aria-label={t.fbOpen} title={t.fbOpen}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 5h16v11H9l-5 4z" />
            <path d="M8.5 9.5h7M8.5 12.5h4" />
          </svg>
        </button>
      )}
      {open && (
        <div className="fb-bg" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className="fb-sheet" role="dialog" aria-modal="true" aria-label={t.fbTitle}>
            {done ? (
              <div className="fb-done">
                <div className="fb-t">{t.fbOk}</div>
                <p>{t.fbOkBody}</p>
                <button type="button" className="fb-btn" onClick={close}>{t.fbClose}</button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <div className="fb-t">{t.fbTitle}</div>
                <p className="fb-d">{t.fbDesc}</p>
                <div className="fb-kinds" role="radiogroup" aria-label={t.fbKind}>
                  <button type="button" role="radio" aria-checked={kind === "suggestion"} className={kind === "suggestion" ? "on" : ""} onClick={() => setKind("suggestion")}>{t.fbSuggest}</button>
                  <button type="button" role="radio" aria-checked={kind === "bug"} className={kind === "bug" ? "on" : ""} onClick={() => setKind("bug")}>{t.fbBug}</button>
                </div>
                <label htmlFor="fb-msg">{t.fbMsg}</label>
                <textarea id="fb-msg" ref={first} name="message" maxLength={2000} rows={5} placeholder={t.fbMsgPh} />
                <label htmlFor="fb-name">{t.fbName}</label>
                <input id="fb-name" name="name" type="text" autoComplete="name" maxLength={80} />
                <label htmlFor="fb-email">{t.fbEmail}</label>
                <input id="fb-email" name="email" type="email" inputMode="email" autoCapitalize="none" maxLength={200} />
                <input name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
                {error && <div className="fb-err" role="alert">{error}</div>}
                <div className="fb-actions">
                  <button type="button" className="fb-btn ghost" onClick={close}>{t.fbCancel}</button>
                  <button type="submit" className="fb-btn" disabled={busy}>{busy ? "…" : t.fbSend}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
