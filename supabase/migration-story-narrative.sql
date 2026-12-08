-- 學員分享：故事化欄位（遇見老師之前／學習中的體悟／學習之後／改變面向）
-- 在 SQL Editor 執行一次（可重複執行）。原有的 quote 欄位改作「一句話」，舊資料不受影響。
alter table stories add column if not exists story_before  text   not null default '' check (char_length(story_before)  <= 1000);
alter table stories add column if not exists story_insight text   not null default '' check (char_length(story_insight) <= 1000);
alter table stories add column if not exists story_after   text   not null default '' check (char_length(story_after)   <= 1000);
alter table stories add column if not exists change_tags   text[] not null default '{}';
