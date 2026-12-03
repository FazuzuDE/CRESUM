-- History v5 carries the optional details stored on a completed workout set.
alter table public.completed_workout_sets
  add column drop_segments jsonb,
  add column performed_to_failure boolean check (performed_to_failure);

create function cresum_private.history_effort_volume(e jsonb, other_key text)
returns double precision language plpgsql immutable security invoker set search_path=pg_catalog as $$
declare
  load_text text := replace(btrim(e->>'weight'), ',', '.');
  reps_text text := btrim(e->>'reps');
  other_text text := btrim(e->>other_key);
  other_reps double precision := 0;
begin
  if jsonb_typeof(e->'weight') is distinct from 'string'
    or jsonb_typeof(e->'reps') is distinct from 'string'
    or load_text !~ '^[0-9]+([.][0-9]+)?$'
    or reps_text !~ '^[0-9]+$' or reps_text::float8 <= 0 then
    return null;
  end if;
  if other_text is not null then
    if jsonb_typeof(e->other_key) is distinct from 'string'
      or other_text !~ '^[0-9]+$' or other_text::float8 <= 0
      or other_text::float8 > 9007199254740991 then
      return null;
    end if;
    other_reps := other_text::float8;
  end if;
  return load_text::float8 * (reps_text::float8 + other_reps);
exception when numeric_value_out_of_range or invalid_text_representation then
  return null;
end $$;

create function cresum_private.valid_history_set_extensions(s jsonb, library_id text)
returns boolean language plpgsql immutable security invoker set search_path=pg_catalog as $$
declare
  segment jsonb;
  segment_id text;
  ids text[] := array[]::text[];
  total_volume double precision;
  stage_volume double precision;
  prior_load double precision;
  stage_load double precision;
begin
  if not (s ? 'drop_segments' or s ? 'performed_to_failure') then return true; end if;
  if (s ? 'performed_to_failure') and s->'performed_to_failure' <> 'true'::jsonb then
    return false;
  end if;
  total_volume := cresum_private.history_effort_volume(s, 'other_side_reps');
  if total_volume is null then return false; end if;
  prior_load := replace(btrim(s->>'weight'), ',', '.')::float8;
  if library_id = 'bodyweight-step-up' and prior_load <> 0 then return false; end if;
  if not (s ? 'drop_segments') then return true; end if;
  if s->>'set_type' is distinct from 'working'
    or jsonb_typeof(s->'drop_segments') is distinct from 'array' then
    return false;
  end if;
  if jsonb_array_length(s->'drop_segments') not between 1 and 5 then return false; end if;
  for segment in select value from jsonb_array_elements(s->'drop_segments') loop
    segment_id := segment->>'id';
    if jsonb_typeof(segment) is distinct from 'object'
      or jsonb_typeof(segment->'id') is distinct from 'string'
      or btrim(segment_id) = '' or length(segment_id) > 160
      or segment_id = any(ids)
      or (segment ? 'otherSideReps') <> (s->>'other_side_reps' is not null)
      or segment->'otherSideReps' = 'null'::jsonb then
      return false;
    end if;
    stage_volume := cresum_private.history_effort_volume(segment, 'otherSideReps');
    if stage_volume is null then return false; end if;
    stage_load := replace(btrim(segment->>'weight'), ',', '.')::float8;
    if stage_load >= prior_load then return false; end if;
    total_volume := total_volume + stage_volume;
    ids := array_append(ids, segment_id);
    prior_load := stage_load;
  end loop;
  return true;
exception when numeric_value_out_of_range then
  return false;
end $$;

alter function cresum_private.valid_history_workout(jsonb)
  rename to valid_history_workout_without_set_extensions;
create function cresum_private.valid_history_workout(w jsonb)
returns boolean language plpgsql immutable security invoker set search_path=pg_catalog as $$
begin
  if not cresum_private.valid_history_workout_without_set_extensions(w) then return false; end if;
  return not exists (
    select 1
    from jsonb_array_elements(w->'exercises') e(exercise)
    cross join lateral jsonb_array_elements(e.exercise->'sets') s(workout_set)
    where not cresum_private.valid_history_set_extensions(s.workout_set, e.exercise->>'library_id')
  );
