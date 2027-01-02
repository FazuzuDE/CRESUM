begin;
do $$
begin
  if has_function_privilege('anon', 'public.get_completed_workout_v7(text)', 'EXECUTE')
     or has_function_privilege('anon', 'public.pull_completed_workouts_v7(text,integer)', 'EXECUTE')
     or has_function_privilege('anon', 'public.publish_completed_workout_v7(text,text,text,bigint,jsonb)', 'EXECUTE')
     or has_function_privilege('anon', 'public.resolve_completed_workout_v7(text,text,text,bigint,text,text,jsonb)', 'EXECUTE') then
    raise exception 'Anonymous clients can call History v7';
  end if;
end $$;
insert into auth.users(id) values
 ('97300000-0000-4000-8000-000000000001'),
 ('97300000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','97300000-0000-4000-8000-000000000001',true);
do $$
declare
  plain jsonb := '{
    "workout_id":"plain","template_id":"plan","name":"Lift",
    "started_at_ms":0,"finished_at_ms":100,"current_exercise_index":0,
    "rest_duration_seconds":90,"rest_override_seconds":null,"program_slot":null,
    "exercises":[{"exercise_index":0,"exercise_id":"e","library_id":"barbell-bench-press",
      "name":"Bench","muscle":"Chest","target":null,"sets":[
        {"set_index":0,"set_id":"s","weight":"60","reps":"8","other_side_reps":null,"completed_at_ms":50,"set_type":"working"}
      ]}]
  }'::jsonb;
  extended jsonb;
  bad jsonb;
  receipt jsonb;
  result jsonb;
begin

  if not (public.get_equipment_group_capabilities() @> '{"historySupersets":1}') then
    raise exception 'Missing superset capability';
  end if;
  plain := jsonb_set(plain,'{exercises,1}',
    (plain #> '{exercises,0}') || '{"exercise_id":"f","exercise_index":1,"sets":[]}'::jsonb);
  extended := plain || '{"supersets":[{"exerciseIds":["f","e"],"memberRestSeconds":0,"roundRestSeconds":90}]}'::jsonb;
  receipt := public.publish_completed_workout_v7('plain','linked','device',null,extended);
  if public.get_completed_workout_v7('plain')->'workout' is distinct from extended
    or public.pull_completed_workouts_v7('0',50)->'changes'->0->'workout' is distinct from extended then
    raise exception 'Lost ordered membership';
  end if;
  begin
    perform public.publish_completed_workout_v6('plain','old-write','device',1,plain);
    raise exception 'Older client erased membership';
  exception when feature_not_supported then null;
  end;
  begin
    perform public.pull_completed_workouts_v5('0',50);
    raise exception 'Older client read a lossy snapshot';
  exception when feature_not_supported then null;
  end;
  foreach bad in array array[
    jsonb_set(extended,'{supersets,0,exerciseIds,1}','"f"'),
    jsonb_set(extended,'{supersets,0,exerciseIds,1}','"missing"'),
    jsonb_set(extended,'{supersets,0,roundRestSeconds}','3601'),
    jsonb_set(extended,'{supersets,1}',extended #> '{supersets,0}')
  ] loop
    begin
      perform public.publish_completed_workout_v7('plain','bad','device',1,bad);
      raise exception 'Invalid group accepted';
    exception when invalid_parameter_value then null;
    end;
  end loop;
  result := public.resolve_completed_workout_v7('plain','copy-linked','device',1,'both','another',extended);
  if result #> '{copy,workout,supersets}' is distinct from extended->'supersets' then
    raise exception 'Lost membership on copy';
  end if;
  perform public.publish_completed_workout_v7('another','unlink','device',1,jsonb_set(plain,'{workout_id}','"another"'));
  if public.get_completed_workout_v6('another')->'workout' ? 'supersets' then
    raise exception 'Plain revision still linked';
  end if;
end $$;
rollback;
