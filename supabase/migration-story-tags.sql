-- 「改變的面向」可在後台管理（新增、改名、排序、英文／簡中）
-- 在 SQL Editor 執行一次（可重複執行）。需先執行過 migration-story-narrative.sql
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
