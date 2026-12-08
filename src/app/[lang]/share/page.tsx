import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LangSwitch from "../../LangSwitch";
import ShareForm from "./ShareForm";
import { getUI, labelFor, tagOptions } from "@/lib/i18n-server";
import { loadTags } from "@/lib/data";
import { INDUSTRIES, REGIONS, SIZES } from "@/lib/types";
import { isLang, pathFor, prefix, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: getUI(lang).shareMetaTitle,
    alternates: { canonical: pathFor(lang, "/share"), languages: { "zh-Hant": "/share", "zh-Hans": "/zh-cn/share", en: "/en/share", "x-default": "/share" } },
  };
}

export default async function SharePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const t = getUI(lang);
  const labels = {
    region: Object.fromEntries(REGIONS.map((r) => [r, labelFor(lang, "region", r)])),
    industry: Object.fromEntries(INDUSTRIES.map((i) => [i.name, labelFor(lang, "industry", i.name)])),
    size: Object.fromEntries(SIZES.map((s) => [s, labelFor(lang, "size", s)])),
  };
  const base = prefix(lang);
  return (
    <div className="wrap on-light page-light" style={{ minHeight: "100vh", padding: "56px 28px 72px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <LangSwitch lang={lang} path="/share" />
        <a href={`${base}/stories`} style={{ fontSize: 13, letterSpacing: "0.12em", color: "var(--mut-d)", minHeight: 44, display: "inline-flex", alignItems: "center" }}>{t.back}</a>
      </div>
      <div style={{ marginTop: 20 }}>
        <div className="label">
          <span className="en">{t.storiesEn}</span>
          <span className="bar" />
          <span className="zh">{t.storiesZh}</span>
        </div>
        <h1 className="h2">{t.shareTitle}</h1>
        <p style={{ margin: "14px 0 0", fontSize: 15, color: "var(--mut-d)" }}>{t.shareDesc}</p>
      </div>
      <ShareForm t={t} labels={labels} homeHref={base || "/"} tagOpts={tagOptions(await loadTags(), lang)} />
    </div>
  );
}
