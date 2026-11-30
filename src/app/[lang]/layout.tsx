import { notFound } from "next/navigation";
import { HTML_LANG, LANGS, isLang } from "@/lib/i18n";
import { getUI } from "@/lib/i18n-server";
import InstallPrompt from "../InstallPrompt";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}
export const dynamicParams = false;

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getUI(lang);
  return (
    <div lang={HTML_LANG[lang]}>
      {children}
      <InstallPrompt t={{ installTitle: t.installTitle, installBody: t.installBody, installBtn: t.installBtn, installLater: t.installLater, installIos: t.installIos }} />
    </div>
  );
}
