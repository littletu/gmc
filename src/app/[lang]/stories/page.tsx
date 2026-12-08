import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Nav from "../../Nav";
import LangSwitch from "../../LangSwitch";
import StoriesBrowser from "./StoriesBrowser";
import { loadPublishedStories, loadTags } from "@/lib/data";
import { getUI, localizeStories, labelFor } from "@/lib/i18n-server";
import { INDUSTRIES, REGIONS, SIZES } from "@/lib/types";
import { isLang, pathFor, prefix, type Lang } from "@/lib/i18n";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: getUI(lang).storiesMetaTitle,
    alternates: { canonical: pathFor(lang, "/stories"), languages: { "zh-Hant": "/stories", "zh-Hans": "/zh-cn/stories", en: "/en/stories", "x-default": "/stories" } },
  };
}

export default async function StoriesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const t = getUI(lang);
  const { stories, error } = await loadPublishedStories();
  const display = localizeStories(stories, lang, await loadTags());
  const order = {
    region: REGIONS as string[],
    industry: INDUSTRIES.map((i) => i.name),
    size: SIZES as string[],
  };
  const labels = {
    region: Object.fromEntries(REGIONS.map((r) => [r, labelFor(lang, "region", r)])),
    industry: Object.fromEntries(INDUSTRIES.map((i) => [i.name, labelFor(lang, "industry", i.name)])),
    size: Object.fromEntries(SIZES.map((s) => [s, labelFor(lang, "size", s)])),
  };
  const base = prefix(lang);
  return (
    <div className="wrap on-light page-light" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "56px 28px 72px", flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <LangSwitch lang={lang} path="/stories" />
          <a href={base || "/"} style={{ fontSize: 13, letterSpacing: "0.12em", color: "var(--mut-d)", minHeight: 44, display: "inline-flex", alignItems: "center" }}>{t.backHome}</a>
        </div>
        <div style={{ marginTop: 20 }}>
          <div className="label">
            <span className="en">{t.storiesEn}</span>
            <span className="bar" />
            <span className="zh">{t.storiesZh}</span>
          </div>
          <h1 className="h2">{t.storiesTitle}</h1>
          <p style={{ margin: "14px 0 0", fontSize: 15, color: "var(--mut-d)" }}>{t.storiesDesc}</p>
        </div>
        {error && <p style={{ marginTop: 24, color: "var(--mut-d)" }}>{t.storiesLoadErr}</p>}
        <StoriesBrowser
          stories={display}
          order={order}
          labels={labels}
          t={{ fRegion: t.fRegion, fIndustry: t.fIndustry, fSize: t.fSize, fAll: t.fAll, countFmt: t.countFmt, clear: t.clear, noMatch: t.noMatch, noStories: t.noStories, searchPh: t.searchPh }}
        />
        <a className="btn" href={`${base}/share`} style={{ marginTop: 36 }}>{t.shareBtn}</a>
        <div className="note">{t.reviewNote}</div>
      </div>
      <Nav lang={lang} t={t} active="share" />
    </div>
  );
}
