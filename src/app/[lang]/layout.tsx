import { notFound } from "next/navigation";
import { HTML_LANG, LANGS, isLang } from "@/lib/i18n";
import { getUI } from "@/lib/i18n-server";
import InstallPrompt from "../InstallPrompt";
import Feedback from "../Feedback";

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
      <Feedback lang={lang} t={{ fbOpen: t.fbOpen, fbTitle: t.fbTitle, fbDesc: t.fbDesc, fbKind: t.fbKind, fbSuggest: t.fbSuggest, fbBug: t.fbBug, fbMsg: t.fbMsg, fbMsgPh: t.fbMsgPh, fbName: t.fbName, fbEmail: t.fbEmail, fbSend: t.fbSend, fbCancel: t.fbCancel, fbOk: t.fbOk, fbOkBody: t.fbOkBody, fbClose: t.fbClose, fbErr: t.fbErr, fbEmpty: t.fbEmpty }} />
      <InstallPrompt t={{ installTitle: t.installTitle, installBody: t.installBody, installBtn: t.installBtn, installLater: t.installLater, installIos: t.installIos, installShort: t.installShort, installQuick: t.installQuick }} />
    </div>
  );
}
