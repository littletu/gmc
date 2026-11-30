export default function Nav({ base = "", active }: { base?: string; active?: "share" }) {
  return (
    <nav className="nav" aria-label="快速導覽">
      <a href={`${base}#top`} className="home" aria-label="回到首頁">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 11.5 12 4l9 7.5" />
          <path d="M5.5 10v9.5h4.5v-5.5h4v5.5h4.5V10" />
        </svg>
      </a>
      <a href={`${base}#about`}>關於</a>
      <a href={`${base}#courses`}>課程</a>
      <a href={`${base}#partners`}>合作</a>
      <a href="/stories" className={active === "share" ? "cur" : undefined}>分享</a>
    </nav>
  );
}
