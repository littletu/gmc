import "server-only";
import sanitizeHtml from "sanitize-html";

const looksLikeHtml = (s: string) => /<\/?[a-z][\s\S]*?>/i.test(s);
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * 後台填寫的文字轉成可安全顯示的 HTML：
 * - 純文字：跳脫後把換行轉成 <br>
 * - HTML：只保留安全的標籤與屬性（沒有 script、事件屬性、javascript: 連結），
 *   影片 iframe 只允許 Bunny／YouTube／Vimeo
 */
export function richText(input: string | null | undefined): string {
  const s = (input ?? "").trim();
  if (!s) return "";
  if (!looksLikeHtml(s)) return escapeHtml(s).replace(/\r?\n/g, "<br>");
  return sanitizeHtml(s, {
    allowedTags: [
      "p", "br", "hr", "strong", "b", "em", "i", "u", "s", "small", "sub", "sup", "mark",
      "ul", "ol", "li", "h3", "h4", "h5", "blockquote", "span", "div",
      "a", "img", "iframe", "table", "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "width", "height", "loading"],
      iframe: ["src", "title", "allow", "allowfullscreen", "loading"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    allowedIframeHostnames: ["iframe.mediadelivery.net", "www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
    transformTags: {
      a: (tag, attribs) => {
        const out: Record<string, string> = { ...attribs };
        if (out.href && /^https?:/i.test(out.href)) {
          out.target = "_blank";
          out.rel = "noopener noreferrer";
        } else {
          delete out.target;
        }
        return { tagName: tag, attribs: out };
      },
      img: (tag, attribs) => ({ tagName: tag, attribs: { ...attribs, loading: "lazy" } }),
    },
  });
}

/**
 * 學員分享的心得：內容可能來自公開表單，用更嚴格的白名單（不含圖片、影片、表格）。
 */
export function richStory(input: string | null | undefined): string {
  const s = (input ?? "").trim();
  if (!s) return "";
  if (!looksLikeHtml(s)) return escapeHtml(s).replace(/\r?\n/g, "<br>");
  return sanitizeHtml(s, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "mark", "small", "ul", "ol", "li", "blockquote", "span", "a"],
    allowedAttributes: { a: ["href", "title", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      a: (tag, attribs) => {
        const out: Record<string, string> = { ...attribs };
        if (out.href && /^https?:/i.test(out.href)) {
          out.target = "_blank";
          out.rel = "noopener noreferrer nofollow ugc";
        } else {
          delete out.target;
        }
        return { tagName: tag, attribs: out };
      },
    },
  });
}
