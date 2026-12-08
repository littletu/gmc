"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getBrowserClient, hasSupabase } from "@/lib/supabase";
import { SIZES, REGIONS, INDUSTRIES, safeVideoUrl, type I18n } from "@/lib/types";
import { LANGS, LANG_NAME, type Lang } from "@/lib/i18n";

type Row = Record<string, string | number | boolean | null>;
type Field = { key: string; label: string; type?: "text" | "textarea" | "number"; half?: boolean };

const TABS = [
  { id: "profile", label: "博士簡介" },
  { id: "hero", label: "首頁照片" },
  { id: "video", label: "首頁影片" },
  { id: "stats", label: "數據" },
  { id: "milestones", label: "成果時間軸" },
  { id: "values", label: "三個價值" },
  { id: "courses", label: "課程" },
  { id: "partners", label: "合作機構" },
  { id: "story_tags", label: "改變面向" },
  { id: "stories", label: "學員分享" },
  { id: "feedback", label: "意見回饋" },
  { id: "admins", label: "管理員" },
] as const;
type TabId = (typeof TABS)[number]["id"];


/* ---------- 確認視窗 ---------- */
type AskFn = (message: string, opts?: { danger?: boolean; ok?: string }) => Promise<boolean>;
const AskCtx = createContext<AskFn>(async () => true);
const useAsk = () => useContext(AskCtx);

type Notify = (msg: string, err?: boolean) => void;

async function uploadAsset(db: SupabaseClient, file: File, folder: string): Promise<string> {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const up = await db.storage.from("assets").upload(path, file, { contentType: file.type });
  if (up.error) throw up.error;
  return db.storage.from("assets").getPublicUrl(path).data.publicUrl;
}

/* ---------- 登入 ---------- */
function Login({ db, onDone, notify }: { db: SupabaseClient; onDone: () => void; notify: Notify }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [signup, setSignup] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    if (signup) {
      const { data, error } = await db.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      setBusy(false);
      if (error) return notify("註冊失敗：" + error.message, true);
      if (data.session) return onDone();
      notify("已寄出驗證信，請到信箱點連結後再回來登入");
      setSignup(false);
      return;
    }
    const { error } = await db.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) notify("登入失敗：" + error.message, true);
    else onDone();
  }
  return (
    <form className="login" onSubmit={submit}>
      <h1>{signup ? "建立管理員帳號" : "後台登入"}</h1>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
      <input type="password" placeholder="密碼" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
      <button className="b" disabled={busy}>{busy ? "處理中…" : signup ? "建立帳號" : "登入"}</button>
      <button type="button" className="b ghost" onClick={() => setSignup(!signup)}>
        {signup ? "已有帳號？回登入" : "新管理員？第一次使用請按這裡"}
      </button>
      {signup && <p style={{ margin: 0, fontSize: 13, color: "var(--mut-d)" }}>Email 必須先由現有管理員加入名單，才有後台權限。密碼至少 6 個字元。</p>}
    </form>
  );
}

/* ---------- 博士簡介（單筆） ---------- */
const PROFILE_FIELDS: Field[] = [
  { key: "name", label: "姓名（首頁大字）", half: true },
  { key: "name_suffix", label: "稱謂", half: true },
  { key: "eyebrow_en", label: "首頁小標（英文）", half: true },
  { key: "eyebrow_zh", label: "首頁小標（中文）", half: true },
  { key: "tagline", label: "首頁主標語（可換行）", type: "textarea" },
  { key: "intro", label: "首頁簡介", type: "textarea" },
  { key: "bio_name", label: "簡介卡：姓名" },
  { key: "bio_titles", label: "簡介卡：職稱（一行一個）", type: "textarea" },
  { key: "bio", label: "簡介卡：經歷與理念", type: "textarea" },
  { key: "share_title", label: "企業分享：標題" },
  { key: "share_desc", label: "企業分享：說明", type: "textarea" },
  { key: "footer", label: "頁尾文字" },
];

function ProfileEditor({ db, notify }: { db: SupabaseClient; notify: Notify }) {
  const ask = useAsk();
  const [row, setRow] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    db.from("profile").select("*").eq("id", 1).maybeSingle().then(({ data, error }) => {
      if (error) notify(error.message, true);
      setRow((data as Row) ?? { id: 1 });
    });
  }, [db, notify]);
  if (!row) return <p>載入中…</p>;
  const set = (k: string, v: string) => setRow({ ...row, [k]: v });
  async function save() {
    if (!(await ask("確定要儲存博士簡介的修改嗎？"))) return;
    setBusy(true);
    const { error } = await db.from("profile").upsert({ ...row, id: 1 });
    setBusy(false);
    notify(error ? error.message : "已儲存（網站約 1 分鐘內更新）", !!error);
  }
  return (
    <div className="row">
      <div className="grid2">
        {PROFILE_FIELDS.filter((f) => f.half).map((f) => (
          <div className="f" key={f.key}>
            <label>{f.label}</label>
            <input type="text" value={String(row[f.key] ?? "")} onChange={(e) => set(f.key, e.target.value)} />
          </div>
        ))}
      </div>
      {PROFILE_FIELDS.filter((f) => !f.half).map((f) => (
        <div className="f" key={f.key}>
          <label>{f.label}</label>
          {f.type === "textarea" ? (
            <textarea value={String(row[f.key] ?? "")} onChange={(e) => set(f.key, e.target.value)} />
          ) : (
            <input type="text" value={String(row[f.key] ?? "")} onChange={(e) => set(f.key, e.target.value)} />
          )}
        </div>
      ))}
      <div className="actions"><button className="b" onClick={save} disabled={busy}>{busy ? "儲存中…" : "儲存"}</button></div>
    </div>
  );
}


