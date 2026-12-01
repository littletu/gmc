-- 意見回饋：訪客可送出，只有管理員可以讀取／處理。在 SQL Editor 執行一次（可重複執行）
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
