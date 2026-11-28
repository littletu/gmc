import type { Story } from "@/lib/types";

export default function StoryCard({ s }: { s: Story }) {
  const meta = [s.region, s.industry, s.size].filter(Boolean).join("　·　");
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
          <div className="co">{s.company}</div>
          {meta && <div className="meta">{meta}</div>}
        </div>
      </div>
      {s.quote && (
        <div className="q">
          <i>“</i>
          {s.quote}
        </div>
      )}
      {who && <div className="who">{who}</div>}
    </div>
  );
}
