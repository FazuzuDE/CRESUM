begin;
insert into auth.users(id) values
 ('94100000-0000-4000-8000-000000000001'),
 ('94100000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','94100000-0000-4000-8000-000000000001',true);
do $$
declare
 plain jsonb := '{
   "workout_id":"plain","template_id":"plan","name":"Lift",
   "started_at_ms":0,"finished_at_ms":100,"current_exercise_index":0,
   "rest_duration_seconds":90,"rest_override_seconds":null,"program_slot":null,
   "exercises":[{"exercise_index":0,"exercise_id":"e","library_id":"bench",
     "name":"Bench","muscle":"Chest","target":null,"sets":[
       {"set_index":0,"set_id":"s1","weight":"45","reps":"12","other_side_reps":null,"completed_at_ms":30},
       {"set_index":1,"set_id":"s2","weight":"60","reps":"8","other_side_reps":null,"completed_at_ms":50},
       {"set_index":2,"set_id":"s3","weight":"60","reps":"8","other_side_reps":null,"completed_at_ms":70}
     ]}]
 }'::jsonb;
 typed jsonb;
 malformed jsonb;
 receipt jsonb;
 page jsonb;
 result jsonb;
 bad jsonb;
begin
 if not (public.get_equipment_group_capabilities() @> '{"historyProtocol":2,"historySetTypes":1}'::jsonb) then
   raise exception 'Missing typed-history capabilities';
 end if;
 perform public.publish_completed_workout('plain','plain-submit','device',null,plain);
 if public.get_completed_workout_v3('plain')->'workout' is distinct from plain
    or public.get_completed_workout_v2('plain')->'workout' is distinct from plain then
   raise exception 'Legacy snapshots must stay unclassified and keep their shape';
 end if;

 typed := jsonb_set(plain,'{workout_id}','"typed"');
 typed := jsonb_set(typed,'{exercises,0,sets,0,set_type}','"warmup"');
 typed := jsonb_set(typed,'{exercises,0,sets,1,set_type}','"working"');
 foreach bad in array array['"other"'::jsonb,'1'::jsonb,'["warmup"]'::jsonb] loop
   malformed := jsonb_set(typed,'{exercises,0,sets,0,set_type}',bad);
   begin
     perform public.publish_completed_workout_v3('typed','bad-submit','device',null,malformed);
     raise exception 'Invalid type accepted';
   exception when invalid_parameter_value then null;
   end;
 end loop;
 receipt := public.publish_completed_workout_v3('typed','typed-submit','device',null,typed);
 if public.publish_completed_workout_v3('typed','typed-submit','device',null,typed) is distinct from receipt then
   raise exception 'Retry must reuse the original mutation receipt';
 end if;
 if public.get_completed_workout_v3('typed')->'workout' is distinct from typed then
   raise exception 'GET must preserve the types of individual sets';
 end if;
 page := public.pull_completed_workouts_v3('0',50);
 if jsonb_array_length(page->'changes') <> 2 or page->'changes'->1->'workout' is distinct from typed then
   raise exception 'Pull lost the types or the retry duplicated a workout';
 end if;

 begin
   perform public.get_completed_workout('typed');
   raise exception 'Legacy GET exposed typed history';
 exception when feature_not_supported then null;
 end;
 begin
   perform public.get_completed_workout_v2('typed');
   raise exception 'v2 GET exposed typed history';
 exception when feature_not_supported then null;
 end;
 begin
   perform public.pull_completed_workouts_v2('0',50);
   raise exception 'v2 pull exposed typed history';
 exception when feature_not_supported then null;
 end;
 begin
   perform public.publish_completed_workout_v2('typed','old-write','device',1,jsonb_set(plain,'{workout_id}','"typed"'));
   raise exception 'v2 write erased typed history';
 exception when feature_not_supported then null;
 end;
 begin
   perform public.resolve_completed_workout_v2('typed','old-resolution','device',1,'cloud',null,null);
   raise exception 'v2 conflict resolution exposed typed history';
 exception when feature_not_supported then null;
 end;
 result := public.resolve_completed_workout_v3('typed','copy-resolution','device',1,'both','typed-copy',typed);
 if result->'original'->'workout' is distinct from typed
    or result->'copy'->'workout' is distinct from jsonb_set(typed,'{workout_id}','"typed-copy"') then
   raise exception 'Conflict resolution lost set types';
 end if;
end $$;

select set_config('request.jwt.claim.sub','94100000-0000-4000-8000-000000000002',true);
do $$
begin
 if public.get_completed_workout_v3('typed') is not null
    or jsonb_array_length(public.pull_completed_workouts_v3('0',50)->'changes') <> 0 then
   raise exception 'Typed history crossed the account boundary';
 end if;
end $$;
rollback;