/* ---------- 首頁輪播照片 ---------- */
function HeroEditor({ db, notify }: { db: SupabaseClient; notify: Notify }) {
  const ask = useAsk();
  const [imgs, setImgs] = useState<Row[] | null>(null);
  const [secs, setSecs] = useState(5);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const { data, error } = await db.from("hero_images").select("*").order("sort").order("id");
    if (error) notify(error.message + "（若提示找不到資料表，請先執行 migration-hero-images.sql）", true);
    setImgs((data as Row[]) ?? []);
    const p = await db.from("profile").select("hero_interval").eq("id", 1).maybeSingle();
    if (p.data?.hero_interval) setSecs(Number(p.data.hero_interval));
  }, [db, notify]);
  useEffect(() => { load(); }, [load]);
  if (!imgs) return <p>載入中…</p>;

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    try {
      let next = imgs!.reduce((m, r) => Math.max(m, Number(r.sort)), 0);
      for (const f of files) {
        if (f.size > 5 * 1024 * 1024) { notify(f.name + " 超過 5MB，已略過", true); continue; }
        const url = await uploadAsset(db, f, "hero");
        const { error } = await db.from("hero_images").insert({ url, sort: ++next });
        if (error) throw error;
      }
      notify("照片已加入（網站約 1 分鐘內更新）");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "上傳失敗", true);
    }
    setBusy(false);
  }
  async function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= imgs!.length) return;
    const a = imgs![i], b = imgs![j];
    const r1 = await db.from("hero_images").update({ sort: b.sort }).eq("id", a.id as number);
    const r2 = await db.from("hero_images").update({ sort: a.sort }).eq("id", b.id as number);
    if (r1.error || r2.error) return notify((r1.error || r2.error)!.message, true);
    // 排序值相同時重新編號
    const order = imgs!.map((r) => r.id as number);
    [order[i], order[j]] = [order[j], order[i]];
    await Promise.all(order.map((id, k) => db.from("hero_images").update({ sort: k + 1 }).eq("id", id)));
    load();
  }
  async function remove(id: number) {
    if (!(await ask("確定要刪除這張照片嗎？", { danger: true, ok: "刪除" }))) return;
    const { error } = await db.from("hero_images").delete().eq("id", id);
    if (error) return notify(error.message, true);
    load();
  }
  async function saveSecs() {
    if (!(await ask("確定要儲存切換秒數嗎？"))) return;
    const v = Math.min(30, Math.max(2, Math.round(secs)));
    setSecs(v);
    const { error } = await db.from("profile").update({ hero_interval: v }).eq("id", 1);
    notify(error ? error.message : "已儲存切換秒數", !!error);
  }
  return (
    <div>
      <div className="row">
        <div className="f">
          <label>新增照片（可一次選多張，JPG / PNG / WebP，每張 5MB 內）</label>
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={upload} disabled={busy} />
          {busy && <div style={{ fontSize: 13, color: "var(--mut-d)" }}>上傳中…</div>}
        </div>
        <div className="f" style={{ maxWidth: 220 }}>
          <label>每隔幾秒換一張（2–30）</label>
          <input type="number" min={2} max={30} value={secs} onChange={(e) => setSecs(Number(e.target.value))} />
        </div>
        <div className="actions"><button className="b" onClick={saveSecs}>儲存秒數</button></div>
        <p style={{ margin: 0, fontSize: 13, color: "var(--mut-d)" }}>
          只有一張時不會輪播。建議使用直式、人物在畫面右側的照片，手機上效果最好。
        </p>
      </div>
      {imgs.map((r, i) => (
        <div className="row" key={String(r.id)} style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <div className="thumb" style={{ width: 72, height: 96 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={String(r.url)} alt="" style={{ objectFit: "cover", width: "100%", height: "100%" }} />
          </div>
          <div style={{ flex: 1, fontSize: 14 }}>第 {i + 1} 張</div>
          <div className="actions">
            <button className="b ghost" onClick={() => move(i, -1)} disabled={i === 0}>上移</button>
            <button className="b ghost" onClick={() => move(i, 1)} disabled={i === imgs.length - 1}>下移</button>
            <button className="b danger" onClick={() => remove(r.id as number)}>刪除</button>
          </div>
        </div>
      ))}
      {imgs.length === 0 && <p style={{ color: "var(--mut-d)" }}>目前沒有照片。</p>}
    </div>
  );
}


/* ---------- 管理員名單 ---------- */
function AdminsEditor({ db, me, notify }: { db: SupabaseClient; me: string; notify: Notify }) {
  const ask = useAsk();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [email, setEmail] = useState("");
  const load = useCallback(async () => {
    const { data, error } = await db.from("admins").select("email").order("email");
    if (error) notify(error.message + "（請先執行 migration-admins.sql）", true);
    setRows((data as Row[]) ?? []);
  }, [db, notify]);
  useEffect(() => { load(); }, [load]);
  if (!rows) return <p>載入中…</p>;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return notify("請輸入正確的 Email", true);
    const { error } = await db.from("admins").insert({ email: v });
    if (error) return notify(error.code === "23505" ? "這個 Email 已經是管理員" : error.message, true);
    setEmail("");
    notify("已加入。請對方到後台登入頁按「新管理員？第一次使用請按這裡」建立帳號");
    load();
  }
  async function remove(addr: string) {
    if (addr.toLowerCase() === me.toLowerCase()) return notify("不能移除自己", true);
    if (rows!.length <= 1) return notify("至少要保留一位管理員", true);
    if (!(await ask("確定移除 " + addr + " 的管理權限嗎？", { danger: true, ok: "移除" }))) return;
    const { error } = await db.from("admins").delete().eq("email", addr);
    if (error) return notify(error.message, true);
    notify("已移除");
    load();
  }
  return (
    <div>
      <form className="row" onSubmit={add}>
        <div className="f">
          <label>新增管理員 Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
        </div>
        <div className="actions"><button className="b">加入名單</button></div>
        <p style={{ margin: 0, fontSize: 13, color: "var(--mut-d)" }}>
          加入後，對方要在後台登入頁按「新管理員？第一次使用請按這裡」，用這個 Email 設定密碼並完成信箱驗證，之後就能登入。
          若要立刻啟用，也可以在 Supabase 的 Authentication → Users 手動建立帳號。
        </p>
      </form>
      {rows.map((r) => (
        <div className="row" key={String(r.email)} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <div style={{ flex: 1, fontSize: 15, wordBreak: "break-all" }}>
            {String(r.email)}
            {String(r.email).toLowerCase() === me.toLowerCase() && <span className="badge" style={{ marginLeft: 8 }}>你</span>}
          </div>
          <button className="b danger" onClick={() => remove(String(r.email))}>移除</button>
        </div>
      ))}
    </div>
  );
}


