do $migration$
declare
  v_definition text;
  v_old text := $old$if not found or p.status <> 'pending' then raise exception 'PAYMENT_NOT_PENDING'; end if;
  if exists (select 1 from public.subscriptions s where s.user_id = p.user_id and s.status = 'active' and s.ends_at > now()) then$old$;
  v_new text := $new$if not found or p.status <> 'pending' then raise exception 'PAYMENT_NOT_PENDING'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p.user_id::text, 0));
  if exists (select 1 from public.subscriptions s where s.user_id = p.user_id and s.status = 'active' and s.ends_at > now()) then$new$;
begin
  select pg_get_functiondef('public.admin_activate_subscription(uuid)'::regprocedure)
    into v_definition;
  if position(v_old in v_definition) = 0 then
    raise exception 'Expected activation sequence not found; migration stopped safely';
  end if;
  execute replace(v_definition, v_old, v_new);
end
$migration$;