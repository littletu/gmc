import ShareForm from "./ShareForm";

export const metadata = { title: "分享我的企業與學習心得｜吳銘峰博士" };

export default function SharePage() {
  return (
    <div className="wrap on-light page-light" style={{ minHeight: "100vh", padding: "56px 28px 72px" }}>
      <a href="/#share" style={{ fontSize: 13, letterSpacing: "0.2em", color: "var(--mut-d)" }}>← 返回</a>
      <div style={{ marginTop: 28 }}>
        <div className="label">
          <span className="en">STORIES</span>
          <span className="bar" />
          <span className="zh">企業分享</span>
        </div>
        <h1 className="h2">分享您的企業與學習心得</h1>
        <p style={{ margin: "14px 0 0", fontSize: 15, color: "var(--mut-d)" }}>
          填寫後會先交由我們審核，通過才會刊登在網站上。
        </p>
      </div>
      <ShareForm />
    </div>
  );
}
