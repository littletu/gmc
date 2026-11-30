-- 吳銘峰博士介紹網站：資料表、權限、儲存空間
-- 在 Supabase 的 SQL Editor 貼上整份執行一次即可（可重複執行）

-- ========== 管理員 ==========
create table if not exists admins (
  email text primary key
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ========== 內容資料表 ==========
create table if not exists profile (
  id int primary key default 1 check (id = 1),
  name text not null default '',
  name_suffix text not null default '博士',
  eyebrow_en text not null default '',
  eyebrow_zh text not null default '',
  tagline text not null default '',
  intro text not null default '',
  hero_image_url text not null default '',
  bio_name text not null default '',
  bio_titles text not null default '',
  bio text not null default '',
  share_title text not null default '',
  share_desc text not null default '',
  footer text not null default ''
);

create table if not exists stats (
  id bigint generated always as identity primary key,
  value text not null,
  suffix text not null default '',
  label text not null,
  sort int not null default 0
);

create table if not exists milestones (
  id bigint generated always as identity primary key,
  year text not null default '',          -- 留空代表「其他重要成果（未標示年份）」
  title text not null,
  description text not null default '',
  sort int not null default 0
);

create table if not exists "values" (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  sort int not null default 0
);

create table if not exists courses (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  sort int not null default 0
);

create table if not exists partners (
  id bigint generated always as identity primary key,
  name text not null,
  sort int not null default 0
);

create table if not exists stories (
  id bigint generated always as identity primary key,
  company text not null,
  industry text not null default '',
  size text not null default '',
  person_name text not null default '',
  person_title text not null default '',
  quote text not null default '',
  logo_url text not null default '',
  consent boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'published', 'hidden')),
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ========== 權限（RLS） ==========
alter table admins enable row level security;
alter table profile enable row level security;
alter table stats enable row level security;
alter table milestones enable row level security;
alter table "values" enable row level security;
alter table courses enable row level security;
alter table partners enable row level security;
alter table stories enable row level security;

-- 管理員只能讀自己那一列（用來確認登入者是不是管理員）
drop policy if exists admins_self_read on admins;
create policy admins_self_read on admins for select
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- 公開內容：所有人可讀，只有管理員可寫
do $$
declare t text;
begin
  foreach t in array array['profile','stats','milestones','values','courses','partners'] loop
    execute format('drop policy if exists %I on %I', t || '_read', t);
    execute format('create policy %I on %I for select using (true)', t || '_read', t);
    execute format('drop policy if exists %I on %I', t || '_admin', t);
    execute format('create policy %I on %I for all using (is_admin()) with check (is_admin())', t || '_admin', t);
  end loop;
end $$;

-- 學員分享：
--  * 一般人只能讀「已上架且同意公開」的
--  * 任何人可以送出（只能是待審核、且必須勾同意公開）
--  * 管理員可以全部讀寫
drop policy if exists stories_public_read on stories;
create policy stories_public_read on stories for select
  using ((status = 'published' and consent) or is_admin());

drop policy if exists stories_submit on stories;
create policy stories_submit on stories for insert to anon, authenticated
  with check (status = 'pending' and consent = true and sort = 0);

drop policy if exists stories_admin on stories;
create policy stories_admin on stories for all
  using (is_admin()) with check (is_admin());

-- ========== 圖片儲存空間 ==========
-- assets：管理員上傳（老師照片、Logo）；story-logos：企業家送出分享時上傳 Logo
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('assets', 'assets', true, 5242880, array['image/jpeg','image/png','image/webp','image/svg+xml']),
  ('story-logos', 'story-logos', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists assets_read on storage.objects;
create policy assets_read on storage.objects for select
  using (bucket_id in ('assets', 'story-logos'));

drop policy if exists assets_admin_write on storage.objects;
create policy assets_admin_write on storage.objects for all
  using (bucket_id = 'assets' and is_admin())
  with check (bucket_id = 'assets' and is_admin());

drop policy if exists story_logos_upload on storage.objects;
create policy story_logos_upload on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'story-logos');

drop policy if exists story_logos_admin on storage.objects;
create policy story_logos_admin on storage.objects for delete
  using (bucket_id = 'story-logos' and is_admin());

-- 首頁輪播照片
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

-- 管理員可管理管理員名單
drop policy if exists admins_admin on admins;
create policy admins_admin on admins for all using (is_admin()) with check (is_admin());

-- 學員分享：地區
alter table stories add column if not exists region text not null default '';

-- 投稿者 Email（不公開）
alter table stories add column if not exists ref uuid;

create table if not exists story_contacts (
  ref uuid primary key,
  email text not null check (char_length(email) <= 200),
  created_at timestamptz not null default now()
);
alter table story_contacts enable row level security;

drop policy if exists story_contacts_submit on story_contacts;
create policy story_contacts_submit on story_contacts for insert to anon, authenticated
  with check (true);

drop policy if exists story_contacts_admin on story_contacts;
create policy story_contacts_admin on story_contacts for all
  using (is_admin()) with check (is_admin());

-- 首頁影片
alter table profile add column if not exists video_url text not null default '';
update profile set video_url = 'https://iframe.mediadelivery.net/embed/825835/062acd7a-f68a-4091-a676-2ac2a8fad1b4'
where id = 1 and video_url = '';
