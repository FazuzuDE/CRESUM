# CRESUM — Product Definition

## 2027-01-02 — Saved workouts 04.1 (#738)

Personal workouts in Raw Gym offer editing, an independently named copy,
cover and gym selection, eligible smart progression and confirmed deletion.
Copies have fresh IDs. Keep exercises, groups, slots, targets and pauses.
A saved binding can follow the active gym, explicitly use Any gym or point
to a branch. Changing the binding never changes the active gym. Keep that
choice across edits. Built-ins can be copied or hidden and restored in Gym
and Profile. Keep the assigned plan separate and preserve workout history.

## 2027-01-02 — Mixed weight columns (#735)

Hevy and Strong imports read the weight from the populated column of each
set. Blank weights stay blank. A bare Strong Weight still uses the existing
unit selection. Report the source line for multiple loads, unsupported
explicit units or a unit that contradicts its column. Other valid sets
remain available for review and confirmation.

## 2027-01-01 — Raw V11 workout start (#732)

In Raw Gym, scheduled program templates have their own expandable Plan row.
They remain editable and manually launchable without inflating the saved
routine count. Only exact IDs belonging to the current assignment move.

In Gym a saved routine, a scheduled session and a one-off workout have separate
entry points. Start now opens an active session immediately. Compose first
opens an unsaved exercise and set draft. Neither creates a saved template or
consumes a program slot. Create workout remains the reusable-template action.

Choose opens the program catalog. Match ranks ready programs at the current
experience level by goal, frequency and estimated time. Display the proposed
frequency and approximate duration even when no exact match exists. Never
shorten prescribed work to fit. Confirming a reviewed schedule installs the
assignment. Replacing it, including a weekday change, requires confirmation
and archives the previous assignment. Preserve history, personal templates
and profile answers, including during recovery.

## 2027-01-01 — Raw V11 set actions (#730)

A drop set is one working set with one to five strictly lighter stages.
A plan may prescribe stages, never completion or failure. Keep the saved
prescription separate from its editable session copy. Rest and round
advancement follow explicit completion of the parent. Failure on a chain
belongs to the final stage. Removing the last stage leaves the base set.

In Raw Gym, quick input previews eligible sets in order. Applying a line
or copying to selected remaining sets must preserve completed rows and
extended entries. A weight suggestion is not evidence of completion.

In the plate calculator, a tap toggles a denomination and restores the
last positive quantity in the current draft. Hold to enter 0–99 pairs.
Cancelling a quantity change leaves the draft unchanged. Confirming the
calculator applies the total and inventory to the current workout.

## 2026-12-30 — Core and load semantics refinements

