begin;
insert into auth.users(id) values
 ('94200000-0000-4000-8000-000000000001'),
 ('94200000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','94200000-0000-4000-8000-000000000001',true);
do $$
declare
 legacy jsonb := '{
   "workout_id":"legacy","template_id":"plan","name":"Travel",
   "started_at_ms":1796164200000,"finished_at_ms":1796167800000,
   "current_exercise_index":0,"rest_duration_seconds":90,
   "rest_override_seconds":null,"program_slot":null,"exercises":[]
 }'::jsonb;
 timed jsonb;
 bad jsonb;
 result jsonb;
begin
 if not (public.get_equipment_group_capabilities() @> '{"historyTimeContext":1}'::jsonb) then
   raise exception 'Missing time context capability';
 end if;
 perform public.publish_completed_workout_v3('legacy','legacy-submit','device',null,legacy);
 if public.get_completed_workout_v4('legacy')->'workout' is distinct from legacy then
   raise exception 'Legacy workout was modified';
 end if;
 timed := legacy || '{
   "workout_id":"timed",
   "start_time_context":{"timeZone":"America/New_York","utcOffsetMinutes":-300},
   "finish_time_context":{"utcOffsetMinutes":345}
 }'::jsonb;
 foreach bad in array array['null'::jsonb, '{"utcOffsetMinutes":1440}'::jsonb,
    '{"utcOffsetMinutes":2.5}'::jsonb, '{"utcOffsetMinutes":0,"timeZone":null}'::jsonb]
 loop
   begin
     perform public.publish_completed_workout_v4(
       'timed','bad-submit','device',null,jsonb_set(timed,'{finish_time_context}',bad));
     raise exception 'Invalid time context accepted';
   exception when invalid_parameter_value then null;
   end;
 end loop;
 result := public.publish_completed_workout_v4('timed','timed-submit','device',null,timed);
 if public.publish_completed_workout_v4('timed','timed-submit','device',null,timed) is distinct from result
    or public.get_completed_workout_v4('timed')->'workout' is distinct from timed
    or public.pull_completed_workouts_v4('0',50)->'changes'->1->'workout' is distinct from timed then
   raise exception 'V4 history lost time context or the mutation receipt';
 end if;
 begin
   perform public.pull_completed_workouts_v3('0',50);
   raise exception 'V3 pull lost time context';
 exception when feature_not_supported then null;
 end;
 begin
   perform public.get_completed_workout_v2('timed');
   raise exception 'V2 get lost time context';
 exception when feature_not_supported then null;
 end;
 begin
   perform public.publish_completed_workout('timed','legacy-write','device',1,legacy || '{"workout_id":"timed"}');
   raise exception 'Legacy write can erase time context';
 exception when feature_not_supported then null;
 end;
 begin
   perform public.publish_completed_workout_v3('timed','v3-write','device',1,legacy || '{"workout_id":"timed"}');
   raise exception 'V3 write can erase time context';
 exception when feature_not_supported then null;
 end;
 result := public.resolve_completed_workout_v4('timed','copy','device',1,'both','timed-copy',timed);
 if result->'copy'->'workout' is distinct from (timed || '{"workout_id":"timed-copy"}'::jsonb) then
   raise exception 'Conflict copy lost time context';
 end if;
end $$;

select set_config('request.jwt.claim.sub','94200000-0000-4000-8000-000000000002',true);
do $$
begin
 if public.get_completed_workout_v4('timed') is not null
    or jsonb_array_length(public.pull_completed_workouts_v4('0',50)->'changes') <> 0 then
   raise exception 'Time context crossed the account boundary';
 end if;
end $$;
rollback;
