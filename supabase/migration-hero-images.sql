-- 首頁輪播照片：若資料庫已建好，在 SQL Editor 執行這份即可
alter table profile add column if not exists hero_interval int not null default 5;

create table if not exists hero_images (
  id bigint generated always as identity primary key,
  url text not null,
  sort int not null default 0
);
alter table hero_images enable row level security;
drop policy if exists hero_images_read on hero_images;
create policy hero_images_read on hero_images for select using (true);
drop policy if exists hero_images_admin on hero_images;
create policy hero_images_admin on hero_images for all using (is_admin()) with check (is_admin());

-- 把原本的單張照片放進輪播（只在輪播是空的時候）
insert into hero_images (url, sort)
select hero_image_url, 1 from profile
where id = 1 and coalesce(hero_image_url, '') <> ''
  and not exists (select 1 from hero_images);