end $$;
revoke all on function cresum_private.history_effort_volume(jsonb,text),
  cresum_private.valid_history_set_extensions(jsonb,text),
  cresum_private.valid_history_workout(jsonb),
  cresum_private.valid_history_workout_without_set_extensions(jsonb) from public,anon,authenticated;

create or replace function cresum_private.read_history_workout(owner_id uuid, entity_id text)
returns jsonb language sql stable security invoker set search_path=pg_catalog as $$
 select jsonb_build_object(
  'workout_id',w.workout_id,'template_id',w.template_id,'name',w.name,
  'started_at_ms',w.started_at_ms,'finished_at_ms',w.finished_at_ms,
  'current_exercise_index',w.current_exercise_index,'rest_duration_seconds',w.rest_duration_seconds,
  'rest_override_seconds',w.rest_override_seconds,'program_slot',w.program_slot,
  'exercises',coalesce((select jsonb_agg(jsonb_build_object(
   'exercise_index',e.exercise_index,'exercise_id',e.exercise_id,'library_id',e.library_id,
   'name',e.name,'muscle',e.muscle,'target',e.target,
   'sets',coalesce((select jsonb_agg(jsonb_build_object(
    'set_index',s.set_index,'set_id',s.set_id,'weight',s.weight,'reps',s.reps,
    'other_side_reps',s.other_side_reps,'completed_at_ms',s.completed_at_ms)
    || case when s.set_type is null then '{}'::jsonb
            else jsonb_build_object('set_type',s.set_type) end
    || case when s.drop_segments is null then '{}'::jsonb
            else jsonb_build_object('drop_segments',s.drop_segments) end
    || case when s.performed_to_failure is null then '{}'::jsonb
            else jsonb_build_object('performed_to_failure',true) end
    order by s.set_index)
    from public.completed_workout_sets s where s.user_id=e.user_id and s.workout_id=e.workout_id and s.exercise_index=e.exercise_index),'[]'::jsonb)) || case when e.exercise_group is null then '{}'::jsonb else jsonb_build_object('exercise_group',e.exercise_group) end order by e.exercise_index)
   from public.completed_workout_exercises e where e.user_id=w.user_id and e.workout_id=w.workout_id),'[]'::jsonb))
 || case when w.start_time_context is null then '{}'::jsonb
         else jsonb_build_object('start_time_context',w.start_time_context) end
 || case when w.finish_time_context is null then '{}'::jsonb
         else jsonb_build_object('finish_time_context',w.finish_time_context) end
 from public.completed_workouts w where w.user_id=owner_id and w.workout_id=entity_id
$$;

