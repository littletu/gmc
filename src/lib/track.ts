import { track as vaTrack } from "@vercel/analytics";

// 自訂事件：只記錄行為，不帶任何個資
export function track(name: string, props?: Record<string, string | number | boolean>) {
  try { vaTrack(name, props); } catch { /* ignore */ }
  // 同步送進 Google Tag Manager 的 dataLayer（事件名稱相同）
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer = w.dataLayer || []).push({ event: name, ...props });
  } catch { /* ignore */ }
}
