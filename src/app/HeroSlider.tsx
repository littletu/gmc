"use client";
import { useEffect, useState } from "react";
import { getBrowserClient, hasSupabase } from "@/lib/supabase";

export default function HeroSlider({ urls: initialUrls, alt, interval: initialInterval }: { urls: string[]; alt: string; interval: number }) {
  const [i, setI] = useState(0);
  const [urls, setUrls] = useState(initialUrls);
  const [interval, setIntervalSecs] = useState(initialInterval);
  const n = urls.length;

  // 載入後向資料庫取最新照片，不必等頁面快取更新
  useEffect(() => {
    if (!hasSupabase) return;
    const db = getBrowserClient();
    let alive = true;
    (async () => {
      try {
        const [h, p] = await Promise.all([
          db.from("hero_images").select("url").order("sort").order("id"),
          db.from("profile").select("hero_interval").eq("id", 1).maybeSingle(),
        ]);
        if (!alive) return;
        const list = (h.data ?? []).map((r: { url: string }) => r.url).filter(Boolean);
        if (list.length > 0) setUrls(list);
        if (p.data?.hero_interval) setIntervalSecs(Number(p.data.hero_interval));
      } catch {
        /* 失敗就沿用伺服器給的照片 */
      }
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ms = Math.max(2, interval) * 1000;
    const t = setInterval(() => {
      if (!document.hidden) setI((v) => (v + 1) % n);
    }, ms);
    return () => clearInterval(t);
  }, [n, interval]);

  if (n === 0) return null;
  return (
    <>
      {urls.map((u, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={u + k}
          src={u}
          alt={k === i ? alt : ""}
          loading={k === 0 ? "eager" : "lazy"}
          className={"slide" + (k === i ? " on" : "")}
        />
      ))}
      {n > 1 && (
        <div className="dots" aria-hidden="true">
          {urls.map((_, k) => (
            <button key={k} className={k === i ? "on" : ""} onClick={() => setI(k)} tabIndex={-1} />
          ))}
        </div>
      )}
    </>
  );
}
