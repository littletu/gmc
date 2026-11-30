"use client";
import { useMemo, useState } from "react";
import StoryCard from "../../StoryCard";
import { industryGroup, type DisplayStory } from "@/lib/types";

type Kind = "region" | "industry" | "size";
type Strings = { fRegion: string; fIndustry: string; fSize: string; fAll: string; countFmt: string; clear: string; noMatch: string; noStories: string; searchPh: string };

export default function StoriesBrowser({
  stories, order, labels, t,
}: {
  stories: DisplayStory[];
  order: Record<Kind, string[]>;
  labels: Record<Kind, Record<string, string>>;
  t: Strings;
}) {
  const [region, setRegion] = useState("");
  const [industry, setIndustry] = useState("");
  const [size, setSize] = useState("");
  const [kw, setKw] = useState("");

  // 篩選用的是資料庫裡的原始值（繁中），顯示用的是各語言標籤
  const options = useMemo(() => {
    const build = (kind: Kind, values: string[]) => {
      const set = Array.from(new Set(values.filter(Boolean)));
      set.sort((a, b) => {
        const ia = order[kind].indexOf(a), ib = order[kind].indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
      });
      return set.map((v) => ({ value: v, label: labels[kind][v] ?? v }));
    };
    return {
      region: build("region", stories.map((s) => s.region)),
      industry: build("industry", stories.map((s) => industryGroup(s.industry))),
      size: build("size", stories.map((s) => s.size)),
    };
  }, [stories, order, labels]);

  const needle = kw.trim().toLowerCase();
  const shown = stories.filter(
    (s) =>
      (!region || s.region === region) &&
      (!industry || industryGroup(s.industry) === industry) &&
      (!size || s.size === size) &&
      (!needle || `${s.company}\n${s.person_name}`.toLowerCase().includes(needle)),
  );
  const active = region || industry || size || needle;

  return (
    <>
      <div className="searchbar">
        <input
          type="search"
          inputMode="search"
          enterKeyHint="search"
          placeholder={t.searchPh}
          aria-label={t.searchPh}
          value={kw}
          onChange={(e) => setKw(e.target.value)}
        />
        {kw && <button type="button" aria-label={t.clear} onClick={() => setKw("")}>✕</button>}
      </div>
      <div className="filters" style={{ marginTop: 14 }}>
        <div>
          <label htmlFor="f-region">{t.fRegion}</label>
          <select id="f-region" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">{t.fAll}</option>
            {options.region.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-industry">{t.fIndustry}</label>
          <select id="f-industry" value={industry} onChange={(e) => setIndustry(e.target.value)}>
            <option value="">{t.fAll}</option>
            {options.industry.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-size">{t.fSize}</label>
          <select id="f-size" value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="">{t.fAll}</option>
            {options.size.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
          </select>
        </div>
      </div>
      <div className="filter-bar">
        <span>{t.countFmt.replace("{n}", String(shown.length))}</span>
        {active && <button onClick={() => { setRegion(""); setIndustry(""); setSize(""); setKw(""); }}>{t.clear}</button>}
      </div>
      <div className="stories" style={{ marginTop: 16 }}>
        {shown.map((s) => <StoryCard key={s.id} s={s} />)}
        {shown.length === 0 && (
          <p style={{ color: "var(--mut-d)", fontSize: 15 }}>{stories.length === 0 ? t.noStories : t.noMatch}</p>
        )}
      </div>
    </>
  );
}