/* ---------- 意見回饋 ---------- */
function FeedbackEditor({ db, notify }: { db: SupabaseClient; notify: Notify }) {
  const ask = useAsk();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [filter, setFilter] = useState<"new" | "done" | "all">("new");
  const load = useCallback(async () => {
    const { data, error } = await db.from("feedback").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) notify(error.message + "（請先執行 migration-feedback.sql）", true);
    setRows((data as Row[]) ?? []);
  }, [db, notify]);
  useEffect(() => { load(); }, [load]);
  if (!rows) return <p>載入中…</p>;
  const shown = rows.filter((r) => filter === "all" || r.status === filter);
  const newCount = rows.filter((r) => r.status === "new").length;

  async function setStatus(id: number, status: "new" | "done") {
    const { data, error } = await db.from("feedback").update({ status }).eq("id", id).select("id");
    if (error) return notify(error.message, true);
    if (!data || data.length === 0) return notify("沒有更新到任何資料，請確認管理員權限", true);
    notify(status === "done" ? "已標示為處理完成" : "已標示為未處理");
    load();
  }
  async function remove(id: number) {
    if (!(await ask("確定要刪除這則意見嗎？", { danger: true, ok: "刪除" }))) return;
    const { data, error } = await db.from("feedback").delete().eq("id", id).select("id");
    if (error) return notify(error.message, true);
    if (!data || data.length === 0) return notify("沒有刪除到任何資料，請確認管理員權限", true);
    notify("已刪除");
    load();
  }
  return (
    <div>
      <div className="tabs" style={{ marginBottom: 12 }}>
        {([["new", `未處理（${newCount}）`], ["done", "已處理"], ["all", "全部"]] as const).map(([k, l]) => (
          <button key={k} className={"tab" + (filter === k ? " on" : "")} onClick={() => setFilter(k)}>{l}</button>
        ))}
      </div>
      {shown.length === 0 && <p style={{ color: "var(--mut-d)" }}>目前沒有資料。</p>}
      {shown.map((r) => {
        const id = Number(r.id);
        return (
          <div className="row" key={id}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", fontSize: 13, color: "var(--mut-d)" }}>
              <span className="badge">{r.kind === "bug" ? "回報問題" : "建議"}</span>
              {r.status === "done" && <span className="badge">已處理</span>}
              <span>{new Date(String(r.created_at)).toLocaleString("zh-TW", { hour12: false })}</span>
            </div>
            <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 16, lineHeight: 1.7 }}>{String(r.message ?? "")}</div>
            <div style={{ fontSize: 13, color: "var(--mut-d)", lineHeight: 1.7, wordBreak: "break-all" }}>
              {r.name ? <div>姓名：{String(r.name)}</div> : null}
              {r.email ? <div>Email：<a href={`mailto:${String(r.email)}`}>{String(r.email)}</a></div> : null}
              <div>頁面：{String(r.page || "-")}　語言：{String(r.lang || "-")}　螢幕：{String(r.viewport || "-")}</div>
              <div>裝置：{String(r.user_agent || "-")}</div>
            </div>
            <div className="actions">
              {r.status === "new" ? <button className="b" onClick={() => setStatus(id, "done")}>標示為已處理</button> : <button className="b ghost" onClick={() => setStatus(id, "new")}>改回未處理</button>}
              <button className="b danger" onClick={() => remove(id)}>刪除</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}


/* ---------- 首頁影片 ---------- */
function VideoEditor({ db, notify }: { db: SupabaseClient; notify: Notify }) {
  const ask = useAsk();
  const [saved, setSaved] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    db.from("profile").select("video_url").eq("id", 1).maybeSingle().then(({ data, error }) => {
      if (error) notify(error.message + "（若提示找不到欄位，請先執行 migration-video.sql）", true);
      const v = String(data?.video_url ?? "");
      setSaved(v);
      setUrl(v);
    });
  }, [db, notify]);
  if (saved === null) return <p>載入中…</p>;

  const preview = safeVideoUrl(url);
  async function save(next: string) {
    const v = next.trim();
    if (v && !safeVideoUrl(v)) return notify("只支援 Bunny、YouTube、Vimeo 的嵌入網址（https 開頭）", true);
    const ok = v ? await ask("確定要儲存這支影片嗎？") : await ask("確定要移除首頁影片嗎？", { danger: true, ok: "移除" });
    if (!ok) return;
    setBusy(true);
    const { data, error } = await db.from("profile").update({ video_url: v }).eq("id", 1).select("id");
    setBusy(false);
    if (error) return notify("儲存失敗：" + error.message, true);
    if (!data || data.length === 0) return notify("儲存失敗：沒有權限，請重新登入再試", true);
    setSaved(v);
    setUrl(v);
    notify(v ? "影片已儲存（網站約 1 分鐘內更新）" : "已移除影片");
  }
  return (
    <div className="row">
      <div className="f">
        <label>影片嵌入網址（留空則首頁不顯示影片）</label>
        <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://iframe.mediadelivery.net/embed/..." />
        <div style={{ fontSize: 13, color: "var(--mut-d)", marginTop: 6 }}>
          支援 Bunny Stream、YouTube（/embed/ 網址）、Vimeo（player.vimeo.com）。
        </div>
      </div>
      {url.trim() && !preview && <div style={{ color: "#e8a79b", fontSize: 14 }}>這個網址不能使用，請確認是 https 開頭的嵌入網址。</div>}
      {preview && (
        <div>
          <div style={{ fontSize: 12, color: "var(--mut-d)", marginBottom: 6 }}>預覽</div>
          <div style={{ position: "relative", aspectRatio: "16 / 9", background: "#000" }}>
            <iframe
              key={preview}
              src={preview}
              title="影片預覽"
              loading="lazy"
              allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
            />
          </div>
        </div>
      )}
      <div className="actions">
        <button className="b" onClick={() => save(url)} disabled={busy || url.trim() === saved}>{busy ? "儲存中…" : "儲存"}</button>
        <button className="b danger" onClick={() => save("")} disabled={busy || !saved}>移除影片</button>
      </div>
    </div>
  );
}


