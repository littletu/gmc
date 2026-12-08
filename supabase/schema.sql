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

-- 多語系（i18n）
alter table stats      add column if not exists i18n jsonb not null default '{}';
alter table milestones add column if not exists i18n jsonb not null default '{}';
alter table "values"   add column if not exists i18n jsonb not null default '{}';
alter table courses    add column if not exists i18n jsonb not null default '{}';
alter table partners   add column if not exists i18n jsonb not null default '{}';

-- 博士簡介
update profile set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Dr. Eric Wu', 'name_suffix', '', 'eyebrow_en', 'GMC SINGAPORE', 'eyebrow_zh', 'Humanistic Philosophy & Management', 'tagline', 'Turn Eastern wisdom
into your company''s management edge.', 'intro', 'Blending Eastern and Western management philosophy with modern management science, we help entrepreneurs bring the classics into every decision and every team.', 'bio_name', 'Dr. Eric Wu', 'bio_titles', 'Dean, International Institute of Online Education (IIOE), Singapore
International Education Consultant, UNESCO-ICHEI', 'bio', 'Dr. Wu holds a bachelor''s degree in clinical medicine and an honorary doctorate. He has long promoted the deep integration of Eastern and Western cultures and educational innovation, focusing on cultural exchange and advocating a holistic health philosophy that integrates nutrition, exercise, sleep, emotional wellbeing and mental clarity.', 'share_title', 'What Entrepreneurs Say About Learning', 'share_desc', 'Real stories from Dr. Wu''s students. If you are a student too, we''d love to hear about your business and what you''ve learned.', 'footer', '© GLORIOUS MELODIES CONSULTANCY · GMC GLOBAL')) where id = 1 and not (i18n ? 'en');

-- 數據
update stats set i18n = i18n || jsonb_build_object('en', jsonb_build_object('value', '100,000', 'suffix', '+', 'label', 'Total students')) where label = '累計學員' and not (i18n ? 'en');
update stats set i18n = i18n || jsonb_build_object('en', jsonb_build_object('value', '36', 'suffix', '', 'label', 'Courses')) where label = '門課程' and not (i18n ? 'en');
update stats set i18n = i18n || jsonb_build_object('en', jsonb_build_object('value', '35', 'suffix', '+', 'label', 'Countries & regions')) where label = '個地區' and not (i18n ? 'en');
update stats set i18n = i18n || jsonb_build_object('en', jsonb_build_object('value', '75', 'suffix', '+', 'label', 'Cities')) where label = '座城市' and not (i18n ? 'en');

-- 成果時間軸
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Early Education Practice', 'description', 'The founding team began running education programs and teaching practice across Asia.')) where title = '早期教育實踐' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Expansion of the Education Business', 'description', 'The education network expanded further, laying the foundation for later international growth.')) where title = '教育事業拓展' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'International Recognition', 'description', 'GMC founder Dr. Wu was honored by the Mexican Congress in recognition of his contributions to international youth education.')) where title = '國際榮譽' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'International Program | Mexico', 'description', 'With the support of the Mexican government, promoted healthy eating and emotional education in 170,000 primary and secondary schools nationwide to address obesity and bullying.')) where title = '國際項目｜墨西哥' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'GMC Founded in Singapore', 'description', 'GMC was officially established in Singapore, opening a new chapter of institutional and international development.')) where title = 'GMC 於新加坡成立' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'GMC Special Scholarship Program', 'description', 'GMC and Singapore Management University (SMU) established a five-year special scholarship program to support and encourage talent in artificial intelligence and other technology fields.')) where title = 'GMC 專項獎學金計畫' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Global Summit on Green Development and Healthy Lifestyles', 'description', 'GMC, together with UNESCO-ICHEI and the Federation of Asian Nutrition Societies (FANS), hosted the Global Summit on Green Development and Healthy Lifestyles.')) where title = '全球綠色發展與健康生活方式峰會' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'International Cooperation | Malaysia', 'description', 'Partnered with Malaysia''s Ministry of Education to digitally upgrade 74 primary schools in Perlis and raise students'' interest in learning.')) where title = '國際合作｜馬來西亞' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'UNESCO ICHCAP Award', 'description', 'Received the Award for Contribution to the Promotion of Traditional Medicine for outstanding contributions to traditional medicine and educational innovation.')) where title = '聯合國教科文組織 ICHCAP 獎項' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'UNESCO-ICHEI International Education Consultant', 'description', 'Appointed International Education Consultant to the UNESCO International Centre for Higher Education Innovation.')) where title = 'UNESCO-ICHEI 國際教育顧問' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'GMC and International Institutions', 'description', 'Together with leading international universities and research institutions, launched certificate programs in humanistic philosophy and management, youth development, vocational skills training and healthy lifestyle management.')) where title = 'GMC 與國際機構合作' and not (i18n ? 'en');

