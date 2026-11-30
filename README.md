# 吳銘峰博士介紹網站（Next.js + Supabase）

給企業家看的手機優先介紹網站，內容全部可在 `/admin` 後台修改；企業家可在 `/share` 自行投稿，審核後上架。

## 1. 設定 Supabase
1. 到 https://supabase.com 建立專案。
2. SQL Editor 依序執行 `supabase/schema.sql`、`supabase/seed.sql`
   （執行 seed.sql 前，先把檔案中 `請改成你的管理員Email` 改成你的 Email）。
3. Authentication → Users → Add user：用同一個 Email 建立帳號並設定密碼（勾選 Auto Confirm）。
4. Project Settings → API：複製 Project URL 與 anon public key。

## 2. 本機執行
```bash
cp .env.example .env.local   # 填入上面兩個值
npm install
npm run dev
```
- 網站：http://localhost:3000
- 後台：http://localhost:3000/admin
- 投稿頁：http://localhost:3000/share

## 3. 上傳 GitHub、部署 Vercel
1. GitHub 建立空的 repository，推送此專案。
2. Vercel → Add New Project → 匯入該 repository。
3. Environment Variables 加入：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy。之後後台修改約 1 分鐘內同步到網站。

## 權限說明
- 前台只能讀取公開內容；學員分享須「已勾同意」且「已上架」才會顯示。
- 任何人可投稿，但只能新增「待審核」資料；上架、修改、刪除僅限 `admins` 表中的帳號。

## 多語系
- 網址：繁體中文 `/`（預設）、簡體中文 `/zh-cn`、英文 `/en`；頁面右上角有語言切換。
- 簡體中文由繁體自動轉換；英文在後台各內容分頁上方的「編輯語言」選 English 填寫（沒填的欄位沿用繁體）。
- 資料庫請執行 `supabase/migration-i18n.sql`（含英文初稿）。
