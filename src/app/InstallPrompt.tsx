"use client";
import { track } from "@/lib/track";
import { useEffect, useRef, useState } from "react";

type Strings = { installTitle: string; installBody: string; installBtn: string; installLater: string; installIos: string };
type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const KEY = "a2hs-v1"; // 記錄「已安裝」或「稍後再說」的時間
const COOLDOWN = 30 * 24 * 3600 * 1000; // 稍後再說：30 天後才會再提醒一次

export default function InstallPrompt({ t }: { t: Strings }) {
  const [mode, setMode] = useState<"" | "android" | "ios">("");
  const [show, setShow] = useState(false);
  const deferred = useRef<BIPEvent | null>(null);

  useEffect(() => {
    try {
      const nav = navigator as Navigator & { standalone?: boolean };
      if (window.matchMedia("(display-mode: standalone)").matches || nav.standalone) return; // 已經從主畫面開啟
      if (!window.matchMedia("(max-width: 820px)").matches) return; // 只在手機尺寸提示
      const force = new URLSearchParams(location.search).get("install") === "1"; // 測試用：網址加 ?install=1 會略過「稍後再說」的冷卻
      if (force) localStorage.removeItem(KEY);
      const last = Number(localStorage.getItem(KEY) || 0);
      if (last === -1 || (last && Date.now() - last < COOLDOWN)) return;
    } catch {
      /* 無痕模式等讀不到 localStorage 時，照常提示 */
    }

    const ua = navigator.userAgent;
    const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const inApp = /Line\/|FBAN|FBAV|Instagram|MicroMessenger|; wv\)/i.test(ua); // App 內建瀏覽器無法加入主畫面

    let timer: ReturnType<typeof setTimeout> | undefined;
    const reveal = (m: "android" | "ios") => {
      clearTimeout(timer);
      timer = setTimeout(() => { setMode(m); setShow(true); }, 3500); // 讓訪客先看到首頁再提示
    };
    const onBip = (e: Event) => {
      e.preventDefault();
      deferred.current = e as BIPEvent;
      reveal("android");
    };
    const onInstalled = () => {
      track("pwa_installed");
      try { localStorage.setItem(KEY, "-1"); } catch { /* ignore */ }
      setShow(false);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);
    if (isIOS && !inApp) reveal("ios");
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!show) return null;

  function later() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ }
    setShow(false);
  }
  async function install() {
    const ev = deferred.current;
    if (!ev) return later();
    await ev.prompt();
    const { outcome } = await ev.userChoice;
    track("pwa_prompt", { outcome });
    try { localStorage.setItem(KEY, outcome === "accepted" ? "-1" : String(Date.now())); } catch { /* ignore */ }
    deferred.current = null;
    setShow(false);
  }

  return (
    <div className="a2hs" role="dialog" aria-label={t.installTitle}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon-192.png" alt="" width={52} height={52} />
      <div className="a2hs-body">
        <div className="a2hs-t">{t.installTitle}</div>
        <div className="a2hs-d">{mode === "ios" ? t.installIos : t.installBody}</div>
        <div className="a2hs-actions">
          {mode === "android" && <button className="go" onClick={install}>{t.installBtn}</button>}
          <button onClick={later}>{t.installLater}</button>
        </div>
      </div>
    </div>
  );
}
