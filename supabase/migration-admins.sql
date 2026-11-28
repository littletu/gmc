-- 讓管理員可以在後台新增／移除其他管理員：在 SQL Editor 執行一次
drop policy if exists admins_admin on admins;
create policy admins_admin on admins for all using (is_admin()) with check (is_admin());
