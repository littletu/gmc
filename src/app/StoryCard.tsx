import { safeWebUrl, type DisplayStory } from "@/lib/types";

export default function StoryCard({ s }: { s: DisplayStory }) {
  const meta = [s.region_l, s.industry_l, s.size_l].filter(Boolean).join("　·　");
  const url = safeWebUrl(s.website);
  const who = [s.person_name, s.person_title].filter(Boolean).join("　·　");
  return (
    <div className="card">
      <div className="head">
        {s.logo_url ? (
          <div className="logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.logo_url} alt={`${s.company} Logo`} />
          </div>
        ) : null}
        <div>
          <div className="co">
            {url ? <a href={url} target="_blank" rel="noopener noreferrer nofollow ugc" data-track="story_website">{s.company}<span aria-hidden="true" className="ext"> ↗</span></a> : s.company}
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
