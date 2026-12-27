-- 0010: study time tracking (Personal Statistics: total study time)
create table public.study_time (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  seconds int not null default 0 check (seconds >= 0),
  primary key (user_id, day)
);
alter table public.study_time enable row level security;
create policy study_time_own_read on public.study_time for select to authenticated using (user_id = (select auth.uid()) or app.is_super_admin());
revoke all on public.study_time from anon, authenticated;
grant select on public.study_time to authenticated;

create or replace function public.log_study_time(p_seconds int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_seconds < 1 or p_seconds > 300 then return; end if;
  insert into public.study_time(user_id, day, seconds) values (auth.uid(), app.app_day(), p_seconds)
  on conflict (user_id, day) do update set seconds = public.study_time.seconds + excluded.seconds;
end $$;
revoke all on function public.log_study_time(int) from public, anon;
grant execute on function public.log_study_time(int) to authenticated;
