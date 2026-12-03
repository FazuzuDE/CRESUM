# Additional workout set logging

The approved P1 scope adds explicit drop-set sequences and an independent
performed-to-failure marker to repetition-based exercises. This document
specifies the first implementation. Existing warm-up and working set types,
the set editor, supersets and workout history provide the integration points.

The Core implementation now covers the set write, validation, volume,
recovery and backup. Extended sets use workout document schema 2 and backup
envelope 4. History sync retains these workouts locally and marks them
unsupported on the current protocol. The set editor records reductions and the
failure marker with the same durable completion. History lists reductions under
the saved set. A compatible cloud protocol and physical-device acceptance remain
separate deliveries.

Reuse [the workout engine](../lib/workout-engine.ts),
[the durable set write](../lib/workout-store.ts),
[the workout reader](../lib/workout-repository.ts) and
[shared set metrics](../lib/workout-metrics.ts). The
[cloud history contract](CLOUD_SYNC.md) describes the current protocol.

## What users record

| Entry                | Saved result                                                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Ordinary set         | The existing weight, reps and optional opposite-side reps                                                                     |
| Drop set             | One working set with a starting load and reps, followed by one to five ordered reductions, each with its actual load and reps |
| Performed to failure | An optional marker the user can add to a repetition set. For a drop set it describes the final segment                        |

Use the existing editor and its weight unit, decimal entry and previous-result
display. Add reductions within the current set. Each reduction has its own row
and removal action. Show the complete sequence in History under the parent set
and keep the failure marker visible when present. Completed history shows
actual values in the current display units. Localization, screen-reader
labels, compact-width layout and right-to-left order follow the set editor's
existing conventions.
The starting effort keeps the existing Wheel and Keypad options. The reduction
rows use numeric input and the same weight unit and per-side rules.

Drop logging is available for a working set on a repetition-based exercise.
Every reduction must have a finite, nonnegative load below the preceding
segment and a positive whole number of reps. Compare the canonical kilogram
values after unit conversion and reuse the exercise's existing weight rules.
For independent sides, validate both rep values for every segment. A
zero-load set has no lower segment. Leave zero-load ordinary sets available.
The marker is also available on ordinary repetition sets, including
unclassified and warm-up sets, and records the user's explicit choice.

An unmarked legacy or new set has unknown failure status. The marker has no
effect on set type, RIR, RPE, target completion or rest. Timed and distance
entries use their current logging flows.

## Saving, editing and rest

- Preserve the parent set ID. Store the starting effort in the parent's
  existing weight and rep fields and attach the reductions in a stable array.
  Generate a segment ID when a row is added and keep it through edits,
  retries, restore and sync. Removing one row keeps the other IDs. A deleted
  ID is never reused within that set.
- Save weight, reps, reductions, failure marker and completion together using
  the existing durable set write. Validate all entered rows before completion.
  An incomplete reduction stays in the editor until the user completes or
  removes it. Failed writes keep the previous durably saved result and use
  the existing retry or cancel flow with the same set and segment IDs.
- One save yields one completed set, one completion timestamp and at most one
  rest deadline. Reductions do not trigger intermediate rest, advance the
  workout or complete superset partners. After the whole set is saved, use
  the current superset transition first, then the current set-type and exercise
  rest rules. Keep the existing skip-rest and final-set behavior.
- Undo reopens the same set with its entered sequence and marker, clears its
  completion and removes rest tracking owned by that completion. Saving it
  again replaces the existing result. The ordinary editor and history use the
  same parent ID throughout.
- Saving a removed exercise or a permitted replacement to History transfers
  each valid completed sequence as a unit. The existing save-and-remove path
  may complete entered data only when the entire sequence validates. The
  existing discard path removes the sequence, including all reductions.
  Finishing a workout never promotes an unfinished sequence as a completed one.

## Metrics and progression

| Consumer                                                                    | Rule                                                                                                                                                              |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Completed sets, activity count and muscle participation                     | Attribute one completed set to the parent exercise                                                                                                                |
| Volume, workout recap and volume-based comparisons                          | Sum load × reps for the starting effort and each saved reduction once. For independently logged sides, add both rep counts at the segment's load                  |
| Personal records and estimated 1RM                                          | Evaluate the starting effort using the existing eligibility rules. Reductions are supplemental work and are excluded from standalone records                      |
| Previous-value suggestions, planned target checks and automatic progression | Read the parent's starting load and reps with the current exact-variant and eligibility rules. Display saved reductions separately and require fresh manual entry |
| Failure marker                                                              | Display only. It never changes a metric or progression decision                                                                                                   |

For example, 60 kg × 8 followed by 45 kg × 6 and 30 kg × 5 is one completed set
with 900 kg of volume. The 60 kg × 8 effort is the only candidate for an
ordinary set comparison. Use the same volume calculation in History, the
workout recap, Home and Progress to keep those totals consistent.

## Persistence, export and sync

- Keep the set extension optional in ordinary records. Readers validate
  segment ID uniqueness within the parent, order, bounds, exercise kind,
  per-side values and the optional true-only marker. Completed set data is
  restored as a unit. Existing records keep their saved values and unknown
  failure status.
- Protect extended local documents from silent downgrade before enabling
  writes. The current reader accepts only workout schema 1 and reconstructs
  each set from known fields. Introduce a recognized newer document version
  when extensions are first persisted and carry it through updates and active
  workout recovery. A pre-extension build must reject such a document before
  any overwrite. The new reader opens schema 1 without adding extensions.
  Use the same storage key so the pre-extension reader rejects schema 2.
- Use a new backup envelope when extensions are present. Keep the existing
  versions readable and preserve the current cardio and Core whitelist.
  Verify full restore and additive History import with the same validator.
  An older build must reject the new envelope before restoring. Existing
  duplicate-ID behavior in additive import continues to apply to the entire
  workout. Envelope 4 also preserves any saved cardio timers.
- History v4 carries workout time context, set types and exercise groups.
  Add explicit capability negotiation for set extensions before sending them.
  Carry the optional fields through publish, pull, get, conflict resolution
  and conflict copies. Older cloud protocols must reject a write that would
  lose extensions. Until a compatible server is available, retain the
  complete workout and its existing pending mutation locally. Retry when
  the capability becomes available. Ordinary workouts can use the current
  protocol when their other fields are supported.
- Routine and shared-plan prescriptions retain their existing fields. Actual
  drop loads, reps and the marker are workout history.

## Verification before enabling logging

1. Exercise the editor on a normal set, one reduction, several reductions,
   independent sides, unit changes, invalid rows, removal and marker toggling.
2. Verify failed write, cancel, retry, reopen, undo, finish, and save/discard
   during exercise removal or replacement. Assert one set identity, one
   completion and no duplicated volume.
3. Check rest precedence, skip, final set, a superset member transition and a
   superset round. Include an exercise that uses a per-type rest override.
4. Compare the results across History, recap, Home, activity counts, muscle
   participation, Progress, progression and record projections. Include an
   existing ordinary record, a warm-up, an unmarked set and a zero-load set.
5. Test active-workout recovery, older on-device documents, full backup and
   additive import, old-build rejection, cloud retry and conflict copies.
   Verify owner isolation and upgrade behavior for older clients.

The implementation order is the persistence and shared metric contract, the
editor and History display, then cloud protocol and end-to-end acceptance.
The release review includes native UI, localization and two-device sync.
