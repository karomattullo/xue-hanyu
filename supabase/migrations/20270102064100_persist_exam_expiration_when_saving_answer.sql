do $migration$
declare
  v_definition text;
  v_replacement text := E'return; -- Persist the expired status; raising here would roll back this transaction.';
begin
  select pg_get_functiondef('public.save_exam_answer(uuid,uuid,jsonb)'::regprocedure)
    into v_definition;

  if position('raise exception ''EXPIRED'';' in v_definition) = 0 then
    raise exception 'Expected EXPIRED branch was not found; migration stopped safely.';
  end if;

  v_definition := replace(
    v_definition,
    'raise exception ''EXPIRED'';',
    v_replacement
  );

  execute v_definition;
end
$migration$;