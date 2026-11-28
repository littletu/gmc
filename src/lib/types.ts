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
  person_name: string;
  person_title: string;
  quote: string;
  logo_url: string;
  consent: boolean;
  status: "pending" | "published" | "hidden";
  sort: number;
  created_at: string;
};

export const SIZES = ["1-10人", "11-50人", "51-200人", "200人以上"];
export type HeroImage = { id: number; url: string; sort: number };
