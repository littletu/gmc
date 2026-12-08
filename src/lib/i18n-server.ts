import "server-only";
import { richStory } from "./rich";
import * as OpenCC from "opencc-js";
import type { Lang, UIStrings } from "./i18n";
import { UI_BASE, INDUSTRY_EN, REGION_EN, SIZE_EN, TAG_EN, TAG_CN } from "./i18n";
import type { SiteData } from "./data";
import type { Story, DisplayStory, StoryTag } from "./types";
import { CHANGE_TAGS } from "./types";

// 繁體（台灣）→ 簡體（中國大陸）自動轉換；有在後台填寫簡中內容時，以填寫的為準
const toCN = OpenCC.Converter({ from: "tw", to: "cn" });
export const cn = (s: string) => (s ? toCN(s) : s);

export function getUI(lang: Lang): UIStrings {
  if (lang === "en") return UI_BASE.en;
  if (lang === "zh-tw") return UI_BASE["zh-tw"];
  const out = {} as Record<string, string>;
  for (const [k, v] of Object.entries(UI_BASE["zh-tw"])) out[k] = cn(v);
  return out as unknown as UIStrings;
}

type WithI18n = { i18n?: Record<string, Record<string, string>> | null };

/** 取出某語言的欄位值：後台填寫的優先；簡中沒填就自動轉換；英文沒填就沿用繁中 */
function pick<T extends WithI18n>(row: T, lang: Lang, field: string): string {
  const base = String((row as Record<string, unknown>)[field] ?? "");
  if (lang === "zh-tw") return base;
  const own = row.i18n?.[lang]?.[field];
  if (own && own.trim()) return own;
  // 英文沒有「博士」這種後綴：已填寫英文內容時，稱謂留空就不顯示
  if (lang === "en" && field === "name_suffix" && row.i18n?.en) return "";
  return lang === "zh-cn" ? cn(base) : base;
}

function localizeRow<T extends WithI18n>(row: T, lang: Lang, fields: string[]): T {
  if (lang === "zh-tw") return row;
  const copy = { ...row } as Record<string, unknown>;
  for (const f of fields) copy[f] = pick(row, lang, f);
  return copy as T;
}

export function labelFor(lang: Lang, kind: "region" | "industry" | "size", v: string): string {
  if (!v) return "";
  if (lang === "zh-tw") return v;
  if (lang === "zh-cn") return cn(v);
  const map = kind === "region" ? REGION_EN : kind === "industry" ? INDUSTRY_EN : SIZE_EN;
  if (map[v]) return map[v];
  if (kind === "industry" && v.startsWith("其他")) return v.replace(/^其他[：:]?/, "Other: ").replace(/: $/, "");
  return v;
}

/** 改變面向：後台有設定就用後台的（含英文／簡中），沒有就用預設四個 */
export function tagOptions(tags: StoryTag[], lang: Lang): { value: string; label: string }[] {
  if (tags.length === 0) {
    return CHANGE_TAGS.map((g) => ({ value: g, label: lang === "en" ? TAG_EN[g] ?? g : lang === "zh-cn" ? TAG_CN[g] ?? g : g }));
  }
  return tags.map((t) => ({ value: String(t.id), label: String(localizeRow(t as unknown as WithI18n & StoryTag, lang, ["name"]).name) }));
}

function tagLabel(tags: StoryTag[], token: string, lang: Lang): string {
  const hit = tags.find((t) => String(t.id) === token || t.name === token);
  if (hit) return String(localizeRow(hit as unknown as WithI18n & StoryTag, lang, ["name"]).name);
  return lang === "en" ? TAG_EN[token] ?? token : lang === "zh-cn" ? TAG_CN[token] ?? cn(token) : token;
}

export function localizeStories(stories: Story[], lang: Lang, tags: StoryTag[] = []): DisplayStory[] {
  const ui = getUI(lang);
  const tr = { before: ui.cardBefore, insight: ui.cardInsight, after: ui.cardAfter, more: ui.cardMore, less: ui.cardLess };
  const body = (v: string | null | undefined) => richStory(lang === "zh-cn" ? cn(v ?? "") : v ?? "");
  return stories.map((s) => ({
    ...s,
    company: lang === "zh-cn" ? cn(s.company) : s.company,
    person_name: lang === "zh-cn" ? cn(s.person_name) : s.person_name,
    person_title: lang === "zh-cn" ? cn(s.person_title) : s.person_title,
    quote: lang === "zh-cn" ? cn(s.quote) : s.quote,
    before_html: body(s.story_before),
    insight_html: body(s.story_insight),
    after_html: body(s.story_after),
    tags_l: (s.change_tags ?? []).map((g) => tagLabel(tags, g, lang)),
    tr,
    quote_html: richStory(lang === "zh-cn" ? cn(s.quote) : s.quote),
    region_l: labelFor(lang, "region", s.region),
    industry_l: labelFor(lang, "industry", s.industry),
    size_l: labelFor(lang, "size", s.size),
  }));
}

export function localizeSite(d: SiteData, lang: Lang): Omit<SiteData, "stories"> & { stories: DisplayStory[] } {
  return {
    ...d,
    profile: d.profile
      ? localizeRow(d.profile, lang, ["name", "name_suffix", "eyebrow_en", "eyebrow_zh", "tagline", "intro", "bio_name", "bio_titles", "bio", "share_title", "share_desc", "footer"])
      : null,
    stats: d.stats.map((r) => localizeRow(r, lang, ["value", "suffix", "label"])),
    milestones: d.milestones.map((r) => localizeRow(r, lang, ["title", "description"])),
    values: d.values.map((r) => localizeRow(r, lang, ["title", "description"])),
    courses: d.courses.map((r) => localizeRow(r, lang, ["title", "description"])),
    partners: d.partners.map((r) => localizeRow(r, lang, ["name"])),
    stories: localizeStories(d.stories, lang, d.tags),
  };
}
