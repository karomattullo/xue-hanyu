-- 0021: Premium direct chat between each student and the administrator.
create table public.admin_chat_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_role text not null check (sender_role in ('student','admin')),
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index admin_chat_thread_idx on public.admin_chat_messages(user_id, created_at);
alter table public.admin_chat_messages enable row level security;
create policy admin_chat_read on public.admin_chat_messages for select to authenticated
  using (app.is_super_admin() or (user_id = (select auth.uid()) and app.user_is_premium((select auth.uid()))));
revoke all on public.admin_chat_messages from anon, authenticated;
grant select on public.admin_chat_messages to authenticated;

create or replace function public.send_admin_message(p_body text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_id bigint; v_body text := trim(coalesce(p_body, ''));
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if not app.user_is_premium(v_uid) then raise exception 'PREMIUM_REQUIRED'; end if;
  if char_length(v_body) < 1 or char_length(v_body) > 2000 then raise exception 'INVALID_MESSAGE'; end if;
  insert into public.admin_chat_messages(user_id, sender_id, sender_role, body)
  values (v_uid, v_uid, 'student', v_body) returning id into v_id;
  return v_id;
end $$;

create or replace function public.admin_reply_message(p_user uuid, p_body text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_id bigint; v_body text := trim(coalesce(p_body, ''));
begin
  if v_uid is null or not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  if p_user is null or not exists (select 1 from auth.users where id = p_user) then raise exception 'USER_NOT_FOUND'; end if;
  if char_length(v_body) < 1 or char_length(v_body) > 2000 then raise exception 'INVALID_MESSAGE'; end if;
  insert into public.admin_chat_messages(user_id, sender_id, sender_role, body)
  values (p_user, v_uid, 'admin', v_body) returning id into v_id;
  return v_id;
end $$;

revoke all on function public.send_admin_message(text), public.admin_reply_message(uuid,text) from public, anon;
grant execute on function public.send_admin_message(text), public.admin_reply_message(uuid,text) to authenticated;
