-- 學員分享新增「在主頁顯示」勾選：在 SQL Editor 執行一次
alter table stories add column if not exists show_home boolean not null default false;

-- 只在第一次執行：讓目前已上架的分享維持顯示在主頁（之後請在後台自行勾選，不要再重複執行這一行）
update stories set show_home = true where status = 'published' and consent = true;