create or replace function cresum_private.publish_completed_workout(
 p_workout_id text,p_mutation_id text,p_device_id text,p_expected_revision bigint,p_workout jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
 owner_id uuid:=auth.uid(); fingerprint text; receipt cresum_private.workout_mutations%rowtype;
 current_root public.completed_workouts%rowtype; next_revision bigint; change_id bigint;
 e jsonb; s jsonb; result jsonb;
begin
 if owner_id is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_workout_id is null or p_mutation_id is null or btrim(p_mutation_id)='' or p_device_id is null or btrim(p_device_id)=''
  or (p_expected_revision is not null and (p_expected_revision<1 or p_expected_revision>9007199254740991))
  or (p_workout is null and p_expected_revision is null) then
  raise exception 'Invalid history request' using errcode='22023';
 end if;
 if p_workout is not null and (not cresum_private.valid_history_workout(p_workout)
  or p_workout->>'workout_id' is distinct from p_workout_id) then
  raise exception 'Invalid history snapshot' using errcode='22023';
 end if;
 -- Held until transaction commit: same-owner sequence allocation follows commit order.
 perform pg_advisory_xact_lock(hashtextextended(owner_id::text, 0));
 fingerprint:=encode(sha256(convert_to(jsonb_build_object('id',p_workout_id,'device',p_device_id,
  'revision',p_expected_revision,'workout',p_workout)::text,'UTF8')),'hex');
 select * into receipt from cresum_private.workout_mutations m where m.user_id=owner_id and m.mutation_id=p_mutation_id;
 if found then
  if receipt.request_hash<>fingerprint then raise exception 'Mutation ID reused' using errcode='22023'; end if;
  return receipt.result;
 end if;
 select * into current_root from public.completed_workouts w where w.user_id=owner_id and w.workout_id=p_workout_id for update;
 if found then
  if current_root.revision is distinct from p_expected_revision or current_root.deleted_at is not null then
   raise exception 'History revision conflict' using errcode='40001';
  end if;
  next_revision:=current_root.revision+1;
 else
  if p_expected_revision is not null or p_workout is null then raise exception 'History revision conflict' using errcode='40001'; end if;
  next_revision:=1;
 end if;
 insert into public.sync_devices(user_id,device_id) values(owner_id,p_device_id) on conflict(user_id,device_id) do nothing;
 if p_workout is null then
  update public.completed_workouts set revision=next_revision,deleted_at=clock_timestamp()
   where user_id=owner_id and workout_id=p_workout_id;
 else
  insert into public.completed_workouts(user_id,workout_id,source_device_id,name,template_id,started_at_ms,finished_at_ms,
   current_exercise_index,rest_duration_seconds,rest_override_seconds,program_slot,
   start_time_context,finish_time_context,revision)
  values(owner_id,p_workout_id,p_device_id,p_workout->>'name',p_workout->>'template_id',
   (p_workout->>'started_at_ms')::float8,(p_workout->>'finished_at_ms')::float8,(p_workout->>'current_exercise_index')::integer,
   (p_workout->>'rest_duration_seconds')::float8,(p_workout->>'rest_override_seconds')::float8,nullif(p_workout->'program_slot','null'::jsonb),
   p_workout->'start_time_context',p_workout->'finish_time_context',1)
  -- INSERT triggers require revision 1 before conflict resolution; UPDATE uses the checked next revision.
  on conflict(user_id,workout_id) do update set
   name=excluded.name,template_id=excluded.template_id,started_at_ms=excluded.started_at_ms,finished_at_ms=excluded.finished_at_ms,
   current_exercise_index=excluded.current_exercise_index,rest_duration_seconds=excluded.rest_duration_seconds,
   rest_override_seconds=excluded.rest_override_seconds,program_slot=excluded.program_slot,
   start_time_context=excluded.start_time_context,finish_time_context=excluded.finish_time_context,revision=next_revision;
  delete from public.completed_workout_exercises where user_id=owner_id and workout_id=p_workout_id;
  for e in select value from jsonb_array_elements(p_workout->'exercises') loop
   insert into public.completed_workout_exercises(user_id,workout_id,exercise_index,exercise_id,library_id,name,muscle,target,exercise_group)
   values(owner_id,p_workout_id,(e->>'exercise_index')::integer,e->>'exercise_id',e->>'library_id',e->>'name',e->>'muscle',nullif(e->'target','null'::jsonb),nullif(e->'exercise_group','null'::jsonb));
   for s in select value from jsonb_array_elements(e->'sets') loop
    insert into public.completed_workout_sets(user_id,workout_id,exercise_index,set_index,set_id,weight,reps,other_side_reps,completed_at_ms,set_type,drop_segments,performed_to_failure)
    values(owner_id,p_workout_id,(e->>'exercise_index')::integer,(s->>'set_index')::integer,s->>'set_id',s->>'weight',s->>'reps',s->>'other_side_reps',(s->>'completed_at_ms')::float8,s->>'set_type',s->'drop_segments',(s->>'performed_to_failure')::boolean);
   end loop;
  end loop;
 end if;
 insert into cresum_private.workout_changes(user_id,workout_id) values(owner_id,p_workout_id) returning sequence into change_id;
 result:=jsonb_build_object('revision',next_revision,'changeSequence',change_id::text);
 insert into cresum_private.workout_mutations(user_id,mutation_id,request_hash,result) values(owner_id,p_mutation_id,fingerprint,result);
 return result;
end $$;

-- Older clients cannot materialize these fields. Keep their reads and writes
-- available for ordinary history and reject the extended payloads explicitly.
create function cresum_private.require_unextended_history(v jsonb)
returns void language plpgsql immutable security invoker set search_path=pg_catalog as $$
begin
  if coalesce(jsonb_path_exists(v,'$.**.drop_segments'),false)
    or coalesce(jsonb_path_exists(v,'$.**.performed_to_failure'),false) then
    raise exception 'Update the application to sync workout set details' using errcode='0A000';
  end if;
end $$;
revoke all on function cresum_private.require_unextended_history(jsonb) from public,anon,authenticated;
grant execute on function cresum_private.require_unextended_history(jsonb) to authenticated;

create or replace function cresum_private.require_untimed_history(v jsonb)
returns void language plpgsql immutable security invoker set search_path=pg_catalog as $$
begin
  perform cresum_private.require_unextended_history(v);
  if coalesce(jsonb_path_exists(v,'$.**.start_time_context'),false)
    or coalesce(jsonb_path_exists(v,'$.**.finish_time_context'),false) then
    raise exception 'Update the application to sync workout time zones' using errcode='0A000';
  end if;
end $$;

create or replace function public.publish_completed_workout_v4(p_workout_id text,p_mutation_id text,p_device_id text,p_expected_revision bigint,p_workout jsonb)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
  perform cresum_private.require_unextended_history(p_workout);
  perform cresum_private.require_unextended_history(cresum_private.get_completed_workout(p_workout_id));
  return cresum_private.publish_completed_workout(p_workout_id,p_mutation_id,p_device_id,p_expected_revision,p_workout);
end $$;
create or replace function public.resolve_completed_workout_v4(p_workout_id text,p_mutation_id text,p_device_id text,p_expected_revision bigint,p_choice text,p_copy_id text,p_workout jsonb)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
  perform cresum_private.require_unextended_history(p_workout);
  perform cresum_private.require_unextended_history(cresum_private.get_completed_workout(p_workout_id));
  return cresum_private.resolve_completed_workout(p_workout_id,p_mutation_id,p_device_id,p_expected_revision,p_choice,p_copy_id,p_workout);
end $$;

create or replace function public.get_completed_workout_v4(p_workout_id text)
returns jsonb language plpgsql stable security invoker set search_path=pg_catalog as $$
declare result jsonb;
begin
  result:=cresum_private.get_completed_workout(p_workout_id);
  perform cresum_private.require_unextended_history(result);
  return result;
end $$;
create or replace function public.pull_completed_workouts_v4(p_after text default '0',p_limit integer default 50)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
declare result jsonb;
begin
  result:=cresum_private.pull_completed_workouts(p_after,p_limit);
  perform cresum_private.require_unextended_history(result);
  return result;
end $$;

create function public.get_completed_workout_v5(p_workout_id text)
returns jsonb language sql stable security invoker set search_path=pg_catalog as $$select cresum_private.get_completed_workout(p_workout_id)$$;
create function public.pull_completed_workouts_v5(p_after text default '0',p_limit integer default 50)
returns jsonb language sql security invoker set search_path=pg_catalog as $$select cresum_private.pull_completed_workouts(p_after,p_limit)$$;
create function public.publish_completed_workout_v5(p_workout_id text,p_mutation_id text,p_device_id text,p_expected_revision bigint,p_workout jsonb)
returns jsonb language sql security invoker set search_path=pg_catalog as $$select cresum_private.publish_completed_workout(p_workout_id,p_mutation_id,p_device_id,p_expected_revision,p_workout)$$;
create function public.resolve_completed_workout_v5(p_workout_id text,p_mutation_id text,p_device_id text,p_expected_revision bigint,p_choice text,p_copy_id text,p_workout jsonb)
returns jsonb language sql security invoker set search_path=pg_catalog as $$select cresum_private.resolve_completed_workout(p_workout_id,p_mutation_id,p_device_id,p_expected_revision,p_choice,p_copy_id,p_workout)$$;
revoke all on function public.get_completed_workout_v5(text),public.pull_completed_workouts_v5(text,integer),
  public.publish_completed_workout_v5(text,text,text,bigint,jsonb),
  public.resolve_completed_workout_v5(text,text,text,bigint,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.get_completed_workout_v5(text),public.pull_completed_workouts_v5(text,integer),
  public.publish_completed_workout_v5(text,text,text,bigint,jsonb),
  public.resolve_completed_workout_v5(text,text,text,bigint,text,text,jsonb) to authenticated;

create or replace function public.get_equipment_group_capabilities()
returns jsonb language sql stable security invoker set search_path=pg_catalog as $$
  select '{"historyGroups":1,"historyProtocol":2,"historySetTypes":1,"historyTimeContext":1,"historySetExtensions":1,"sharedPlan":2}'::jsonb
$$;
