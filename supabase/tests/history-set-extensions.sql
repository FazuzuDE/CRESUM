begin;
do $$
begin
  if has_function_privilege('anon', 'public.get_completed_workout_v5(text)', 'EXECUTE')
     or has_function_privilege('anon', 'public.pull_completed_workouts_v5(text,integer)', 'EXECUTE')
     or has_function_privilege('anon', 'public.publish_completed_workout_v5(text,text,text,bigint,jsonb)', 'EXECUTE')
     or has_function_privilege('anon', 'public.resolve_completed_workout_v5(text,text,text,bigint,text,text,jsonb)', 'EXECUTE') then
    raise exception 'Anonymous clients can call History v5';
  end if;
end $$;
insert into auth.users(id) values
 ('94300000-0000-4000-8000-000000000001'),
 ('94300000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','94300000-0000-4000-8000-000000000001',true);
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
  if not (public.get_equipment_group_capabilities() @> '{"historyTimeContext":1,"historySetExtensions":1}') then
    raise exception 'Missing extension capability';
  end if;
  perform public.publish_completed_workout_v4('plain','plain-submit','device',null,plain);
  if public.get_completed_workout_v4('plain')->'workout' is distinct from plain
     or public.get_completed_workout_v5('plain')->'workout' is distinct from plain then
    raise exception 'Ordinary v4 snapshot changed';
  end if;
  extended := jsonb_set(plain, '{workout_id}', '"extended"');
  extended := jsonb_set(extended, '{exercises,0,sets,0,performed_to_failure}', 'true');
  extended := jsonb_set(extended, '{exercises,0,sets,0,drop_segments}',
    '[{"id":"a","weight":"45","reps":"6"},{"id":"b","weight":"30","reps":"5"}]');

  foreach bad in array array[
    jsonb_set(extended, '{exercises,0,sets,0,performed_to_failure}', 'false'),
    jsonb_set(extended, '{exercises,0,sets,0,drop_segments}', '[]'),
    jsonb_set(extended, '{exercises,0,sets,0,drop_segments,1,id}', '"a"'),
    jsonb_set(extended, '{exercises,0,sets,0,drop_segments,1,weight}', '"45"'),
    jsonb_set(extended, '{exercises,0,sets,0,drop_segments,1,reps}', '"text"'),
    jsonb_set(extended, '{exercises,0,sets,0,drop_segments,1,otherSideReps}', '"3"'),
    jsonb_set(extended, '{exercises,0,sets,0,set_type}', '"warmup"')
  ] loop
    begin
      perform public.publish_completed_workout_v5('extended','bad-submit','device',null,bad);
      raise exception 'Invalid set extension accepted';
    exception when invalid_parameter_value then null;
    end;
  end loop;

  receipt := public.publish_completed_workout_v5('extended','extended-submit','device',null,extended);
  if public.publish_completed_workout_v5('extended','extended-submit','device',null,extended) is distinct from receipt
     or public.get_completed_workout_v5('extended')->'workout' is distinct from extended
     or public.pull_completed_workouts_v5('0',50)->'changes'->1->'workout' is distinct from extended then
    raise exception 'History v5 lost ordered segments, failure marker or mutation receipt';
  end if;
  begin
    perform public.get_completed_workout_v3('extended');
    raise exception 'v3 GET exposed extended history';
  exception when feature_not_supported then null;
  end;
  begin
    perform public.pull_completed_workouts_v4('0',50);
    raise exception 'v4 pull exposed extended history';
  exception when feature_not_supported then null;
  end;
  begin
    perform public.publish_completed_workout_v4('extended','old-write','device',1,jsonb_set(plain,'{workout_id}','"extended"'));
    raise exception 'v4 overwrote extended history';
  exception when feature_not_supported then null;
  end;
  begin
    perform public.resolve_completed_workout_v4('extended','old-resolve','device',1,'cloud',null,null);
    raise exception 'v4 conflict resolution exposed extended history';
  exception when feature_not_supported then null;
  end;
  result := public.resolve_completed_workout_v5('extended','copy-resolution','device',1,'both','extended-copy',extended);
  if result->'original'->'workout' is distinct from extended
     or result->'copy'->'workout' is distinct from jsonb_set(extended,'{workout_id}','"extended-copy"') then
    raise exception 'Conflict copy lost set details';
  end if;
end $$;

select set_config('request.jwt.claim.sub','94300000-0000-4000-8000-000000000002',true);
do $$
begin
  if public.get_completed_workout_v5('extended') is not null
     or jsonb_array_length(public.pull_completed_workouts_v5('0',50)->'changes') <> 0 then
    raise exception 'Extended set data crossed accounts';
  end if;
end $$;
rollback;

begin;
do $$
begin
  if has_function_privilege('anon', 'public.get_completed_workout_v6(text)', 'EXECUTE')
     or has_function_privilege('anon', 'public.pull_completed_workouts_v6(text,integer)', 'EXECUTE')
     or has_function_privilege('anon', 'public.publish_completed_workout_v6(text,text,text,bigint,jsonb)', 'EXECUTE')
     or has_function_privilege('anon', 'public.resolve_completed_workout_v6(text,text,text,bigint,text,text,jsonb)', 'EXECUTE') then
    raise exception 'Anonymous clients can call History v6';
  end if;
end $$;
insert into auth.users(id) values
 ('94300000-0000-4000-8000-000000000001'),
 ('94300000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','94300000-0000-4000-8000-000000000001',true);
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
  if not (public.get_equipment_group_capabilities() @> '{"historyTimeContext":1,"historySetExtensions":1,"historyLoadEvidence":1}') then
    raise exception 'Missing extension capability';
  end if;

  extended := jsonb_set(plain, '{exercises,0,sets,0,load_evidence}',
    '{"loadSetup":{"kind":"bar","bar":"20","perSide":false},"csvLoadOrigin":{"basis":"plates","source":"Strong","value":"40","unit":"kg"}}');
  receipt := public.publish_completed_workout_v6('plain','load-submit','device',null,extended);
  if public.get_completed_workout_v6('plain')->'workout' is distinct from extended
    or public.pull_completed_workouts_v6('0',50)->'changes'->0->'workout' is distinct from extended then
    raise exception 'Lost confirmed bar or import source';
  end if;
  begin
    perform public.publish_completed_workout_v5('plain','old-write','device',1,plain);
    raise exception 'Older client erased load evidence';
  exception when feature_not_supported then null;
  end;
  begin
    perform public.pull_completed_workouts_v4('0',50);
    raise exception 'Older client read a lossy snapshot';
  exception when feature_not_supported then null;
  end;
  result := public.resolve_completed_workout_v6('plain','copy-load','device',1,'both','another',extended);
  if result #> '{copy,workout,exercises,0,sets,0,load_evidence}' is distinct from
      extended #> '{exercises,0,sets,0,load_evidence}' then raise exception 'Lost evidence on copy'; end if;
end $$;
rollback;
