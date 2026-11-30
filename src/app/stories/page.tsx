import Nav from "../Nav";
import StoriesBrowser from "./StoriesBrowser";
import { loadPublishedStories } from "@/lib/data";

export const revalidate = 60;
export const metadata = { title: "學員分享｜吳銘峰博士" };

export default async function StoriesPage() {
  const { stories, error } = await loadPublishedStories();
  return (
    <div className="wrap on-light page-light" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "56px 28px 72px", flex: 1 }}>
      <a href="/" style={{ fontSize: 13, letterSpacing: "0.2em", color: "var(--mut-d)" }}>← 返回首頁</a>
      <div style={{ marginTop: 28 }}>
        <div className="label">
          <span className="en">STORIES</span>
          <span className="bar" />
          <span className="zh">學員分享</span>
        </div>
        <h1 className="h2">企業家的學習見證</h1>
        <p style={{ margin: "14px 0 0", fontSize: 15, color: "var(--mut-d)" }}>
          依地區、產業與企業人數，找到和您最相近的分享。
        </p>
      </div>
      {error && <p style={{ marginTop: 24, color: "var(--mut-d)" }}>內容暫時無法載入，請稍後再試。</p>}
      <StoriesBrowser stories={stories} />
      <a className="btn" href="/share" style={{ marginTop: 36 }}>分享我的企業與學習心得</a>
      <div className="note">經審核後刊登。送出即表示同意公開顯示您填寫的內容。</div>
      </div>
      <Nav base="/" active="share" />
    </div>
  );
}
