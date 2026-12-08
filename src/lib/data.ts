import { getServerClient, hasSupabase } from "./supabase";
import type { Profile, Stat, Milestone, ValueItem, Course, Partner, Story, HeroImage, StoryTag } from "./types";

export type SiteData = {
  profile: Profile | null;
  stats: Stat[];
  milestones: Milestone[];
  values: ValueItem[];
  courses: Course[];
  partners: Partner[];
  stories: Story[];
  heroImages: HeroImage[];
  tags: StoryTag[];
  error?: string;
};

export async function loadSite(): Promise<SiteData> {
  const empty: SiteData = { profile: null, stats: [], milestones: [], values: [], courses: [], partners: [], stories: [], heroImages: [], tags: [] };
  if (!hasSupabase) return { ...empty, error: "尚未設定 Supabase 環境變數" };
  try {
    const db = getServerClient();
    const [p, s, m, v, c, pa, st, hi, tg] = await Promise.all([
      db.from("profile").select("*").eq("id", 1).maybeSingle(),
      db.from("stats").select("*").order("sort").order("id"),
      db.from("milestones").select("*").order("sort").order("id"),
      db.from("values").select("*").order("sort").order("id"),
      db.from("courses").select("*").order("sort").order("id"),
      db.from("partners").select("*").order("sort").order("id"),
      db.from("stories").select("*").eq("status", "published").eq("consent", true).order("sort").order("created_at", { ascending: false }),
      db.from("hero_images").select("*").order("sort").order("id"),
      db.from("story_tags").select("*").order("sort").order("id"),
    ]);
    return {
      profile: (p.data as Profile | null) ?? null,
      stats: (s.data as Stat[]) ?? [],
      milestones: (m.data as Milestone[]) ?? [],
      values: (v.data as ValueItem[]) ?? [],
      courses: (c.data as Course[]) ?? [],
      partners: (pa.data as Partner[]) ?? [],
      stories: (st.data as Story[]) ?? [],
      heroImages: (hi.data as HeroImage[]) ?? [],
      tags: (tg.data as StoryTag[]) ?? [], // 資料表還沒建立時是空的，前台會用預設面向
    };
  } catch (e) {
    return { ...empty, error: e instanceof Error ? e.message : "讀取資料失敗" };
  }
}

export async function loadPublishedStories(): Promise<{ stories: Story[]; error?: string }> {
  if (!hasSupabase) return { stories: [], error: "尚未設定 Supabase 環境變數" };
  try {
    const { data, error } = await getServerClient()
      .from("stories").select("*").eq("status", "published").eq("consent", true)
      .order("sort").order("created_at", { ascending: false });
    if (error) return { stories: [], error: error.message };
    return { stories: (data as Story[]) ?? [] };
  } catch (e) {
    return { stories: [], error: e instanceof Error ? e.message : "讀取資料失敗" };
  }
}

export async function loadTags(): Promise<StoryTag[]> {
  if (!hasSupabase) return [];
  try {
    const { data } = await getServerClient().from("story_tags").select("*").order("sort").order("id");
    return (data as StoryTag[]) ?? [];
  } catch {
    return [];
  }
}
