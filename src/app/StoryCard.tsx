import { safeWebUrl, type DisplayStory } from "@/lib/types";

export default function StoryCard({ s }: { s: DisplayStory }) {
  const meta = [s.region_l, s.industry_l, s.size_l].filter(Boolean).join("　·　");
  const url = safeWebUrl(s.website);
  const who = [s.person_name, s.person_title].filter(Boolean).join("　·　");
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
      {who && <div className="who">{who}</div>}
    </div>
  );
}
