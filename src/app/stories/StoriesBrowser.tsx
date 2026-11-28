"use client";
import { useMemo, useState } from "react";
import StoryCard from "../StoryCard";
import { REGIONS, SIZES, INDUSTRIES, industryGroup, type Story } from "@/lib/types";

function opts(values: string[], order?: string[]) {
  const set = Array.from(new Set(values.filter(Boolean)));
  if (!order) return set.sort((a, b) => a.localeCompare(b, "zh-Hant"));
  return set.sort((a, b) => {
    const ia = order.indexOf(a), ib = order.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, "zh-Hant");
  });
}

export default function StoriesBrowser({ stories }: { stories: Story[] }) {
  const [region, setRegion] = useState("");
  const [industry, setIndustry] = useState("");
  const [size, setSize] = useState("");

  const regions = useMemo(() => opts(stories.map((s) => s.region), REGIONS), [stories]);
  const industries = useMemo(() => opts(stories.map((s) => industryGroup(s.industry)), INDUSTRIES.map((i) => i.name)), [stories]);
  const sizes = useMemo(() => opts(stories.map((s) => s.size), SIZES), [stories]);

  const shown = stories.filter(
    (s) => (!region || s.region === region) && (!industry || industryGroup(s.industry) === industry) && (!size || s.size === size),
  );
  const active = region || industry || size;

  return (
    <>
      <div className="filters">
        <div>
          <label htmlFor="f-region">地區</label>
          <select id="f-region" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">全部</option>
            {regions.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-industry">產業</label>
          <select id="f-industry" value={industry} onChange={(e) => setIndustry(e.target.value)}>
            <option value="">全部</option>
            {industries.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-size">人數</label>
          <select id="f-size" value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="">全部</option>
            {sizes.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>
      </div>
      <div className="filter-bar">
        <span>共 {shown.length} 則分享</span>
        {active && (
          <button onClick={() => { setRegion(""); setIndustry(""); setSize(""); }}>清除篩選</button>
        )}
      </div>
      <div className="stories" style={{ marginTop: 16 }}>
        {shown.map((s) => <StoryCard key={s.id} s={s} />)}
        {shown.length === 0 && (
          <p style={{ color: "var(--mut-d)", fontSize: 15 }}>
            {stories.length === 0 ? "目前還沒有分享。" : "沒有符合條件的分享，請調整篩選條件。"}
          </p>
        )}
      </div>
    </>
  );
}
