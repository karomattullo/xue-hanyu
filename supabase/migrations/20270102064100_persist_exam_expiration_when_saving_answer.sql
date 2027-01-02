do $migration$
declare
  v_definition text;
begin
  select pg_get_functiondef($signature$public.save_exam_answer(uuid,uuid,jsonb)$signature$::regprocedure)
    into v_definition;

  if position($old$raise exception 'EXPIRED';$old$ in v_definition) = 0 then
    raise exception using message = $message$Expected EXPIRED branch was not found; migration stopped safely.$message$;
  end if;

  v_definition := replace(
    v_definition,
    $old$raise exception 'EXPIRED';$old$,
    $new$return; -- Persist expired status; raising here would roll back this transaction.$new$
  );

  execute v_definition;
end
$migration$;