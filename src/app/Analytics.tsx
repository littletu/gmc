"use client";
import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { track } from "@/lib/track";

// 頁面上任何帶 data-track="事件名" 的連結被點擊就記錄
export default function AnalyticsRoot() {
  useEffect(() => {
    const h = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("[data-track]");
      const name = el?.getAttribute("data-track");
      if (name) track(name);
    };
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);
  return <Analytics />;
}
