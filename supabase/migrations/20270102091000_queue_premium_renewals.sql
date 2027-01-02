-- Allow Premium renewals without interrupting an active subscription.
-- A renewal purchased while Premium is active is queued to start at the current expiry.
create or replace function public.admin_activate_subscription(p_payment uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  p public.payments;
  v_plan public.plans;
  v_sub uuid;
  v_starts_at timestamptz;
begin
  if not app.is_super_admin() then
    raise exception 'FORBIDDEN';
  end if;

  select * into p
  from public.payments
  where id = p_payment
  for update;

  if not found or p.status <> 'pending' then
    raise exception 'PAYMENT_NOT_PENDING';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p.user_id::text, 0)
  );

  select max(s.ends_at) into v_starts_at
  from public.subscriptions s
  where s.user_id = p.user_id
    and s.status = 'active'
    and s.ends_at > now();

  v_starts_at := greatest(coalesce(v_starts_at, now()), now());

  select * into v_plan
  from public.plans
  where id = p.plan_id;

  if not found or v_plan.duration_days is null or v_plan.duration_days < 1 then
    raise exception 'PLAN_NOT_AVAILABLE';
  end if;

  insert into public.subscriptions(
    user_id, plan_id, payment_id, starts_at, ends_at, activated_by
  )
  values (
    p.user_id,
    p.plan_id,
    p.id,
    v_starts_at,
    v_starts_at + pg_catalog.make_interval(days => v_plan.duration_days),
    auth.uid()
  )
  returning id into v_sub;

  update public.payments
  set status = 'verified',
      verified_by = auth.uid(),
      verified_at = now()
  where id = p.id;

  insert into public.notifications(user_id, category, title, body)
  values (
    p.user_id,
    'premium',
    case when v_starts_at > now() then 'Premium renewal scheduled' else 'Premium activated' end,
    case
      when v_starts_at > now()
        then 'Your Premium renewal is scheduled to start when your current subscription ends.'
      else 'Your Premium is active for ' || v_plan.duration_days || ' days.'
    end
  );

  perform app.write_audit(
    'subscription.activate',
    'subscriptions',
    v_sub::text,
    jsonb_build_object(
      'payment', p.id,
      'user', p.user_id,
      'starts_at', v_starts_at,
      'ends_at', v_starts_at + pg_catalog.make_interval(days => v_plan.duration_days)
    )
  );

  return v_sub;
end
$function$;
