-- 0028: Require at least 70% accuracy at an HSK level in the adaptive Placement Test.
insert into public.app_settings(key, value)
values ('placement.level_accuracy', to_jsonb(0.70::numeric))
on conflict (key) do update set value = excluded.value;
