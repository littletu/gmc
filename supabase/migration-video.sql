-- 首頁影片：在 SQL Editor 執行一次
alter table profile add column if not exists video_url text not null default '';
update profile set video_url = 'https://iframe.mediadelivery.net/embed/825835/062acd7a-f68a-4091-a676-2ac2a8fad1b4'
where id = 1 and video_url = '';
