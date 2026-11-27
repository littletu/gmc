import { getServerClient, hasSupabase } from "./supabase";
import type { Profile, Stat, Milestone, ValueItem, Course, Partner, Story } from "./types";

export type SiteData = {
  profile: Profile | null;
  stats: Stat[];
  milestones: Milestone[];
  values: ValueItem[];
  courses: Course[];
  partners: Partner[];
  stories: Story[];
  error?: string;
};

export async function loadSite(): Promise<SiteData> {
  const empty: SiteData = { profile: null, stats: [], milestones: [], values: [], courses: [], partners: [], stories: [] };
  if (!hasSupabase) return { ...empty, error: "尚未設定 Supabase 環境變數" };
  try {
    const db = getServerClient();
    const [p, s, m, v, c, pa, st] = await Promise.all([
      db.from("profile").select("*").eq("id", 1).maybeSingle(),
      db.from("stats").select("*").order("sort").order("id"),
      db.from("milestones").select("*").order("sort").order("id"),
      db.from("values").select("*").order("sort").order("id"),
      db.from("courses").select("*").order("sort").order("id"),
      db.from("partners").select("*").order("sort").order("id"),
      db.from("stories").select("*").eq("status", "published").eq("consent", true).order("sort").order("created_at", { ascending: false }),
    ]);
    return {
      profile: (p.data as Profile | null) ?? null,
      stats: (s.data as Stat[]) ?? [],
      milestones: (m.data as Milestone[]) ?? [],
      values: (v.data as ValueItem[]) ?? [],
      courses: (c.data as Course[]) ?? [],
      partners: (pa.data as Partner[]) ?? [],
      stories: (st.data as Story[]) ?? [],
    };
  } catch (e) {
    return { ...empty, error: e instanceof Error ? e.message : "讀取資料失敗" };
  }
}
