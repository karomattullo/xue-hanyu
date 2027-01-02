create or replace function public.toggle_like(p_type text, p_id uuid)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_liked boolean;
  v_visible boolean := false;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_type = 'post' then
    select exists(select 1 from public.community_posts where id = p_id and status = 'visible') into v_visible;
  elsif p_type = 'comment' then
    select exists(select 1 from public.community_comments where id = p_id and status = 'visible') into v_visible;
  else
    raise exception 'BAD_TARGET_TYPE';
  end if;
  if not v_visible then raise exception 'CONTENT_NOT_FOUND'; end if;

  if exists (select 1 from public.community_likes where user_id = v_uid and target_type = p_type and target_id = p_id) then
    delete from public.community_likes where user_id = v_uid and target_type = p_type and target_id = p_id;
    v_liked := false;
  else
    insert into public.community_likes(user_id, target_type, target_id) values (v_uid, p_type, p_id);
    v_liked := true;
  end if;
  if p_type = 'post' then
    update public.community_posts
       set like_count = (select count(*) from public.community_likes where target_type = 'post' and target_id = p_id)
     where id = p_id;
  end if;
  return v_liked;
end
$function$;

create or replace function public.report_content(p_type text, p_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_visible boolean := false;
  v_reason text := btrim(coalesce(p_reason, ''));
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_type = 'post' then
    select exists(select 1 from public.community_posts where id = p_id and status = 'visible') into v_visible;
  elsif p_type = 'comment' then
    select exists(select 1 from public.community_comments where id = p_id and status = 'visible') into v_visible;
  else
    raise exception 'BAD_TARGET_TYPE';
  end if;
  if not v_visible then raise exception 'CONTENT_NOT_FOUND'; end if;
  if char_length(v_reason) < 3 or char_length(v_reason) > 500 then raise exception 'INVALID_REASON'; end if;
  insert into public.community_reports(reporter_id, target_type, target_id, reason)
  values (v_uid, p_type, p_id, v_reason)
  on conflict (reporter_id, target_type, target_id) do nothing;
end
$function$;

create or replace function public.admin_moderate(p_type text, p_id uuid, p_status text, p_report uuid default null)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  if p_status not in ('visible','hidden','removed') then raise exception 'BAD_STATUS'; end if;
  if p_type = 'post' then
    update public.community_posts set status = p_status where id = p_id;
  elsif p_type = 'comment' then
    update public.community_comments set status = p_status where id = p_id;
  else
    raise exception 'BAD_TARGET_TYPE';
  end if;
  if not found then raise exception 'CONTENT_NOT_FOUND'; end if;
  if p_report is not null then
    update public.community_reports
       set status = case when p_status = 'visible' then 'dismissed' else 'actioned' end,
           handled_by = auth.uid()
     where id = p_report and target_type = p_type and target_id = p_id;
  end if;
  perform app.write_audit('moderate.' || p_status, p_type, p_id::text, null);
end
$function$;