-- 三個價值
update "values" set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Decisions with Clear Principles', 'description', 'Bring classical wisdom into everyday choices, so every trade-off has a clear basis for judgment.')) where title = '決策有章法' and not (i18n ? 'en');
update "values" set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'A Team Ready to Act', 'description', 'Education is more than teaching principles — it helps your team turn ideas into action.')) where title = '團隊願意行動' and not (i18n ? 'en');
update "values" set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'A Steady Leader', 'description', 'From diet, routines and emotions to mindset, build a leader''s foundation through knowing, doing, awareness and perseverance (知、行、覺、恒).')) where title = '老闆自己狀態穩' and not (i18n ? 'en');

-- 課程
update courses set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Humanistic Philosophy & Management', 'description', 'Blends Eastern philosophy with modern management science, online and offline, to cultivate cross-disciplinary leaders.')) where title = '人文哲學與管理' and not (i18n ? 'en');
update courses set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Business Courses', 'description', 'Centered on Eastern and Western management philosophy, cultivating business leaders who can balance diverse values.')) where title = '商業課程' and not (i18n ? 'en');
update courses set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Healthy Living & Wealth', 'description', 'A cross-disciplinary health course: nutrition science, sugar and carbon reduction, emotional regulation and mind–body integration.')) where title = '食尚財富' and not (i18n ? 'en');
update courses set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Youth Program | BGM Growth Plan', 'description', '"Becoming a Future Master" — for ages 12 to 18, training self-discipline, self-awareness and confidence. Ideal for the next generation of entrepreneurial families.')) where title = '少年班｜BGM 成長計畫' and not (i18n ? 'en');

-- 合作機構
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'UNESCO International Centre for Higher Education Innovation (UNESCO-ICHEI)')) where name = '聯合國教科文組織高等教育創新中心（UNESCO-ICHEI）' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'UNESCO ICHCAP')) where name = '聯合國教科文組織 ICHCAP' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Federation of Asian Nutrition Societies (FANS)')) where name = '亞洲營養學會聯合會（FANS）' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Singapore Management University (SMU)')) where name = '新加坡管理大學（SMU）' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Sungkyunkwan University, Korea')) where name = '韓國成均館大學' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Yonsei University, Korea')) where name = '韓國延世大學' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Government of Mexico')) where name = '墨西哥政府' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Ministry of Education, Malaysia')) where name = '馬來西亞教育部' and not (i18n ? 'en');

-- 學員分享：在主頁顯示
alter table stories add column if not exists show_home boolean not null default false;

alter table stories add column if not exists website text not null default '';

create table if not exists feedback (
  id bigint generated always as identity primary key,
  kind text not null default 'suggestion' check (kind in ('suggestion','bug')),
  message text not null check (char_length(message) between 1 and 2000),
  email text not null default '',
  page text not null default '',
  lang text not null default '',
  user_agent text not null default '',
  viewport text not null default '',
  status text not null default 'new' check (status in ('new','done')),
  created_at timestamptz not null default now()
);
alter table feedback enable row level security;

drop policy if exists feedback_submit on feedback;
create policy feedback_submit on feedback for insert to anon, authenticated
  with check (status = 'new' and char_length(message) between 1 and 2000);

drop policy if exists feedback_admin on feedback;
create policy feedback_admin on feedback for all
  using (is_admin()) with check (is_admin());

alter table feedback add column if not exists name text not null default '';

alter table stories add column if not exists story_before  text   not null default '' check (char_length(story_before)  <= 1000);
alter table stories add column if not exists story_insight text   not null default '' check (char_length(story_insight) <= 1000);
alter table stories add column if not exists story_after   text   not null default '' check (char_length(story_after)   <= 1000);
alter table stories add column if not exists change_tags   text[] not null default '{}';

create table if not exists story_tags (
  id bigint generated always as identity primary key,
  name text not null,
  sort int not null default 99,
  i18n jsonb not null default '{}'
);
alter table story_tags enable row level security;
drop policy if exists story_tags_read on story_tags;
create policy story_tags_read on story_tags for select using (true);
drop policy if exists story_tags_admin on story_tags;
create policy story_tags_admin on story_tags for all using (is_admin()) with check (is_admin());

-- 預設四個面向
insert into story_tags (name, sort, i18n)
select v.name, v.sort, v.i18n::jsonb from (values
  ('思維', 1, '{"en":{"name":"Mindset"}}'),
  ('家庭', 2, '{"en":{"name":"Family"}}'),
  ('事業', 3, '{"en":{"name":"Career"}}'),
  ('待人處事', 4, '{"en":{"name":"Relationships"}}')
) as v(name, sort, i18n)
where not exists (select 1 from story_tags t where t.name = v.name);

-- 已選過的分享：把原本存的名稱換成面向編號，之後改名就不會對不上
update stories s set change_tags = coalesce((
  select array_agg(coalesce(t.id::text, x) order by ord)
  from unnest(s.change_tags) with ordinality as u(x, ord)
  left join story_tags t on t.name = u.x
), '{}')
where cardinality(s.change_tags) > 0;
