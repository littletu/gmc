-- 學員分享加上「地區」欄位（供篩選用）：在 SQL Editor 執行一次
alter table stories add column if not exists region text not null default '';
