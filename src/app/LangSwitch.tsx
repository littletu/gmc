"use client";
import { track } from "@/lib/track";
import { LANGS, LANG_NAME, pathFor, type Lang } from "@/lib/i18n";

export default function LangSwitch({ lang, path = "" }: { lang: Lang; path?: string }) {
  return (
    <div className="langsw">
      <select
        value={lang}
        aria-label="Language"
        onChange={(e) => {
          const l = e.target.value as Lang;
          track("lang_change", { lang: l });
          // 記住使用者的選擇，之後就不再依手機語言自動跳轉
          document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
          window.location.href = pathFor(l, path);
        }}
      >
        {LANGS.map((l) => (
          <option key={l} value={l}>{LANG_NAME[l]}</option>
        ))}
      </select>
    </div>
  );
}
