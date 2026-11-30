import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Courses from "../Courses";
import StoryCard from "../StoryCard";
import HeroSlider from "../HeroSlider";
import Nav from "../Nav";
import LangSwitch from "../LangSwitch";
import { loadSite } from "@/lib/data";
import { getUI, localizeSite } from "@/lib/i18n-server";
import { HTML_LANG, isLang, pathFor, prefix, type Lang } from "@/lib/i18n";
import { richText } from "@/lib/rich";
import { safeVideoUrl, type Milestone } from "@/lib/types";

export const revalidate = 60; // 後台更新後最多 60 秒內反映在網站上

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getUI(lang);
  return {
    title: t.metaTitle,
    description: t.metaDesc,
    alternates: {
      canonical: pathFor(lang, ""),
      languages: { "zh-Hant": "/", "zh-Hans": "/zh-cn", en: "/en", "x-default": "/" },
    },
  };
}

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

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const t = getUI(lang);
  const site = localizeSite(await loadSite(), lang);
  const { profile, stats, milestones, values, courses, partners, stories, heroImages, error } = site;

  if (!profile) {
    return (
      <div className="wrap" style={{ padding: "96px 28px", minHeight: "100vh" }}>
        <p style={{ color: "#a8a398" }}>{error ? `${t.noContentLoginHint}${error}` : t.noContent}</p>
      </div>
    );
  }

  const heroUrls = heroImages.length > 0 ? heroImages.map((h) => h.url) : profile.hero_image_url ? [profile.hero_image_url] : [];
  const videoUrl = safeVideoUrl(profile.video_url);
  const dated = milestones.filter((m) => m.year.trim() !== "");
  const undated = milestones.filter((m) => m.year.trim() === "");
  const shareBase = prefix(lang);

  return (
    <div className="wrap">
      <figure className="hero" id="top">
        <HeroSlider urls={heroUrls} alt={profile.name} interval={profile.hero_interval || 5} />
        <div className="fade" />
        <LangSwitch lang={lang} />
        <div className="txt">
          <div className="en">{profile.eyebrow_en}</div>
          <div className="zh">{profile.eyebrow_zh}</div>
          <h1>
            {profile.name}
            {profile.name_suffix && <small>{profile.name_suffix}</small>}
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

      {videoUrl && (
        <section id="video" className="vid on-dark">
          <div className="frame">
            <iframe
              src={videoUrl}
              title={`${profile.name}${profile.name_suffix} ${t.videoTitle}`}
              loading="lazy"
              allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        </section>
      )}

      <section id="about" className="sec on-light">
        <Label en={t.aboutEn} zh={t.aboutZh} />
        <h2 className="h2">{t.aboutH2}</h2>
        <div className="bio">
          <div className="nm">{profile.bio_name}</div>
          <div className="tt">{profile.bio_titles}</div>
          <div className="tx">{profile.bio}</div>
        </div>

        {dated.length > 0 && (
          <>
            <div style={{ marginTop: 64 }}>
              <Label en={t.milestonesEn} zh={t.milestonesZh} />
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
              {t.otherEn}<span>{t.otherZh}</span>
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
          <Label en={t.valueEn} zh={t.valueZh} />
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
          <Label en={t.coursesEn} zh={t.coursesZh} />
          <div className="hint">{t.coursesHint}</div>
          <Courses items={courses.map((c) => ({ id: c.id, title: c.title, html: richText(c.description) }))} />
        </section>
      )}

      {partners.length > 0 && (
        <section id="partners" className="sec on-light" style={{ paddingTop: 40, paddingBottom: 80 }}>
          <Label en={t.partnersEn} zh={t.partnersZh} />
          <div className="plist">
            {partners.map((p) => (
              <div key={p.id}>{p.name}</div>
            ))}
          </div>
        </section>
      )}

      <section id="share" className="on-dark" style={{ padding: "80px 28px 56px" }}>
        <Label en={t.storiesEn} zh={t.storiesZh} />
        <h2 className="h2">{profile.share_title}</h2>
        <p style={{ margin: "14px 0 0", fontSize: 15, color: "var(--mut-d)" }}>{profile.share_desc}</p>
        <div className="stories">
          {stories.filter((s) => s.show_home).map((s) => (
            <StoryCard key={s.id} s={s} />
          ))}
          <div className="card invite">
            <div className="head">
              <div className="logo ph">LOGO</div>
              <div>
                <div className="co">{t.inviteCompany}</div>
                <div className="meta">{t.inviteMeta}</div>
              </div>
            </div>
            <div className="q" style={{ color: "var(--mut-d)" }}>{t.inviteQuote}</div>
            <div className="who">{t.inviteWho}</div>
          </div>
        </div>
        <a className="btn" data-track="view_all_stories" href={`${shareBase}/stories`} style={{ marginTop: 28 }}>{t.viewAll}</a>
        <a className="btn ghost" data-track="share_click" href={`${shareBase}/share`} style={{ marginTop: 12 }}>{t.shareBtn}</a>
        <div className="note">{t.reviewNote}</div>
      </section>

      <footer className="foot on-dark">{profile.footer}</footer>

      <Nav lang={lang} t={t} onHome />
    </div>
  );
}
