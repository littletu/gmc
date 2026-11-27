import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let browserClient: SupabaseClient | null = null;

/** 瀏覽器端（後台、送出分享表單）使用，登入狀態會存在瀏覽器 */
export function getBrowserClient(): SupabaseClient {
  if (!hasSupabase) throw new Error("尚未設定 Supabase 環境變數");
  if (!browserClient) browserClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return browserClient;
}

/** 伺服器端讀取公開內容使用（不保存登入） */
export function getServerClient(): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
