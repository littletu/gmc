"use client";
import { useState } from "react";
import { safeWebUrl, type DisplayStory } from "@/lib/types";

const plain = (h: string) => h.replace(/<[^>]+>/g, "").length;

export default function StoryCard({ s }: { s: DisplayStory }) {
  const [open, setOpen] = useState(false);
  const meta = [s.region_l, s.industry_l, s.size_l].filter(Boolean).join("　·　");
  const url = safeWebUrl(s.website);
  const who = [s.person_name, s.person_title].filter(Boolean).join("　·　");
  const hasStory = !!(s.before_html || s.after_html);
  const canExpand = !!s.insight_html || plain(s.before_html) > 90 || plain(s.after_html) > 90;
  return (
    <div className="card">
      <div className="head">
        {s.logo_url ? (
          url ? (
            <a className="logo" href={url} target="_blank" rel="noopener noreferrer nofollow ugc" data-track="story_website" aria-label={s.company}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.logo_url} alt={`${s.company} Logo`} />
            </a>
          ) : (
            <div className="logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.logo_url} alt={`${s.company} Logo`} />
            </div>
          )
        ) : null}
        <div>
          <div className="co">
            {url ? <a href={url} target="_blank" rel="noopener noreferrer nofollow ugc" data-track="story_website">{s.company}<svg className="globe" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></svg></a> : s.company}
          </div>
          {meta && <div className="meta">{meta}</div>}
        </div>
      </div>
      {s.quote_html && (
        <div className="q">
          <i>“</i>
          <span className="q-body" dangerouslySetInnerHTML={{ __html: s.quote_html }} />
        </div>
      )}
      {s.tags_l.length > 0 && (
        <div className="story-tags">
          {s.tags_l.map((g) => <span key={g}>{g}</span>)}
        </div>
      )}
      {hasStory && (
        <div className={"story-ba" + (open ? " open" : "")}>
          {s.before_html && (
            <div className="story-blk">
              <div className="story-lbl">{s.tr.before}</div>
              <div className="story-txt" dangerouslySetInnerHTML={{ __html: s.before_html }} />
            </div>
          )}
          {open && s.insight_html && (
            <div className="story-blk mid">
              <div className="story-lbl">{s.tr.insight}</div>
              <div className="story-txt" dangerouslySetInnerHTML={{ __html: s.insight_html }} />
            </div>
          )}
          {s.after_html && (
            <div className="story-blk after">
              <div className="story-lbl">{s.tr.after}</div>
              <div className="story-txt" dangerouslySetInnerHTML={{ __html: s.after_html }} />
            </div>
          )}
        </div>
      )}
      {hasStory && canExpand && (
        <button type="button" className="story-more" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? s.tr.less : s.tr.more}
        </button>
      )}
      {who && <div className="who">{who}</div>}
    </div>
  );
}
