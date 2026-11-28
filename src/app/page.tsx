import Courses from "./Courses";
import StoryCard from "./StoryCard";
import HeroSlider from "./HeroSlider";
import { loadSite } from "@/lib/data";
import type { Milestone } from "@/lib/types";

export const revalidate = 60; // 後台更新後最多 60 秒內反映在網站上

function Label({ en, zh }: { en: string; zh: string }) {
  return (
    <div className="label">
      <span className="en">{en}</span>
      <span className="bar" />
      <span className="zh">{zh}</span>
    </div>
  );
}

function groupByYear(items: Milestone[]) {
  const groups: { year: string; items: Milestone[] }[] = [];
  for (const m of items) {
    const last = groups[groups.length - 1];
    if (last && last.year === m.year) last.items.push(m);
    else groups.push({ year: m.year, items: [m] });
  }
  return groups;
}

export default async function Home() {
  const { profile, stats, milestones, values, courses, partners, stories, heroImages, error } = await loadSite();

  if (!profile) {
    return (
      <div className="wrap" style={{ padding: "96px 28px", minHeight: "100vh" }}>
        <p style={{ color: "#a8a398" }}>
          {error ? `網站內容暫時無法讀取：${error}` : "網站內容尚未建立，請先到後台（/admin）填寫。"}
        </p>
      </div>
    );
  }

  const heroUrls = heroImages.length > 0 ? heroImages.map((h) => h.url) : profile.hero_image_url ? [profile.hero_image_url] : [];
  const dated = milestones.filter((m) => m.year.trim() !== "");
  const undated = milestones.filter((m) => m.year.trim() === "");

  return (
    <div className="wrap">
      <figure className="hero" id="top">
        <HeroSlider
          urls={heroUrls}
          alt={profile.name}
          interval={profile.hero_interval || 5}
        />
        <div className="fade" />
        <div className="txt">
          <div className="en">{profile.eyebrow_en}</div>
          <div className="zh">{profile.eyebrow_zh}</div>
          <h1>
            {profile.name}
            <small>{profile.name_suffix}</small>
          </h1>
          <p>{profile.tagline}</p>
        </div>
      </figure>

      <section className="intro">
        <p>{profile.intro}</p>
        <div className="stats">
          {stats.map((s) => (
            <div className="stat" key={s.id}>
              <div className="n">
                {s.value}
                {s.suffix && <span>{s.suffix}</span>}
              </div>
              <div className="l">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="sec on-light">
        <Label en="ABOUT" zh="關於博士" />
        <h2 className="h2">帶領企業，先從帶領「人」開始</h2>
        <div className="bio">
          <div className="nm">{profile.bio_name}</div>
          <div className="tt">{profile.bio_titles}</div>
          <div className="tx">{profile.bio}</div>
        </div>

        {dated.length > 0 && (
          <>
            <div style={{ marginTop: 64 }}>
              <Label en="MILESTONES" zh="重要成果｜發展歷程" />
            </div>
            <div className="tl">
              {groupByYear(dated).map((g) => (
                <div className="tl-item" key={g.items[0].id}>
                  <span className="dot" />
                  <div className="y">{g.year}</div>
                  {g.items.map((m, i) => (
                    <div key={m.id}>
                      <div className={i > 0 ? "t more" : "t"}>{m.title}</div>
                      {m.description && <div className="d">{m.description}</div>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}

        {undated.length > 0 && (
          <>
            <div className="other-h">
              OTHER<span>其他重要成果</span>
            </div>
            <div className="other">
              {undated.map((m) => (
                <div key={m.id}>
                  <div className="t">{m.title}</div>
                  {m.description && <div className="d">{m.description}</div>}
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {values.length > 0 && (
        <section className="sec on-dark" style={{ background: "var(--dk2)", paddingBottom: 64 }}>
          <Label en="VALUE" zh="給企業家的三個價值" />
          <div className="values">
            {values.map((v, i) => (
              <div className="val" key={v.id}>
                <div className="n">{String(i + 1).padStart(2, "0")}</div>
                <div>
                  <div className="t">{v.title}</div>
                  <div className="d">{v.description}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {courses.length > 0 && (
        <section id="courses" className="sec on-light">
          <Label en="COURSES" zh="課程項目" />
          <div className="hint">點選展開</div>
          <Courses items={courses} />
        </section>
      )}

      {partners.length > 0 && (
        <section id="partners" className="sec on-light" style={{ paddingTop: 40, paddingBottom: 80 }}>
          <Label en="PARTNERS" zh="合作機構" />
          <div className="plist">
            {partners.map((p) => (
              <div key={p.id}>{p.name}</div>
            ))}
          </div>
        </section>
      )}

      <section id="share" className="on-dark" style={{ padding: "80px 28px 56px" }}>
        <Label en="STORIES" zh="企業分享" />
        <h2 className="h2">{profile.share_title}</h2>
        <p style={{ margin: "14px 0 0", fontSize: 15, color: "var(--mut-d)" }}>{profile.share_desc}</p>
        <div className="stories">
          {stories.slice(0, 3).map((s) => (
            <StoryCard key={s.id} s={s} />
          ))}
          <div className="card invite">
            <div className="head">
              <div className="logo ph">LOGO</div>
              <div>
                <div className="co">您的公司名稱</div>
                <div className="meta">產業　·　公司規模</div>
              </div>
            </div>
            <div className="q" style={{ color: "var(--mut-d)" }}>
              您的學習心得會顯示在這裡，讓更多企業家看見博士帶來的改變。
            </div>
            <div className="who">負責人姓名　·　職稱</div>
          </div>
        </div>
        <a className="btn" href="/stories" style={{ marginTop: 28 }}>
          查看全部學員分享
        </a>
        <a className="btn ghost" href="/share" style={{ marginTop: 12 }}>
          分享我的企業與學習心得
        </a>
        <div className="note">經審核後刊登。送出即表示同意公開顯示您填寫的內容。</div>
      </section>

      <footer className="foot on-dark">{profile.footer}</footer>

      <nav className="nav" aria-label="快速導覽">
        <a href="#top" className="home" aria-label="回到首頁">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 11.5 12 4l9 7.5" />
            <path d="M5.5 10v9.5h4.5v-5.5h4v5.5h4.5V10" />
          </svg>
        </a>
        <a href="#about">關於</a>
        <a href="#courses">課程</a>
        <a href="#partners">合作</a>
        <a href="/stories">分享</a>
      </nav>
    </div>
  );
}