/* 課程說明的 HTML 預覽：放在沒有執行權限的 iframe 裡，貼上的程式碼不會執行 */
function HtmlPreview({ html }: { html: string }) {
  if (!html.trim()) return null;
  const doc = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:12px;font:15px/1.8 system-ui,"Noto Sans TC",sans-serif;color:#5f5b52;background:#f4f1ea}p{margin:0 0 .8em}img{max-width:100%;height:auto}iframe{width:100%;aspect-ratio:16/9;border:0}a{color:#7a5c22}ul,ol{padding-left:1.3em;margin:0 0 .8em}</style>${/<\/?[a-z][\s\S]*?>/i.test(html) ? html : html.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>")}`;
  return (
    <div>
      <div style={{ fontSize: 12, color: "var(--mut-d)", margin: "8px 0 4px" }}>前台顯示預覽（不安全的內容在前台會被自動移除）</div>
      <iframe title="預覽" sandbox="" srcDoc={doc} style={{ width: "100%", height: 180, border: "1px solid var(--hd)", background: "#f4f1ea" }} />
    </div>
  );
}

/* ---------- 一般清單（數據、成果、價值、課程、合作） ---------- */
const LISTS: Record<string, { table: string; fields: Field[]; blank: Row; hint?: string }> = {
  stats: {
    table: "stats",
    fields: [
      { key: "value", label: "數字", half: true },
      { key: "suffix", label: "後綴（例如 萬+、+）", half: true },
      { key: "label", label: "說明文字" },
      { key: "sort", label: "排序（小的在前）", type: "number", half: true },
    ],
    blank: { value: "", suffix: "", label: "", sort: 99 },
  },
  milestones: {
    table: "milestones",
    hint: "「年份」留空的項目會放在「其他重要成果」。同一年份的項目請排序相鄰，網站會自動合併。",
    fields: [
      { key: "year", label: "年份（可留空）", half: true },
      { key: "sort", label: "排序（小的在前）", type: "number", half: true },
      { key: "title", label: "標題" },
      { key: "description", label: "說明", type: "textarea" },
    ],
    blank: { year: "", title: "", description: "", sort: 99 },
  },
  values: {
    table: "values",
    fields: [
      { key: "title", label: "標題" },
      { key: "description", label: "說明", type: "textarea" },
      { key: "sort", label: "排序（小的在前）", type: "number", half: true },
    ],
    blank: { title: "", description: "", sort: 99 },
  },
  courses: {
    table: "courses",
    hint: "課程說明可以直接寫 HTML，例如 <b>粗體</b>、<br>、<ul><li>清單</li></ul>、<a href=\"https://…\">連結</a>、<img src=\"https://…\">，或貼上 YouTube／Vimeo／Bunny 的 <iframe> 影片。純文字會保留換行。儲存後前台會自動過濾不安全的內容。",
    fields: [
      { key: "title", label: "課程名稱" },
      { key: "description", label: "課程說明", type: "textarea" },
      { key: "sort", label: "排序（小的在前）", type: "number", half: true },
    ],
    blank: { title: "", description: "", sort: 99 },
  },
  partners: {
    table: "partners",
    fields: [
      { key: "name", label: "機構名稱" },
      { key: "sort", label: "排序（小的在前）", type: "number", half: true },
    ],
    blank: { name: "", sort: 99 },
  },
  story_tags: {
    table: "story_tags",
    hint: "學員填寫分享時可勾選的「改變的面向」。改名、調整順序都會立刻套用到已勾選的分享，不需要重選。英文和簡體可用上方語言選單另外設定。",
    fields: [
      { key: "name", label: "面向名稱（例如：思維）" },
      { key: "sort", label: "排序（小的在前）", type: "number", half: true },
    ],
    blank: { name: "", sort: 99 },
  },
};

