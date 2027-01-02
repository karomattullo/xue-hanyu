create or replace function public.request_premium()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_plan public.plans;
  v_code text;
  v_id uuid;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text, 0));

  select * into v_plan from public.plans where code = 'premium_30d' and is_active;
  if not found then raise exception 'NO_PLAN'; end if;

  if (select count(*) from public.payments where user_id = v_uid and status = 'pending') >= 3 then
    raise exception 'TOO_MANY_PENDING';
  end if;

  v_code := 'HY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  insert into public.payments(user_id, plan_id, request_code, amount, currency)
  values (v_uid, v_plan.id, v_code, v_plan.price_amount, v_plan.currency)
  returning id into v_id;

  return jsonb_build_object('payment_id', v_id, 'request_code', v_code, 'amount', v_plan.price_amount, 'currency', v_plan.currency);
end
$function$;

create or replace function public.request_badge_purchase_tjs(p_badge uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_badge public.badges;
  v_code text;
  v_id uuid;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text, 0));

  select * into v_badge from public.badges where id = p_badge and shop_enabled;
  if not found then raise exception 'BADGE_NOT_FOR_SALE'; end if;
  if v_badge.price_tjs <= 0 then raise exception 'TJS_PRICE_NOT_SET'; end if;
  if exists(select 1 from public.user_badges where user_id = v_uid and badge_id = p_badge) then
    raise exception 'BADGE_ALREADY_OWNED';
  end if;

  if (select count(*) from public.badge_purchase_requests where user_id = v_uid and status = 'pending') >= 5 then
    raise exception 'TOO_MANY_PENDING';
  end if;

  v_code := 'BD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7));
  insert into public.badge_purchase_requests(user_id, badge_id, request_code, amount)
  values (v_uid, p_badge, v_code, v_badge.price_tjs)
  returning id into v_id;

  return jsonb_build_object('request_id', v_id, 'request_code', v_code, 'amount', v_badge.price_tjs, 'currency', 'TJS');
end
$function$;