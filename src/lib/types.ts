export type Profile = {
  id: number;
  name: string;
  name_suffix: string;
  eyebrow_en: string;
  eyebrow_zh: string;
  tagline: string;
  intro: string;
  hero_image_url: string;
  hero_interval: number;
  bio_name: string;
  bio_titles: string;
  bio: string;
  share_title: string;
  share_desc: string;
  footer: string;
};
export type Stat = { id: number; value: string; suffix: string; label: string; sort: number };
export type Milestone = { id: number; year: string; title: string; description: string; sort: number };
export type ValueItem = { id: number; title: string; description: string; sort: number };
export type Course = { id: number; title: string; description: string; sort: number };
export type Partner = { id: number; name: string; sort: number };
export type Story = {
  id: number;
  company: string;
  industry: string;
  size: string;
  region: string;
  person_name: string;
  person_title: string;
  quote: string;
  logo_url: string;
  consent: boolean;
  status: "pending" | "published" | "hidden";
  sort: number;
  created_at: string;
};

export const SIZES = ["1-10人", "11-50人", "51-100人", "101-500人", "501-1000人", "1000人以上"];
export type HeroImage = { id: number; url: string; sort: number };
export const REGIONS = ["台灣", "新加坡", "馬來西亞", "中國大陸", "香港", "澳門", "日本", "韓國", "泰國", "越南", "印尼", "菲律賓", "美國", "加拿大", "英國", "澳洲", "其他國家"];

export const INDUSTRIES: { name: string; hint: string }[] = [
  { name: "科技 / 資訊與軟體服務", hint: "軟體開發、雲端、AI、系統整合" },
  { name: "電子 / 半導體與硬體製造", hint: "IC設計、晶圓、電腦周邊、零組件" },
  { name: "傳統製造與工業生產", hint: "機械、金屬、塑膠、紡織、化工" },
  { name: "批發、零售與電子商務", hint: "品牌電商、實體通路、進出口貿易" },
  { name: "金融、保險與會計法律", hint: "銀行、證券、投顧、會計師/律師事務所" },
  { name: "不動產、建築與營造工程", hint: "建設公司、房仲、室內設計、工程行" },
  { name: "醫療保健與生技製藥", hint: "醫院診所、醫療器材、製藥、生技研發" },
  { name: "餐飲、食品與旅宿觀光", hint: "餐廳、飯店民宿、旅行社、食品加工" },
  { name: "運輸、物流與倉儲配送", hint: "貨運、快遞、海空運、供應鏈管理" },
  { name: "廣告、行銷與媒體傳播", hint: "公關、數位行銷、影視製作、出版" },
  { name: "顧問、人力資源與商業服務", hint: "管顧、獵頭、教育訓練、清潔保全" },
  { name: "教育、學術與研究機構", hint: "學校、補教業、智庫、研發中心" },
  { name: "藝術、娛樂與運動休閒", hint: "展演、健身房、遊戲、文創產業" },
  { name: "能源、環保與公用事業", hint: "綠能光電、水電燃氣、廢棄物處理" },
  { name: "農林漁牧與原物料開採", hint: "" },
  { name: "政府機關與非營利組織", hint: "公部門、基金會、協會、社福機構" },
  { name: "其他", hint: "請在下方說明" },
];
/** 「其他：xxx」統一歸為「其他」，供篩選使用 */
export const industryGroup = (v: string) => (v.startsWith("其他") ? "其他" : v);
