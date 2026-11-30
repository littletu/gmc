import { track as vaTrack } from "@vercel/analytics";

// 自訂事件：只記錄行為，不帶任何個資
export function track(name: string, props?: Record<string, string | number | boolean>) {
  try { vaTrack(name, props); } catch { /* ignore */ }
}
