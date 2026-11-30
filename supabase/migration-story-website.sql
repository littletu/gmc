-- 學員分享新增「公司網站」欄位：在 SQL Editor 執行一次（可重複執行）
alter table stories add column if not exists website text not null default '';
