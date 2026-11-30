import { LANGS, LANG_LABEL, LANG_NAME, HTML_LANG, pathFor, type Lang } from "@/lib/i18n";

export default function LangSwitch({ lang, path = "" }: { lang: Lang; path?: string }) {
  return (
    <div className="langsw">
      {LANGS.map((l) => (
        <a
          key={l}
          href={pathFor(l, path)}
          hrefLang={HTML_LANG[l]}
          lang={HTML_LANG[l]}
          aria-label={LANG_NAME[l]}
          aria-current={l === lang ? "true" : undefined}
          className={l === lang ? "on" : undefined}
        >
          {LANG_LABEL[l]}
        </a>
      ))}
    </div>
  );
}
