-- Applied as migration version 20261203105927.
alter function public.is_portfolio_admin() security invoker;

grant select on table public.admin_users to authenticated;

create policy "Users can check own admin membership"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));