Approved December 31. Preserve existing Core actions and measure the
same successful outcomes before and after interface changes under
[C18-02](COMPETITIVE_ACCEPTANCE_DEC18.md#c18-02--measurable-usability-before-and-after-redesign).
Unilateral progression compares explicit actual left/right results
independently; missing results remain unknown and recommendations
never infer doubled repetitions or load. Preserve the single, paired
and independent dumbbell load basis across workout, History, CSV,
tonnage, charts and personal records; presentation cannot alter stored
meaning. See [C22-03](COMPETITIVE_ACCEPTANCE_DEC22.md#c22-03--existing-load-semantics-audit)
and [C28-03](COMPETITIVE_ACCEPTANCE_DEC28.md#c28-03--opt-in-progression-for-user-authored-plans).
MCP research may evaluate before/after proposal preview, explicit
confirmation, cancellation and undo only with non-persisting prototypes.
No real program, active workout or history writes are approved.

## 2026-12-30 — Gym return and plan controls (#714)

Choose the gym beside the Gym title. Any gym clears the default for unbound
workouts. It does not merge equipment inventories or override a saved binding.
The selected profile supplies equipment settings for the next unbound workout.
Plan settings opens the assigned week or the plan library if unassigned.
Keep immediate unsaved logging inside Set plan alongside One-off workout.
All catalogue cardio entries use their timers in saved and one-off plans.
They add no strength sets. Selected strength entries reopen for editing.

## 2026-12-30 — Gym V12 (#712)

Gym opens two separate paths. Create Workout uses the shared template
editor. In Raw, Next opens the composition even when empty. Confirming an
exercise here returns to that composition. Save Workout persists the cover
style, gym and order. The card edits a personal workout or creates a copy
of a built-in one. Play opens a confirmation before any session starts.
Legacy templates follow the next gym. Explicitly choosing no gym or removing
a bound gym must not substitute a different gym at launch.

Set Plan lists gym profiles. Opening a profile inspects its equipment
without changing the next gym. Save commits the station note and weight
data for that profile. One-off Workout retains the #710 flow. No migration
or history recalculation is needed.

## 2026-12-30 — Gym and Raw workout builder (#710)

Set plan opens a one-off composition. Select the gym, add equipment,
configure working sets, warm-ups and rest, then confirm each exercise.
Return to the filtered catalogue after each addition. Done opens the
composition. Tap a row to edit, or use its handle to move or remove it.
Start Workout creates the session with the selected gym and unlogged
targets. Back or Cancel inside the exercise discards just that edit.

Empty workout starts immediately. Confirming a new strength exercise
appends to that session, using its gym snapshot. Existing results and
session overrides remain authoritative. Template changes still require
Save Workout. Neither Gym path writes a saved template or recalculates
history. Cardio and grouped equipment keep their specialized selectors.

## 2026-12-30 — Raw V11 · Workout composition (#707)

In Raw, tap an exercise to edit its plan. Hold the handle to reorder,
or tap it for move and delete actions. Keep the gym and workout details
accessible from the composition. The workout count, set total and save
action stay visible. Edits to the order remain in the draft until Save Workout.

## 2026-12-29 — Raw V11 · Exercise library and set planner (#704)

In Raw, add strength exercises to the workout draft without leaving the
filtered library. Done returns to the composition. Editing an existing
exercise returns directly to the composition. Only Save Workout writes
the template. The shared set planner edits an isolated exercise draft.
It supports warm-ups, working rows, reps per side, optional weight and
separate rest for each type. New sessions allocate fresh set IDs. Active
session settings override prescribed rest. Deload only the working rows.
Cardio, group composition and legacy scalar templates keep their paths.
Public plan sharing still uses the existing payload and omits the new
type, second-side reps and warm-up rest fields.

## 2026-12-29 — Raw V11 · Workout details (#700)

Open workout details from the composition cover or from the builder
library. Change the cover, name and gym for the next workout. Back
discards pending details. Save applies the name and cover to the editor
draft and commits the selected gym through the existing next-gym setting.
Only Save Workout writes the complete template and copies a local photo.
Editing a template never starts or changes an active workout.

## Equipment and weight in Gym V11 (#696)

Profile → My workouts → Set settings → Equipment and weight supplies the
defaults for new sets. Choose one dumbbell, a matched pair or independent
weights. Choose total barbell weight or plates per side, starting with a
20 kg bar. A saved exercise choice takes precedence over gym bar settings
and profile defaults. Turning off memory clears saved exercise overrides.

The chip on the active set edits just that set by default. Exercise scope
covers it and subsequent eligible unfinished rows. Preserve completed
sets, bilateral counts, drop segments and failure details. Change the
format of equal weights without changing the logged mass. Link unequal
dumbbells by choosing which side to keep. With a different bar, keep
either the total or the plates fixed according to the selected input.
Never infer a pair from a scalar in history.

## Paired dumbbell weight (C28-05)

Approved 2026-12-29. Gym and profile entry included in #696. For a confirmed pair of equal
dumbbells, enter the weight of one once. A change moves both equally. At
24 kg each and eight simultaneous repetitions the total is 48 kg and the
set volume is 384 kg. A single dumbbell remains a single load. Separate
left and right repetition counts retain their own semantics.

Profile → My workouts → Set settings → Equipment and weight offers per dumbbell,
pair (default) and total. This preference only changes presentation. It
cannot change history, personal records, volume or progression.

Hevy and Strong CSV review (#702). Ask about ambiguous dumbbell weights
once per file and allow per-exercise exceptions. For 24 kg × 8, per dumbbell
means 24 + 24 kg, combined means 12 + 12 kg. If the user cannot recall,
keep the source value and exclude it from relative strength. Keep existing
history intact. For barbell rows choose a total including the bar or the
combined weight of all plates. For plates, enter the actual bar mass in kg
or lb. Add it once, including for an empty bar. The same file and exercise
scope and unknown option apply. Recheck duplicates after a change.
Apply decisions only after import confirmation.
In Progress, select an exercise and switch from Working weight to Relative
strength. Compare the same number of reps at a time. Tap a point to check
the working set, measurement and calculation. Missing or incompatible
evidence breaks the line. A change in body mass can change the ratio even
if the external weight stays constant.
[Comparison rules](PROGRESS_ANALYTICS.md#confirmed-equal-pairs).

## Gym branches and notes

A gym is identified by its stable ID. A note is optional free text up to 500
characters. Reject duplicate name and note pairs after whitespace, NFC and case
normalization. A missing note stays valid in older data. An omitted field in an
older edit preserves an existing note. Clearing it explicitly removes it.
Gym creation from the wheel selects the new branch after verified persistence.
Profile, exercise setup, template editor and pre-workout preparation share the
next-gym preference. This does not assign a permanent gym to a template.
Use separate step overrides for each gym in the preparation draft.

## Choose at the gym (#692)

In My workouts, enter a name or edit an existing plan. Choose a movement
or a primary muscle, set the number of sets and place the row between
exercises. A plan may consist entirely of these choices. It can be copied
and edited locally. Sharing requires concrete exercises.

In Gym, open the row in the plan or continue to it from the previous station.
Check equipment edits this session's list only. Free equipment lets the
user mark a subset for the open chooser. Reset removes the filter.
Choose later leaves the row pending. There is no live occupancy feed.
Show eligible options and open the Library with the same constraints.
Start sets confirms the exact selected variant. Preserve the plan, history,
and completed sets on other rows. A new single-counter draft starts at eight
reps with no invented load. Split sides require explicit entry.

Pending sets appear in finish review as work left. Only recorded results
can be saved. A finished exercise retains its original intent and its
performed Library ID. Discard temporary equipment data on completion.

## 2026-12-29 — Smart progression in Raw Gym V11 (#690)

In Profile → My workouts → Set settings, select individual plans and save.
Guidance starts off. The selection is local to the device alongside the history
display preference. Reset clears it. Neither sharing nor restoring workout data
grants new consent. Generated programs, imported shared plans, ad hoc workouts
and deloads do not get offers.

Use the latest comparable session in the same gym and the same setup. Require
all work sets at the current load to reach the authored upper repetition target
(default 8–12 when absent). Suppress offers on missing results, failure, a
recorded session effort of 9 or 10, or incompatible equipment. An unknown
effort stays unknown. Only eligible single-counter Raw rows qualify.
Show a single available step in the current unit. Apply edits only the active
draft. Save set still records the result. Undo restores the previous draft while
it matches. Dismissal leaves the weight untouched. No template edits.

## 2026-12-28 — Raw Gym V11 live set gestures and review (#678)

In a live Raw strength workout, tap a checked row to review its recorded
weight and repetitions. Only an explicit reopen action removes completion.
Preserve the exact values as the selected draft, including zero weight and
previously logged ten-rep sets. End only rest tracked to that set. Reopening
never edits finished History, another set or the source template.

On the live list, swipe right to copy the displayed weight and repetitions
to eligible unfinished working sets above and below. Swipe left on an
editable set to review deletion. Slide to confirm. Hold to edit the list,
drag to reorder or use a cross to request the same deletion. Done leaves
list editing. Undo restores the previous list and selection while that
change is still current. Completed sets stay protected.

## 2026-12-28 — Approved competitive refinements

Extend upgrade checks so active workout, completed sets, rest deadline, settings and history/local data retain their exact identities and values across supported upgrades and interrupted retries. Fixture and installed-device evidence are distinct.

Discover Library alternatives using movement pattern, muscle roles and available equipment; discovery does not replace an exercise. Let user-authored plans opt into explained, overridable progression guidance independently of the generator, using comparable actual history and exact equipment increments. Allow explicit resolution of a deliberately unresolved planned movement or muscle slot during a workout; keep planned intent separate from performed identity and never count unresolved slots as completed. Research clearly labeled comparable relative strength measures, including dumbbells, with an explicit load basis and no invented norms.

During Finish review, distinguish incomplete, skipped and recorded sets, and allow continuing or explicitly saving valid actual results without losing the draft or duplicating history. Extend cardio with comparable measured fixed-distance best time, pace and optional recorded subjective effort; disclose provenance and unknown values. Offer an optional first day of week with consistent Calendar, reports and widgets, preserving historical timestamps and the locale default until changed.

See [C28-01–08 acceptance criteria](COMPETITIVE_ACCEPTANCE_DEC28.md). This approval is requirements only; applicable UX, implementation and physical acceptance remain separate.

## 2026-12-27 — Profile gyms and input safety (#665)

Profile and exercise equipment use the same local gyms, selected ID and order.
Name-only edits update that field by stable ID. A gym has one optional
group. Enter a group name, choose one already in use or clear membership.
An empty group drops out of the filter. Presets by exercise variant and
unit, equipment and notes survive renaming. Active workouts and history
retain their snapshots. The grid opens gym-specific exercise settings.
It does not add exercises to a workout. Equipment choices stay separate.

## 2026-12-27 — Active weight ruler and step editing (#669)

In an active Raw strength set, saving the large ruler updates the pending
weight. Recording the set still requires the editor action. Canceling the
ruler leaves the previous weight, repetitions and set status intact.
Explicitly saving a step from the editor changes the active exercise step
in the current unit independently of set completion. Uneven cycles retain
at least one step.

## 2026-12-27 — Raw live gym and set comparison (#673)

For a regular repetition-based strength exercise in Raw, expand the selected
unfinished set in the live list. Keep the weight, reps, prior result and explicit
save action together. An empty weight shows a dash and blocks logging until
a weight is entered. An explicit zero is valid for unloaded sets.
Copying a prior result only prepares the draft. The plan
editor and advanced exercise controls remain available during a workout.

Profile → My workouts → Set settings selects how Raw compares the previous
session. Match the same ordinal within warm-up or working sets by default.
Skipped positions still count. Alternatively, use the last completed compatible
set of that kind. For 20, 29, 36 and 30 kg the third working set shows 36 or
30 kg respectively. Show a labeled example when there is no matching history.

The free weight step is 50 g physically, independent of display units.
A 45 lb load remains exactly 20.41165665 kg internally; one free step saves
20.46165665 kg (45.11 lb displayed). Configured equipment steps stay in their
chosen unit. Toggling or canceling does not round or modify the original.

## 2026-12-27 — Exercise actions and shared gyms (#641)

The exercise header opens personal notes, equipment weight settings and
artwork/instruction reports. The gym list is the local Profile list. Adding a
trimmed, non-empty name selects it across exercises. It creates no weights.
Only explicit Save writes the exact variant and display unit under that gym.
The existing gym snapshot is taken at workout start. The next session uses the
new choice, and a session override wins over the captured preset. Removing a
gym clears its future presets after confirmation and preserves recorded history.
Exercise feedback excludes gym profiles, weights, notes and workout logs.
It opens the existing system share flow with optional attachments and opt-in
diagnostics. Opening or dismissing it does not confirm delivery.

## 2026-12-26 — C14-01 history sync status

A completed workout gets its local confirmation after the store commits.
A separate account-scoped indicator tracks history backup. Show cloud success
in the recap only for a confirmed ID belonging to the current account.
Distinguish disabled, paused, pending, syncing, synced, conflict, unavailable,
failure and sign-in. A retryable error alone cannot establish offline status.
Keep email sign-in optional and preserve local history through sign-out.

Account shows the device-local completion time for the last successful
full history exchange or an empty state. A failed retry keeps the previous
value. Hide it on session errors or sign-out. Active workouts and settings
are outside this receipt. See [the persistence decision](DECISIONS.md#c14-01).

## 2026-12-26 — Approved competitive follow-up

Extend the current feedback flow so users can report a specific exercise's
technique or artwork without changing the catalog or recorded workout.
Verify created archives against the intended inventory before reporting
success; preserve the last verified copy and disclose missing contents.

Reuse planned exercise blocks across routines and programs without changing
historical records. Let users manage reversible temporary and permanent
exercise exclusions in planning. Explain diversity and goal fit using
existing program and exercise metadata while preserving intentional
repetition, equipment constraints and user control.

Keep future subscription offers optional and dismissible, without interrupting
Core logging or restricting existing History or own-data export. Open API and
ecosystem work remains discovery only; no provider, access or deployment
decision follows from this approval.

See [scope and acceptance criteria](COMPETITIVE_ACCEPTANCE_DEC26.md).

## 2026-12-21 — Raw V11 precision steps and plate views

In Raw, open Weight step before or during a strength workout. Set an
even increment with the ruler, presets or keypad. The preview starts
at the first working weight. Save applies the step to that exercise
occurrence in the current unit. The wheel and buttons advance from the
exact load, including values between multiples of the step.

Use Stack or Grid to select and edit the same physical plates. A single
correction preserves other marks and the underlying cycle. Changing
the bounds or step sequence of a stage regenerates that stage. Manual
lists have no assumed cycle.

## 2026-12-21 — Raw V11 plate templates and pre-workout planning

In Raw, open Set plan from the idle Workout tab to assemble strength
exercises, adjust individual sets, select equipment and set rest times.
The draft lives in memory. Confirm before discarding a populated plan.
Start Workout creates one fresh session at the first station, with the
current gym and planned values. Planning time and edits never count as
performed work. Quick start, saved workouts and program starts stay separate.

Save multiple optional names and scale recipes per exercise and display
unit on this device. Choose on weight stack opens setup for the first
scale, then the saved list. Picking a physical plate changes the pending
weight and the wheel scale while preserving repetitions. Template saves
are independent of cancelling the workout draft.

## 2026-12-21 — Raw V11 set plan and equipment picker

Open Sets in the Raw active workout to edit the current exercise. The
pencil opens equipment selection for this session. Adding equipment uses
the existing exercise library. Each row represents one occurrence or
one equipment group. Removing a station with progress keeps the existing
choice to save its results, discard them or cancel.

Plan edits take effect in the active session. Right swipe copies load
and repetitions to the other unfinished working sets with the same side
layout. Exclude warm-up targets, failure sets and drop sets. Keep completed
rows fixed. Undo the latest list change only while its result still matches.
Done returns to the workout. Retain the same units, plate scale and rest
settings as in quick logging.

## 2026-12-21 — Raw plate ranges and extra load

In the Raw active workout, use By steps to build a scale from one or more
ordered, non-overlapping weight ranges. Each starts at its own first plate
and repeats its positive increments independently. The final plate is the
specified maximum, even for an incomplete cycle. For example, 9–50 and
55–120 with steps 5, 4 yield 41, 45, 50, 55, 60, 64 near the boundary and
118, 120 at the end. Store hundredths, up to 999 plates and 999 units.

Keep the additional load separate from the machine markings. Add it once
to every level for the preview, wheel and inline controls. Saving a single
plate correction switches to a manual sequence, preserving adjacent marks.
Saving the outer sheet stores one editable recipe per exercise and unit.
Read older arrays as manual scales with zero extra load. Reopening respects
the current session if a stored template differs. No set or history writes.

## 2026-12-21 — Raw Performance V2 plate chains (V11)

In the active workout, use the uneven-step control next to the standard steps.
Open the list to enter ascending plate weights, or the first weight followed
by positive increments. Repeated increments are valid. A proposal only joins
the chain on Add. Undo removes one plate and makes its value editable.
Clear is reversible. Save the list to return to the same mode, then save the
scale to activate it. Dismissing either layer discards just that draft.

Store the latest manual template locally per exercise variant and display
unit. Opening the template does not activate it. The active choice still
belongs to the current session, exercise snapshot and unit. Selecting a
fixed increment switches back. Both inline controls and the full set editor
use adjacent plates. Keep exact off-grid input available. Changing the scale
cannot log or overwrite a set, reset rest, or alter history. Include local
templates in device data reset.

## 2026-12-26 — Remaining competitive follow-up (14 and 24 December)

Guide data transfer with existing adapters and make synchronization
status factual and actionable. Let users review and safely undo confirmed
History duplicate merges. Adapt future planning temporarily to the
available environment, preserving original programs and recorded
work. Support per-equipment unit preferences and verified load markings.
Extend existing exercise/equipment requests and feedback, not a new
catalog pipeline.

Prepare compact training overview, batch editing and additional widget
personalization without replacing approved controls or layouts.
Explain the completeness and limitations of each supported exchange;
extend mixed-activity logging for HYROX and investigate autonomous
watch operation under native platform gates. Photo-based workout import
remains feasibility research with privacy, editable review and no
automatic History writes.

See [scope and acceptance criteria](COMPETITIVE_ACCEPTANCE_DEC14_DEC24.md).

## 2026-12-19 — Exercise discovery, step 5.1

Raw Performance V2 opens the full catalog, recent exercises from finished
sessions and on-device favorites. Recent and saved entries keep their exact
equipment variants. Filter within a tab, clear just the search, or reset the
search and both filters. In All, show secondary muscle matches separately.
Keep exercise details and statistics independent of selection. The workout
picker uses the current workout count and the original add/remove actions.

### Approved follow-up, step 5.2

In the standalone All tab, choose the current workout, a saved routine or a
new routine with a name and one of 20 covers or a personal image. Then edit
weight, reps and rest before committing. Keep the target visible and
switchable, retain position and filters, prevent duplicates and allow undo.
The existing in-workout picker continues to act immediately.

Quick warm-up inserts an independently editable warm-up before the working
sets. Support multiple warm-ups and separate numbering, previous values and
rest timers. Offer personalization for weight percentage (initially 50%),
rounding to equipment increments, reps and rest. Suggestions must never
overwrite logged sets. Use the existing set type throughout templates,
programs, normal and focused logging, history and analytics. Break total
volume into warm-up and working volume. Exclude warm-ups from records,
estimated one-rep max and progression.

## 2026-12-19 — Progress widgets, step 4.2

In Raw Performance V2, open Customize Progress or hold a widget. Use plus
to search the exercise library, choose an aggregate metric or restore a
hidden card. Check the preview against recorded sessions, choose a
measurement, window and size, then add it to the draft. Back returns to
the gallery. Done on the grid saves Progress independently of Home.
Cancel discards the draft. A failed write keeps the draft for retry.
The dashboard period controls built-in analytics. Each metric retains
its own period, including the new eight-week comparison.

## 2026-12-19 — Home widgets, step 4.1

In Raw Performance V2, hold a metric to inspect the current value and
change its size directly, configure it, duplicate it, edit the screen or
remove it. A quick size choice persists immediately. Other changes stay in
the editor until saved. Cancel discards the draft, including duplicates and
removals. The minus control hides a widget for later restoration with plus.
Primary start/resume stays available. A tap in the editor opens the existing
settings for size, position, spacing and metric options.

## 2026-12-19 — Raw Performance V2 workout logging

Start in the normal view. Expand from the workout header to focus on a set.
Open Summary to see elapsed time, change the increment for this exercise,
return to normal logging or reach secondary actions. The increment applies
to the inline controls and the full set editor. Choose 0.5, 1, 1.25, 2.5
or 5 kg, or 1, 2.5, 5 or 10 lb. Keep equipment defaults until changed.
Focus and increments are session view preferences kept in memory across
tab changes. Relaunch restores the workout with the normal view and defaults.

Show the date of the workout that supplied the prior matching set, using
its recorded time context. Only label it as the same training day for a
matching template. Expand the result to see previous sets and the existing
repeat confirmation. Preserve the current workout's repeat priority.
Mode changes never log a set, reset a timer or write to history.

## 2026-12-18 — Approved competitive follow-up

Test history, notes, search and CSV with representative multi-year
data. Compare usability and speed on equivalent tasks before and after
redesign; retain the existing approved controls and visual acceptance gates.

Allow reversible program pauses and vacation/return without rewriting
History or presenting skipped work as completed. Extend the exercise
library with reviewed Mobility & Stretching exercises. Explain training
balance with factual data and limitations, while retaining user goals
and control. Offer optional first-28-days consistency support, without
coercion or fabricated progress.

After the private photo diary is accepted, consider a private local photo
widget using the existing modular layouts and privacy contract. Research
MCP for ChatGPT and Claude with limited read-only access, explicit consent
and revocation; no deployment or write access is approved.

See [scope and acceptance criteria](COMPETITIVE_ACCEPTANCE_DEC18.md).

## 2026-12-18 — Dashboard continuity and approved follow-ups

Returning to Raw Home or History should preserve the current position and
History filter. Reselecting a tab returns to its root. Keep personal photos
local. Changing accounts or restoring local data must never reuse another
local workspace's layout. Exercise Library Add controls stay unchanged.

Display elapsed workout time as MM:SS below one hour and HH:MM:SS thereafter.
Keep counting hours across midnight and beyond 24 hours. Display changes must
preserve the recorded timestamps. Use the selected app language for both
four-week and eight-week load chart labels, including the empty state.

Planned separately are session pause and explicit duration correction with
no silent history edits, direct widget editing with live content, automatic template
artwork with user overrides, unified chart periods, richer history filters
and appearance presets with preview. Preserve existing actions and settings.

## 2026-12-17 — Raw Performance V2 and Home widget editing

Profile → Appearance offers Raw Performance V2 as an opt-in style. It leaves
the stored system/light/dark preference intact. Home and Workout share the same
training state, history, layouts and units as Original and Lime Tempo. Compact
spacing or a workout in progress replaces the cover with the shorter header.
For a valid ordinary set, use the inline controls to adjust weight and reps
without completing it. Tap a value for the full editor. The original editor
continues to handle empty, bilateral, failure and drop sets.

On Home in all styles, hold a widget for its supported sizes, removal and
layout actions. In edit mode drag tiles, resize from the corner, hide with
minus and use plus to restore hidden widgets or find a new metric. Tap a
tile for its own controls, including spacing and accessible moves. Expand
card spacing for density and reset. Done commits the draft. Cancel discards
it. Start/resume stays available. Progress retains its separate editor.

## Competitive follow-up — approved 2026-12-16

Users should be able to move supported workout history into and out of CRESUM
with preview, explicit confirmation, duplicate protection, undo and clear
format limitations. Use the existing CSV adapters and retain full JSON backup
as a separate full-fidelity restore path. Verify whether added resistance
applies to each exact exercise and distinguish added load from assistance.
Plans should adapt proposed duration and exercise count to selected constraints
and available evidence without silently changing work. Users may choose which
comparable past result to reference and reversibly exclude atypical sets from
analytics while preserving factual History.

After consented HealthKit and Health Connect integration, offer optional
recovery widgets using available data without fabricated recovery scores.
Enhance private CRESUM Wrapped with meaningful motion, supported haptics and
history-derived achievements, respecting accessibility and explicit sharing.
See [scope and acceptance criteria](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-16).
These are requirements for focused follow-up, not shipped functionality.

## 2026-12-15 — Fixed widget sizes and touch editing

Hold a dashboard card and release to choose a supported size immediately or open layout editing. Drag a card to reorder it, drag its lower corner to resize it, or tap to configure. The minus hides a widget. Save or cancel the draft independently on Home and Progress. Hold a metric for removal or metric settings. Tap it to inspect all values without reflow.

## 2026-12-15 — Plan artwork and equipment picker

Selecting an equipment tile toggles the same draft in both grids. Search matches translated names and equipment aliases across languages. Filter by cardio, strength machines, free weights, benches and supports, or accessories. Save keeps per-exercise preferences. Back and dismissal discard the draft. The plan reads these preferences for pictures only. Preserve programmed targets, attachment identities and history.

## 2026-12-14 — V4 metric widgets

In Home or Progress customization, choose Add widgets and select a total or search for an exercise. Choose a metric, period and size, then save. Tap to inspect the chart or long press to change, duplicate or remove an instance. Strength metrics compare the first and latest session peaks for working weight, reps or estimated 1RM. Cardio compares recorded minutes per session. Volume, completed sets, workout count and recorded time compare adjacent periods. A missing comparison shows a dash. Zero baselines omit percentages.

## 2026-12-14 — Modular Home and Progress widgets

Home and Progress each have a local layout shared across Light, Dark and Lime Tempo. Customize either screen to move, hide, restore or resize widgets, insert space and change density. Start or resume stays available. Progress retains period selection and muscle access above its seven modules. Expanding a compact tile reveals the original controls.

## Competitive refinements — approved 2026-12-12

All supported themes must preserve the same Core capabilities and saved state.
Future progression uses known exact available equipment loads and explains
each recommendation with an option to retain the previous target. Ready-made
programs show gym compatibility before acceptance. Approved 2027-01-01: offer
an opt-in compatible-only template filter for the selected gym, with unknown
availability explicitly distinguished from confirmed incompatibility. Interactive charts explain
units, calculations, source data and actual versus estimated results.
Annual records remain distinct from lifetime records; Wrapped may offer
optional personal consistency goals. Desktop access to history, charts and
programs is a discovery item only, without new paid services.
See [approved specification](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-12).
These requirements do not certify implementation or device acceptance.

## Competitive refinements — approved 2026-12-10

Future behavior: adaptive interaction at supported 60/120 Hz with Reduce Motion
and energy awareness; identifiable workout changes with explicit confirmation
and safe undo for automated changes; exercise reordering scoped to this session
or future program sessions; reversible program archiving without history loss;
in-workout comparison with actual program baseline; optional formatted exercise
and program notes; refreshed annual Wrapped with previous years, comparisons,
as-of date and explicit card export; and one external integrations center with
connection, permission and error states. Preserve existing Core, historical
snapshots and offline behavior. See
[approved specification](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-10).
These are approved requirements, not shipped functionality.

## Competitive follow-up — approved 2026-12-06

CRESUM should keep a multi-year workout history usable without losing or
duplicating saved workouts. Plans should support different goals, sets, reps and
instructions by week or phase, including deloads, without changing past workouts.
Users should be able to draft sets from a line of text, review and edit the result
and confirm before logging, without depending on AI. Completed programs should
show actual results and adherence, and plans may include an editable equipment
checklist and reminder. CRESUM Wrapped should summarize a person's annual
training from their local history. These are approved product requirements,
not a statement of current availability. See
[scope and acceptance criteria](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-06).

## CRESUM Wrapped

Open the annual report from Progress. It summarizes saved completed workouts
by the original completion year and updates when local history changes.
Choose a year, compare its workout count, duration and volume with the
previous calendar year, and view estimated records, frequent exercises and
muscle participation. The report shows its data date and flags missing data.
Export an individual card as a local SVG only after selecting its export action.

Approved 2027-01-01: label the current year's report preliminary until the
calendar year ends; on or after January 1 show the closed year's final report,
with the actual data as-of date and accessible calculation rules. Final denotes
period closure, not immutable data: imports, edits and deletions still refresh
results. Retain original completion-date semantics and missing-data disclosure.

## Personal notes for exercises and programs

A note belongs to an exact exercise variant or to an installed training
program. Open it from exercise details or the program schedule. Plain
text works without formatting and optional controls add bold, italics,
bullets and web links. Notes are saved offline and included in full backups.

## Compare performance with program start

During a program workout and in its History detail, show the first comparable
recorded weight and reps from the program, the actual set in the selected
workout, and signed changes. Use the same performed variant and rep format
across phases. An unknown starting value is displayed explicitly and zero
recorded weight remains a valid result.

## Program archive

From Home, open the program archive to hide an unused assignment and its
workout templates from the schedule and workout pickers. Confirm archiving
after any ongoing session for that assignment has ended. To restore an
assignment while another is current, archive the current one first.
Restoration returns the original schedule and assignment, including its
completion markers, phases and saved preferences. History remains in History.
Local backup and restore include archived assignments.

## Workout on the Lock Screen and Dynamic Island

With system display enabled in Profile and notifications permitted, a saved
active workout can show an elapsed timer on the Lock Screen and Dynamic Island
on supported iPhones. Android uses its ongoing notification. During rest, the
display shows the countdown. Exercise, set, weight and reps are shown where
there is space and when available. Tap the display to open Workout. The rest
actions open Workout and add 30 seconds or skip when the displayed rest still
matches the active one. Finishing, discarding and resetting end the display.

## Competitive follow-up — approved 2026-12-02

Eight additional directions extend the existing product: original workout
time zone, opt-in diagnostics and feedback, additional set types, remaining
duration estimates, Home density and module customization, immediate personal
record feedback, Strava interoperability and external AI assistant discovery.
Reuse existing Home layout, timer, set-type and analytics contracts. No
automatic external sharing or new vendor is approved. See
[competitive specification](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-02).

## Competitive follow-up — approved 2026-11-30

The owner approved twelve additions covering interaction continuity, upgrade
durability, temporary exercise alternatives, gym profiles, deload, optional
session effort, observed rest duration, HIIT, separate activity analytics,
native ongoing timer display, private progress photos and voice set entry.
Extend existing Core and analytics rather than duplicating them. Preserve
offline use, actual history and explicit user confirmation. No automatic
photo upload, microphone monitoring or new vendor is approved. See
[competitive specification](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-11-30).

## Warm-up and working sets

The set editor lets a user mark an incomplete set as warm-up or working, or
clear its type. Bulk entry copies values and preserves each set's type. The
current workout can override rest after each type from 0 to 3600 seconds.
A blank field uses the existing rest policy. Zero skips rest. Changes apply
when the next set completes and preserve any timer already running.

The app retains the type in local history and full backups. Previous-value
suggestions compare warm-up sets with warm-up sets and use working or
unclassified sets for ordinary suggestions. Warm-ups count toward logged
sets and volume. Estimated one-rep-max records use working and unclassified
sets. Older records stay unclassified. On a server with completed-history
protocol v3, the app restores set types from the cloud and retries previously
blocked uploads with their original operation IDs. Older clients can still
sync unclassified history and must update when a response contains typed sets.

## Deload weeks

Open the assigned program schedule to plan a current or future deload week.
Review the ordinary targets and enter fewer working sets or a lower explicit
planned weight. The next ordinary week uses the underlying program again.
The workout captures the applied adjustments when it starts, and History shows
the completed sets under a deload label. Full local backup includes the plan
and captured metadata. The existing cloud history flow syncs the actual sets.

## Workout difficulty

After a workout is saved, rate its overall difficulty from 1 to 10 or close
the summary. Open the completed workout in History to add, edit or clear its
rating. Full local backups and additive History imports include saved ratings.
Ratings stay on the device alongside the completed workout.

## Gym profiles

Profile → Workouts → Gyms stores optional local gym profiles with a name,
equipment categories from the library, and free-text settings for exact
exercises. The choice applies to the next workout, including free and
scheduled workouts. Workouts show the selected gym and exercise settings.
Equipment absent from the gym list is flagged while the exercise remains
available. Users can choose No gym at any time.

Gym details are captured at workout start. Edits and deletion change future
sessions. Completed history retains the gym and relevant exercise settings
recorded in that session. Gym profiles and snapshots are included in full local
backups and removed by local reset. Cloud history continues to carry exercise
and set data. Gym details remain device-local.

## Temporary exercise alternatives

During a template or program workout, the user can temporarily replace an
ungrouped strength exercise that has remaining sets with a compatible, exact
Library variant. The saved program and its schedule are independent of this
choice. Current and original exercise identities are distinct, and the user
can return to the original from the same picker. Show V7 choices when the
current exercise has logged work. History credits sets to the exercise under
which they were performed. See [temporary exercise alternatives](COMPETITIVE_ROADMAP.md#p1--temporary-exercise-alternatives).

## Supersets in active workouts

In the Raw editor, open a strength exercise's menu to link it to other
exercises in the workout or library, in selection order. A group has at
least two distinct members. Keep cardio, unresolved slots and grouped
equipment stations out of the picker. Each member belongs to at most one
group. Tapping the row opens its set plan for weight and repetitions.
Detaching keeps the exercise. Deletion requires confirmation. Below two
members the group dissolves.

Saved templates use catalog IDs. At launch map them to fresh exercise
instances. One-off plans carry the same timing and order into the session.
Changing rounds explicitly resizes working rows, retaining warm-ups. Keep
different individual prescriptions until the user changes rounds.

Each interval accepts 0 to 3600 seconds. A new group defaults to zero
between exercises and the base rest between rounds. Working sets advance
to the earliest pending round in group order. Every set requires manual
completion. Warm-ups use their own rest. Active-session reordering preserves
the chosen sequence. Restore the group and timer on reopening. Session-only
changes do not rewrite the saved workout. Finishing snapshots the final group order and rest
settings alongside individual results ([#734](https://github.com/FazuzuDE/CRESUM/issues/734)).
History derives a round from the same working-set position in each member.
Exclude warm-ups, count each drop chain once, keep skipped positions, and
count a round as complete only when every prescribed position in it is
recorded. Shorter members have no prescription in later rounds. Preserve
groups in local backups and [v7 sync](CLOUD_SYNC.md). Never infer links in
older ungrouped history or reconstruct mid-workout membership changes.

## Fast set entry and Profile personalization — approved 2026-11-29

Profile → Personalization is a single screen with inline identity, body and
training preference fields. Save persists the edited profile locally, without
installing a new training plan. Tap anywhere on an editable row to focus its
field or expand its choices. The bottom menu stays available. A repeated press
on any dock tab returns to that tab’s main screen and scrolls to its start.
This includes a second press while the destination tab is entering. An active
workout and its rest timer stay in the workout store.

Weight preference follows the device region by default: US uses pounds and other
or unknown regions use kilograms. Users can select either unit manually or
restore the regional default. Convert weight at the input and presentation
boundaries. Persist workouts, plans, body measurements and file interchange in
kilograms so changing the preference does not rewrite saved values.

From the focused set, Repeat selects the preceding valid completed set in the
current exercise, falling back to the matching historical set. Complete records
it and triggers the normal rest policy. In the editor, Copy previous fills the
draft. Apply to incomplete sets previews the targets and values, then saves the
approved weight and repetitions, including both sides where relevant. Completed
sets and existing rest deadlines keep their values.

### Barbell plate calculator

Open the calculator while editing an unfinished barbell set. Start with the
draft weight and the selected unit, then adjust the total, bar weight and
available plate pairs. Show the load for each side and the achievable total
at or below the target. Using a result fills the weight draft. Saving the set
still requires the usual explicit action. The Workout screen reuses applied
calculator settings in the same unit while it remains mounted.

## App appearance

**Profile → Appearance → Visual style** offers **Original** (default) and
**Lime Tempo**. Lime Tempo applies its graphite and lime palette across the
app, including navigation, sheets and nested screens. The Original appearance
uses its saved light, dark or system preference. The visual style selection
is saved on the device.

## Competitive follow-up — approved 2026-11-28

Extend the existing competitive specification with nine approved directions:
reboot/notification reconciliation, individual exercise/program rest settings,
warm-up/work set timers and supersets, muscle aggregation switch, missing
exercise suggestions, conservative return-after-break progression, frequency/
recency library sorting, direct BLE heart-rate sensors and coach PDF reports.
Reuse existing state, timers, catalog and analytics. No feature is declared
shipped by this approval. See [detailed requirements](COMPETITIVE_ROADMAP.md).

## Competitive development — approved 2026-11-26

The owner approved the 13 P0–P3 directions in [Competitive development specification](COMPETITIVE_ROADMAP.md). Preserve offline-first logging, historical snapshots, optional account, existing exercise identity and the current V7 interactions. P0 hardens persistence, performance, set entry and timers; P1 extends progression, equipment settings, records, portability, calculators and cardio. P2 platform integrations and P3 discovery follow the Core gates. Detailed acceptance targets are engineering proposals, not evidence of shipping or native acceptance.

## Cardio in an active workout

Add the stationary bike or treadmill from the active workout's exercise picker.
Open its timer when the exercise is selected and start it only when the user
presses Start cardio. The timer tracks its own active intervals. Switching to
another exercise pauses it. In History, display the measured cardio duration
separately from the workout duration and strength sets. Cardio durations are
stored in local history.

## Removing exercises from an active workout

During an active workout, the exercise picker and technique guide support adding
and removing catalog exercises. Removing an exercise with entered or completed
sets asks the user to cancel, save and remove, or remove without saving.
Saving records the exercise's logged work in History and keeps the active workout
open. The history record does not complete a program slot.

## Swipe back — requested 2026-11-22

On iOS and Android, users can swipe toward the trailing side anywhere on a page
with an enabled return control. This means rightward in LTR and leftward in RTL.
The gesture performs the same action as that control, including the current
step of an editor or sheet.

## Progress navigation continuity — approved 2026-11-22

Prepare the atlas while Progress Overview is open. Show the anatomical
image and overlays together. Preserve the Muscle Map’s period, selections
and scroll position across tab switches and exercise discovery. On an
eligible Back swipe, move the screen with the gesture and return it to
rest when the swipe is canceled.

## All-language content and search — approved 2026-11-17

Every new or changed app-controlled text must be translated into all languages
currently present in the application, as defined by `lib/i18n/registry.ts`,
including selectable languages awaiting device/release acceptance. This applies
to every future feature, exercise, machine, equipment item, guide, validation,
error/retry message and accessibility label. Adding a language also requires
complete existing content and search-alias coverage before exposing it.

Use the same language list in test and final builds for manual choice and
device-language detection. All bundled registry locales are available without
per-language environment flags. Record verification separately from visibility;
do not mark physical checks or independent review as passed without evidence.
Complete the final language pass before store publication.

Every searchable catalog item must have natural search synonyms, common local gym
slang and abbreviations where applicable in every current language. The current
exercise, equipment/attachment and muscle dictionaries cover EN/RU/DE/FR/UK/ES/
PT-BR/IT/PL/TR/ZH-HANS. Do not invent slang or equate mechanically distinct variants.
Search all bundled language names and alternatives regardless of interface locale,
including equipment and muscle terms, prefixes, word reordering, accent/case/
punctuation differences, Cyrillic transliteration and limited long-token typos.
Rank exact names/aliases before partial matches, equipment/muscle matches and typo
matches; preserve curated order for ties and empty queries. Filters combine with
AND, including the grouped Goblet entry's two equipment options.

Use the shared offline matcher in Exercise Library, workout/template addition and
logged-performance exercise selection. Search changes discovery only: preserve
stable IDs, exact saved variants, historical/user-entered names and all logged data.
Coverage checks derive from the live locale registry and catalog and block missing
translations or search alternatives. See [contribution rules](LOCALIZATION.md).

## First-run onboarding — approved 2026-11-16

Welcome → Exercise character → optional Body details → how to start.
Start on my own completes onboarding and opens Home without creating a
program or workout. Find a program → training goal → program review → Begin
→ Home. A new proposal uses the beginner starter program unless an existing
experience answer was saved. Preserve the selected goal independently of the
plan, so Lose weight can reuse the General fitness starter plan. Preview the
real planned exercises and their muscle focus. Acceptance is durable before
Home opens and does not create completed sets or start an active workout.

## Exercise illustration character — approved 2026-11-03

The first-run welcome flow asks which character to show after the name and before
body details. Profile contains a Male / Female selector for changing this display
preference anytime. Both use one persisted `answers.artworkModel` in the existing
onboarding document. Existing installations/backups without it retain Male;
workout identities, history, statistics and body details are independent.

All exercise thumbnails, inline phases and fullscreen views use the shared choice.
Missing Female pairs show localized pending artwork, never an opposite-model or
related-equipment substitute. Complete reviewed pairs are registered by exact
variant/model/phase. The approved Female dumbbell Goblet Squat is the first pair;
Kettlebell Goblet Squat remains separate. Continue reviewed Female exercises one
at a time, integrating each approved pair immediately. Core display stays offline.
Profile changes commit only after successful storage and retain the old choice
with retry on failure; existing backup/restore/reset handle the same document.

## Goblet Squat combined statistics — user addition, 2026-10-31

The single Goblet Squat statistics screen offers All / Dumbbell / Kettlebell.
All shows results regardless of equipment, retaining equipment attribution per
result. Individual filters restrict results to the selected equipment. This
combined display does not merge stored variant identities or rewrite history.
Implemented with display-only family aggregation, equipment labels on results and
per-set concrete identity in the detail sheet. Previous-performance suggestions
remain equipment-specific; no stored-data migration.

## Goblet Squat equipment choice — approved intent, 2026-10-31

User selected one visible exercise, Goblet Squat, with dumbbell/kettlebell as
internal equipment choices, rather than duplicate visible exercises. Preserve
existing `goblet-squat` dumbbell history and identity; do not reinterpret saved
records as kettlebell. The selected kettlebell artwork must resolve only for
that equipment choice. The new dumbbell reference is a pose source, not an
approved CRESUM production image. The concrete kettlebell configuration is
`kettlebell-goblet-squat`; the library groups both IDs behind one visible entry.
Browse, plan selection and workout addition retain the chosen concrete ID.

## Assisted Dip Machine selected Male pair — 2026-10-31

User approved r2 `exec-bda3c995-8e76-4188-b34e-46184674283b.png`.
Use exact887-square LEFT upper START / RIGHT lower FINISH crops, RGB
WebP92/method6; no retouch/resampling/padding/independent placement. Bind
only existing assisted-dip-machine/Male. Shared viewers/map retain triceps
Primary, chest/front-delts Secondary; existing counterweighted guide and
stable IDs/History/data remain unchanged. Knee platform follows athlete;
selected counterweight rises on descent. Pictured kneeling station is a
visual example, not new canonical geometry. Other/Female/attachment fallbacks
remain unchanged. Retain two originals/exact prompts/user reference/Master
input chain. Keep user-selected-provisional: exact plate counts/pin continuity,
hidden transmission ratios, detailed anatomical contacts, tight upper margins
and device/accessibility acceptance not certified. PC/Oracle backup unverified.

## Lying Barbell Triceps Extension selected Male pair — 2026-10-31

User approved the latest supplied-reference adaptation,
`exec-e23a9759-fb9b-40cf-b044-3beb55578e3e.png`,
SHA `b8aefe7574bcf9ec9108eb4c44ce1bf3ef77be7957e0ceb92c61db3b0941a9a4`.
Use exact 887-square LEFT bent START / RIGHT extended FINISH halves,
RGB WebP92/method6, no retouch, resampling, padding or independent placement.
Bind existing `lying-barbell-triceps-extension` / Male only; shared phase
viewers/map retain triceps Primary/no Secondary and ACE36 guide. Preserve
stable IDs, saved workouts/History, unrelated/Female/attachment fallbacks.
Four originals and exact prompt/input chains retained: r1 Master/style;
r2 r1/Master framing; r3 two user pose references + actual Master; selected
r4 r3/Master framing. Source ACE36 rechecked 2026-10-30; guide/registry unchanged.
Keep user-selected-provisional: detailed grip/wrist/finger/contact, precise
registration/physical dimensions and device/accessibility acceptance not certified.
Source checkpoint supplements prior archive preserving existing source bytes;
PC download/Oracle backup unverified, Oracle deferred.

## Close-Grip Bench Press selected Male pair — 2026-10-30

User approved corrected r4 exec-6176333d-946c-43cf-96f6-22bc30452026.png,
SHA0911383aa6ecbe85f3db2b2bd69d53bcf4893781022858ad015eac44c980aeb6.
Use exact887-square LEFT START/RIGHT FINISH halves, RGB WebP92 method6;
no retouch, resampling, padding or independent phase placement. Bind only
existing close-grip-bench-press/Male, retaining shared viewers/map: triceps
Primary and chest/front-delts Secondary. Preserve ACE311 shoulder-width guide
including safeties/spotter cue, stable IDs, History/data and other/Female/
attachment fallbacks; no new attachment thumbnail. ACE311 asset-specific
recheck2026-10-30 confirmed grip/elbow/support cues; registry date unchanged.
Actual Master/style informed r1; r2 edited r1 with Master; r3 is a
new paired generation from Master/style. Review found its projected grip too
narrow; selected r4 edits r3 with actual Master, visibly widening both phase
grips, and user approved this new pair. Originals recovered from known native
file identities after workspace maintenance; r1-r3 exact prompts restored
verbatim from visible original tool calls; original r4 prompt retained.
Keep user-selected-provisional:
projected grip width, detailed hand contact, exact registration, safety setup,
source-edge shoe margins and device/accessibility are not certified. Retain
all originals/prompts/actual inputs/exports in source checkpoint, preserving
prior bytes. PC/Oracle backup unverified; Oracle deferred.

## Dumbbell Overhead Triceps Extension selected Male pair — 2026-10-30

User approved r1 original exec-913acc08-4a67-44dd-b4ac-998469f2e679.png,
SHA2200cf7f9e4c9f5de2d59623e69e50c25fac0360cd326842c09c2c364623f72e.
Exact887-square LEFT START / RIGHT FINISH halves, RGB WebP92 method6;
no retouch, resampling, padding or independent phase placement. Bind only
existing dumbbell-overhead-triceps-extension/Male. One vertical dumbbell with
two hands supporting its upper head; bent START, overhead extended FINISH.
Preserve ACE74 two-hand guide, triceps Primary/no Secondary, existing compact/
expanded muscle map, stable IDs, History/data and other/Female/attachment
fallbacks. No new attachment thumbnail. Sole actual generation input Male
Master; preserve identity, natural proportions and clothing/material continuity.
Keep user-selected-provisional: exact phase registration, detailed hand/wrist/
contact anatomy and physical-device/accessibility acceptance are not certified.
Live source recheck unavailable after web-tool errors; existing guide unchanged,
no new primary-source verification claimed. Retain original, exact prompt,
actual input and exports in source checkpoint; PC/Oracle backup unverified.

## Overhead Cable Triceps Extension selected Male pair — 2026-10-30

User approved r2 original exec-14d7d86f-2b77-497a-9155-3ed36ee6ee43.png,
SHA21a4d6d22e49050679ef27112c9930963d1e4dc4914cd54daa438c49bdb9db02.
Exact887-square LEFT START / RIGHT FINISH halves, RGB WebP92 method6;
no retouch, resampling, padding or independent phase placement. Bind only
existing overhead-cable-triceps-extension/Male. Head-height outlet and rope
are illustrative; preserve pulley-varies scope and ACE74 dumbbell-to-cable
adaptation. Keep triceps Primary/no Secondary, existing compact/expanded muscle
map, stable IDs, History/data and unrelated/Female/attachment fallbacks.
No new attachment thumbnail. FINISH extends elbows overhead and raises load;
full tower, hands and shoes fit. Actual Male Master/frozen style informed r1;
r2 edits r1 only. Keep user-selected-provisional: exact body-anchor matching,
detailed hands, plate counts/hidden reeving and physical-device acceptance
are not certified. Retain both originals, exact prompts, actual input chain
and exports in source checkpoint; PC download unverified, Oracle deferred.

## Cable Triceps Pushdown selected Male pair — 2026-10-30

User approved r1 original exec-0265cbc1-b821-4192-8a50-5756ebc43731.png,
SHAe4741c18c1bd3045882ba10c37c87bda065027b93eb1765f1042e23cea2f3847. Exact887-square LEFT START /
RIGHT FINISH halves, RGB WebP92 method6; no retouch, resampling, padding or
phase-specific transforms. Bind only existing cable-triceps-pushdown/Male.
The rope/high-pulley column is an illustration example, not a narrowing of
attachment-unspecified identity/ACE3 guide adaptation. Preserve triceps Primary,
no Secondary, shared compact/expanded muscle map, stable IDs, History/data and
unrelated/Female/attachment fallbacks. No new attachment thumbnail. FINISH
extends elbows downward and raises the selected load. Actual Master and frozen
equipment style govern identity/material continuity. Keep user-selected-provisional:
detailed hands, exact plate-count/hidden reeving and physical-device acceptance
are not certified. Retain original/exact prompt/actual inputs and selected exports
in source checkpoint; PC backup unverified and Oracle deferred/pending-upload.

## Cable Biceps Curl selected Male pair — 2026-10-30

User approved repaired r2 original exec-a95656f4-3a9b-4660-9513-fc51e194fb4f.png,
SHA579c9fc78d7ddd7f011e0dd9f17a86750beb010a60d593dd223605285515fa9f. Exact887-square half-sheet crops,
LEFT START / RIGHT FINISH, RGB WebP92 method6; no retouch, resampling,
padding or phase-specific transforms. Bind only existing cable-biceps-curl/Male.
The short straight bar/central swivel and generic silver low-pulley column are
illustration choices; retain attachment-unspecified catalog/guide and ACE322
band-to-cable adaptation. Preserve biceps Primary/forearms Secondary, shared
compact/expanded muscle map, stable IDs, History and unrelated/Female fallbacks.
No new attachment thumbnail. FINISH raises the selected load; duplicate lower
selector pin removed. Actual Master and frozen equipment style govern continuity.
Keep user-selected-provisional: detailed hand biomechanics, exact plate count,
hidden reeving/transmission and physical-device acceptance are not certified.
Retain both historical originals/prompts/actual inputs and selected exports in
the source checkpoint. PC backup unverified; Oracle deferred/pending-upload.

## Hammer Curl selected Male pair — 2026-10-30

User approved r1 original exec-d2b8ac2f-07c7-4f43-a21e-b18ec7f5a562.png,
SHAcc72b151f65acb2fbf7ac3b6061eeee54895ab8de33990355d7844cc5b52c519. Use exact887-square half-sheet crops,
LEFT START / RIGHT FINISH, RGB WebP92 method6; no retouch, resampling,
padding or phase-specific transforms. Bind only existing hammer-curl/Male.
Preserve ACE10 neutral-grip guide and current biceps/forearms Primary roles
with no Secondary, shared compact/expanded muscle map, stable IDs and History.
The bilateral example uses a small staggered stance; closed neutral grip remains
through both phases. Actual Male Master is the sole visual generation input.
Keep user-selected-provisional: selection/full-frame/320/390 review is not
detailed independent hand/wrist biomechanics or physical-device acceptance.
Retain exact prompt, original, actual Master input and selected exports in the
source checkpoint. PC backup unverified; Oracle deferred/pending-upload.

## EZ Bar Curl selected Male pair — 2026-10-30

User approved r5 after two targeted grip-contact corrections on the angled shaft.
Selected original exec-30d9d590-3a45-4e2c-8967-beac41271d6d.png,
SHAfe13ff935666d7e6391ea5f2d46d5a422ba9223a907c8b8872925b4aefb84087.
Use exact887-square half-sheet crops LEFT START / RIGHT FINISH, RGB WebP92
method6; no retouch, resampling, padding or phase-specific transforms. Bind only
existing ez-bar-curl/Male. Keep standing angled EZ guide and its explicit
adaptation/no universal spacing, biceps Primary and forearms Secondary, shared
compact/expanded muscle map, stable IDs, History and unrelated/Female/attachment
fallbacks. The selected grip is an illustration example, not a prescribed width.
Actual Male Master sets identity/materials. Preserve user-selected-provisional:
visual selection and full-frame/320/390 inspection are not detailed independent
biomechanics, precise finger/wrist certification or physical-device acceptance.
Retain all five original generations, exact historical prompts, actual inputs,
export hashes and selection in the source supplement at this checkpoint.
PC backup is unverified and Oracle uploads remain deferred/pending-upload.

## Barbell Curl selected Male pair — 2026-10-30

User approved paired original exec-abfbc589-0130-44aa-b2cf-72d472c1caaa.png,
SHA51beaf560ba59af3612d7abaf8b2720f5cffdef0e4f15ff599758f0a66499d64.
Use exact887-square half-sheet crops LEFT START / RIGHT FINISH as RGB WebP92
method6, without retouch, resampling, padding or phase-specific transforms.
Bind only existing barbell-curl/Male; preserve straight-bar ACE70 guide, primary
biceps/secondary forearms, shared compact/expanded muscle map, stable IDs,
History, attachment absence and Female/unrelated fallbacks. Actual Male Master
sets identity and blue-gray material continuity. Retain user-selected-provisional:
visual selection/full-frame/320/390 inspection is not certified detailed hand
anatomy, independent biomechanics or native device acceptance. Exact prompt,
original/reference hashes and export metadata are retained; source supplement
is updated at this checkpoint, not proof of PC/Oracle backup. EZ Bar Curl is next.

### Adductor visible-surface binding — 2026-10-30

User approved reusing four existing visually approved adductor-longus/gracilis
patches. Preserve selected paths, transforms, clips, SVG/PNG and screenshot settings
from2026-10-20 exactly. Bind adductors with partial-visible-medial-thigh-surface
semantics; disclose provisional boundaries and absent deep portions in exercise
summary/details and Progress overview/adductor details, EN/RU/DE/FR.
The atlas has96 regions,30 unresolved, and some representation for all17 parent
groups. This is not complete anatomical coverage. Hide empty missing-group copy.
Other92 records, original source, catalog roles, counts, opacity and History stay
unchanged. No new tracing or load coefficients. Native device acceptance remains.

### Rear-deltoid regional map — 2026-10-30

The shared map binds the two existing posterior-shoulder IDs to rear-delts using the selected settings. This is a schematic visible rear-shoulder region, not exact head-boundary validation. Atlas remains96 records;34 unassigned;16/17 parent groups; only adductors lacks coverage. Catalog roles, counts and History remain unchanged.

### Upper-back projection — selected 2026-10-29

The shared exercise/Progress map adds the two user-selected upper-back regional
projections: exact r3 contours with inset0/0, inward0/0 and Y0/-1.5 source px.
This is a schematic projection beneath trapezius, not exposed rhomboid boundaries;
show that explanation in exercise summary/details and Progress/map details in
EN/RU/DE/FR. Screenshot70% is preview-only. Existing categorical colors/counts,
catalog semantics and History stay unchanged. The atlas now has96 records;
36 unresolved identities remain unassigned. Rear Delts/Adductors retain missing
coverage disclosures. Resolve intentional upper-back/traps overlap by role:
Primary beats Secondary, ties prefer the projection, with no double tint. Keep
both groups' factual counts and accessible text rows. Device acceptance remains open.

### Per-exercise muscle summary — approved 2026-10-29

Option3 adds a compact Working muscles card below the movement controls in
exercise Technique details. Show the existing anatomical front/back character
and exact catalog Primary/Secondary names; More details opens a larger map.
This describes qualitative exercise roles, independently of logged sets or
History, without percentages or measured activation/recovery claims. Retain
text for unmapped groups and explain relevant coverage limits. All copy is
bundled in EN/RU/DE/FR. See the exercise-muscle-card design specification.

The seated machine hip abduction card uses the exact muscle roles from the
catalog. Its map highlights the visible paired gluteus medius and tensor
fasciae latae surfaces. Details explain the deeper gluteus minimus and the
upper gluteus maximus fibers. Progress retains one Primary Glutes count per
completed set. See [evidence and atlas coverage](MUSCLE_REGIONAL_MAPPING.md#seated-machine-hip-abduction--2026-11-29).

### Technique source dates — correction prepared 2026-10-27

The Sources disclosure shows each reference's authored `checkedOn` date beside
its link. Mixed-date reference lists retain each source's own date; the general
summary does not imply that all references were checked together. Format calendar
dates in the selected language without device-time-zone day shifts. This is a
presentation correction, not a new source review or a change to exercise guidance.

### PR-based application version — approved 2026-10-27

The visible application version encodes its actual PR number: #98 → `0.0.98`,
#105 → `0.1.05`; the last field always has two digits. Package/Expo metadata
uses normalized numeric fields without leading zeros, while Profile displays
the requested form. Version generation and PR CI keep metadata synchronized.
This does not change workout/backup schema versions or native installation IDs.
See PR_VERSIONING.md for calculation and the per-PR workflow.

### Close neutral seated cable row — selected 2026-10-27

The library adds a distinct seated cable row with a V-handle and close neutral
grip, including its accepted Male START/FINISH pair, required attachment image
and specific technique in EN/RU/DE/FR. Reuse the existing inline and full-screen
viewer. Generic seated row and old `row` workouts retain their identities;
no automatic plan/history migration or merging of strength records occurs.
The single reviewed attachment is shown as information rather than an empty
choice flow. See EXERCISE_ASSETS.md for selection and remaining visual QA.

### Visual-source storage — approved 2026-10-27

Oracle Object Storage holds the private versioned source archive: PNG originals,
references, candidates, 3D models and available prompts. GitHub retains selected
runtime WebP exports and source/version/checksum manifests. App illustrations
remain local and offline; cloud archive access is not required to log workouts.
See VISUAL_STORAGE.md for the workflow and pending infrastructure status.

### Exercise equipment selection and grouped sets — approved 2026-10-25

An exercise configuration shows its selected attachment as one tappable row
with an image, name and grip summary. Tapping opens a bottom sheet containing
compatible reviewed configurations; selecting one closes the sheet and updates
the draft's technique, equipment image and exact-variant START/FINISH pair.
Remove the duplicate permanent short/medium/wide selector. Preserve entered
configuration drafts and already-added sets when browsing another attachment.

Optional accessories have a baseline **Without additional accessories** option.
Required attachments cannot be omitted. If accessories do not apply, show
**Additional accessories not required** without an empty picker; integral machine
handles are described as integral. Primary equipment remains required when an
optional accessory is omitted. One available configuration does not need a picker.

The user can add two sets for one attachment, configure another and add its
sets, then add the sequence to a workout as one exercise/station card. Each
ordered attachment block retains its exact exercise identity and individual
weights/repetitions. Previous performance and strength records remain specific
to that variant; completed sets contribute once to totals and factual muscle
participation. Explicit grouping does not merge unrelated exercises or rewrite
historical snapshots. Unsupported medium/wide ergonomic attachments remain
unavailable until their exact geometry, grip and mechanics have been reviewed.

Implementation is prepared on the feature branch: the compact ergonomic Male
START/FINISH pair and thumbnail, retained configuration drafts, exact attachment
blocks, one-station navigation and per-row prescriptions are connected. Local
sessions, History, backups and versioned imports retain the metadata. Grouped
cloud writes and shared-plan publication require a separately reviewed backend
capability; unsupported servers keep those groups local and continue legacy
workout sync. No server migration or Edge deployment was performed.

The initial picker offers the compact ergonomic handle, existing V-handle and
existing wide pronated bar. These are three distinct reviewed configurations,
not short/medium/wide versions of the same ergonomic attachment. The compact
configuration has its existing image pair; the V-handle Male variant additionally
uses the user-selected provisional pair dated 2026-10-27. See EXERCISE_ASSETS.md
for its open review scope. The wide-pronated Male configuration now also has
its user-selected START and stack-repaired FINISH pair locally connected.
The reverse-grip Male configuration also uses its user-selected provisional
START/FINISH pair; its known stack inconsistency and review scope are recorded
in EXERCISE_ASSETS.md. Missing variants/models retain placeholders.
Physical-device and language release acceptance remain open. See the [design](superpowers/specs/2026-10-25-exercise-equipment-picker-design.md)
and proposed [implementation plan](superpowers/plans/2026-10-25-exercise-equipment-picker.md).

### Saved-plan exercise editing — requested 2026-10-24

Saved plan details expose Add Exercise and a left-swipe Edit action, with an
accessible 44×44 menu-button alternative. Edit opens the selected exercise configuration. Reuse the existing editor for set counts,
weights, removal and ordering. Custom plans update durably; built-in plans save
edits as a personal copy and select that copy. Explain this before editing.
Cancel or failed saves preserve the original plan, active workout and History.

## Multilingual application — scope approved 2026-10-21

Add Russian, German and French while retaining English. Default to a supported
device language, with a persistent manual choice in Profile → Language. Bundle
translations for offline use across the workout flow, messages, accessibility
labels and current catalog content. Localize dates/numbers/plurals while
preserving workout state, historical snapshots, user names and stable IDs.

Prepare for later expansion to 30 languages in total; prioritize the additional
languages separately by market/audience. This is approved direction, not shipped
coverage. The [written specification](superpowers/specs/2026-10-21-multilingual-design.md)
was approved; the [implementation plan](superpowers/plans/2026-10-21-multilingual.md)
was approved for inline execution and thorough verification on 2026-10-22.
The foundation now includes a typed offline locale engine, durable device-local
selection/reset handling, catalog labels and localized library search. The
existing workout, History/Progress, program/technique, Profile/account and backup/
recovery flows are connected in EN/RU/DE/FR. English remains the only release-enabled
locale while web/native layout and accessibility acceptance is pending.
See [coverage and contribution rules](LOCALIZATION.md). New app-controlled copy
must include every locale in the current registry in the same change, including
those awaiting release acceptance; search alternatives follow the same rule. CI checks message contracts and
tracks pending source candidates, blocking incomplete target-language activation.

The app display name is CRESUM; package/Expo slug use `cresum`. Existing local
data keys and installed application IDs remain stable across rebranding.
See [rebranding compatibility](./REBRANDING.md).

## Product

### Discard active workout — approved 2026-10-15

Active Workout offers an explicit Discard workout action, including before any
set is completed. Always confirm deletion of that session and its entered sets;
Keep training or dismissal makes no changes. Discard is separate from Finish
and never creates a History entry or marks a planned session complete. Preserve
existing History, routines and program assignments. Match the confirmation's
session ID, serialize behind pending writes, and navigate Home only after the
discard is durably saved. On failure retain the active session, show an error,
and allow retry. Prevent overlapping mutations while saving.

### Workout completion time safety — approved 2026-10-14

Finish must reject an invalid device timestamp or a finish time earlier than
the workout start before writing completed History. Keep the active workout,
logged sets and existing History; show an actionable device-time error in the
existing Finish confirmation and allow retry after the time is corrected.
Do not invent corrected timestamps or weaken saved-data validation. This
prevents new invalid completions; recovery of previously invalid documents is
a separate follow-up.

### Exercise statistics — approved 2026-10-14

Library cards provide separate Technique and Statistics actions; the exercise
detail sheet has both tabs. Saved completed sets are grouped by exact canonical
exercise/variant ID, including existing legacy aliases, never by label or shared
equipment. Periods: 1W, rolling 30-day 1M, 3M, 6M, 1Y, ALL. Metrics: estimated
1RM (best Epley estimate per workout), volume (sum of kg × reps, both sides
when recorded), top weight (maximum logged kg per workout). Weekly bars and
longer curves retain actual dates. Volume headline is the period sum; 1RM and
top weight headlines are period maxima. Compare to the immediately preceding
nonoverlapping period; missing data is explicit and ALL has no comparison.
Tap a point to inspect only that workout's completed sets for this exercise.
Repeated exercise snapshots in one workout contribute to one point. Counts
include valid completed samples only. Paired-side sets have no 1RM estimate;
zero-load sets do not imply a bodyweight 1RM. These eligibility rules apply equally to Progress records, logged performance and Library statistics. Equal estimates use later completion, then the stable encoded workout/exercise/set source key and saved indices; source weight/reps must agree between screens. TOP PR marks the largest eligible estimated record in the selected period, not a measured or newly achieved lifetime maximum. Empty/one-point states are honest.
Preserve History, schema and offline behavior; no fabricated production data.

CRESUM is a mobile gym workout tracker for quickly recording training and understanding progress.

Core loop:
Start workout → choose exercise → log weight/reps → complete set → rest → continue → finish → History → Progress.

A completed working set can earn an immediate personal record after its local
write succeeds. Compare exact exercise variants from History and earlier
sets in the current workout. Show weight, repetitions at the same load, and
estimated 1RM as distinct metrics. See [eligibility](COMPETITIVE_ROADMAP.md#p1--immediate-personal-record-feedback).

## Core user value

CRESUM should answer:

1. What am I doing today?
2. What did I do previously, and what should I log now?
3. Am I progressing over time?

## Target user

Recreational gym-goers and strength-training users who track sets, reps, weight, rest and progress.

## Principles

- Minimal friction for logging sets.
- Active workout usability beats decorative UI.
- Show previous performance when useful.
- Workout state must be resilient.
- Analytics should be understandable.
- Offline/local functionality is fundamental; cloud sync complements it.
- One obvious primary action per context.
- Premium visuals must not reduce usability.

## Architecture direction

### Content administration direction — requested 2026-10-21

The user requested gradually building an administration interface to make
product-content changes easy and fast. This is an approved direction, not an
approved architecture or a working admin system. First prepare a focused content
administration design for review. Proposed initial scope: exercise metadata,
technique descriptions, illustration references and reviewed muscle mappings.

Preserve stable exercise IDs, historical snapshots and offline workout logging.
Content editing must not silently change the meaning of old workouts. Editing a
muscle mapping does not establish scientific evidence or authorize physiological
coefficients. App behavior and arbitrary code are not remotely editable content.
Deployment, permissions, publication/versioning and client delivery remain design
questions; no production administrative access or remote configuration is enabled
by this decision record.

### Branding administration — approved 2026-11-08

Allow an authorized editor to upload or reuse a logo, select individual
placements or whole exercise/equipment groups, exclude items, preview, publish,
disable and roll back. Exercise and equipment catalogs have independent bulk
controls. Published branding is delivered without rebuilding compatible clients,
with offline fallback. The kettlebell thumbnail is the first supported placement.
See [branding administration](superpowers/specs/2026-11-08-branding-admin-design.md).

CRESUM is modular, replaceable, and feature-driven across the app, not only on Home. Product areas should be independently evolvable where that improves safety and delivery, while stable domain rules stay separate from screen placement and experimental presentation. This is a boundary for future work, not permission for a broad rewrite or premature abstraction.

Feature flags control experiments, staged rollout, and operational enablement. Capabilities/entitlements control whether a user may access a product capability. They are different concerns and must not be used interchangeably.

## Navigation

Home · Workout · Progress · Profile

Profile offers a live bottom-menu transparency control for trying the glass
appearance. Save the preference locally on the device.

Profile → Appearance also offers System, Light and Dark. Choose System by
default and update the app when the device changes appearance, including at a
scheduled system transition. Light and Dark override device appearance for
CRESUM. Apply the choice immediately and save it locally.

## Core v1

### Onboarding

On first launch without meaningful existing workout data, collect a trimmed display name in **Welcome to CRESUM → What should we call you?** before continuing. Next show optional **Body details** (calendar date of birth, height and starting body weight), then Goal → Experience → reviewed program → **START! → Home**. Gym is implicit. The Goal step also offers **Set up workouts myself** using the existing Guided Workout Builder. Cancel/Back do not complete onboarding. An active workout, completed history or custom workout identifies a legacy user; built-in templates alone do not. Existing users are not gated and can enter the new fields through Profile personalization. Stored names produce **Welcome back, {name}!** on Home; absent legacy names use a truthful generic greeting.

Save date of birth as a validated calendar date, not an age or UTC timestamp. Retain legacy age for compatible reads and adult-program eligibility; never infer a birthday from age. Birthday greetings are future work. Back/restart retain drafts. Body details remain optional and do not determine a working weight.

Onboarding has its own versioned local state. Corrupt onboarding data cannot corrupt or block access to saved workouts/history. Keep compatible reads of stored Home/Both answers and old environment-step progress; skip that obsolete step without losing other answers. Demographic/body data do not determine an exact working weight. Calibration and adaptive weight recommendations remain future work. The approved starter-program scope below supersedes the earlier deferral only for authored goal-based programs, not those adaptive features.

### Goal-based starter programs — implementation prepared, pending Git integration

The [approved program specification](superpowers/specs/2026-10-11-goal-training-programs-design.md)
defines nine Gym variants: three goals × three experience levels. It retains
the complete exercise prescriptions, weekly schedules and progression guidance.
This is an editable first baseline, adapted from ACSM, NSCA, ACE, HSS and NHS
materials; those organizations did not validate the resulting CRESUM programs.
The week is a repeatable training cycle, not a promise of results in seven days.

Use a versioned authored catalog, not free-form AI generation. Keep source
facts, CRESUM adaptations, proposed targets, accepted assignments and actual
results distinct. Missing exercises remain in the proposed plan with an explicit
unavailable status. Expand the library next; never silently substitute/drop
movements or pass unknown IDs to the Workout Engine. Cardio uses duration and
intensity guidance, not kg × reps or estimated 1RM. Do not invent initial weights.

Completion summarizes the actual proposed goal, strength-session frequency and
week. Let the user adjust the schedule before accepting; alternative frequency
prescriptions require checked variants rather than arbitrary removal of sessions.
Only say the program is ready when every required movement and target can be
executed. **START!** durably accepts the shown program and personalization, then
opens Home; it does not start an active workout. Repeated taps, retries and
restart recovery must not duplicate routines. Partial failure preserves a retry
path and access to existing Core data.

Re-personalization proposes a new assignment explicitly. It never overwrites
custom routines, active workouts or History. Preserve schema-v1 compatibility;
separate target reps/rest/laterality from entered and completed values before
enabling these programs. Keep the manual builder available. Planned sessions
are distinct from Home's factual completion calendar; missed sessions do not
double the next session's volume. The
[implementation plan](superpowers/plans/2026-10-11-goal-training-programs.md)
records the prerequisite and delivery sequence.

The implementation includes four required movement variants, nine catalog
revisions, target/actual separation, per-side logging, a recoverable acceptance
journal and a planned-week module. Left and right repetitions are entered
separately; paired-set volume sums the two actual counts and no combined Epley
estimate is shown. The unloaded Step-up records zero external load. Existing
legacy unilateral IDs keep their historical accounting.

Program installation writes an acceptance-ID marker alongside the complete
routine batch in the canonical schema-1 workout document. Pending recovery
recognizes edited/deleted routines as conflicts and never recreates them. All
new program state participates in local-data reset. The supported runtime is
this version or later; older clients do not preserve the optional marker.

The first delivery supports each variant's recommended frequency and editable
session dates within the plan week. Unchecked frequencies offer manual setup.
The beginner first-session reduction is an explicit optional choice. Calendar
and source references remain separate from performed strength statistics.
Native device, Dynamic Type, VoiceOver and offline phone review remain pending.

### Home

An existing workout-template entry and useful recent stats. Starting/resuming a workout is dominant; the template is not labeled as a recommendation.

Home's selected dashboard presentation shows workout count and training volume
over a rolling local-calendar window from the same local time 28 days ago
through now, both boundaries inclusive (not a calendar-month window). A Monday–Sunday
week shows actual completed sessions only, counts multiple workouts on a day,
and distinguishes today without implying a schedule or missed training. Exclude
unfinished, invalid and future-dated sessions from these recent projections and
the latest-workout card. The complete History remains available. Template
planned-set metadata is not performed work or a duration estimate. Do not seed
demo data or a fake user identity in production.

Dashboard content is composed of independent modules with stable identities. The
module's position must not own workout or analytics logic. The current Home
keeps its primary workout action, factual training summary, latest workout,
and workout templates; header and navigation remain structural. Home customization now supports locally saved module order and visibility via
an explicit Save/Cancel editor. The primary Start/Resume (or accepted program)
module is always visible; when active, the supplementary program stays directly
after Resume. Hidden modules do not change saved workouts, metrics or routines.
The header and navigation remain structural. Sizes remain the existing medium.
Unknown retired IDs are ignored and new modules are appended. Invalid/future
layout documents or read errors show the default Home without overwriting saved
preferences; offer Retry or an explicit Reset Home layout. Failed saves retain
the draft and previous applied layout. Home preferences are device-local,
independent of account, preserved by workout-data reset/full restore, and excluded
from v1 backup files and cloud sync. The editor can restore all default visibility
and order; Save is still required.

The approved drag follow-up also supports holding any visible Home block for
450 ms to enter inline editing with light haptic feedback and restrained wobble.
Dragging updates a local draft only. Done writes that draft; Cancel, Android Back
or leaving Home discards unsaved order. A canceled/interrupting drag never commits
its partial movement; backgrounding retains earlier draft edits. Disable inner
workout/calendar/profile actions while editing, including the release following
the activating hold. Keep primary workout and active supplementary program in
one movable group. Hidden or currently absent blocks retain preferences. The
existing Order & visibility sheet remains the accessible button alternative and
can save the same draft. Failed saves retain editing for retry; all mutations
remain local-layout-only. Reduce Motion suppresses wobble.

### Workout Engine

Start/resume; exercises; sets; weight; reps; previous context; completion; rest timer; editing where supported; exercise progression; Finish; persistence.

The active screen shows the current exercise rather than the whole program by
default. **All exercises** reveals the ordered program for selection; choosing
an exercise collapses it without changing entered or completed sets or the rest
deadline. Automatic progression and new sessions also use the focused view.
This is transient UI state; keep the existing Workout Engine, finish validation,
confirmation, offline persistence and recovery unchanged.

The expanded program supports hold-and-drag exercise reordering. Dropping
persists the new order in the current active workout through existing local
storage; it does not edit the source template or previous History. Preserve the
current exercise by snapshot ID (including duplicate library exercises), all
set values/completions and the rest deadline. Subsequent progression follows
the new order. A cancelled drag changes nothing; saving disables reordering.
Move up/Move down accessibility actions provide the same operation without a
drag. Expansion and drag feedback remain transient presentation state.

Weight entry should evolve into an adaptive system with Recommended, Keypad, and Wheel Picker modes while always preserving exact manual control. Quick weight adjustments should support equipment-aware increments rather than one universal increment; exact manual entry always overrides them. A complete increment table is not defined yet.

Set-entry mockup approved 2026-10-13: tap an incomplete set's weight/reps to open Wheel / Keypad with a shared local draft, exact entry and +/- controls. Save writes values only; DONE separately completes the set/starts rest. Cancel/swipe/session or exercise changes discard drafts. Completed sets stay locked; left/right repetitions remain independent. Previous session means the same set ordinal in the newest finished matching workout; absent/uncompleted prior values are not invented. Use snapshot IDs, not positional indices, when saving; preserve History, source templates and rest deadlines.

Initial entry steps: barbell total load 2.5 kg, dumbbell/kettlebell 1 kg, cable/machine 5 kg, fallback 2.5 kg; repetitions 1. These are conveniences, not working-weight recommendations or universal machine plate sizes. The ordinary wheel grid is 0–500 kg / 1–100 reps, retaining valid exact/out-of-grid values; Keypad has no new cap. Empty values open Keypad; explicitly choosing Wheel initializes missing fields to 0 kg / 1 rep. Unloaded Bodyweight Step-up still requires 0 kg. Recommended mode, saved preferences and duration/distance logging remain future work.

Future working-weight recommendations must primarily use history for the specific exercise. With insufficient exercise-specific history, CRESUM should show an honest unavailable/insufficient-history state instead of fabricating a confident load. Recommendations remain customizable and overrideable.

### Exercise Library

Profile → Exercise Library → exercise details offers Related (#684). Match
distinct, non-excluded variant IDs by shared primary muscle groups, including
regional primary roles mapped to their parent. Separate matching movement
patterns from other patterns. Preserve per-side labels. Discovery makes no
claim of equivalent load and never substitutes an exercise.

Check the selected gym inventory. Without a selected gym, only equipment-free
movements are confirmed. An empty saved gym lists no equipment. A generic
machine cannot confirm a station. Specific compatible stations can confirm a
movement independently of illustration defaults. Available only hides both
missing and unconfirmed rows. Both cable fly guides require two pulleys.
A generic cable entry leaves that requirement unconfirmed. A lone single
tower cannot satisfy it. Other equipment must still be present.

After filtering, each group shows its first three matches. Show the remaining
count only for longer lists. Each group expands and collapses independently.
Keep expansion choices through filtering and child navigation.
The child opens read-only. Back retains the
original detail, filter and scroll, then the underlying Library search and
scroll. Workout and planning pickers keep their existing actions and tabs.

Find/select exercises and retain data required by workouts/history.

The current 58-record catalog and its stable exercise IDs remain the compatibility baseline. The approved model groups exercises into stable families and mechanically meaningful variants, so equipment, attachments, grip, support, laterality, technique, muscle mapping, and artwork can later describe an exact movement rather than only a broad name. Additive family/variant types and a partial catalog adapter exist; the flat catalog still serves Core. The compact ergonomic Male pair is the first explicit local integration; other variants retain placeholders. See `EXERCISE_LIBRARY.md` for identity and compatibility rules and `EXERCISE_ASSETS.md` for production rules.

Existing saved workouts and History keep their original meaning. Specific existing IDs may become variants without changing stored identity; overly generic old IDs must not be retroactively assigned a particular grip, machine, attachment, or position. New exact variants receive new stable IDs. Progress must not silently combine materially different variants into one performance series. The current schema-v1 snapshots are not rewritten for catalog refinement.

Future artwork has two distinct user-facing modes for the same exact variant: Exercise/Technique View for setup and movement, and Anatomy/Muscle View for approved Primary/Secondary muscle communication. START and FINISH remain separate, consistent phases. This documentation sync does not implement assets, Visual Specification, Prompt Builder, generation, or tracking.

### Workout Templates

Create/edit/select reusable routines. User-facing creation is a guided Workout Builder: enter a Workout Name, choose one exercise from Exercise Library, configure planned sets and optional starting weight, then review the ordered composition, add more exercises, and Save Workout. Back preserves the local draft; only Save writes it. Planned values are editable starting points, never completed work.

In the manageable workout list, tapping a row starts that workout (or resumes the already-active session). A left swipe reveals concise quick actions; a long press opens all actions, with an accessible non-gesture alternative. Custom workouts can be edited (including renaming), duplicated, or deleted after confirmation. Built-in definitions cannot be edited, renamed, or deleted: users can duplicate one into an independent custom workout or hide it from My Workouts. Hidden built-ins can be restored from Profile. Hiding or deleting a template never removes or rewrites active/completed workout snapshots. Do not assign a swipe-right action without a separately approved use.

A future first-workout calibration may collect actual exercise-specific work and simple perceived difficulty to establish a baseline for later adaptive progression. Proposed sets/load must rely primarily on actual exercise history, be explainable and manually overrideable, and never replace actual performed values in History. Body measurements alone do not provide a precise working weight. This direction does not add calibration or recommendations to the current builder.

### History

List and inspect completed workouts accurately. Default to the latest three,
newest first, with a filter directly below the History heading, before the results. A separate filter window offers
mutually exclusive Recent workouts and Date range modes. Recent workouts starts
at 3; its scrolling wheel offers All instead of zero, then 1 through the number
of saved workouts. All retains access to the complete archive. Fewer than three
saved workouts simply show the available records.

Date range defaults to seven whole local-calendar dates including today. Select
From and To dates; both dates are inclusive. Reject a reversed range. Show
applies the draft and returns to History; Cancel or dismissal leaves the applied
filter unchanged. Picker Back discards only the unfinished picker selection.
Returning from workout details retains the applied filter. Filters are transient
presentation state and independent of the Progress period; saved snapshots,
completed sets and storage remain unchanged.

New workouts save the device's UTC offset and available IANA time zone at
start and at completion. History and both Home calendars use the original
completion day and clock time, including after travel or a time-zone setting
change. Duration, ordering, timers and elapsed-time analytics still use
absolute timestamps. Older records with no completion context use the device's
current local zone. Backup and History import keep the recorded context.

### Progress

Profile → Personalization → Measurement system applies to mass and distance.
Region keeps the existing default. Metric presents recorded mass below 1,000 kg
in kilograms and at/above 1,000 kg in metric tonnes with exactly three decimal
places. Imperial presents mass in pounds. Sum saved kilogram volumes before
converting, including totals and period differences. Charts use one scale unit;
individual points and rows display their actual units. Inputs continue to use
kg or lb, converting to canonical kg at save without rewriting saved data on
a preference change. The distance formatter uses metres below 1,000 m, then
kilometres with three decimal places; in imperial it uses feet below one mile,
then miles with three decimal places. No new distance entry or change to
existing workout records is introduced by this formatting rule.

Training Volume compares the selected rolling window with the immediately
preceding window of the same duration. 1M is the last 30 local-calendar days,
not calendar-month subtraction; 1W remains seven days and longer finite periods
retain calendar-month/year subtraction. The shared boundary rule applies to all. Let `start` be the existing
selected-period start and `previousStart` the same calendar subtraction from
`start`: current is `[start, now]`, previous is `[previousStart, start)`.
Boundary workouts belong to current only. The signed kilogram difference uses
the existing completed-set volume calculation, not workout counts, planned
sets or estimated strength. No percentage is introduced. Positive, negative
and zero changes mean higher, lower and unchanged recorded volume, not a claim
of strength improvement or decline. If the previous window has no usable
completed-set records (or a populated current window has none), show no data
for comparison. An empty current window can show a decline against recorded
previous volume. A recorded zero-volume baseline remains comparable. `ALL`
has no previous-window indicator. The History filter remains independent of this Progress period.
Treat machine-precision roundoff between equivalent decimal volumes as equality;
do not use a fixed minimum kg change. Normalize only unreliable digits of the
difference based on the completed-set and workout summation error bound, without
changing recorded weights or existing totals.

Prioritize total volume, workout frequency, PRs, weight/repetition progression, estimated 1RM (clearly labeled estimate), and muscle distribution when supported.

Approved 2027-01-01: extend the existing overview with calendar-month analytics,
current month by default and any month selectable, showing completed workout count,
duration and recorded tonnage with comparison to the preceding period. Identify
period boundaries, partial current-month coverage and unavailable metrics. Keep
existing rolling-period charts independent; do not silently reinterpret 1M.

The selected Progress presentation foregrounds training volume, existing
estimated records, and selected-exercise logged performance. The shared
`1W / 1M / 3M / 6M / 1Y / ALL` period continues to scope these projections;
History uses its own independent filter. Keep every workout-volume and
estimated-point detail available, trained-exercise identity/selection intact,
and actual logged sets separate from their estimates. This is presentation
alignment: preserve calculations, the approved 30-day 1M/longer calendar periods, saved snapshots and local
schema v1; do not introduce new metrics or production demo data.

The selected overview uses a data-derived, zero-based kg scale. 1W keeps
recent-workout bars; 1M and longer periods show a chronological, shape-preserving
curve through every workout in the selected interval on a real timestamp axis.
Each point is one saved workout, including multiple workouts on the same day.
Do not insert rest-day zeros, accumulate/average values, extrapolate beyond the
first/last recorded point, or present interpolated values as logged work. Touch
selection and accessible previous/next actions reveal the actual workout/date/kg.
A single workout shows a point with an explicit no-curve-yet explanation. Chart scaling is presentation only; it must not round stored or
projected volumes, omit workouts from details, or change period boundaries.

Future Training Insights follow the hierarchy Result → Analysis → Suggestion. Interpretations must be cautious, actionable only when justified, and able to explain the principal signals through a “Why?” affordance without fake precision or invented scientific certainty.

A future Suggested Next Workout flow may use recent training history, estimated muscle load, goals, available equipment, and legitimate recovery information. Muscle load is one signal, not ground truth; the system must not simply choose the least-loaded muscle. The user can customize a suggestion before starting and the system can adapt from subsequent workouts.

### Local/offline

Core workout logging remains useful without network.

### Account + Sync

CRESUM is account-optional and offline-first. Onboarding, workout creation and logging, History, and Progress work without an account or network. Local workout persistence remains the critical path; cloud backup and multi-device sync complement it. A successful local save remains successful when sync fails: **sync failure is not workout failure**. The Workout Engine must not depend on Supabase availability or its table structure.

The optional CRESUM Account offers **Continue with Apple**, **Continue with Google**, and **Continue with Email**; email should favor passwordless OTP/magic-link UX over a primary password flow. Signing in and being fully synced are distinct states. A sync problem does not sign the user out or make local training data unavailable.

On first sign-in, **merge, do not replace**: preserve valid local training data, pull existing cloud data, and combine distinct entities without asking ordinary users to choose “Local or Cloud.” Stable IDs assigned before sync prevent duplicate copies of offline-created entities. Existing cloud data must never blindly overwrite local history. Later sync preserves separate completed workouts from separate devices; it does not apply destructive whole-workout last-write-wins. The active workout stays device-local in Sync v1, without a promise of live cross-device continuation.

Cloud direction is Supabase/Postgres with normalized user-owned entities rather than a cloud copy of the whole `fitflow_state_v1` document. Conceptual entities include the Auth user, profile, completed workouts and their exercise/set snapshots, custom workouts and their exercise configuration, preferences, and device/sync metadata. Authenticated users may access only their own cloud records, enforced by Row Level Security; database changes require versioned migrations, not undocumented Dashboard-only edits. Progress normally derives from factual History instead of becoming a separately synced source of truth. The canonical Exercise Library and equipment taxonomy are product data, not per-user cloud records; synced history may retain stable exercise/variant IDs and required historical snapshots without rewriting past meaning when the catalog changes. A Sync Adapter/Mapper separates existing Core/local models from cloud entities. This direction does not rewrite local schema v1 or define SQL tables yet.

Synced entities need stable IDs generated before upload. Mutable records need explicit revision/version information; `updated_at` alone is not sufficient conflict protection. Deletions need tombstones or `deleted_at` semantics so a previously offline device cannot resurrect a deleted entity; tombstone retention policy remains to be designed. Conflict handling is entity-specific: preserve completed history; keep active workouts local; detect concurrent custom-workout edits by revision rather than silently overwriting them; controlled last-write-wins may suit low-risk preferences; profile/body updates may be versioned, while body-weight measurements belong in separate factual records. Exact custom-workout conflict UX is deferred.

Sync v1 uses a durable local queue of **entity intent** (type, ID, operation/state, pending status, and local/base revision where needed), not raw HTTP requests as the product abstraction. After a successful local write, mark the entity pending; pull remote changes, merge safely, push pending local changes, then acknowledge cloud state/cursors. Read/map the current entity before upload as appropriate. Stable IDs and idempotent upserts must make a server-success/client-timeout retry safe. Sync may run after sign-in, app launch/foreground, network restoration, Finish Workout, custom-workout or important preference changes, and manual **Sync Now**; do not upload every in-progress set edit or require realtime/WebSocket sync in v1. Temporary offline/timeouts/server/rate-limit failures remain pending for safe retry; auth errors, revision conflicts, and invalid payloads require distinct handling rather than blind infinite retry.

Profile will have an **Account & Sync** section. Signed out: explain optional sign-in, backup/cross-device value, and offline availability. Signed in: show identity where appropriate, simple status (**Synced**, **Syncing…**, **Sync pending**, **Couldn’t sync**, **Offline**), **Sync Now**, and **Sign Out**. Normal sync should be mostly invisible; show Home-level messaging only for meaningful pending/problem states, with reassurance that data is safe on this device. Do not expose mutation counts or transport details to ordinary users.

**Sign Out**, **Reset local data**, and future **Delete Account** remain separate operations. Sign Out changes authentication, not account existence. Reset deletes device-local data; its exact restore-from-cloud behavior after reset requires later implementation design and does not silently change the current reset flow. Delete Account is a separate confirmed destructive cloud-account/data flow governed by product/privacy policy.

### Account/Auth Stage 1 integration — 2026-10-15

After merged #51, integrate the preserved `618c7e2` auth checkpoint on current develop. Profile's compact **Account** entry opens a separate scrollable page. Email sign-in uses exactly six digits inside the app; successful send is not authentication. Apple/Google remain disabled. Account connected explicitly says cloud workout backup is not enabled yet. Missing public configuration and auth/network errors leave all local Core and file-backup features usable.

The approved Email OTP expiry is 600 seconds (10 minutes). Development-project OTP length and expiry were saved and verified on 2026-10-15 after explicit confirmation; email delivery and OTP templates still require domain/Resend/custom-SMTP setup. These saved parameters do not establish a working email sign-in flow by themselves.

Keep one auth owner above local-data recovery/remounts, with isolated session persistence, foreground refresh and cleanup. Sign Out preserves workouts; Reset local data preserves auth and explains this. Auth storage never enters export/import/restore. The original checkpoint remains frozen; this is a focused integration, not cloud sync or a production-readiness claim. Real SMTP/OTP/session and physical-phone acceptance remain pending; see `ACCOUNT_AUTH.md`.

### Cloud Schema + Sync Foundation — 2026-10-15

After merged #52, prepare four normalized owner-scoped cloud tables for devices
and completed workout/exercise/set snapshots. Preserve legacy text IDs and
repeated nested IDs using saved positions. Enforce explicit revisions, immutable
identity, tombstones and RLS with owner-inclusive foreign keys; deny anonymous
access and client physical deletion.

Durable local sync metadata is partitioned by account. Coalesced entity intent,
account generations and sequence tokens protect newer work from late responses;
retryable failures stay pending while auth/conflict/invalid failures stay
distinct. No tokens, workout payloads or raw transport errors enter metadata.
Local reset clears this metadata while preserving device identity and auth.
Metadata stays outside Core backup/import/restore and schema v1 is unchanged.

This stage is dormant: no scheduler, upload/download, Synced state or remote
migration application is introduced. Domain/SMTP setup is deferred by the user.
History sync must add atomic aggregate publication, mapping, recovery integration
and cursor reconciliation before activation; see `CLOUD_SYNC.md`.

### Settings/Profile

Essential account/app preferences only.

Profile contains a compact **WORKOUTS** entry styled like the CRESUM wordmark. Tapping opens a separate saved-routines page with existing Start/Resume, create, edit, duplicate, hide/restore and confirmed delete behavior. Keep Training preferences, Local data and About on Profile. Save or explicitly cancel an active routine draft before returning to Profile. Template metadata remains factual planned data; it does not enter History. Use the real app version and existing personalization entry; no account/sync feature is introduced.

Profile → Data offers **Reset local data**, a confirmed destructive action that removes all local CRESUM workouts, history, templates, active workout, personalization, onboarding data, and body-weight measurements from this device, then returns to Welcome. Cancel leaves data unchanged. A failed reset must not claim success; attempt recovery of removed local values and retain the current in-memory session. This is separate from a future cloud **Delete Account** action.

Profile → Workout settings lists hidden built-in workouts with a Restore action. Reset local data also clears this device's hidden-workout preferences, restoring the standard built-in catalog on first run.

### Future access, monetization, and rewards

Plans and billing are commercial concerns; capabilities/entitlements are the app's access contract. Subscriptions, promotions, referral rewards, and administrative grants may produce entitlements, but paid and granted access must remain distinguishable. Do not introduce a primitive global `user.isPro` rule or treat a Feature Flag as proof of entitlement.

Future paid value should be additive. Core workout logging, access to existing History, and export of the user's own data must not be held hostage to a subscription. Exact Free/paid bundles, prices, limits, trials, Lifetime offers, and founding cohorts remain unapproved.

A referral reward is earned only after a confirmed paid conversion, not registration, and must account for refunds or reversals. Referrer and referred user are separate participants. Exact eligibility windows, amounts, duration, and limits remain future decisions.

Achievements, Badges, and Challenges recognize training behavior; commercial Rewards grant or affect value. Keep those concepts separate even if a future experience connects them. Legacy badges may remain compatible. Gamification should reinforce genuine consistency and useful milestones without attention-heavy pressure, fabricated progress, or replacing factual History. The catalog, XP model, thresholds, streak rules, and rewards are deferred.

## Not Core now

AI Coach, social/community, nutrition, Apple Watch/Wear OS, Oracle marketing infrastructure, and advanced gamification unless explicitly reprioritized.

## Design

Canonical rules: `docs/DESIGN_SYSTEM.md`.
CRESUM is light, premium, calm, Apple-inspired rather than copied, restrained with glass effects, and optimized for readable workout numbers and practical controls.

## Core success

A user can start a workout, log sets, use rest timer, finish without data loss, find it in History after reopening, and see meaningful progress from saved data.

### Compact Progress navigation — 2026-10-11

Logged exercise performance presents the existing estimated 1RM per workout as a compact graph: weekly bars, curves from 1M onward over the selected rolling period. Actual completed weights/reps remain available in a separate View logged sets sheet; all estimates remain accessible. No calculations or saved exercise identities change. A floating up button appears after scrolling: first tap returns to the current section start, second tap to the page top. Manual scrolling resets this sequence.

### App-wide return navigation — 2026-10-11

The up-arrow is a shared application element on all vertically scrollable pages and detail sheets, including onboarding, Home, Workout, Progress, Profile and exercise/template selection. It appears after scrolling, first returns to the current measured section (or the top in a single-section list), then to page top. Returning uses smooth native scrolling by default; manual dragging interrupts native motion and resets the sequence. Respect Reduce Motion. Horizontal filters and value-picker wheels retain their own interaction and do not get a page-return button. This changes presentation only, preserving workout state and reorder edge-scrolling.

### Ограничения назначения стартовой программы

Readiness требует явно объявленный тип учёта repetitions. Plank (duration) и Farmer’s Carry (distance) не становятся исполняемыми силовыми назначениями из-за одного наличия ID; их старый ручной сценарий не является поддержкой нового измерения. Повреждённые рекомендации кардио и структура программы блокируют восстановление программы, сохраняя доступ к Core. В General fitness зашагивания имеют диапазон 8–12 (Beginner) или 8–15 (Some/Experienced) на сторону.

Возраст остаётся необязательным. Если указанный возраст меньше 18, автоматические взрослые программы недоступны; ручная настройка сохраняется. Проверка действует в предложении, принятии и восстановлении pending-предложения. Она не заменяет сбор медицинских ограничений. Восстановление и START! выполняются последовательно, поэтому предыдущая программа не подтверждает принятие новой.

### Body-weight measurements — 2026-10-11

Progress includes **Body weight** with initial/current kg, a neutral change since the first measurement, a date-based curve over the selected Progress period and **Add measurement**. Onboarding starting weight seeds the independent local journal once when setup completes; later profile edits never rewrite it. Each saved current weight adds a positive kg value and actual recording timestamp. Do not derive body mass from lifted volume or label gain/loss as success/failure. One measurement shows a point and an honest insufficient-trend message; empty periods and missing/corrupt data remain explicit. Writes and reads are serialized; retry preserves the baseline and successful reset clears the journal, while failed reset recovery refreshes visible measurements. No cloud sync or fabricated production measurements.

### Shared wheels, Profile library and Home calendar — 2026-10-11

Date inputs use a shared day/month/year wheel instead of a date keyboard. Date of birth is optional, bounded by today, and remains a validated local YYYY-MM-DD calendar date. Shorter months and non-leap years clamp the day; Done applies, Cancel/dismiss discards the local draft, and Clear date leaves it absent. Program start and History From/To use the same wheels; filters retain their independent drafts and inclusive date logic. All current and future value wheels share AppPicker.

On iOS, a local Expo module hosts Apple's UIPickerView, with discrete selection feedback and native wheel audio governed by system settings. It requires a native build containing that module; Expo Go, Android and browser use the accessible snapping fallback. Do not force audio, use undocumented system-sound IDs, or claim browser audio is native. Device validation is still required.

Profile places **EXERCISE LIBRARY** immediately after **WORKOUTS**, using the same compact wordmark entry. It opens the complete existing searchable/filterable catalog as a separate browse page with Back; browse mode has no Add action and does not change an active workout or template. Existing workout/builder selection sheets remain intact.

Home order is greeting → Your week → primary workout/program → four-week summary → latest workout → other templates. **Month** opens a full Monday-first calendar with previous/next month controls. Blue dates mark actual saved completions only; selecting a day lists all its completed sessions and recorded volumes, or an honest empty state. This calendar does not create a scheduling system or mark planned/missed days as completed.

Approved 2027-01-01: extend existing Home and program calendar projections
with automatic counts for the selected month and year, separating completed
workouts from planned sessions. Reuse the current schedule and historical
completion identities; no manual counting, duplicate schedule system or
inferred completion.

### Exercise Technique — approved mockup implementation 2026-10-12

Exercise Library shows exercise names/metadata on the left and a square thumbnail with a quiet **Technique** label on the right. In browse mode, name and thumbnail open the same guide. During selection/Add, Technique remains a separate read-only action; it never selects, appends, edits or completes an exercise. The same entry is available for the current Workout exercise when its catalog identity resolves.

The offline Technique page sheet contains the exact exercise name, existing muscle/equipment metadata, START/FINISH presentation, Setup, Movement, Key checks and expandable Common mistakes/Sources. Expanding the illustration opens a full-screen viewer; returning retains the selected phase and instruction/search/filter context. Closing/dismissing never changes logged values, rest deadlines or History. Instructions are original concise summaries of identified references; explicit adaptation notes distinguish source demonstrations from CRESUM equipment/grip variants. Generic legacy IDs remain unspecified, never silently assigned an exact grip or machine.

All 65 current catalog IDs have technique entries. Readable source-derived guidance is not individualized assessment or clinician approval. Machine-specific placards govern setup controls and unsupported machine geometry. This stage does not change prescriptions, loads, measurement types, exercise IDs or schema v1. Source links open externally with a recoverable failure message; the instructional text remains offline.

There are no approved production images yet. Keep honest square placeholders in Library and START/FINISH positions in Technique/viewer. Do not generate, substitute unrelated images, pretend to zoom a missing image, or imply an unreviewed illustration is a verified movement demonstration. Reviewed exact-variant assets/pinch zoom and shared-thumbnail image expansion belong to subsequent image integration. Weight-entry work remains deferred, with its draft preserved separately.

### Local file backup and restore — 2026-10-15

Profile offers **Export backup** and **Restore backup**. A versioned CRESUM JSON file includes complete local workouts/history/templates/active session, program state, personalization/onboarding, body-weight measurements and hidden built-ins; unrelated storage and auth data are excluded. Files contain unencrypted personal data. Native export opens the system share sheet; the user must select a save destination. Closing sharing does not prove a copy was saved. Web uses a local download. Cloud backup/sync remains separate.

Import validates every document before showing date/counts/active-session summary and **Replace with backup / Keep current data**. Restoration replaces the local snapshot rather than merging it. Block replacement while a current active workout exists or data is unready/unsaved. Keep exact saved identities and historical snapshots; reject incompatible versions, duplicate identities, incomplete/corrupt files and oversized input (20 MiB file / 10 million JSON characters).

Drain queued writes and hide/disable writable screens during file operations, preserving in-memory drafts on export or preflight failure. Before replacing local keys, durably save/verify the exact previous values in a rollback journal; verify all replacement values before clearing the journal. Failed/interrupted restores roll back, and startup recovery precedes repository loading. Incomplete recovery blocks writes behind Retry recovery. After a successful restore, or a storage-ambiguous restore after a verified saved preflight, reload all repositories only once coherent storage is available. This also applies after recovery retry.

### Profile backup and additive History import — 2026-10-15

After PR #50, the user approved a dedicated **Backup & restore** menu entry in Profile and requested implementation in the next focused PR. The Profile entry opens a separate page rather than embedding all backup controls in the Profile overview. Retain existing workouts, Exercise Library, personalization, local reset and About behavior.

The dedicated page offers **Export backup**, **Import history**, and separate **Restore all data**. History import previews the validated file, completed-workout count, new-workout count and existing-workout count before an explicit import action. Add completed workouts without deleting current History; skip existing stable workout IDs. Preserve current records when IDs collide, exercise identities and historical snapshots. Do not import active sessions, templates or profile/program settings through history-only import. Full restore retains PR #50's confirmed replacement and recovery protections.

Automatic backup is disabled by default. Native iOS/Android copies alternate between two verified files in the app documents directory. **Every workout** checks for newly saved completed workout IDs; **Weekly** checks seven calendar days since the last copy; **Monthly** checks the next calendar month, clamping shorter months. The first enabled copy requires completed History. Checks run after loading, on foreground return and each minute while open; wait for active workouts and queued writes. Read current policy and latest copy again before writing. Failed copies retain the last verified copy and retry on a later check. Last local copy reports only verified app-local success, with **Export saved copy** as the recovery/export path. An unreadable alternate does not hide a healthy copy; new writes stop until both slots can be safely inspected.

These are app-local copies, not iCloud or guaranteed closed-app background jobs. Web supports manual files only. Device loss/uninstall requires an exported file. **Reset local data** disables automatic copies but retains the saved files, as stated in its confirmation; policy is device-local and excluded from full backup/restore. Existing restore journal keys remain compatible.

Implementation prepared in #51; native picker/share, device file durability, VoiceOver and Dynamic Type acceptance remain physical-phone checks.

### History sync publication protocol — 2026-10-15

The staged first-sync implementation uses atomic aggregate publication with
revision compare-and-swap and durable mutation receipts. Repeating a request
with the same mutation ID and arguments returns its original result, without
rewriting newer history. Changed arguments under the same token are rejected.
Owner-serialized changes are pulled in sequence order with string bigint
cursors and complete snapshots/tombstones. Direct client table writes are
closed when this protocol migration is integrated, so app changes cannot bypass
the feed. Core/cloud mapping preserves historical identities and actual values.

This protocol does not itself activate app synchronization. The integration
must preserve local history, track ownership on account switching, and drain
writers around import/restore/reset before enabling upload or advancing cursors.
Independent off-platform database backups and tested restoration are a release
prerequisite, explicitly deferred by the user until that stage.

### History Backup + First Sync — app integration 2026-10-15

After merged54, Account & Sync offers explicit **Enable cloud backup** before
adding this device's unassigned completed history to that account. Then launch,
foreground, completed-history changes and **Sync Now** run pull/merge/push.
Transient retries run up to five times while foregrounded with increasing
30s..5min delays; there is no realtime or OS background-job promise. Account
connection alone does not imply a successful cloud copy. Synced covers completed
history linked to this account, not active sessions, routines or settings.

Merge distinct workouts without replacing local History. Apply remote edits or
tombstones only against an unchanged known local base. Same-ID divergence,
other-account ownership or active-ID collision preserves local data and prevents
false Synced. Conflicts remain explicit until safely resolved; no destructive
last-write-wins or in-app conflict resolver is introduced. Both local/cloud
copies remain kept; users can export local history independently.

Sign Out retains local History. A device-local metadata-only provenance ledger
keeps known account-A workouts out of account-B uploads. It stores owner IDs,
entity IDs, hashes, revisions and request fingerprints, not tokens or payloads.
It and a durable pause marker remain outside file backups and survive local reset
alongside the already-retained auth/device identity. Reset removes workout data
and queued intents, not cloud history or backup-account links.

Import/full restore/reset pause cloud before changing data, fence old replies
and drain local writes. **Resume cloud backup** explicitly performs a fresh full
merge; reset does not immediately refill History from cloud. Export/automatic
archive creation only suspends/drains sync temporarily. Offline workout saves
remain independent of cloud errors. SHA-256/UUID support uses lazy SDK-matched
expo-crypto; native-build and real-device/mail acceptance remain required.

### New workout identity — approved 2026-10-16

New workouts started through the app receive a cryptographically random UUID v4
on the device before their first local save. This works offline without an
account. WorkoutStore supplies the existing SDK-matched expo-crypto generator
to the pure engine's ID-factory seam; initial exercise/set snapshot IDs use the
same factory, while catalog/library IDs retain their meaning.

The workout ID remains unchanged through resume, completion, sync, export and
import. Existing active/history IDs are never regenerated or migrated. The cloud
continues to scope identity by `(user_id, workout_id)` and enforce owner access
and revision/content checks. UUIDs reduce accidental collision risk; they are
not authorization credentials or sequential workout numbers.

Secure UUID generation loads lazily when starting a new workout, including
without cloud opt-in. It requires the native crypto module in the device build,
but no network. Restoring and finishing existing sessions do not generate IDs.
If secure generation fails, do not create/save a weak-ID fallback workout.

### History conflict resolution — UX approved 2026-10-16

Keep normal merges automatic: combine distinct workout IDs, deduplicate identical
content, and reconcile a single changed side against its known common base.
Only independently divergent versions require a user decision. Show the actual
exercise/set differences and two Keep this version actions, plus Decide later.
Put Keep both as separate workouts under More options and warn that both count
in Progress. No choice is preselected. Confirm replacement/deletion explicitly.
Workout/edit/server times are contextual; never choose a winner by time or invent
missing historical edit times. Refresh a stale comparison before applying a
choice. Preserve owner separation, active sessions and offline Core. See the
approved conflict-resolution design. Implemented on the focused feature branch;
native/device acceptance remains pending. After PR #57 merged, its exact database
migration was applied and verified on cresum-dev on 2026-10-16.

Comparison cards also show completed-set count and recorded volume using the
existing workout-domain calculations shared with Progress. Unfinished sets do
not enter these totals. A completed set can still count when weight/repetition
data cannot support volume: show Volume unavailable if none are measurable, or
explicit coverage when the recorded total is partial. Valid zero-weight volume
remains zero. Summary display does not change saved history or choose a version.

### Account deletion — staged server foundation, 2026-10-16

Continue account management after merged #59 in focused stages. The server
foundation accepts an explicit deletion confirmation tied to a verified matching
account, then hard-deletes the Auth user and its cascaded cloud History/private
sync records. Local workouts, active sessions, routines, saved files and ownership
provenance remain unchanged. This stage adds no in-app deletion action or live
deployment. Client confirmation, durable sync pause, session cleanup and ambiguous
failure recovery are the next separate delivery. Never claim exported copies,
other devices' local data, platform logs or backups disappear with account deletion.

### Account deletion — Profile client follow-up, 2026-10-16

After merged #60, Profile > Account & Sync offers an account-named deletion
confirmation with typed DELETE. Local active workouts, History, routines, saved
files and ownership provenance stay. The action remains unavailable until reviewed
server deployment is verified and its build-time rollout flag is enabled.

Deletion durably fences the owner and pauses cloud before network access. A lost
or invalid reply stays unconfirmed across restart; never auto-retry deletion or
silently resume that owner's cloud backup. Only a verified matching server reply
allows owner-specific session cleanup. A late A response must not clear or report
deletion of B. Confirmed cleanup can recover locally without another server delete.
Account metadata failure blocks account traffic, not offline training. Exports,
other devices' local copies and provider backups are not removed by this action.

# Factual Muscle Map — approved 2026-10-17

### Selected character integration — approved 2026-10-21

The user approved replacing the old schematic mannequin in the working Muscle
Map with the already selected grayscale character and accepted masks. This is
the next priority ahead of content administration. Preserve current factual
Primary/Secondary completed-set semantics and every stored workout.

The native rendering snapshot repackages the 92-region review, replacing its
two whole-chest regions with the four accepted complementary chest partitions
(94 records before the two upper-back projections selected on2026-10-29;
96 now). Both chest subdivisions share the current chest parent role;
this stage assigns no regional coefficients or measured intensity. Preserve the
original exteriors, transforms, clips, source pixels and selected dividers.

The 36 unresolved regions remain neutral and receive no guessed group mapping.
Rear Delts and Adductors retain factual counts and accessible detail buttons
even though no accepted parent assignment is available on this atlas. Upper Back
now uses the explicitly selected beneath-trapezius schematic projection.
Explain missing visual coverage and the beneath-fascia lower-back projection.
Appearance approval is not a claim of exact anatomy or complete map coverage.

Progress includes Overview and Muscles. Muscles shows an original schematic
front/back map, all 17 existing catalog muscle groups, and source-set details.
Periods are current workout (otherwise latest completed), 7 local-calendar days,
and 28 local-calendar days. History periods use finished-workout timestamps;
unfinished sessions contribute only to Workout. Only completed set timestamps
inside the session are counted. Zero-load and bilateral rows each count once.

Primary and secondary counts use current catalog mappings, including established
aliases. Unknown exercises remain in the unique completed-set total but display
a coverage notice and never receive guessed muscle mappings. A set can involve
multiple muscles; muscle counts must not be summed as a unique total.
No stimulus coefficients, recovery estimates, intensity normalization, medical
claims, recommendations, schema changes or history rewrites are introduced.

Approved 2027-01-01: show factual completed-set counts and explain the actual
basis of highlight intensity in the selected period. Distinguish mapped muscle
participation from measured physiological load; never imply that estimated
participation measures stimulus, fatigue or recovery. Preserve source-set
provenance and unknown coverage.

### Muscle Map discovery — approved 2026-11-22

The Progress map keeps recorded participation and source-set details.
Find exercises is available with or without workout history. A separate picker
groups the existing muscles by upper body, core and lower body, then by muscle
group. Map taps and checkboxes share one selection across groups. Preserve the
selection when returning from results.

Results use existing catalog roles. All selected requires every chosen muscle
to appear in either role. Any selected requires at least one. Sort by the
number of chosen muscles in a primary role, then by the number in a secondary
role. Show the equipment and each matching role, filter by catalog equipment,
and open the existing exercise detail. These matches describe catalog coverage.

### Muscle Map guide and history refinement — approved 2026-11-22

Use the catalog roles for the bench-press example. The guide explains role
colors, overlapping roles and how one set contributes to multiple muscles.
Sets by muscle inherits the map period and uses the same body areas and groups
as exercise discovery. Each muscle detail includes its function, a catalog
example and clickable source history. From an empty period, open discovery
with that muscle already selected. Apply the shared function descriptions to
all exercises, including machine exercises and equipment variants.
The selected muscle is filled with red on the shared map and in its inline
preview, including when its recorded set count is zero.

Keep the guide and grouped sets on the Progress map as collapsible sections.
A map tap reveals the corresponding group; selecting a row updates the map
immediately and shows details under that row. In Profile, show the portrait
of the selected exercise character and update it while the preference saves.

References for muscle functions are [OpenStax upper limb anatomy](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs)
and [Kenhub’s rhomboid anatomy](https://www.kenhub.com/en/library/anatomy/rhomboid-muscles).

### Anatomical 3D source direction — approved 2026-10-17

Use a reviewed anatomical 3D source with individually identifiable muscles to
produce consistent front/back views, visible-surface masks and shading layers.
Keep the selected grayscale character with modesty insert as the appearance
reference; the generated image and manual masks are not anatomical ground truth.
Map multiple anatomical objects to the existing 17 catalog groups without
changing exercise mappings, saved history or participation calculations.
The initial app presentation may remain 2D. Interactive rotation and deep-layer
anatomy views require separate product work. Hidden muscles must not be painted
over an unrelated visible surface. Source selection must verify anatomy,
object separation, usable pose, export workflow and asset licensing.

Current steering (2026-10-17): 3D is unavailable, so continue the 2D source/mask
review. The future model-derived workflow remains an option; it is not required
to improve current visible contours. Editable anatomical subparts aggregate
into the existing groups and do not create new set/activation measurements.

The approved next 2D study focuses on whole visible chest and shoulder surfaces.
Review source-boundary fit before expanding to the rest of the body. A whole
shoulder study is not a substitute for separate front/side-deltoid participation
groups; unresolved boundaries must not introduce guessed mappings or scores.

Appearance approval (2026-10-18): the user confirmed the selected front/back male
character as CRESUM's primary male anatomical reference. Continue future Muscle
Map/Anatomy work with this identity. Appearance approval is separate from mask
acceptance and does not promote the current draft contours into production.

Current highlight appearance (2026-10-18): the user preferred the **Previous
edge** comparison option after testing blur. Use the smooth SVG boundary with
uniform red tint, retained source texture, no stroke and no additional inner or
outer blur. This supersedes the earlier Soft red choice. Keep existing muscle
groups, controllable opacity and load semantics. Appearance preference does not
constitute acceptance of the incomplete anatomical masks.

Muscle intensity clarification (2026-10-18): highlight saturation/opacity is a
flexible per-muscle runtime input that changes with the represented training
load. Approved masks define geometry only; preview slider percentages are not
fixed product values. Keep load calculation, normalization and display intensity
separate from mask assets. This requirement does not introduce a load formula
or change the current factual participation counts into a stimulus score.

Quadriceps structure decision (2026-10-18): retain separate editable visible
rectus femoris, vastus lateralis and vastus medialis surfaces on each side.
For now, aggregate them into the single existing quadriceps group for training
participation/load display. No per-head coefficients or distinct load estimates
are introduced. The deep vastus intermedius has no superficial display region.

Muscle Map granularity rule (2026-10-18): prepare the most useful anatomically
justified separation into individual muscles or meaningful visible heads,
independently on each side. Retain parent groups so detailed visual regions can
still share an aggregate load signal. Granular geometry does not establish
per-muscle load accuracy or authorize guessed coefficients. Hidden structures
need a future dedicated layer/view; do not invent surface regions for them.

### Lower-back coverage for the muscle map — 2026-10-20

The muscle-load map needs an explicit lower-back representation, consistent
with the existing lower-back catalog identity. Closing a prepared mask-review
queue does not establish complete functional muscle coverage. When the fixed
source covers lumbar structures with fascia, a separately labeled schematic
projection may be reviewed; do not present it as directly visible anatomy or
infer individual-muscle load coefficients. Final appearance and native
integration require their own review.

The selected lumbar projection appearance was accepted on 2026-10-20 with
independent side parameters. It may be included in combined review only with
explicit projection-beneath-fascia semantics; regional representation does not
establish separate covered-muscle boundaries or new load coefficients.

### Exercise-specific regional emphasis — approved 2026-10-20

Training-to-mask binding must account for evidence-supported differences between
anatomical regions/heads and exact exercise configurations. Do not force every
part of a parent group to share one future estimated load when regional evidence
supports a distinction. Chest is the first pilot: distinguish clavicular and
sternocostal regions where justified without treating them as isolated muscles.
Apply the same research process across the body. The earlier aggregate-only
stage does not prohibit this future regional layer.

Preserve the 17 parent IDs and factual Primary/Secondary counts. Bench/body angle,
machine path, cable direction, support, grip, range and laterality matter where
supported. Unknown setup retains unresolved regional emphasis and parent
participation, without invented splits or historical reinterpretation. Excitation,
force and adaptation remain distinct. Numerical coefficients and normalization
need separate methodological review. See [regional evidence](MUSCLE_REGIONAL_MAPPING.md).

2026-10-20 follow-up: the user approved preparing the regional chest pilot.
This authorizes four draft display regions and independent review controls, not
physiological coefficients or acceptance of the resulting internal boundaries.

2026-10-21: selected regional chest appearance is accepted with anatomical left
and right divider shifts −5 and −4 source px. This approves the schematic
regional display, not exact anatomical boundaries or physiological coefficients.
The 65% screenshot values remain preview-only; exercise mapping is unresolved.

### Workout sharing interaction approved — 2026-10-23

Support the requested coach-to-student plan handoff and adding plans from the
CRESUM plan library. The approved saved-plan detail mockup has separate Start
workout and Share actions. Starting and sharing are independent: Share opens
the QR/link flow rather than starting a session. Preserve existing active-session
protection; these actions must not silently discard logged sets. This is an
approved interaction requirement, not a shipped feature. Account-bound recipient
access versus possession of the link, publishing policy, versioning and the
backend implementation still require a complete sharing design. The mockup does
not approve those unresolved policies or sharing personal completed history.

### Sharing access approved — 2026-10-23

For the initial version, shared plans are accessible by possession of their link
or QR without binding to a student account. Forwarding the link is possible.
Recipient-account restrictions are deferred. The complete
[sharing design](superpowers/specs/2026-10-23-workout-sharing-design.md) was prepared for review;
the complete specification was subsequently approved on 2026-10-23.

### Workout sharing implementation — 2026-10-23

The approved sharing design is implemented behind a default-off network flag:
validated local imports, independent copies, Start/Share actions, signed author
publication/revocation, token-only recipient reads, QR/scanning/paste and a curated
plan-library client. New UI copy is available in EN/RU/DE/FR without changing
language release gates. Domain, real OTP delivery, server deployment, reviewed
library content and signed-device acceptance remain before public rollout.
See [setup and verification boundaries](WORKOUT_SHARING.md).

### Unified saved workout entry — approved 2026-10-23

Profile WORKOUTS opens Workout plans directly, with Create Workout and Plan
library above saved plans. Creation reuses the existing durable editor and
returns to the refreshed list. Plan details retain Start workout plus square
Share. Existing management remains available through a secondary Manage workouts
action; the active Workout tab retains its current meaning. Network sharing
remains gated independently.

## Language selection draft — approved 2026-11-17

Open the language wheel at the saved manual language, or the resolved device
language when System is selected. Preserve System as a preference on unchanged
confirmation; selecting its row must not silently convert it to a fixed language.
Selecting System from a manual draft also centers the resolved device language.
Keep native names alphabetically sorted and include every currently enabled locale.
This supersedes the earlier rule to open at the first alphabetical language.
Keep System language separate above the wheel. Selection changes apply only on
Done; Cancel or dismissal preserves the stored language. A failed save retains
the draft and offers Retry. Onboarding and Profile use the same behavior.

## Bengali locale — approved 2026-11-17

Offer বাংলা (`bn`) in the shared language selector and resolve Bengali device
locales. Supply complete UI, accessibility, errors, catalog and exercise-technique
messages offline. All searchable catalog identities require Bengali alternatives
and established gym names, including Roman Bangla where useful, searchable from
any interface language. Optional published-plan metadata accepts Bengali with
legacy English fallback. Stored workout identities and historical names remain
unchanged. Physical-device and native-speaker acceptance remain pending.

## Arabic locale and live RTL — approved 2026-11-18

Offer العربية (`ar`) with full existing UI, catalog, technique and local gym search
alternatives. Resolve Arabic device tags and retain optional publication fallback.
Arabic uses RTL presentation and logical navigation while preserving numeric
meaning, exercise identities, recorded sides and historical names. Switching
Arabic/LTR languages must retain unfinished drafts and active workout recovery,
without a forced reload. See LOCALIZATION.md for digit, input and acceptance rules.

## Japanese locale — approved 2026-11-18

Offer 日本語 (`ja`) after Arabic #291 with all bundled interface, catalog and
technique content, Japanese search alternatives and optional publication metadata.
Resolve Japanese device tags, preserve live language switching and use the
approved shared glass wheel. Search supports kana/width variants without changing
saved text or identities; numeric inputs accept fullwidth keyboard digits with
exact precision. Offline behavior and workout recovery remain intact. Physical
Expo Go and independent linguistic acceptance remain pending. See LOCALIZATION.md.

## Vietnamese locale — approved 2026-11-18

Offer Tiếng Việt (`vi`) after merged Japanese #292 with all interface, catalog,
technique and search content. Include natural gym names and abbreviations for
every searchable identity. Match Vietnamese diacritics and đ with unaccented
queries in exercise search without rewriting saved text. Resolve device language,
preserve shared wheel behavior and live draft-safe LTR/RTL switching, and use
Vietnamese dates/numbers with exact manual entry precision. Optional published
metadata keeps English fallback for older plans. Offline behavior, stable IDs
and workout recovery are unchanged. Physical and native-speaker acceptance remain
pending. See LOCALIZATION.md.

## Cyclic language selection — approved 2026-11-18

The language wheel repeats alphabetically in both scroll directions, including
accessible adjustment at the first/last language. Keep System separate and open
at the saved or resolved device language. Selection stays a draft until Done;
Cancel/backdrop discards it, and Done waits for the wheel to settle. The language
dialog uses 10% transparency relative to its opaque surface (90% opacity), with
the existing reduced-transparency fallback. This replaces its former 30% setting.
Other picker ranges keep their bounds. Physical-device review remains pending.

## Language-wheel motion and automatic entries — approved 2026-11-18

A fast flick should coast with normal platform deceleration instead of stopping
abruptly. Moving through language rows must not repeatedly rerender the dialog;
update its selected draft after settling, and keep Done unavailable meanwhile.
Preserve cyclic order, System/device-language behavior, Cancel and 10% transparency.
Use the locale registry as the single source for language names and flags; new
fully integrated locales enter the wheel automatically without a menu-specific
entry. This does not bypass full translation/search coverage for new languages.
Physical-device smoothness and accessibility acceptance remain pending.

## Language-wheel click feedback — approved 2026-11-18

Add short, quiet clicks while passing language rows, with no sound at opening,
silent recentering or unchanged selection. Respect silent mode, mix with other
music, and avoid a delayed playback queue during fast inertia. Closing the dialog
cancels pending playback. This updates the previous language-specific no-custom-
sound decision; bounded UIKit wheels keep their existing native feedback. Device
sound and smoothness still need physical Expo Go review.

## Marathi locale — approved 2026-11-18

Offer मराठी (`mr`) after merged language-wheel follow-up #295 with complete
interface, catalog, technique and search content. Resolve device tags and derive
the language-wheel entry from the registry. Support Devanagari numeric entry
without rounding raw drafts, native dates/numbers and one/other plural forms.
Retain live draft-safe direction switching and optional publication metadata with
English fallback. Physical Expo Go and independent linguistic acceptance remain
pending. See LOCALIZATION.md.

## Indonesian localization — approved 2026-11-18

Add Bahasa Indonesia as the next complete locale after Marathi. Include all app
copy, catalog labels, exercise technique and search alternatives before selection.
Use the registry-driven shared language wheel, local numbers/dates and optional
publication metadata with older English fallback. Preserve offline Core, stable
IDs, history and editor drafts. Independent language/device acceptance stays open.

## Korean localization — approved 2026-11-18

Continue after Indonesian with 한국어: complete interface, catalog labels,
exercise guides and search alternatives before selection. Reuse the shared
registry-driven wheel, numeric entry/formatting and publication fallback.
Preserve offline Core, stable IDs, historical names and unfinished editors.
Independent language and physical-device acceptance remain pending.

### Starter program selection and recurring schedule — approved 2026-11-23

The current starter programs supersede the original prescriptions for new
selections. List Universal first, then Muscle, Strength, Weight loss and
General fitness. Each program has three workouts with six planned activities.
Universal emphasizes chest, legs, then chest and arms. Repetition targets,
holds in seconds and moderate cardio in minutes are shown together. Timed
guidance belongs to the corresponding workout and stays separate from the
strength-set log. Previously accepted assignments retain their saved program
and templates.

Selecting a goal opens all three workouts immediately. Set schedule opens
recurring weekday selection with no days initially selected. Confirm exactly
three days or skip to accept the selected program without scheduled dates.
Both paths return to Home with a dismissible welcome dialog. Workout 1 is scheduled on the first selected day on or after today.
The existing manual route is available before picking a program.

## 2026-12-29 — Approved workout and gym direction (pending implementation)

Separate reusable templates, one-off preparation, machine settings and logged
history. A template owns planned sets. A gym machine owns its weight choices.
Reuse the same editor from the profile and exercise. Keep a no-gym option,
stable identifiers across renames and an explicit save. The catalog should
return to the same search and position after adding to a named template.
Offer save or confirmed discard on a dirty exit. Preserve existing history.