function ListEditor({ db, kind, notify }: { db: SupabaseClient; kind: string; notify: Notify }) {
  const ask = useAsk();
  const cfg = LISTS[kind];
  const [rows, setRows] = useState<Row[] | null>(null);
  const load = useCallback(async () => {
    const { data, error } = await db.from(cfg.table).select("*").order("sort").order("id");
    if (error) notify(error.message, true);
    setRows((data as Row[]) ?? []);
  }, [db, cfg.table, notify]);
  useEffect(() => { setRows(null); load(); }, [load]);

  if (!rows) return <p>載入中…</p>;
  const edit = (i: number, k: string, v: string | number) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  async function save(i: number) {
    if (!(await ask("確定要儲存這一筆的修改嗎？"))) return;
    const r = { ...rows![i] };
    const { id: rid, ...fields } = r;
    const { data, error } = await db.from(cfg.table).update(fields).eq("id", rid as number).select("id");
    if (error) return notify("儲存失敗：" + error.message, true);
    if (!data || data.length === 0) return notify("儲存失敗：沒有權限或資料不存在，請重新登入再試", true);
    notify("已儲存");
  }
  async function remove(i: number) {
    const r = rows![i];
    if (!(await ask("確定要刪除這一筆嗎？", { danger: true, ok: "刪除" }))) return;
    const { error } = await db.from(cfg.table).delete().eq("id", r.id as number);
    if (error) return notify(error.message, true);
    notify("已刪除");
    load();
  }
  async function add() {
    const { error } = await db.from(cfg.table).insert(cfg.blank);
    if (error) return notify(error.message, true);
    load();
  }
  return (
    <div>
      {cfg.hint && <p style={{ color: "var(--mut-d)", fontSize: 14 }}>{cfg.hint}</p>}
      {rows.map((r, i) => (
        <div className="row" key={String(r.id)}>
          <div className="grid2">
            {cfg.fields.filter((f) => f.half).map((f) => (
              <div className="f" key={f.key}>
                <label>{f.label}</label>
                <input
                  type={f.type === "number" ? "number" : "text"}
                  value={String(r[f.key] ?? "")}
                  onChange={(e) => edit(i, f.key, f.type === "number" ? Number(e.target.value) : e.target.value)}
                />
              </div>
            ))}
          </div>
          {cfg.fields.filter((f) => !f.half).map((f) => (
            <div className="f" key={f.key}>
              <label>{f.label}</label>
              {f.type === "textarea" ? (
                <textarea value={String(r[f.key] ?? "")} onChange={(e) => edit(i, f.key, e.target.value)} />
              ) : (
                <input type="text" value={String(r[f.key] ?? "")} onChange={(e) => edit(i, f.key, e.target.value)} />
              )}
              {kind === "courses" && f.key === "description" && <HtmlPreview html={String(r[f.key] ?? "")} />}
            </div>
          ))}
          <div className="actions">
            <button className="b" onClick={() => save(i)}>儲存</button>
            <button className="b danger" onClick={() => remove(i)}>刪除</button>
          </div>
        </div>
      ))}
      <button className="b ghost" onClick={add}>＋ 新增一筆</button>
    </div>
  );
}


/* ---------- 翻譯（簡體中文、English） ---------- */
type TField = { key: string; label: string; area?: boolean };
const TRANS: Record<string, { table: string; single?: boolean; fields: TField[] }> = {
  profile: {
    table: "profile", single: true,
    fields: [
      { key: "name", label: "姓名（首頁大字）" },
      { key: "name_suffix", label: "稱謂" },
      { key: "eyebrow_en", label: "首頁小標（上）" },
      { key: "eyebrow_zh", label: "首頁小標（下）" },
      { key: "tagline", label: "首頁主標語（可換行）", area: true },
      { key: "intro", label: "首頁簡介", area: true },
      { key: "bio_name", label: "簡介卡：姓名" },
      { key: "bio_titles", label: "簡介卡：職稱（一行一個）", area: true },
      { key: "bio", label: "簡介卡：經歷與理念", area: true },
      { key: "share_title", label: "企業分享：標題" },
      { key: "share_desc", label: "企業分享：說明", area: true },
      { key: "footer", label: "頁尾文字" },
    ],
  },
  stats: { table: "stats", fields: [{ key: "value", label: "數字" }, { key: "suffix", label: "後綴" }, { key: "label", label: "說明文字" }] },
  milestones: { table: "milestones", fields: [{ key: "title", label: "標題" }, { key: "description", label: "說明", area: true }] },
  values: { table: "values", fields: [{ key: "title", label: "標題" }, { key: "description", label: "說明", area: true }] },
  courses: { table: "courses", fields: [{ key: "title", label: "課程名稱" }, { key: "description", label: "課程說明", area: true }] },
  partners: { table: "partners", fields: [{ key: "name", label: "機構名稱" }] },
  story_tags: { table: "story_tags", fields: [{ key: "name", label: "面向名稱" }] },
};
const TRANS_TABS = Object.keys(TRANS);

type TRow = { id: number; i18n?: I18n | null; [k: string]: unknown };

function TranslateEditor({ db, kind, lang, notify }: { db: SupabaseClient; kind: string; lang: Lang; notify: Notify }) {
  const ask = useAsk();
  const cfg = TRANS[kind];
  const [rows, setRows] = useState<TRow[] | null>(null);
  const load = useCallback(async () => {
    let q = db.from(cfg.table).select("*");
    q = cfg.single ? q.eq("id", 1) : q.order("sort").order("id");
    const { data, error } = await q;
    if (error) notify(error.message + "（若提示找不到欄位 i18n，請先執行 migration-i18n.sql）", true);
    setRows((data as TRow[]) ?? []);
  }, [db, cfg, notify]);
  useEffect(() => { setRows(null); load(); }, [load]);
  if (!rows) return <p>載入中…</p>;

  const valueOf = (r: TRow, k: string) => r.i18n?.[lang]?.[k] ?? "";
  const edit = (id: number, k: string, v: string) =>
    setRows(rows.map((r) => (r.id !== id ? r : { ...r, i18n: { ...(r.i18n ?? {}), [lang]: { ...(r.i18n?.[lang] ?? {}), [k]: v } } })));
  async function save(r: TRow) {
    if (!(await ask(`確定要儲存${LANG_NAME[lang]}的翻譯嗎？`))) return;
    // 空白欄位不存，前台會自動沿用／轉換繁體內容
    const mine = Object.fromEntries(Object.entries(r.i18n?.[lang] ?? {}).filter(([, v]) => v.trim() !== ""));
    const next: I18n = { ...(r.i18n ?? {}), [lang]: mine };
    if (Object.keys(mine).length === 0) delete next[lang];
    const { data, error } = await db.from(cfg.table).update({ i18n: next }).eq("id", r.id).select("id");
    if (error) return notify("儲存失敗：" + error.message, true);
    if (!data || data.length === 0) return notify("儲存失敗：沒有權限或資料不存在，請重新登入再試", true);
    notify("已儲存（網站約 1 分鐘內更新）");
  }
  const hint = lang === "zh-cn"
    ? "留空的欄位會自動由繁體轉成簡體；只在自動轉換不理想時才需要填寫。"
    : "留空的欄位，英文版會顯示繁體中文。請逐欄填入英文。";
  return (
    <div>
      <p style={{ color: "var(--mut-d)", fontSize: 14 }}>{hint}</p>
      {rows.map((r) => (
        <div className="row" key={r.id}>
          {kind === "milestones" && r.year ? <div style={{ color: "var(--gold-d)", fontFamily: "var(--corm)", fontSize: 20 }}>{String(r.year)}</div> : null}
          {cfg.fields.map((f) => (
            <div className="f" key={f.key}>
              <label>{f.label}</label>
              {r[f.key] ? <div style={{ fontSize: 13, color: "var(--mut-d)", marginBottom: 6, whiteSpace: "pre-line" }}>繁體：{String(r[f.key])}</div> : null}
              {f.area ? (
                <textarea value={valueOf(r, f.key)} onChange={(e) => edit(r.id, f.key, e.target.value)} />
              ) : (
                <input type="text" value={valueOf(r, f.key)} onChange={(e) => edit(r.id, f.key, e.target.value)} />
              )}
              {kind === "courses" && f.key === "description" && <HtmlPreview html={valueOf(r, f.key)} />}
            </div>
          ))}
          <div className="actions"><button className="b" onClick={() => save(r)}>儲存{LANG_NAME[lang]}</button></div>
        </div>
      ))}
    </div>
  );
}

