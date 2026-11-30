import { NextResponse, type NextRequest } from "next/server";

// 第一次造訪時，依手機／瀏覽器的語言自動跳轉；手動切換過語言後（cookie: lang）以選擇為準
const TARGET: Record<string, string> = { "zh-cn": "/zh-cn", en: "/en" };

function detect(header: string | null): "zh-tw" | "zh-cn" | "en" {
  if (!header) return "zh-tw";
  // 依優先順序（q 值）找第一個我們看得懂的語言
  const langs = header
    .split(",")
    .map((p) => {
      const [tag, ...params] = p.trim().split(";");
      const q = params.find((x) => x.trim().startsWith("q="));
      return { tag: tag.toLowerCase(), q: q ? parseFloat(q.split("=")[1]) || 0 : 1 };
    })
    .filter((x) => x.tag && x.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of langs) {
    if (tag === "zh-tw" || tag === "zh-hk" || tag === "zh-mo" || tag.startsWith("zh-hant")) return "zh-tw";
    if (tag === "zh-cn" || tag === "zh-sg" || tag === "zh-my" || tag.startsWith("zh-hans")) return "zh-cn";
    if (tag === "zh") return "zh-tw";
    if (tag.startsWith("en")) return "en";
    // 其他語言（日文、韓文、馬來文…）先以英文呈現
    return "en";
  }
  return "zh-tw";
}

export function proxy(req: NextRequest) {
  const ua = req.headers.get("user-agent") ?? "";
  if (/bot|crawl|spider|slurp|facebookexternalhit|preview/i.test(ua)) return NextResponse.next();

  const saved = req.cookies.get("lang")?.value;
  const lang = saved === "zh-tw" || saved === "zh-cn" || saved === "en" ? saved : detect(req.headers.get("accept-language"));
  if (lang === "zh-tw") return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = `${TARGET[lang]}${req.nextUrl.pathname === "/" ? "" : req.nextUrl.pathname}`;
  const res = NextResponse.redirect(url, 307);
  res.headers.set("Vary", "Accept-Language, Cookie");
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export const config = { matcher: ["/", "/stories", "/share"] };
