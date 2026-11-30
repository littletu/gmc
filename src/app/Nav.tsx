import { prefix, type Lang, type UIStrings } from "@/lib/i18n";

export default function Nav({ lang, t, onHome = false, active }: { lang: Lang; t: UIStrings; onHome?: boolean; active?: "share" }) {
  const base = onHome ? "" : prefix(lang) || "/";
  return (
    <nav className={"nav" + (lang === "en" ? " en" : "")} aria-label={t.navAria}>
      <a href={`${base}#top`} className="home" aria-label={t.homeAria}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 11.5 12 4l9 7.5" />
          <path d="M5.5 10v9.5h4.5v-5.5h4v5.5h4.5V10" />
        </svg>
      </a>
      <a href={`${base}#about`}>{t.navAbout}</a>
      <a href={`${base}#courses`}>{t.navCourses}</a>
      <a href={`${base}#partners`}>{t.navPartners}</a>
      <a href={`${prefix(lang)}/stories`} className={active === "share" ? "cur" : undefined}>{t.navShare}</a>
    </nav>
  );
}