/* ---------- 學員分享（審核） ---------- */
const STATUS_LABEL: Record<string, string> = { pending: "待審核", published: "已上架", hidden: "已下架" };

function StoriesEditor({ db, notify }: { db: SupabaseClient; notify: Notify }) {
  const ask = useAsk();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [kw, setKw] = useState("");
  const [tagList, setTagList] = useState<{ id: number; name: string }[]>([]);
  useEffect(() => {
    db.from("story_tags").select("id,name").order("sort").order("id").then(({ data }) => setTagList((data as { id: number; name: string }[]) ?? []));
  }, [db]);
  const [names, setNames] = useState<Record<string, string>>({}); // 已儲存的「公司名稱＋姓名」，編輯中的字不影響搜尋結果
  const [emails, setEmails] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    const { data, error } = await db.from("stories").select("*").order("created_at", { ascending: false });
    if (error) notify(error.message, true);
    setRows((data as Row[]) ?? []);
    setNames(Object.fromEntries(((data as Row[]) ?? []).map((r) => [String(r.id), `${r.company ?? ""}\n${r.person_name ?? ""}`])));
    const c = await db.from("story_contacts").select("ref,email");
    const m: Record<string, string> = {};
    (c.data ?? []).forEach((x: { ref: string; email: string }) => { m[x.ref] = x.email; });
    setEmails(m);
  }, [db, notify]);
  useEffect(() => { load(); }, [load]);
  if (!rows) return <p>載入中…</p>;

  const edit = (id: number, k: string, v: string | number | boolean) =>
    setRows(rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)));
  async function save(id: number) {
    if (!(await ask("確定要儲存這則分享的修改嗎？"))) return;
    const r = { ...rows!.find((x) => x.id === id)! };
    delete r.created_at;
    delete r.ref;
    delete r.id; // id 是自動編號欄位，不能被更新
    const { data, error } = await db.from("stories").update(r).eq("id", id).select("id");
    if (error) return notify("儲存失敗：" + error.message, true);
    if (!data || data.length === 0) return notify("儲存失敗：沒有權限或資料不存在，請重新登入再試", true);
    notify("已儲存");
    load();
  }
  async function setStatus(id: number, status: string) {
    const r = rows!.find((x) => x.id === id)!;
    if (status === "published" && !r.consent) return notify("對方沒有勾選同意公開，不能上架", true);
    const { error } = await db.from("stories").update({ status }).eq("id", id);
    if (error) return notify(error.message, true);
    notify(status === "published" ? "已上架（網站約 1 分鐘內更新）" : "已更新狀態");
    load();
  }
  async function remove(id: number) {
    if (!(await ask("確定要刪除這筆分享嗎？無法復原。", { danger: true, ok: "刪除" }))) return;
    const ref = rows!.find((x) => x.id === id)?.ref;
    const { error } = await db.from("stories").delete().eq("id", id);
    if (error) return notify(error.message, true);
    if (ref) await db.from("story_contacts").delete().eq("ref", String(ref));
    notify("已刪除");
    load();
  }
  async function changeLogo(id: number, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      edit(id, "logo_url", await uploadAsset(db, file, "logos"));
      notify("Logo 已上傳，記得按「儲存」");
    } catch (err) {
      notify(err instanceof Error ? err.message : "上傳失敗", true);
    }
  }
  async function add() {
    const { error } = await db.from("stories").insert({ company: "新的公司", consent: true, status: "hidden", sort: 0 });
    if (error) return notify(error.message, true);
    load();
  }
  const needle = kw.trim().toLowerCase();
  const matched = needle ? rows.filter((r) => (names[String(r.id)] ?? `${r.company ?? ""}\n${r.person_name ?? ""}`).toLowerCase().includes(needle)) : rows;
  const onHome = (r: Row) => !!r.show_home && r.status === "published"; // 實際會出現在首頁的
  const matchFilter = (r: Row, s: string) => s === "all" || (s === "home" ? onHome(r) : r.status === s);
  const shown = matched.filter((r) => matchFilter(r, filter));
  return (
    <div>
      <div className="searchbox">
        <input
          type="search"
          inputMode="search"
          enterKeyHint="search"
          placeholder="搜尋公司名稱或姓名"
          aria-label="搜尋公司名稱或姓名"
          value={kw}
          onChange={(e) => setKw(e.target.value)}
        />
        {kw && <button type="button" aria-label="清除搜尋" onClick={() => setKw("")}>✕</button>}
      </div>
      <div className="tabs" style={{ border: 0, paddingBottom: 0 }}>
        {["all", "pending", "published", "hidden", "home"].map((s) => (
          <button key={s} className={"tab" + (filter === s ? " on" : "")} onClick={() => setFilter(s)}>
            {s === "all" ? "全部" : s === "home" ? "主頁顯示" : STATUS_LABEL[s]}（{matched.filter((r) => matchFilter(r, s)).length}）
          </button>
        ))}
      </div>
      {shown.map((r) => {
        const id = r.id as number;
        return (
          <div className="row" key={id}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              {r.show_home && r.status === "published" ? <span className="badge published">主頁顯示</span> : null}
              <span className={"badge " + r.status}>{STATUS_LABEL[String(r.status)]}</span>
              <span className="badge">{r.consent ? "已勾同意公開" : "未同意公開"}</span>
              {r.ref && emails[String(r.ref)] && (
                <a className="badge" href={"mailto:" + emails[String(r.ref)]} style={{ color: "var(--gold-d)", borderColor: "var(--gold-d)" }}>
                  ✉ {emails[String(r.ref)]}
                </a>
              )}
              <span style={{ fontSize: 12, color: "var(--mut-d)" }}>{String(r.created_at ?? "").slice(0, 16).replace("T", " ")}</span>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div className="thumb">
                {r.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={String(r.logo_url)} alt="" />
                ) : <span style={{ color: "#999", fontSize: 12 }}>無 Logo</span>}
              </div>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => changeLogo(id, e)} />
            </div>
            <div className="grid2">
              <div className="f"><label>公司名稱</label><input type="text" value={String(r.company ?? "")} onChange={(e) => edit(id, "company", e.target.value)} /></div>
              <div className="f"><label>產業別</label>
                <select value={String(r.industry ?? "")} onChange={(e) => edit(id, "industry", e.target.value)}>
                  <option value="">（未填）</option>
                  {INDUSTRIES.map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}
                  {r.industry && !INDUSTRIES.some((x) => x.name === r.industry) && <option value={String(r.industry)}>{String(r.industry)}</option>}
                </select>
              </div>
              <div className="f"><label>地區</label>
                <select value={String(r.region ?? "")} onChange={(e) => edit(id, "region", e.target.value)}>
                  <option value="">（未填）</option>
                  {REGIONS.map((x) => <option key={x} value={x}>{x}</option>)}
                  {r.region && !REGIONS.includes(String(r.region)) && <option value={String(r.region)}>{String(r.region)}</option>}
                </select>
              </div>
              <div className="f"><label>公司規模</label>
                <select value={String(r.size ?? "")} onChange={(e) => edit(id, "size", e.target.value)}>
                  <option value="">（未填）</option>
                  {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="f"><label>排序（小的在前，0 代表依時間）</label><input type="number" value={Number(r.sort ?? 0)} onChange={(e) => edit(id, "sort", Number(e.target.value))} /></div>
              <div className="f"><label>公司網站（顯示在公司名稱上，只接受 http/https）</label><input type="text" inputMode="url" value={String(r.website ?? "")} onChange={(e) => edit(id, "website", e.target.value)} /></div>
              <div className="f"><label>姓名</label><input type="text" value={String(r.person_name ?? "")} onChange={(e) => edit(id, "person_name", e.target.value)} /></div>
              <div className="f"><label>職稱</label><input type="text" value={String(r.person_title ?? "")} onChange={(e) => edit(id, "person_title", e.target.value)} /></div>
            </div>
            <label className="chk">
              <input type="checkbox" checked={!!r.show_home} onChange={(e) => edit(id, "show_home", e.target.checked)} />
              <span>在主頁顯示{r.status !== "published" ? "（需先上架才會出現）" : ""}</span>
            </label>
            <div className="f"><label>一句話（卡片上最醒目的金句）</label><textarea value={String(r.quote ?? "")} onChange={(e) => edit(id, "quote", e.target.value)} /><HtmlPreview html={String(r.quote ?? "")} /></div>
            <div className="f"><label>遇見老師之前</label><textarea value={String(r.story_before ?? "")} onChange={(e) => edit(id, "story_before", e.target.value)} /></div>
            <div className="f"><label>學習中的體悟（選填）</label><textarea value={String(r.story_insight ?? "")} onChange={(e) => edit(id, "story_insight", e.target.value)} /></div>
            <div className="f"><label>學習之後的改變</label><textarea value={String(r.story_after ?? "")} onChange={(e) => edit(id, "story_after", e.target.value)} /></div>
            <div className="f">
              <label>改變的面向</label>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                {tagList.length === 0 && <span style={{ fontSize: 13, color: "var(--mut-d)" }}>還沒有面向，請先到「改變面向」分頁新增（或執行 migration-story-tags.sql）</span>}
                {tagList.map((g) => {
                  const cur = ((r.change_tags as unknown as string[] | null) ?? []);
                  const has = cur.includes(String(g.id)) || cur.includes(g.name); // 相容舊資料（直接存名稱）
                  return (
                    <label key={g.id} style={{ display: "inline-flex", gap: 6, alignItems: "center", fontSize: 16 }}>
                      <input type="checkbox" checked={has} onChange={(e) => {
                        const rest = cur.filter((x) => x !== String(g.id) && x !== g.name);
                        edit(id, "change_tags", (e.target.checked ? [...rest, String(g.id)] : rest) as unknown as string);
                      }} />
                      {g.name}
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="actions">
              <button className="b ghost" onClick={() => save(id)}>儲存修改</button>
              {r.status !== "published" && <button className="b" onClick={() => setStatus(id, "published")}>上架</button>}
              {r.status === "published" && <button className="b ghost" onClick={() => setStatus(id, "hidden")}>下架</button>}
              {r.status === "pending" && <button className="b ghost" onClick={() => setStatus(id, "hidden")}>不上架</button>}
              <button className="b danger" onClick={() => remove(id)}>刪除</button>
            </div>
          </div>
        );
      })}
      {shown.length === 0 && (
        <p style={{ color: "var(--mut-d)" }}>{needle ? `找不到公司名稱或姓名包含「${kw.trim()}」的分享。` : "目前沒有資料。"}</p>
      )}
      <button className="b ghost" onClick={add}>＋ 手動新增一筆（預設不上架）</button>
    </div>
  );
}

/* ---------- 主頁面 ---------- */
export default function AdminPage() {
  const [state, setState] = useState<"loading" | "login" | "noadmin" | "ok">("loading");
  const [email, setEmail] = useState("");
  const [tab, setTab] = useState<TabId>("stories");
  const [lang, setLang] = useState<Lang>("zh-tw");
  const [dlg, setDlg] = useState<{ message: string; danger: boolean; ok: string; resolve: (v: boolean) => void } | null>(null);
  const ask = useCallback<AskFn>(
    (message, opts) => new Promise<boolean>((resolve) => setDlg({ message, danger: !!opts?.danger, ok: opts?.ok ?? "確定儲存", resolve })),
    [],
  );
  const answer = (v: boolean) => { dlg?.resolve(v); setDlg(null); };
  const [toast, setToast] = useState<{ msg: string; err: boolean } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const notify: Notify = useCallback((msg, err = false) => {
    setToast({ msg, err });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), err ? 8000 : 3500);
  }, []);

  const check = useCallback(async () => {
    const db = getBrowserClient();
    const { data } = await db.auth.getSession();
    if (!data.session) return setState("login");
    setEmail(data.session.user.email ?? "");
    const { data: a } = await db.from("admins").select("email").limit(1);
    setState(a && a.length > 0 ? "ok" : "noadmin");
  }, []);
  useEffect(() => { if (hasSupabase) check(); }, [check]);

  if (!hasSupabase) {
    return <div className="adm"><p>尚未設定 Supabase 環境變數（NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY）。</p></div>;
  }
  const db = getBrowserClient();
  async function logout() { await db.auth.signOut(); setState("login"); }

  return (
    <AskCtx.Provider value={ask}>
    <div className="adm">
      {state === "loading" && <p>載入中…</p>}
      {state === "login" && <Login db={db} onDone={check} notify={notify} />}
      {state === "noadmin" && (
        <div className="login">
          <h1>沒有管理權限</h1>
          <p style={{ color: "var(--mut-d)" }}>{email} 不在管理員名單中。請用管理員帳號登入。</p>
          <button className="b" onClick={logout}>登出</button>
        </div>
      )}
      {state === "ok" && (
        <>
          <div className="top">
            <div><h1>網站後台</h1><div style={{ fontSize: 13, color: "var(--mut-d)" }}>{email}</div></div>
            <div className="actions">
              <a className="b ghost" href="/" target="_blank" style={{ display: "inline-flex", alignItems: "center" }}>查看網站</a>
              <button className="b ghost" onClick={logout}>登出</button>
            </div>
          </div>
          <div className="tabs">
            {TABS.map((t) => (
              <button key={t.id} className={"tab" + (tab === t.id ? " on" : "")} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>
          {TRANS_TABS.includes(tab) && (
            <div className="tabs" style={{ border: 0, paddingBottom: 0, marginBottom: 14, alignItems: "center" }}>
              <span style={{ fontSize: 13, color: "var(--mut-d)" }}>編輯語言：</span>
              {LANGS.map((l) => (
                <button key={l} className={"tab" + (lang === l ? " on" : "")} onClick={() => setLang(l)}>{LANG_NAME[l]}</button>
              ))}
            </div>
          )}
          {TRANS_TABS.includes(tab) && lang !== "zh-tw" && <TranslateEditor key={tab + lang} db={db} kind={tab} lang={lang} notify={notify} />}
          {(!TRANS_TABS.includes(tab) || lang === "zh-tw") && tab === "profile" && <ProfileEditor db={db} notify={notify} />}
          {tab === "video" && <VideoEditor db={db} notify={notify} />}
          {tab === "hero" && <HeroEditor db={db} notify={notify} />}
          {tab === "admins" && <AdminsEditor db={db} me={email} notify={notify} />}
          {tab === "feedback" && <FeedbackEditor db={db} notify={notify} />}
          {tab === "stories" && <StoriesEditor db={db} notify={notify} />}
          {tab !== "profile" && tab !== "hero" && tab !== "video" && tab !== "stories" && tab !== "admins" && tab !== "feedback" && lang === "zh-tw" && <ListEditor key={tab} db={db} kind={tab} notify={notify} />}
        </>
      )}
      {dlg && (
        <div className="modal-bg" onClick={() => answer(false)} onKeyDown={(e) => e.key === "Escape" && answer(false)}>
          <div className="modal" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <p>{dlg.message}</p>
            <div className="actions">
              <button className="b ghost" onClick={() => answer(false)} autoFocus={dlg.danger}>取消</button>
              <button className={"b" + (dlg.danger ? " danger" : "")} onClick={() => answer(true)} autoFocus={!dlg.danger}>{dlg.ok}</button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className={"toast" + (toast.err ? " err" : "")} role={toast.err ? "alert" : "status"} onClick={() => setToast(null)}>
          <b>{toast.err ? "✕" : "✓"}</b>
          <span>{toast.err ? (toast.msg.includes("失敗") ? toast.msg : "失敗：" + toast.msg) : "成功：" + toast.msg}</span>
        </div>
      )}
    </div>
    </AskCtx.Provider>
  );
}
