# Competitive development specification — approved 2026-11-26

## Follow-up — approved 2026-12-28

The [C28 acceptance checklist](COMPETITIVE_ACCEPTANCE_DEC28.md) refines the existing upgrade durability, Library alternatives, progression, program planning, Progress, Core finish, cardio and calendar workstreams. Preserve existing behavior and implementation gates. It does not duplicate systems or establish new features as delivered.

## Follow-up — approved 2026-12-22

The [December 20 and 22 acceptance checklist](COMPETITIVE_ACCEPTANCE_DEC22.md)
extends the existing P0–P3 workstreams. Preserve existing Core, device, CI and
release gates; do not duplicate implementations or treat competitor feature
announcements as separately approved CRESUM work.

## Follow-up — approved 2026-12-16

Extend existing workstreams; preserve Core gates. These are approved
requirements, not shipped-feature or physical-device acceptance claims.

### P0 — Universal workout data portability

Consolidate the existing [CSV importer](#p0--csv-history-import) and
[CSV export contract](#p14-csv-export) under P0. Hevy and Strong are the first
third-party adapters; CRESUM CSV already supports export and re-import.
Verify preview, explicit exercise mapping and skips, live duplicate checks,
confirmed additive import, undo and analytics recalculation. Extend the same
normalized pipeline for future sources with documented formats, unit/time-zone
semantics, fixtures and disclosed unsupported fields. CRESUM CSV roundtrips
must retain documented supported fields, not private notes or active sessions.
Full JSON backup/restore remains the separate full-fidelity path. Test repeated
imports, malformed input, kg/lb, original dates, undo after edits, cloud conflicts
and iOS/Android file picker/share acceptance.

### P1 — Additional-load availability across exercise types

Extend exact equipment loads and canonical exercise metadata. Audit every
catalog type and exact variant for whether additional resistance is applicable,
including bodyweight, assisted, machine, free-weight, cable and timed/cardio
entries. Distinguish added resistance, assistance, total/per-side load and
not applicable; do not treat assistance as positive added weight or invent
equipment availability. Reuse shared validation in entry, planning and
progression; preserve legacy history and exact manual logging where supported.
Test eligible and ineligible variants, zero load, kg/lb, backup and import.

### P1 — Adaptive session duration and exercise count

Extend the guided program builder and existing remaining-duration estimator.
Adapt proposed exercise count and session duration to selected time budget,
goals, experience, gym constraints, planned sets/rest and comparable recorded
history where available. Distinguish estimates from actual time and disclose
insufficient observations. Allow review and manual adjustment before
acceptance; do not silently remove or rewrite current work. Recalculate after
edits and test short/long budgets, supersets, cardio, missing history and
changed equipment.

### P1 — Select previous-result source

Extend the existing previous matching workout and program-start comparison,
not another history store. Allow an explicit source choice (for example
latest comparable workout, program baseline or a selected prior comparable
session), show source and date, and retain the current default until changed.
Respect exact variant, set ordinal, set type, units, side semantics and
completed comparable results. Missing data stays missing; no implicit changes
to completed sets. Test substitutions, deload, imports and absent sources.

### P1 — Exclude atypical sets from analytics

Allow explicit exclusion and reinclusion of an atypical completed set without
deleting or changing its performed weight, reps or history entry. Use stable
workout/exercise/set identity and shared eligibility for affected analytics,
records, progression and Wrapped; distinguish factual History totals from
filtered analytics and disclose exclusions. No automatic outlier deletion,
false record notifications or hidden changes. Define persistence, backup,
import/export and supported sync compatibility before implementation.
Test reversal, duplicate imports, drop segments, records and all-excluded
series. See [Progress analytics](PROGRESS_ANALYTICS.md).

### P2 — Recovery widgets after HealthKit and Health Connect

After the existing [native health integration](#p21-apple-health-and-android-health-connect)
and read permissions are accepted on signed iOS/Android builds, extend the
modular Home/Progress gallery with optional recovery context from consented
available signals. Show source, freshness, missing data and permission state;
avoid fabricated scores or medical recovery claims. Respect revocation,
offline Core, privacy, themes and widget dimensions. Exact metrics and visual
design require focused review.

### P2 — Wrapped motion, haptics and achievements

Extend the existing annual report, card export and recognition workstreams.
Use meaningful optional motion and supported haptic feedback for truthful
history-derived milestones and annual achievements, with Reduce Motion,
accessibility and user control. Retain year selection, local data and explicit
export; no automatic sharing, commercial entitlement changes or false
achievements after duplicate imports/corrections. Test sparse history, year
rollover, repeat views, exclusions, reduced motion and physical devices.

## Follow-up — approved 2026-12-12

Extend the existing workstreams below. This approval defines requirements,
not implementation, release readiness or physical-device acceptance.

### P0 — CSV history import

Extend the [History importer](../lib/history-import.ts), which appends
completed workouts by stable ID and protects active workouts. Start with a
local, read-only preview of Hevy and Strong workout exports in Profile →
Backup & restore → CSV preview. Show grouped workouts, parsed sets, rejected
rows and possible duplicates. Match a session in existing history by normalized
title and start minute, using the exported offset when present or comparing
wall times otherwise. Flag repeated numbered sets in the CSV for review.

Accept Hevy's English-column kg and lb layouts and Strong's English-column
legacy comma and current semicolon layouts. Read explicit weight units from
headers or rows and surface unknown units. Retain the source wall time for
files without an offset. Handle quoted notes, multiline records, localized
decimal separators and bounded files. Strong rest timer records are not sets.
Use UTF-8 files up to 20 MiB and 250,000 records. Keep legacy Strong weights
and distances with undeclared units unresolved for review.

During review, match exact canonical exercise names and known source variants.
Use manual selection from the canonical library for ambiguous or custom names,
and allow explicit skips. Require a choice for unlabelled nonzero weights.
Keep source wall time, using the device time zone only when the file lacks an
offset. Store supported strength sets and cardio durations. Keep explicitly
marked warm-ups and represent recorded drop-set rows as separate working sets.
Preserve the repetition count as recorded, without inventing a second side.
Keep notes, RPE and distance available in the preview because completed
history lacks equivalent source fields. Preview the counts of importable
workouts, skipped rows and duplicate workouts before asking for confirmation.

Recheck deterministic source IDs, title and start minute against live history
before a single verified append. Skip repeated numbered rows and matching
sessions. Preserve existing workouts, templates and active sessions. History,
Progress, records and muscle-map totals read the imported data through their
existing completed-history paths.

Offer undo for the last successful batch from the CSV preview and import
review. Record the original local fingerprint of each added workout. Remove
only workouts that still match those fingerprints, preserving later local
edits (including fields excluded from cloud sync), and edits already pulled
from another device. Confirm the exact eligible workout IDs and recheck them
before saving. Legacy ID-only batches show why their original contents cannot
be verified and keep all workout data. Duplicate-only
and failed attempts leave the previous batch available. Preserve manual
sessions, earlier imports and active workout state. Cloud deletion requires
a verified local undo, a matching cloud fingerprint, and an unchanged
server revision; pre-fix unverified deletion markers cannot trigger deletion. Retry unacknowledged cloud changes on sync. An explicitly reimported
workout uses a new ID when the original was undone, while duplicate detection
still uses its source identity. Keep both batch metadata and deletion intent
out of portable backup files. Native acceptance and other source adapters
remain follow-up work.

Format references: [Hevy export instructions](https://help.hevyapp.com/hc/en-us/articles/43708290987415-Exporting-Your-Data-from-Hevy),
[Hevy kg sample](https://github.com/matanabudy/workout-data-sync/blob/main/examples/hevy_export_sample.csv),
[Hevy lb layout](https://thetaperapp.com/articles/how-to-export-hevy-data/),
[Strong export instructions](https://help.strongapp.io/article/235-export-workout-data),
[Strong legacy layout](https://github.com/edvanbeinum/StrongCsvParser) and
[Strong 6 semicolon layout](https://github.com/DuarteSantos8/openGym/issues/394).

### P0 — All-theme regression coverage

Extend P0.2 and interaction continuity. Lime Tempo already uses the shared
theme across the app; do not rebuild it. Inventory every reachable screen,
nested route, sheet, modal, keyboard and timer in each supported theme and
color mode. Verify readable text, semantic colors, accessible controls,
safe areas, RTL, large text and Reduce Motion. Exercise theme changes during
an active workout, rest, draft editing and navigation; preserve all logged
sets, deadlines, drafts, saved preferences and history after relaunch.
Check iOS and Android and record uncovered routes or device-only scenarios.
No theme may silently remove features; visual differences are intentional,
not missing migration. Reuse shared theme tokens and regression fixtures.

### P1 — Exact available equipment loads

Extend P1.1, P1.2 and gym profiles. Allow an optional ordered set of actual
available loads per gym and exact exercise/equipment configuration, including
irregular values such as 18, 20, 23, 27 and 32 kg. Keep units and per-side,
total, assisted and bodyweight semantics explicit. Deduplicate and validate
finite values; do not invent availability or round to an unavailable load.
When an exact list is known, recommendations must select from that list or
retain the current actual load with an explanation. Unknown stock keeps
the existing configurable increment fallback clearly identified. Manual
logging must retain actual performed values even outside the list. Test
two gyms, kg/lb, irregular increments, deleted stock and backup/restore.

### P1 — Explain every progression recommendation

Refine the existing explain/override/dismiss rule in P1.1 and the workout
change integrity requirement approved on 2026-12-10. Show the prior comparable
completed sets, target range, relevant effort feedback when available,
available-load constraint and reason for increasing, retaining or reducing
weight or repetitions. Distinguish missing evidence from zero. Let the user
retain the previous target or dismiss the suggestion; no silent mutation of
logged sets. Reuse the same decision logic and explanation across entry points.
Test stale or insufficient data, deload, changed equipment and manual override.

### P1 — Program compatibility with gym equipment

Extend gym profiles and the program equipment checklist approved on 2026-12-06.
Before accepting a ready-made program, compare its exact requirements with
the selected gym and show missing equipment or optionally filter incompatible
programs. Treat unknown availability separately from confirmed absence.
Reuse canonical equipment IDs and existing exercise alternatives. Do not
silently substitute movements, modify programs or block manual logging.
Test no gym, partial inventory, multiple phases and equipment alternatives.

Approved 2027-01-01: extend this same check to the ready-made template list.
Offer an optional compatible-only filter; with it enabled, only confirmed
compatible templates qualify. Keep unknown availability identifiable separately
from missing equipment and allow returning to the unfiltered list. Reuse
existing compatibility results. Test toggling filters, gym switching and
partial/unknown inventories without altering templates or History.

### P1 — Understandable interactive charts

Extend the existing Progress and Library analytics and PROGRESS_ANALYTICS.md
rather than changing formulas. Provide accessible metric definitions, units,
legends, period, aggregation and source-set drilldown where applicable.
Label estimates separately from actual recorded results; explain estimated
1RM and missing data. Preserve existing source identity, unit conversions
and eligibility rules. Test empty and sparse series, overlapping muscle
participation, large history, narrow screens and assistive technology.

Approved 2027-01-01: extend Progress with a calendar-month overview defaulting
to the current month, selection of any month, preceding-month comparison and
completed workout count, duration and recorded tonnage. Reuse factual History
and existing metric contracts rather than duplicate aggregation; retain existing
rolling-period chart behavior. Label partial periods and missing data; disclose
the comparison boundaries. Test month/year rollover, leap years, original
completion-date context, empty months, multiple workouts, edits/imports, unit
changes and the incomplete current month.

### P2 — Annual personal records

Extend P1.3, immediate record feedback and existing Wrapped analytics.
Show lifetime best and selected calendar-year best separately, with metric,
date and comparable source set. Keep the current year accessible without
resetting lifetime history. Use original completion-date context and the
existing legacy fallback. Distinguish actual load, reps and estimated 1RM.
Reuse eligibility rules; no new false record notifications after import,
correction or year rollover. Test ties, empty years and corrections.

### P2 — Personal challenges after Wrapped

Extend the existing annual report and goal system. Offer an optional,
editable achievable frequency or workout-count goal informed by actual
history, with an explicit period and progress from eligible completed
workouts. Allow dismissing or stopping without penalty. No invented
progress, unsafe load targets, automatic enrollment, commercial rewards
or engagement pressure. Separate recognition from commercial entitlements.
Test sparse history, duplicate records, corrections and period boundaries.

### P3 — CRESUM web dashboard discovery

Investigate reuse of Expo Web, existing account/sync and analytics for a
desktop view of history, charts and programs. First document feasibility,
data availability, authentication, authorization, privacy, responsive layout
and cost. Prefer read-only scope and existing infrastructure; evaluate
account isolation, session expiry and local-only users. No deployment,
new paid service, vendor, data upload or backend change is authorized by
this approval. Implementation requires a separate reviewed proposal.

## Follow-up — approved 2026-12-10

These eight refinements extend existing priorities and are approved for future
delivery, not evidence of implementation or physical-device acceptance.

### P0 — Adaptive 60/120 Hz interaction

Extend P0.2 and the existing performance baseline. Measure frame pacing,
scrolling, transition smoothness and input latency on physical iOS and Android
devices at supported 60/120 Hz modes, including large histories. Respect system
refresh policy, battery/thermal limits and Reduce Motion; do not force 120 Hz
or assume every display supports it. Record device, build, observed refresh
rate, dropped frames and energy impact. Retain the existing 60 Hz acceptance
baseline; evaluate 120 Hz against its approximately 8.3 ms frame budget.

### P0 — Workout change integrity

Extend durable workout recovery and progression rather than replacing the
store. Distinguish user, program, watch and recommendation changes. Preserve
completed sets and actual values; automatic suggestions are reviewable and
never silently modify logged work. Provide explicit confirmation and a safe
undo for applied automatic changes, without overwriting subsequent user edits.
Test conflicts, retries, offline recovery, stale suggestions and restart.
Future watch integration must obey the same rules.

### P1 — Exercise order scope

Reuse existing workout and program ordering. When rearranging exercises during
a program workout, offer current session only or future program sessions as an
explicit choice. Preserve stable IDs, completed sets, timers and historical
snapshots. Future changes affect only the selected program scope, not unrelated
phases or past sessions. Test cancellation, grouped exercises, phase boundaries
and persistence.

### P1 — Program archive

Allow hiding inactive programs and restoring them without deleting history,
completion markers or reports. Keep archived program identity and metadata.
Do not silently interrupt an active workout or program; require an explicit
resolution if archiving conflicts with an active assignment. Test archive,
restore, backup and offline access.

### P1 — In-workout program baseline comparison

Extend multi-phase programs and the completed-program report. Show the initial
comparable logged weight/reps, current actual weight/reps and change for the
same exercise variant within the assigned program. Distinguish planned targets
from actuals and missing baselines from zero; preserve unit and set-type
semantics. No retrospective mutation of history. Test substitutions, deload,
phase transitions and missing comparable sets.

### P1 — Formatted notes

Extend existing exercise and program notes with emphasis, lists and links.
Keep plain-text entry simple and compatible with existing notes, backups and
supported sharing. Render links safely, require an explicit open action and
avoid executable markup. User-authored content is not auto-translated. Test
legacy notes, editing, offline use, accessibility and roundtrip.

### P2 — CRESUM Wrapped refinement

Extend the annual report approved on 2026-12-06, not a second analytics system.
Recompute from current local history after additions, edits or deletion;
support previous years, year-on-year comparison and a visible as-of date.
Respect original workout time-zone semantics and honest missing data. Export
individual cards only on explicit user action; no automatic publication.
Test year boundaries, empty years, imports, corrected records and privacy.

Approved 2027-01-01: the current year is preliminary until December 31 ends;
a closed year is final as a period, starting January 1. Always show the actual
data as-of date and readable calculation rules for each metric, including
missing-data policy and recorded versus estimated results. A final report is
still recomputed on changes to History. Test year rollover, late imports and
correction of a closed year, without auto-sharing or fabricated completeness.

### P2 — Unified integrations center

Reuse planned HealthKit, Health Connect, Strava and watch integrations in one
settings area. Display connection status, permissions, errors and supported
recovery actions per provider. Disconnection or denied permissions must not
block offline Core. Do not imply unavailable integrations are connected; no
new provider, data sharing or backend is authorized by this decision alone.
Test revocation, offline state, partial permissions and duplicate prevention.

The owner approved these priorities. Existing behavior was audited against
[develop at `ced4a99`](https://github.com/FazuzuDE/CRESUM/commit/ced4a9982aa0df8eda8db11cc41ac87db38a7fca).
The targets below guide future implementation. Physical-device acceptance
remains pending. Preserve approved interactions and all registry locales.

## Follow-up — approved 2026-12-06

The six requirements below are approved for future delivery. Current program,
history and set-entry behavior remains unchanged by this specification.

### P0 — Multi-year history performance

Extend P0.2 and P0.1 with deterministic synthetic histories containing 1,000,
5,000 and 10,000 completed workouts spread over multiple years. Cover cold and
warm launch, calendar navigation, chart loading, history search and saving a new
workout. Measure wall time and peak memory in repeatable runs; record device, OS,
build, dataset and results separately for iOS and Android. Check that results,
dates and chart totals are correct, and that saving adds exactly one record and
does not change existing records, including after relaunch. Capture a baseline
before setting or updating device-specific performance budgets. No real user data
is needed.

The [automated baseline and device checklist](P0.2_PERFORMANCE.md#multi-year-workout-history)
cover the three approved archive sizes.

### P1 — Multi-phase programs

Extend the existing program/schedule model and deload flow. Let a plan vary its
goal, sets, reps and instructions by week or phase. A phase transition or plan
edit must not rewrite completed workouts or their historical context. Verify a
multi-week plan with a deload, including transitions, edits and recovery after
relaunch. Existing single-phase programs keep their current behavior.

The schedule can read phase definitions stored with an assignment. A phase
covers one or more weeks and provides a goal, instructions and set or repetition
targets for existing exercises. The existing weekday rotation continues through
phase boundaries. A week outside the phase ranges uses the base plan. First
session reduction and manual deload use the phase-adjusted targets.

The schedule displays the current phase. A started workout captures its
phase details alongside the applied exercise targets. The history view reads
that snapshot. The weekly schedule lets users add, edit and delete phases. The editor
uses inclusive week numbers and supports individual set and repetition
targets for the existing exercises on each training day.
The plan screen uses the current theme and groups training days separately from
program settings. During an active workout, the plan offers a direct Resume
action.

### P1 — Fast text entry for sets

Add an optional offline path into the existing set editor. For example,
`Жим 60 кг 10 10 8` drafts three sets at 60 kg with 10, 10 and 8 reps. Reuse
localized exercise search, units and numeric parsing. Ask the user to resolve
ambiguous exercise names and flag unrecognized tokens instead of silently
dropping them. Preview editable sets before user confirmation. Cancellation
leaves the workout untouched; confirmation applies the reviewed draft once
through the existing logging path. No AI or network connection is required.

The set editor accepts a line for the exercise already selected in Workout.
An optional exercise name is checked against that selection using localized
search. The preview assigns values to remaining ordinary sets from the selected
set forward. Confirming saves their inputs together. Set completion uses the
existing action in Workout.

### P1 — Completed-program report

Extend Progress analytics to compare actual program results at the beginning
and end: comparable strength, completed volume, training regularity and planned
versus completed sessions. Exclude unfinished sets from performed metrics.
Distinguish no data from zero; do not imply a strength change when the same
exercise or a comparable measure is unavailable. Verify partial adherence,
deload weeks and missing comparison data without changing workout history.

### P1 — Program equipment checklist

Add an optional, editable program checklist and a pre-workout reminder for
items such as a lifting belt, straps, wraps and resistance bands. Reuse catalog
references when available and support personal items without changing global
catalog entries. Skip/dismiss must not prevent starting a workout. Checklist
or reminder state must not change set history.

### P2 — CRESUM Wrapped

Build a private annual summary from local completed workouts with workout count,
duration, training volume, records, most frequent exercises and a map of the
most-trained muscle groups. Reuse existing unit, time-zone, record and muscle
mapping rules. Verify year boundaries, empty or partial history, unit changes
and offline use. Do not send or share the report automatically.

## P0 — release reliability

### P0.1 Durable workout recovery

The [repository](../lib/workout-repository.ts) already serializes schema-v1
writes and migrates legacy data. The [store](../lib/workout-store.ts) retains
failed writes for retry. [Core tests](../lib/__tests__/workout-engine.test.ts)
exercise migration, persistence and write failure. Test process kill after
each edit, set completion and Finish; failed
writes, interrupted migration, duplicate Finish, background/foreground,
low storage and corrupted/unknown schema. Restore last durable state exactly,
never present a failed write as saved, never silently discard active data.
Preserve current V7 removal options and historical snapshots. Acceptance:
zero lost acknowledged sets, duplicate completions or silent resets in tests
and physical iOS/Android lifecycle scenarios.

### P0.2 Smooth interaction

The [back gesture](../components/BackSwipe.tsx) already respects Reduce Motion.
The [app entry](../app/index.tsx) retains Progress and Muscle Map across tab
switches. Profile release-like builds on physical iOS and Android, cold/warm image
loading, rapid tab switching, back swipe, large library, map and keyboard.
Measure frame timings, input latency and memory; proposed target at 60 Hz:
at least 95% of frames within 16.7 ms on agreed reference devices, no visible
blank image flashes or lost drafts. Record device/build and before/after traces.
Respect Reduce Motion; preserve glass layout, artwork dimensions and quality.
Do not claim a device pass from web or JavaScript export.
See the [P0.2 performance report](P0.2_PERFORMANCE.md) for implemented library
windowing, technique phase buffering, Chromium measurements and pending device
acceptance.

### P0.3 Fast set entry

The [entry sheet](../components/SetEntrySheet.tsx) supports wheel and exact
keypad input, copying the previous set, and reviewing a batch before applying
values to incomplete sets. [Set-entry logic](../lib/set-entry.ts) preserves
completed sets, exact decimals and both sides, with equipment-aware kg/lb
increments. The focused set supports Repeat followed by explicit completion
through the ordinary rest flow. Profile sets the weight unit with a manual
override and a device-region default (US lb, otherwise kg).

Verify the two-tap repeat path, invalid values, cancellation, navigation,
locale switching, storage compatibility and keyboard/accessibility behavior.
Physical iOS and Android interaction acceptance is pending.

### P0.4 Locked-phone timers

The [engine](../lib/workout-engine.ts) stores a rest deadline and
the [workout screen](../components/Workout.tsx) refreshes its clock on app-state
changes. [Cardio](../lib/cardio-timer.ts) tracks elapsed time and a running
interval separately. Validate each timer across lock and resume. Investigate
native notifications and
permission-denied fallback; avoid duplicates on skip, finish or reset.
Acceptance: displayed elapsed/remaining time within one second of expected
on resume in controlled tests; device checks for lock, background, process kill,
clock changes, silent mode and denied notification permissions. OS delivery
is best effort, not an exact alarm guarantee.
See [P0.4 timer recovery](P0.4_TIMER_RECOVERY.md) for the scoped fixes,
notification boundary and device checklist.

## P1 — training value

### P1.1 RIR/RPE and double progression

C28-03 first increment (#688). `authoredProgressionEvidence` requires an explicitly enabled template ID and compares barbell or dumbbell work in the same gym for one exact exercise. The latest comparable session supplies actual loads in kg, repetitions by side and failure flags. Missing results stay empty. A tied session time, repeated exercise or changed working set count prevents a comparison. Session effort stays separate from set reserve. The current gym supplies the increment or available levels in the selected unit when configured. The selector does not change workouts. #690 adds [confirmed progression](PRODUCT.md#2026-12-29--smart-progression-in-raw-gym-v11-690) with a profile switch per plan, current equipment settings and single-set undo. Configured machines and cables require explicit increments.

The [calibration draft in PR #17](https://github.com/FazuzuDE/CRESUM/pull/17)
derives a starting load from an actual saved completed set for supported
external-load exercises. It remains separate from the shipped workout model
and from recurring progression. Reuse that constraint when designing optional RIR
(repetitions in reserve) and RPE (perceived effort) with unknown distinct from
zero. Propose next load only from comparable completed working sets of the
same exact exercise/equipment; target rep range and available load increment
are configurable. Example: 3 x 12 at 60 kg within 8–12 and adequate reserve
may suggest 62.5 kg. Otherwise retain load or suggest review; never infer
strength from demographics or prescribe maximal effort. Explain, override,
dismiss; store actual separately. Test missing feedback, failed sets, unit
conversion, paired/assisted/bodyweight variants and backup compatibility.
Exact thresholds and scale UX need review before implementation.

### P1.2 Equipment settings and historical notes

The [workout model](../lib/workout-model.ts) retains exercise identity and
per-workout snapshots. Store optional gym/equipment-specific seat, backrest, grip, other settings
and exercise/template/session notes. Copy defaults into a workout snapshot;
later edits never rewrite history. Distinguish settings from actual variant
identity and preserve old IDs. Test two gyms, repeated sessions, backup/import,
offline use and missing settings. Free text is never auto-translated.

### P1.3 Personal records and previous comparison

Existing [analytics](PROGRESS_ANALYTICS.md) cover safe volume, estimated
Epley 1RM, selected-period bests and top logged weight. Set entry already shows
the previous matching set. Add explicit lifetime and newly achieved PRs,
comparable rep records and an overview of the previous matching workout. Exclude
unfinished sets, distinguish zero-load/paired sets and estimated 1RM from
measured strength; no false PR after import or ties. Test source consistency
across History, Progress, Library and active workout.

### P1.4 CSV export

**Priority updated 2026-12-16: P0** within universal data portability.
The historical section number is retained for existing links.

Profile → Backup & restore → Export workout history as CSV shares a local
snapshot of completed workouts on iOS and Android and downloads it on web.
The UTF-8 file uses a BOM, comma delimiters, and fixed English column names.
Each completed set, drop segment, and recorded cardio exercise uses one row.
The columns include stable workout, exercise, set and segment IDs, ISO UTC
timestamps, recorded start/finish offsets and zone names where available,
canonical kg, repetitions per side, set type, session effort, failure,
observed rest and cardio duration. Durations use milliseconds. User-entered
text uses CSV quote escaping and formula protection.

The [JSON backup](../lib/local-backup.ts) remains the full-fidelity restore
format. Active workouts and private exercise/program notes stay outside the
CSV. Completed workouts have no note field. The CSV preview accepts CRESUM
exports up to 40 MiB, with up to 250,000 records. The picker checks the schema
header before loading a file larger than 20 MiB. CRESUM exercise IDs bypass manual
matching. Invalid workout groups are skipped as a unit. CRESUM imports match
duplicates by original or derived workout ID, not by title and start minute.
Hevy and Strong keep their existing matching rules. The review
and undo use the same history paths as other CSV sources. Observed rest is
restored when the file includes its planned duration. Physical device acceptance
remains pending. See the
[CSV import workstream](#p0--csv-history-import) for Hevy and Strong.

### P1.5 Plate and warm-up calculator

The current editor adjusts entered weight by equipment type. Add a calculator
with configurable bar mass, plate inventory, unit and target total. For a
symmetric bar subtract bar mass then divide by two; show per-side plates and
achievable total if target impossible. Distinguish machine/dumbbell semantics.
Warm-up suggestions are optional, editable, conservative and marked separately
from working sets; no automatic completion. Test odd increments, kg/lb,
insufficient inventory and targets below bar mass.

The plate calculator opens from the barbell set editor and uses the selected
workout unit. It prefers fewer plates for a given total and lists the closest
achievable total at or below the target. Enter the available pairs for each
listed denomination and adjust the bar weight. Using the result changes the
weight draft. Warm-up suggestions remain a separate slice.

### P1.6 Cardio and endurance

The [cardio screen](../components/CardioCountdown.tsx) already offers an
adjustable countdown and start/pause controls. Active workouts pause cardio
when changing exercises and [History](../components/WorkoutHistory.tsx)
shows measured duration. Build on this for endurance trends and optional
distance, pace/speed, resistance/incline and heart rate when supplied.
Distinguish planned and actual, elapsed and active time, manual and sensor
source; no fabricated calories or distance. Compare like equipment/units,
show time/distance/pace trends; no mixing with strength tonnage.
Test pause/resume, finish, reset, offline and missing metrics.

## P2 — platform integrations after Core gates

### P2.1 Apple Health and Android Health Connect

The current app has no HealthKit or Health Connect bridge. Design native
integration with least-privilege per-type permissions and
explicit opt-in. Start with supported workout export; evaluate read access
separately. Stable external IDs and provenance prevent duplicates/loops;
permission denial/revocation and offline use never block Core. No health
data upload to unrelated services. Verify current platform SDK/store rules,
privacy disclosures and real signed builds before acceptance.

### P2.2 Apple Watch and Wear OS

The current app has no paired watch client. Phase one covers the active
session, set completion and rest timer. Handle phone/watch
reconnection, offline queue, deterministic conflict resolution and duplicate
prevention. Define authority before coding; preserve phone-only logging.
Validate actual paired devices, locked phone, disconnected watch and
permission/battery behavior. Native build work is separate from Expo Go.

## P3 — discovery only until preceding gates

### P3.1 GPS, AI coach and nutrition

These are discovery items. Use separate specifications and PRs for route
recording, coaching and nutrition. GPS: explicit location consent, pause,
route privacy and battery tests. AI: opt-in, explainable history-based
suggestions, no medical claims, no automatic history mutation, privacy/cost
review. Nutrition: start with interoperability, sourced data and explicit
user entry; no unverified calorie or medical advice. No backend/vendor,
subscription, data-sharing or launch decision is approved by priority alone.

## Delivery rules

P0 first; P1 in focused PRs after affected P0 gates; P2 native feasibility
after stable Core; P3 discovery only. Existing approved localization/artwork
work and open PRs remain separate. Each PR: inspect current develop and tests,
avoid duplicate implementations, preserve history/offline behavior, translate
all new app text in every registry locale, run npm run check and affected
exports; physical acceptance recorded separately. Follow PR_VERSIONING.md.

## Follow-up — approved 2026-11-28

Baseline: develop 0.3.48; PRs #336, #346, #347 and #348 merged.
The following nine additions refine existing priorities, not nine replacement
implementations. Source inspection is targeted; native acceptance remains open.

### P0 — Recovery and notification reconciliation

Extend P0.1/P0.4, not the persistence engine from scratch. PR #346 already
waits for durable set writes before showing completion. The workout model
stores restEndsAt and Workout.tsx refreshes on AppState changes; the current
package has no expo-notifications dependency. Verify any existing native
notification mechanism before introducing one. On startup reconcile only
notifications owned by CRESUM's active session and timer identity with durable
state. Cancel stale reminders after finish, skip, removal, reset or expiration;
do not resurrect finished sessions or deliver duplicate reminders. Test real
device reboot, process death, locked screen, permission denial and deadline
changes; distinguish UI notifications from OS delivery. Never require
notifications for offline logging.

### P0 — Individual rest preferences

The active Workout can save a default rest duration by canonical exercise ID.
Editing an exercise or attachment in a local plan can set that plan's duration.
Both fields accept 0–3600 whole seconds. Zero skips the next rest; clearing the
field removes that preference. The plan's saved duration is copied into new
active workouts and duplicated plans. Full local backups include both settings.

Precedence is the active exercise's temporary range choice, an existing
legacy session-wide override, the explicit saved plan duration, the plan's
authored minimum, the exercise default, and the workout's base duration
(90 seconds for new workouts). A legacy session can use its saved duration as
its base. Changes apply on the next set completion and preserve an active
deadline and Restart's duration. The range choice applies to that exercise
snapshot only. The shared-plan protocol retains its existing target fields.

### P1 — Set types and supersets

Extend the existing rest engine and exercise group infrastructure; existing
exercise groups are not proof of superset scheduling. Add optional warm-up
versus working set identity and per-type rest, plus explicit ordered superset
membership and rest between members/rounds. Preserve actual set logging,
manual navigation and editing; do not silently complete another exercise.
Legacy sets retain their prior meaning; do not invent historical warm-up
classification. Review analytics inclusion and progression eligibility,
and test partial rounds, removed members, reordering and restart.

The first delivery adds optional set types and per-type rest settings scoped
to the current workout. The existing rest timer, restart and notification
flow use the selected duration. A follow-up adds ordered pairs of individual
strength exercises in active workouts, with separate member and round rest.
Completed-history protocol v3 persists set types and makes queued typed
workouts eligible for automatic retry. Deployment and a two-device
acceptance check remain separate from the migration and repository tests.

### P1 — Muscle statistics granularity

Reuse MuscleProgress.tsx, muscle-participation.ts, muscle-exercise-discovery.ts
and existing area/group hierarchy, source set details and period filters.
Add a view switch between existing individual muscle IDs and larger groups.
Count unique source sets within each group using stable workout/exercise/set
identity, with primary/secondary overlap explicitly defined. Never add
overlapping counts as unique total or infer anatomical intensity from counts.
Keep existing masks, red highlights, period and drill-down. Test overlap,
unknown exercise, zero counts and current versus completed history.

Approved 2027-01-01: show completed-set counts and the actual basis of highlight
intensity in the selected period with clear legends or details. Keep factual
counts distinct from estimated muscle participation, and do not present either
as measured physiological load. No new stimulus coefficients or recovery claims
are approved. Verify unknown/unmapped coverage, overlapping roles, zero counts,
period changes and consistency with source-set drilldown.

### P1 — Missing exercise suggestion

ExerciseLibrary.tsx already provides localized search and filters. Add an
optional suggestion action for genuine no-match queries; distinguish filtered
results from absent catalog entries. Show a reviewable draft with exercise
name/equipment and optional details. No automatic submission, account
requirement or inclusion of personal workout data. Preserve offline search;
define opt-in delivery, moderation and retention separately before launch.
Use EXERCISE_ADDITION_WORKFLOW.md for accepted additions; no automatic
canonical ID creation. Test empty search, filters, cancellation and offline.

### P1 — Progression after a break

Extend P1.1 and review deferred calibration PR #17. Use time since the last
comparable completed working set, actual performance and available equipment.
After a meaningful gap offer a conservative, explainable reduction or
reassessment rather than blindly increasing load. No fixed gap/percentage
approved yet; review thresholds and evidence before implementation. Manual
and explicit plan values keep their priority (PR #348); recommendations never
rewrite history. Test missing history, imports, timezones, partial fragments
and different variants.

### P1 — Library frequency and recency sorting

ExerciseLibrary.tsx receives optional history and currently calls
searchLocalizedExercises with query/muscle/equipment. Extend the shared
result projection rather than duplicate search. Offer existing order,
most frequently performed and most recently performed. Proposed frequency
metric: count distinct eligible completed sessions, not individual sets;
recency: last eligible completed set/session. Define handling of fragments
consistently with #348 and analytics; grouped variants must avoid double
counting. Never-trained exercises sort after trained ones with stable ties.
Preserve search relevance, filters and localized labels; test absent history,
aliases, grouped variants, ties and selection state.

### P2 — Direct BLE heart-rate sensors

Separate native feasibility task after Core gates. package.json currently
has no BLE-specific dependency. Evaluate standard Bluetooth Heart Rate
Service, explicit permission and connection, reconnect, device identity,
timestamped samples and source provenance. Missing samples remain missing;
show stale/disconnected state and never fabricate a pulse. Keep logging
independent of sensor availability. Review battery, privacy, OS restrictions,
HealthKit/Health Connect deduplication and signed-device testing. No vendor
or dependency selected by this approval.

### P2 — Coach PDF report

Reuse validated History/Progress projections and local sharing infrastructure.
Allow date range, preview and explicit export/share of completed workouts,
actual sets, volume and clearly labeled estimated 1RM. Optional notes and
heart rate are excluded by default unless explicitly selected. No automatic
coach delivery or cloud upload; no claim of saving until the platform
confirms where possible. Handle localized dates/units, fonts, RTL, empty
periods, pagination and privacy. PDF complements CSV and JSON backup; not an
import format. No PDF engine selected yet.

All nine directions are approved; detailed precedence, metrics and technical
options above are proposed engineering acceptance rules. Recheck live code
before each implementation PR, run all required checks and translate all
new app-controlled text into every current registry locale.

## Follow-up — approved 2026-11-30

Baseline: develop 0.3.75, merged PR #375. Targeted inspection of workout
model, engine, repository, templates, Workout, cardio timer, analytics,
backup and package dependencies. These twelve approved directions extend
existing workstreams; acceptance rules below are engineering proposals,
not shipped features.

### P0 — Interaction continuity

Extend P0.2 and DESIGN_SYSTEM.md. Keep established control locations,
navigation, gestures, glass and V7 interactions unless an approved change
or measured usability defect justifies moving them. Reuse shared components.
Regression-test core paths, tab/root navigation, keyboard dismissal,
back gestures, accessibility, RTL and 320/390 px layouts. Compare interaction
counts before and after; avoid increasing the steps needed to log a set.
No new parallel navigation framework.

### P0 — Upgrade durability

Extend P0.1 using workout-repository.ts schema-v1 validation, legacy migration
and existing backup contracts. Test upgrading from representative supported
older builds with an active workout, completed history, custom plans,
personalization, units, language, rest settings and pending timer state.
Preserve IDs, timestamps, exact values and acknowledged writes. Test interrupted
migration, low storage, unknown versions and retry; no silent reset. Use
installed-build upgrade tests on iOS/Android in addition to fixture tests.
Do not change native identifiers or schema versions merely for PR numbering.

The upgrade durability tests load a synthetic, frozen fixture with the keys
and layout used by 0.3.75. The fixture covers an active workout and rest
deadline, history, a custom plan, exercise rest preferences, profile, manual
weight units and language, and a running program cardio timer. A separate
legacy fixture simulates a rejected migration write and verifies that retry
keeps the source documents and restores one copy of each workout.

The frozen 0.3.75 fixture also exercises the current store's record and Finish
transactions from both running and expired rest deadlines. A rejected set
write and a rejected Finish leave the last acknowledged bytes intact; a fresh
repository/store load simulates process loss. Record again, retry Finish once,
and compare exact completed set IDs, weights, reps, timestamps, previous
history, templates, rest preferences and independent profile/language/cardio
records. Concurrent/repeated Finish cannot duplicate the workout. These are
synthetic repository tests, not evidence of an installed older signed binary.

The [C28-01 upgrade tests](../lib/__tests__/upgrade-durability.test.ts)
also use a frozen synthetic 0.7.21 superset. Check template and live member
IDs, exact paired loads, the transition from member to round rest after
a rejected write, and a single completion across cold reloads. Count the
stored pair total once in volume. Keep the template group when the active
session ends. Completed round history remains separate. An unknown schema,
a missing member or an invalid pair display must leave the saved document
untouched and allow retry when readable data becomes available.

Installed-build acceptance is still pending. On each platform, write the
same representative data in an earlier installable build, record the
build and values, and install the candidate over it without clearing data.
Check the first offline launch, resume and finish the active workout, then
relaunch to verify history contains the completion exactly once. Repeat
with a running rest deadline and after its expiry. Record the real device,
OS, both builds and results.

### P1 — Temporary exercise alternatives

The active template or program workout offers **Replace exercise** for
repetition-based, ungrouped exercises that still have sets to complete.
The existing offline Library search and equipment filters show exact variants
with the same movement category, at least one shared primary muscle, and the
same bilateral/per-side format. Exclude variants already in another row.
An exact variant is an option for the current circumstances. The user chooses
what is appropriate and can select the original exercise again in the picker.

The active row keeps its position and planned identity. An alternative starts
with the remaining slots, its own history, and no copied load or rest override.
Returning to the original restores the saved prescription for those slots.
V7 offers cancellation, saving entered sets under the performed exercise as a
separate History entry, or discarding them. The replacement and any History
entry are committed together. Unstarted supersets keep their order and rest
settings. A replacement detaches an affected superset after either member has
progress. Attachment groups and timed exercises use their existing flows.

Local history, progress and backup track the performed exercise. Local history
and backup retain the planned identity as context. Completed cloud history
syncs the performed exercise and its sets using the current protocol. The
original planned identity and active substitution remain device-local.

### P1 — Gym profiles

The first P1.2 slice covers local gym profiles, equipment availability and
machine settings keyed by exact exercise ID. Profile selects the gym for
subsequent workouts. Workout shows the snapshot and nonblocking equipment
availability; History shows the captured gym and exercise settings. Full
local backup/restore and reset use the existing workout document. No account
or location is needed. Template-level notes and cloud gym data are outside
this slice. Physical iOS and Android acceptance is pending.

### P1 — Deload

The first release supports an explicitly planned reduction for one week of an
assigned strength program. The [schedule projector](../lib/training-programs/schedule.ts)
already identifies the program week and slots using the assignment and local
calendar dates. The [workout store](../lib/workout-store.ts) already starts an
active session with the selected slot, and records actual sets independently
of the prescription. Extend those entry points so Home and the program screen
use the same approved adjustments.

#### Activation and duration

- Offer an optional action to plan a deload for a specific current or future
  week of the active assignment. Show the week dates, affected sessions and
  reason for reduced training stress. The user explicitly confirms or
  dismisses the plan. Selecting a week is a scheduling choice.
- Volume reduction is the starting option. Let the user reduce the number of
  working sets and optionally lower an explicit planned weight. Show each
  authored target beside the editable adjustment. A changed working-set
  target must be a positive integer below the baseline. Compare planned
  weights in the existing stored unit and accept only supported nonnegative
  values below a known baseline. Preserve warm-up sets, rep targets and rest
  settings. When a weight or working-set baseline is unavailable, leave that
  dimension unchanged. Apply only to eligible repetitions-based strength
  exercises with an unambiguous working prescription.
- Require at least one confirmed reduction. Leave timed/cardio work unchanged.
  Preserve exercise identities, superset/attachment order and required set
  invariants. If a change would break group structure or cannot be mapped
  unambiguously to a revised prescription, show the conflict before start
  and keep the affected baseline until the user reviews it.
- Use the assignment-relative week index and its existing seven local
  calendar days. The plan applies to eligible scheduled starts in that week.
  Keep the normal schedule and slot completion rules. Missed slots stay
  missed. Discarding a workout or training on fewer days does not extend the plan.

#### Start, return and history

- Apply the temporary target when the scheduled session starts, without
  editing the program definition, assignment or saved templates. Capture the
  planned deload context alongside the workout for recovery and History.
  A finish after the week boundary still belongs to the captured workout.
  Edits or cancellation apply to unstarted sessions. Confirmation failures
  retain the draft and leave the previous durable plan available.
- Return to the underlying target for the next scheduled week. Show the
  ordinary target for review before start and preserve explicit manual set
  edits. If the user wants another reduced week, require a new explicit plan.
  Missing feedback leaves recovery status unknown. An interrupted deload has
  the same calendar boundary as a completed one.
- History identifies planned deload sessions and reports actual completed
  working sets and loads. Those sets remain valid for factual History and
  volume. Exclude them from any future ordinary double-progression inputs
  and keep their targets distinct from missed work or a return after a break.
  Include the plan and captured workout context in full local backups.
  Keep deload metadata device-local in the first release. Verify cloud
  history merging preserves local context and continues to sync performed sets.

#### Evidence and recommendation boundary

The international Delphi consensus supports reducing training volume. It
describes several ways to do so and did not establish a standardized
dose or schedule. A randomized trial tested one week of complete training
cessation during a nine-week program and did not test continuing training
with reduced sets or load. These sources support the direction of an
optional reduction. They do not establish universal trigger thresholds,
load percentages or readiness criteria.

- Bell et al., _Sports Medicine - Open_ (2023),
  [Delphi consensus](https://doi.org/10.1186/s40798-023-00633-0).
- Coleman et al., _PeerJ_ (2024),
  [one-week training cessation trial](https://doi.org/10.7717/peerj.16777).

Activation in the first release is user-confirmed. Automatic proposals based
on perceived effort or performance await shipped P1.1 inputs and evidence
for validated decision thresholds. Any later proposal must explain its
basis in comparable working-set data. Missing RIR/RPE, missed sessions and
a single low-performance session are insufficient to trigger it.

#### Acceptance

Verify selection, edit, cancel and save retry. Compare the same projected
program slot from Home and the program screen. Test no eligible baseline,
explicit load edits in kg/lb, missed sessions, a resumed workout across a
week boundary, and confirmation before a second deload week. Reopen after
process death. Verify the next ordinary target, accurate History, backup
round-trip, legacy reads and cloud merge. Confirm that a reduced target
never rewrites completed sets or creates an artificial progression signal.
Use the existing review controls and verify localized copy, screen readers
and large text on both mobile platforms.

### P1 — Session effort

The saved-workout summary offers optional subjective session effort
on a 1–10 scale, separate from set RPE/RIR; missing remains unknown. Saving
the workout must not depend on answering. Store against the completed workout
ID, preserve backup/import semantics and allow explicit correction. Do not
infer physiological recovery or upload to health platforms without consent.
Test skip, retry, duplicates, old history and accessibility.

### P1 — Actual rest duration

Start measuring when a completed set starts the existing rest timer. End the
measurement when the user explicitly selects **Start set**. Countdown expiry
and adjustments to the remaining time leave the measurement open and preserve
the original planned duration. Skip, restart, manual exercise changes and
completion without an explicit start leave actual rest unknown. Rest after a
superset member uses the existing between-member or between-round target.
A zero-second target follows the existing no-timer path.

Keep the in-progress measurement with the active workout so it survives app
recovery. An end timestamp earlier than the start leaves the result unknown.
Forward device-clock changes can affect a recovered measurement. History shows
planned and actual values on the preceding set, and older sets retain their
existing display. Full local backup includes rest measurements. Cloud history
continues to sync sets, and a matching cloud update preserves local rest data.

### P1 — HIIT

Cardio Countdown offers an HIIT setup before cardio starts. Set work and
rest durations in seconds and choose a round count. The timer alternates work
and rest and ends after the final work phase. Zero rest runs work phases
consecutively. Optional haptic cues play in the foreground.

The existing timer saves its start and accumulated time. Phase, deadline
and elapsed work intervals are derived on reopen or after device reboot.
Pause holds the current phase. History shows elapsed work intervals against
the plan, including partial sessions. Timer completion leaves saving to the
existing workout controls. The HIIT timer schedules no background reminders.

### P1 — Separate activity analytics

The Progress period includes a separate strength and cardio breakdown. It counts
known repetition-based strength sets and their volume, timed cardio and HIIT
elapsed time, and completed sets without a supported classification. Mixed
sessions can contribute to both totals. Embedded timer data takes priority
over the scheduled cardio sidecar for the same workout and activity.
Deduplication uses stable workout, exercise snapshot and set identifiers.
Stretching, ordinary activity and distance need recorded sources before
they can be reported separately.

### P1 — Workout Live Activity and Android ongoing display

Promoted from the P2 rest preview on 2026-12-03. Reuse the committed workout
start and persisted P0.4 deadline. Show elapsed workout time between rests,
and the countdown and next exercise during rest. Expanded views show the
focused set and available weight and reps. Profile controls the persistent
display preference. Existing completion alerts retain their permission and
lifecycle. Finish, discard and local reset clear the active display.

- On iOS, a local Live Activity supplies Lock Screen and Dynamic Island UI.
  The widget uses the rest deadline as its stale date so it can return to
  elapsed workout time when ActivityKit refreshes the stale view while the
  app is suspended. iOS controls visibility and refresh timing.
- On Android 8 and later, an ongoing notification shows the native stopwatch
  or countdown. An expired countdown can disappear while the app is suspended
  and is reconciled when CRESUM resumes. Older native clients keep the rest
  display and older Android versions retain the completion alert.
- Tap the display to open Workout. The expanded **Add 30 seconds** and
  **Skip rest** actions open Workout and apply against the same active workout
  and unexpired deadline. Repeated and stale actions cannot change a different
  rest. The workflow is offline.
- Expo Go keeps the in-app timer. Use signed native preview builds to accept
  tap and long press, lock-screen privacy, rest expiry while suspended,
  extension and skip, relaunch during and after rest, finish/discard/reset,
  permission changes, preference restoration and notification shade behavior.

### P2 — Private progress photo diary

Optional user-selected photos with dates, private app-local storage by default,
comparison and explicit deletion/export. Reuse existing body-measurement
history without inferring health or body composition from images. Review
OS backup exclusions, encryption/access protection, metadata stripping and
retention before implementation. No automatic cloud upload, sharing or
inclusion in coach reports. Test permissions, interrupted imports, storage
limits, reset, deletion and backup policy. No image vendor selected.
The [engineering specification](PRIVATE_PROGRESS_PHOTOS.md) defines the
native storage boundary and the device evidence required before exposure.

### P3 — Voice set entry

Discovery only. Optional explicit microphone activation, localized parsing
of weight/unit/reps and reviewable draft using existing set-entry validation.
No automatic set completion; manual input and plan precedence stay intact.
Handle ambiguity, noise, incorrect units, offline/permission denial and
cancellation. Evaluate on-device recognition first, consent and data retention
before any network service. No background listening or vendor commitment.

All twelve directions are approved. Merge overlapping requirements into
their owning workstreams, preserve prior decisions and recheck source before
implementation. All new app-controlled text requires every registry locale.
Native acceptance and detailed UX/algorithm choices remain separate.

## Follow-up — approved 2026-12-02

Baseline: develop 0.4.19; PR #419 merged, photo prototype #420 open.
Targeted audit of workout-model, engine, repository, history, analytics,
Home layout and product contracts. Eight approved directions extend existing
workstreams. Acceptance rules below are proposed, not implementation claims.

### P0 — Original workout time zone

Extend P0.1 and History/calendar contracts. WorkoutSession currently records
epoch timestamps without an original zone. Capture the IANA zone at session
start and completion context where available, including offset/local date
when needed for durable display. Preserve absolute instants and define one
consistent original completion-day policy for History and calendar; do not
silently change rolling elapsed-time analytics. Legacy/imported records with
unknown zone remain unknown, using the existing display fallback explicitly.
Review backup, sharing, cloud capability and fragment identity compatibility.
Test midnight, travel, DST gaps/folds, unavailable zone, older snapshots and
offline upgrades. Do not infer location or request GPS.

Implementation captures and persists the original offsets and available zone
IDs for started and finished sessions. History and both Home calendars use the saved
completion day, with device-local display for older records missing context.
Backups preserve both values without a file-format change. History sync v4
preserves the fields through publish, pull and conflict resolution. A device
with a history server below v4 queues time-context workouts locally until the
capability is available. Older clients need an app update to sync records
carrying this context.

### P0 — Diagnostics and feedback

Reuse existing error/retry and sync status flows. Provide a Profile feedback
entry for bug reports and improvement suggestions. Reuse the planned missing
exercise suggestion transport where appropriate. Optional diagnostic preview
may include app/build version, OS, device model and bounded sanitized error
codes; exclude workout contents, identity, tokens, file paths and secrets
by default. Explicit consent before sharing, no background telemetry added
by this approval. Define local draft, offline failure, deletion/retention,
rate limiting and delivery success semantics. No provider or backend selected.

The first mobile Profile feedback screen keeps a bounded draft in memory while
the screen is open. Leaving the screen discards it. A user can share their text
through the OS share sheet and choose a destination. Optional technical details
show the app version and platform (iOS system version or Android API level)
before sharing. Cancellation and handoff preserve the draft. A failed handoff
offers a retry with the same text. CRESUM cannot confirm delivery through the
selected app. Direct support intake and server-side retention remain open.

On iOS and Android, the user can choose existing photos, screenshots or videos
with the system gallery picker and remove them before sharing. Up to five files
and 20 MB total fit in a single ZIP with the message and any opted-in details.
The share sheet lets the user choose the receiving app and recipient. Exports
use the app cache and older exports are pruned on the next export after 24
hours. A failed or dismissed share leaves the draft and selection available.

### P1 — Additional set types

Extend the existing warmup/working SetType, per-type rest, set editor and
superset support. Add explicit drop-set sequences with actual load/reps for
each segment and an optional independent performed-to-failure marker; failure
is not necessarily a mutually exclusive set type or an inferred RIR value.
Rest-pause and Myo-reps remain later discovery. Define rest, volume, record
eligibility and progression rules, stable segment identity, undo/removal,
backup/import and cloud capability before enabling. Do not reinterpret legacy
sets or duplicate volume; unsupported sync must preserve local logs.

See [Additional workout set logging](WORKOUT_SET_EXTENSIONS.md) for the first
implementation contract and its verification cases. The editor and History
display use the implemented Core persistence, shared volume and backup.
History v5 carries the extended data. Database deployment and device
acceptance are pending.

### P1 — Remaining workout duration estimate

Extend existing workout/rest/cardio and observed-rest data, not another timer.
Estimate unfinished planned work, remaining current rest, superset transitions,
cardio and exercise changes using comparable measured history where available.
Clearly label estimates, use a range or honest insufficient-data state,
and distinguish actual elapsed time from predicted completion. Recompute
after user edits, pause, skip or substitution; no fabricated measured set
duration. Test zero remaining work, incomplete history, supersets, HIIT,
clock changes and mixed activities. No fixed duration defaults approved.

The Workout header shows a rounded minute range when the remaining strength
work has observations from at least two comparable workouts. The estimate
uses the recorded start after rest and the next completion as a proxy for
logging a set. Missing observations show the insufficient-data state.
The history scan considers up to 20 distinct workouts without cardio.
Cardio-only and mixed sessions do not use up those slots because the saved
timers cannot reliably separate intervening cardio from strength-set time.
The existing timers supply remaining rest and cardio. Comparable exercise
changes can add the recorded time beyond the programmed rest. Unobserved
setup, future pauses and interruptions are outside the estimate. The current
workout is projected offline without writing new timing data.

### P1 — Home customization and compact mode

Reuse lib/home-layout.ts and its version-1 HomeLayoutRepository, which already
preserve order/visibility of week, primary, summary, latest and templates.
Primary start/resume cannot be hidden. Extend existing editor with optional
compact density and additional approved analytics modules only where absent.
Keep the current default layout, glass, branding, accessibility touch targets,
and user's saved ordering. Provide reset and safe migration of preferences.
Test long-press/reorder, hidden modules, narrow screens, large text, RTL,
offline persistence and existing installations. No second layout repository.

The layout editor previews regular or compact spacing between its widget rows.
Save applies the density to Home and stores it with the existing layout.
Older layouts open at regular density. Reset restores the default layout and density.

### P1 — Immediate personal record feedback

Extend P1.3 and the existing shared estimated-1RM projection. Compare an
eligible durably saved working set with comparable prior lifetime records
for the exact exercise variant and metric. Distinguish weight, repetitions
and estimated 1RM; never compare incompatible variants or label an estimate
as measured strength. Nonblocking notification after successful persistence,
not on draft edits; no duplicate alerts after retry, restart, import or sync.
Define first-record, ties, undo and warm-up eligibility. Preserve current
set/rest flow and accessibility; visual design needs focused review.

The live notification celebrates strict improvements over a prior comparable
set in completed History or the active workout. History workouts with a finish
time after the newly recorded set are excluded. Weight and estimated 1RM
compare positive loads. Repetitions compare the same load, including bodyweight.
Assisted machine variants compare repetitions at the same assistance.
The first comparable entry establishes the baseline. Ties, warm-ups, paired-side
sets, drop sets and cardio do not trigger this notification. Undo clears the
notice. Re-completing the same set during the active app session does not repeat it.

### P2 — Strava interoperability

Feasibility after Core gates. Verify current official API scopes, partner
terms, supported activity fields and whether structured strength sets are
actually writable; do not promise unavailable endpoints. Start with explicit
opt-in export of supported completed activities, stable external IDs,
idempotent retries and no duplicate HealthKit/Health Connect uploads.
Keep unsupported fields local, show truthful partial export, allow disconnect
and revoke access. No background publication, token exposure or vendor
contract approved. Native and end-to-end account testing are separate.

### P3 — External AI assistants

Discovery only, alongside P3.1 AI coach. Evaluate an optional read-only,
least-privilege interface for user-selected statistics with scoped consent,
revocation, expiration and data minimization. Keep offline logging independent.
Do not expose raw credentials, private photos or unrelated history. Treat
external content as untrusted; no automatic program edits, set writes or
medical advice. Any future write access needs separate approval and explicit
user confirmation. Review privacy, provider terms, security and cost before
choosing a protocol or vendor.

All eight directions are approved. Recheck live source before each focused
PR, preserve existing work and all registry locales, and keep physical-device
acceptance separate from automated checks.
