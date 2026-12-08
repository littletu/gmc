export type I18n = Record<string, Record<string, string>>;
export type Profile = {
  id: number;
  i18n?: I18n | null;
  name: string;
  name_suffix: string;
  eyebrow_en: string;
  eyebrow_zh: string;
  tagline: string;
  intro: string;
  hero_image_url: string;
  hero_interval: number;
  video_url: string;
  bio_name: string;
  bio_titles: string;
  bio: string;
  share_title: string;
  share_desc: string;
  footer: string;
};
export type Stat = { i18n?: I18n | null; id: number; value: string; suffix: string; label: string; sort: number };
export type Milestone = { i18n?: I18n | null; id: number; year: string; title: string; description: string; sort: number };
export type ValueItem = { i18n?: I18n | null; id: number; title: string; description: string; sort: number };
export type Course = { i18n?: I18n | null; id: number; title: string; description: string; sort: number };
export type Partner = { i18n?: I18n | null; id: number; name: string; sort: number };
export type Story = {
  id: number;
  company: string;
  industry: string;
  size: string;
  region: string;
  person_name: string;
  person_title: string;
  quote: string;
  story_before: string;
  story_insight: string;
  story_after: string;
  change_tags: string[];
  website: string;
  logo_url: string;
  consent: boolean;
  status: "pending" | "published" | "hidden";
  sort: number;
  ref: string | null;
  show_home: boolean;
  created_at: string;
};

export const SIZES = ["1-10人", "11-50人", "51-100人", "101-500人", "501-1000人", "1000人以上"];
export type HeroImage = { id: number; url: string; sort: number };
export const REGIONS = ["台灣", "新加坡", "馬來西亞", "中國大陸", "香港", "澳門", "日本", "韓國", "泰國", "越南", "印尼", "菲律賓", "美國", "加拿大", "英國", "澳洲", "其他國家"];

export const INDUSTRIES: { name: string; hint: string }[] = [
  { name: "科技 / 資訊與軟體服務", hint: "" },
  { name: "電子 / 半導體與硬體製造", hint: "" },
  { name: "傳統製造與工業生產", hint: "" },
  { name: "批發、零售與電子商務", hint: "" },
  { name: "金融、保險與會計法律", hint: "" },
  { name: "不動產、建築與營造工程", hint: "" },
  { name: "醫療保健與生技製藥", hint: "" },
  { name: "餐飲、食品與旅宿觀光", hint: "" },
  { name: "運輸、物流與倉儲配送", hint: "" },
  { name: "廣告、行銷與媒體傳播", hint: "" },
  { name: "顧問、人力資源與商業服務", hint: "" },
  { name: "教育、學術與研究機構", hint: "" },
  { name: "藝術、娛樂與運動休閒", hint: "" },
  { name: "能源、環保與公用事業", hint: "" },
  { name: "農林漁牧與原物料開採", hint: "" },
  { name: "政府機關與非營利組織", hint: "" },
  { name: "其他", hint: "" },
];
/** 「其他：xxx」統一歸為「其他」，供篩選使用 */
export const industryGroup = (v: string) => (v.startsWith("其他") ? "其他" : v);

/** 只允許嵌入常見影片平台的網址，避免放入不明網站 */
export function safeVideoUrl(u: string | null | undefined): string | null {
  if (!u) return null;
  try {
    const x = new URL(u.trim());
    const ok = ["iframe.mediadelivery.net", "www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"];
    return x.protocol === "https:" && ok.includes(x.hostname) ? x.toString() : null;
  } catch {
    return null;
  }
}

export const CHANGE_TAGS = ["思維", "家庭", "事業", "待人處事"];

export type StoryTag = { id: number; name: string; sort: number; i18n?: I18n | null };

export type StoryLabels = { before: string; insight: string; after: string; more: string; less: string };
export type DisplayStory = Story & { before_html: string; insight_html: string; after_html: string; tags_l: string[]; tr: StoryLabels; quote_html: string; region_l: string; industry_l: string; size_l: string };

/** 公司網站：只接受 http/https，沒寫開頭時補上 https://；不合格回傳 null */
export function safeWebUrl(u: string | null | undefined): string | null {
  const s = (u ?? "").trim();
  if (!s || /\s/.test(s)) return null;
  try {
    const x = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
    if (!/^https?:$/.test(x.protocol) || !x.hostname.includes(".")) return null;
    return x.toString();
  } catch {
    return null;
  }
}
