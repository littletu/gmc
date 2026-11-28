-- 投稿者 Email：存在獨立資料表，只有管理員讀得到，不會公開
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
