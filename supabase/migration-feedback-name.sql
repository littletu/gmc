-- 意見回饋新增「姓名」欄位：在 SQL Editor 執行一次（可重複執行）
alter table feedback add column if not exists name text not null default '';
