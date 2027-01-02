# CRESUM Decision Log

## 2027-01-02 — Saved workouts 04.1 (#738)

Expose saved workout actions in Gym so users can manage a template
without leaving the list for Profile. Keep Profile available. Use the
existing workout, progression and hidden-workout stores. Distinguish an
explicit return to gym inheritance from a metadata edit that omits the
gym field. Keep the three launch states without a schema migration.

## 2027-01-02 — Group history (#734)

Keep an ordered snapshot at Finish. The active workout and history use the
same exercise instance IDs and working-set ordinals. Results stay on the
existing rows so totals, drops and actual pauses are counted once. The
read-only view may filter a group without editing the saved workout.
Preserve existing ungrouped history. See [History v7](CLOUD_SYNC.md).

## 2027-01-02 — CSV weight resolution (#735)

Choosing a single weight header for the whole file silently lost pounds
on rows with an empty kilogram cell. Resolve each row before grouping or
duplicate detection. Do not let a fallback unit override conflicting
source data. Keep the existing invalid-row and skipped-row reporting.

## 2027-01-01 — Raw V11 Start 03 (#732)

Start 03 review on #733 found three assigned sessions mixed into three
saved routines. Separate those groups in Raw Gym without modifying storage.
Use the existing short localized goals and opt-in button icons.

Use one Start without a plan sheet with two choices. Immediate start owns the
timer, composition owns a draft, and only the separate template editor saves
a routine. Keep browsing and matching available outside onboarding. Matching
answers stay local and schedule preview is side-effect free. Program acceptance
records the profile-preservation flag in pending storage so recovery cannot
write an old onboarding snapshot. Reject stale or concurrent assignments.

## 2027-01-01 — Raw V11 set actions (#730)

Owner approved the seven Sets 01 views. Expose drop sets, last-stage
failure, planned chains, quick entry, selective copy and the plate shortcut
on the existing workout and plan routes. Keep plans separate from results.
Do not start a timer or complete a set by editing a drop chain.

The owner approved keeping the active row inline, the bar preview and
the shared button theme. Explain drop steps, plan versus performance and
protected sets in context. Use the lime switch for failure. Tap a plate
denomination to toggle it and hold to edit the number of available pairs.
Keep multiple pairs instead of limiting a denomination to one pair.

## 2027-01-01 — Shared status register and handoff (#728)

The owner approved an up-to-date cross-account handoff and a single 51-ID
implementation register. Update affected criteria and counts in each relevant PR,
with evidence and remaining acceptance; retain historical snapshots, exact
commit checks, author-owned tasks and the single queue. A dated assessment is
not live status or native/store readiness. See [register](COMPETITIVE_DELIVERY_STATUS.md)
and [START_HERE](START_HERE.md).

## 2027-01-01 — Owner-approved Roadmap refinements (#722)

The owner approved P1 calendar-month analytics (current month default, month
selection, previous-period comparison, workout count, duration and tonnage),
P1 automatic monthly/yearly calendar counts with distinct completed/planned
sessions, P1 factual muscle set counts and disclosed highlight basis without
physiological measurement claims, P1 optional compatible-only gym template
filtering with unknown availability distinguished, and P2 preliminary and
final annual Wrapped with data date and calculation rules. Extend the existing
workstreams as linked in [Roadmap](ROADMAP.md#2027-01-01--approved-analytics-and-gym-refinements).
Keep the 51-ID registry, single versioned PR queue and all 13 mandatory
parallel checks. Approval is not implementation or native acceptance.

## 2027-01-01 — Supersets (#718)

The owner approved linked circles inside one shared frame, adaptive marks
03/12/15, the short Russian label Гигасет and direct tap editing of weight
and reps in both lists. Preserve the existing library, gestures and set
editor. Keep equipment combinations separate from round-based training.
Follow [#718](https://github.com/FazuzuDE/CRESUM/issues/718) for integration
and device status.

## 2026-12-31 — Owner-approved December 30 Roadmap refinements (#716)

The owner approved four refinements on December 31: P0 C18-02 mandatory
Core action time/count comparisons; P1 C28-03/C22-04 independent
unilateral progression; P1 C22-03/C28-05 consistent dumbbell weight
basis end to end; P3 C18-08/C26-07 research-only proposal preview,
confirmation, cancel/undo and completed History protection without
automatic or actual writes. [Roadmap](ROADMAP.md#2026-12-30--approved-refinements-approved-2026-12-31)
links the owning criteria. The 51-ID registry remains unchanged;
approval is not implementation or physical-device acceptance.

## 2026-12-30 — Gym return and plan controls (#714)

A saved composition and its catalogue share a native presenter. The
confirmation of a set plan should dismiss just the set editor. Do not
tear down two stacked native presentations in the same commit. Check
the [return path](handoff/VISUAL_GALLERY.md#gym-return-714) on iOS.

## 2026-12-30 — Split Gym navigation and unify green actions (#712)

The owner clarified that Set Plan is the directory for gym-specific
settings. #710 provided a one-off composition at that location. Retain
that builder under One-off Workout. Route saved workout creation through
the shared editor and leave active training independent. Reuse the
approved plate ruler instead of introducing a second step calculator.
Saved workout launch requires explicit confirmation.

## 2026-12-30 — Raw Gym route parity (#710)

The owner reproduced the old Gym path on 0.7.09. The previous changes
used a template-only catalogue footer and exercised composition through
My Workouts. Gym immediately appended each choice and unmounted the
catalogue. Share the exercise editor and composition, with separate
commit actions for planning, template saving and live additions.
Use a mounted catalogue and reject raw text children in its header.
Keep all parallel gates and separate physical-device acceptance.

## 2026-12-30 — Raw V11 · Workout composition (#707)

The owner approved the Raw V11 composition and drag-to-reorder step.
Reuse the live workout gesture and keep the order in the template draft.
Move grouped equipment variants as a unit and preserve pending gym
choices at their new exercise boundaries. Save Workout commits the draft.

## 2026-12-29 — Progress relative strength (#705)

The owner approved C28-05 following CSV confirmation. Compute the ratio
on demand from confirmed external loads, exact reps and a body measurement
at or before workout start, up to 168 hours old. Preserve gaps, the working
weight default and existing history. Carry the original evidence through
CRESUM CSV and History v6. Keep measurements out of the workout payload.

## 2026-12-29 — Raw V11 · Exercise library and set planner (#704)

The owner approved continuing the Raw V11 builder with the exercise
library and strength set planner. Reuse the workout controls. Keep the
library open for consecutive additions, preserve independent rest values
per exercise and commit the workout only from the composition screen.

## 2026-12-29 — Hevy and Strong load confirmation (#702)

The owner approved choosing per-dumbbell or combined weight and
bar-inclusive or plates-only weight for new Hevy and Strong imports.
An uncertain user can retain the scalar. Never infer the bar mass from
a profile, change stored workouts or bypass the duplicate review.

## 2026-12-29 — Raw V11 · Workout details (#700)

The owner approved Builder 04. Replace the cover text action with a
centered pencil and reuse the first step for details. Keep both callers
mounted while editing so returning does not reset local navigation.
Continue using the existing template save boundary and gym identities.

## 2026-12-29 — Equipment in Gym V11 (#696)

The owner approved all twelve equipment views. The new selector extends
the paired-weight decision below. Default to equal dumbbells displayed
together and a 20 kg bar included in the total. Keep per-set evidence,
let users opt out of remembering exercise choices and never adjust a
completed row in bulk. Profile and workout entry are in scope. Relative
strength charts and CSV confirmation remain separate work.

The owner accepted the web comparison for #696. Equipment settings open
over the profile and cover the tab bar. Keep the shared V11 ruler with
free adjustment and Save.

## 2026-12-29 — Equal dumbbells and relative strength (C28-05)

The owner approved [all eight views](handoff/VISUAL_GALLERY.md#gym-v11-paired-weight)
and the working-load to body-mass ratio. One control adjusts both equal
dumbbells. Default to the pair view. Keep the two comparison series separate.
An import choice belongs to that file and can vary by exercise. Never use a
display preference to reinterpret saved weights. This approval covers design
and behavior. Persistence, implementation and device acceptance remain pending.

## 2026-12-29 — Raw V11 gym branch notes

Owner approved the CRESUM-Gym-Notes mockups. Keep the existing group,
reordering and confirmed removal controls in Manage gyms. Use ID for
settings and name plus note for display and duplicate checks. See
[verification notes](handoff/GYM-BRANCH-NOTES.md).

## 2026-12-29 — Gym V11 planned choice (#692)

The owner approved both mockups and the Free equipment filter. Keep plan
intent separate until Start sets. Recheck eligibility at confirmation,
including duplicate IDs, exclusions, all required equipment and the currently
open filter. A mismatch cannot trigger substitution. Keep grouped stations
intact. The filter uses manual marks scoped to the chooser. The active
session holds the temporary equipment list and pending choices offline.
Preserve existing V11 editing, progression preferences and rest behavior.

## 2026-12-29 — Opt-in smart progression (#690)

The owner approved the three Gym V11 states, per-set confirmation and undo,
optional guidance in profile, equipment steps and silence without evidence.
The implementation uses the example range only without an authored target.
The conservative session-effort cutoff is an implementation choice, not a
measured RIR or a medical recommendation. Native acceptance remains open.

## 2026-12-28 — Finish review and publication ownership (#686)

The owner selected the four-column Grid with recorded strength percentage,
replacing V2 and the horizontal strip. Keep the existing confirmation and
store transaction. The implementer now owns publication through exact
post-merge CI. Lead assistance is reserved for unresolved blockers. The
single queue, visual comparison, conflict check and both 13/13 gates remain.

## 2026-12-28 — Related exercises in Profile (#684)

Owner approved the C28-02 Library detail proposal and the 17:41 CET
refinement to show three results per group with independent expansion. Related is read-only
discovery, separate from planned and active substitutions. See
[behavior](PRODUCT.md#exercise-library) and [visual references](handoff/VISUAL_GALLERY.md).

## 2026-12-28 — Material and interaction only

Owner approved the Raw V11 glass direction across the existing components.
Use shared native and Reanimated surfaces with the existing SVG dependency.
Keep the native switch, slider, picker, confirmation threshold, navigation
and workout state owners. No web runtime or third-party source is imported.
[Implementation and acceptance](handoff/LIQUID-V11.md).

## 2026-12-28 — Competitive Roadmap refinement (#676)

The owner approved C28-01 through C28-08: P0 upgrade durability; P1 Library alternatives, opt-in progression for user-authored programs, planned slots resolved explicitly during the workout, relative strength research and incomplete-set review; P2 fixed-distance cardio records and first-day-of-week preference. Keep all existing Core safeguards and extend the corresponding workstreams without duplicate systems. Research is not an implemented metric; unknown values stay unknown. See [checklist and gates](COMPETITIVE_ACCEPTANCE_DEC28.md), [Roadmap](ROADMAP.md#2026-12-28--approved-competitive-follow-up-676) and [delivery index](COMPETITIVE_DELIVERY_STATUS.md). No runtime, visual, entitlement, store or external-service change is authorized by this documentation slice.

## 2026-12-27 — Profile gyms and input safety (#665)

Use the existing profile ID and verified write path. The optional group
label on GymProfile supports filtering and reuse across gyms with no
separate index or migration. The existing settings map stores exercise
notes and must not be used for group metadata. Only a weight action may
replace the stored presets. Retain the native host guard from #671.

## 2026-12-27 — Isolate native gym picker crash (#670)

Owner approved the DOM host guard separately from the broader Profile gym
and destructive-confirmation changes in #665. A native host can pass an
HTMLElement check without browser listener methods. Bind touchmove only
on web with both callable listener methods, retain the native gesture
recognizer and existing web cleanup. No visual or persistence change.
Preserve Agent B's branch and separate visual acceptance.

## 2026-12-28 — Raw Gym V11 live set gestures and review (#678)

Apply the latest accepted reference for each shared control. Preserve the
28 December live screen from #675 and the active ruler and Back behavior
from #674. Restore the interactive concept's explicit reopen action for a
checked set within the active session. Keep inputs locked until confirmation,
then use the existing verified set write. Device acceptance remains open.

The owner approved live gestures and made the entire completed row a
single review target, including the green check. Use the same movement,
copy, deletion and stale-write guards as the plan editor. Copy the values
visible on the active card, including a suggestion. The shared destructive
slider protects deletion from either entry point. Offer one-step undo for
list edits. Do not silently unlock a recorded result on a swipe.

## 2026-12-27 — Raw live gym and set comparison (#673)

The owner approved the [rendered Raw Gym screen](handoff/VISUAL_GALLERY.md)
on 2026-12-28 at 81fc45f. Use that layout for live Raw strength logging. Keep the
existing session model and completion safeguards. Store the comparison mode
as a resettable device preference, independent of workout history. Preserve
warm-up and work ordinals and require an explicit action to copy prior values.
Keep the free ruler temporary so it cannot change the saved equipment setup.
A free division is a physical 50 g even in lb mode. Preserve the canonical
kilograms separately from rounded display values, across mode switching,
step editing, save and reopen.

## 2026-12-27 — Guided CSV transfer source chooser

Owner approved the source/file chooser: Auto detection (default fast path), Hevy, Strong and CRESUM, concise source-specific instructions, prominent file action above the dock, narrow-screen scroll access without a floating cue covering the button. Preserve the existing #663 inspection/mapping/identity/confirmation/undo routes. Source choice is guidance, not a forced parser; validate actual source and require review for disagreement. Full JSON backup remains separate. No extra service, account or schema. [Hevy export instructions](https://help.hevyapp.com/hc/en-us/articles/43708290987415-Exporting-Your-Data-from-Hevy) and [Strong CSV instructions](https://help.strongapp.io/article/235-export-workout-data) verified 27 December. Private visual approval is retained outside the public repository. Implementation reserved in [#667](C24_GUIDED_TRANSFER.md).

## 2026-12-27 — Active weight ruler and step editing (#669)

Use an isolated full-width weight draft in compact active Raw entry.
Disable horizontal modal navigation only while a horizontal ruler is
visible, to avoid competing for the same drag. The direct idle, expanded
and keypad states retain normal Back. Reuse the plate step editor and session step
key. Only the outer viewport scrolls the expanded compact form vertically.
Keep the existing plan entry layout. Device gesture feel and any proposed
changes to the main workout layout require separate review.

## 2026-12-27 — Artwork report target consistency (#664)

Initialize illustration feedback from the successfully loaded inline artwork phase for the exact exercise and character. A requested or separately loaded full-screen phase is not proof of the committed inline display. Preserve the explicitly selected report target while its draft lives. A missing, unloaded or video state uses the explicit phase selection, not an asserted loaded frame. No visual redesign or automatic sharing.

## 2026-12-27 — CSV identity review (#646)

Owner approved the four comparison states: inline mapping summary, saved and incoming facts, explicit skip/separate choice and safe skip-only for ambiguous changed grouped records. The saved workout is immutable. No inferred near-time matching, no silent overwrite, no storage write before final confirmation. Preserve the selected import subset and exact source IDs where trustworthy. [Boundary and evidence](C24_CSV_IDENTITY_REVIEW.md).

## 2026-12-27 — Local gym presets and exercise actions (#641)

Owner selected header option 1 and requested small labels, a moving
selection and gym management inside weight settings. Existing free-text
machine notes cannot represent numeric scales or plate inventory without
overwriting user text. Add an optional validated weights field on the local
gym, keyed by exact exercise ID and kg/lb. Reuse verified writes, backup,
reset and workout snapshots. Legacy data requires no migration. No separate
gym list, server format change or external service. Completed workouts
retain only relevant exercise settings. See [handoff](handoff/C26-01.md).

## C14-01 — receipt fault isolation follow-up

After #640, a deterministic failure showed that embedding the display
timestamp in the mandatory history ledger could expose an invalidated receipt
after a failed readback or damage reconciliation metadata on a partial write.
Keep the approved screens and workout semantics. Store the last verified full
exchange in bounded per-account optional metadata, separate from the core
ledger. A durable previous-time journal fences the candidate until its bytes
and the current exchange are verified. Interrupted staging, readback failures,
and account/rerun invalidations must not claim a new completion. Optional
metadata faults must not prevent recovery or make a confirmed cloud exchange
look like a network failure. The old embedded time is not trusted on upgrade;
the next confirmed exchange repopulates it. No workout or backup format,
service, authorization, design, localization or database changes.

## C14-01 — original #640 receipt location (superseded above)

The owner approved the compact C14-01 design and per-account persistence.
A pull cursor can advance before upload. An empty intent list can coexist
with an unresolved request. Neither proves full success. Store the device
completion instant in optional `lastFullSyncAt` (epoch ms) on the existing
`cresum_history_sync_v1` account only after confirmed pull, apply and push,
with no remaining page, queued intent, request, resolution, conflict or
rerun. Serialize the write and roll back invalidation during persistence.
Older accounts start without a time. No backfill, workout migration, backup
format, new service, RPC or database change. The timestamp is local evidence
of the completed exchange, not a server-provided clock.

## 2026-12-26 — Competitive Roadmap follow-up

The owner explicitly approved seven additions: P0 technique/artwork feedback
and archive integrity/completeness; P1 reusable training blocks, temporary
and permanent exercise exclusions, and diversity/goal alignment; P2
non-intrusive subscription principles; P3 open API/ecosystem research.
See the [Roadmap](ROADMAP.md#2026-12-26--competitive-follow-up) and
[acceptance criteria](COMPETITIVE_ACCEPTANCE_DEC26.md). Extend current
workstreams, preserve existing data and Raw V11 sequencing, and do not
interpret approval as implementation or device acceptance.

## 2026-12-26 — Shared popup layout on narrow phones (#625)

The owner extended the Raw set editor's layout principle to other popups.
Adapt available space and keep the same controls on standard phone widths.
See [responsive popups](DESIGN_SYSTEM.md#2026-12-26--responsive-popups-625).
Native visual and accessibility checks remain separate.

## 2026-12-26 — Restore V11 07 card styling (#621)

Owner requested the original [plan entry card treatment](DESIGN_SYSTEM.md)
around the later ruler and wheel. The owner reviews the candidate against
the gallery image before integration. Repeatability alone cannot approve it.

## 2026-12-26 — Raw V11 phone widths (#621)

Keep the same compact plan editor composition on narrow phones. Adapt
spacing and the keypad height to the viewport. Preserve the approved ruler,
repetition wheel and the marked Save action. Toggle the inline keypad using
the keyboard and its existing crossed-out variant. The owner reviews the
three rendered sizes before integration. See [visual QA](VISUAL_REGRESSION.md).

## 2026-12-26 — Remaining competitive Roadmap follow-up (14 and 24 December)

The owner explicitly approved fourteen additional requirements: P0 guided
transfer and transparent synchronization; P1 duplicate merge, temporary
environment adaptation, per-equipment units, load precision, catalog
requests, compact matrix, batch editing and widget personalization; P2
exchange completeness, HYROX and autonomous watches; P3 photo-import
feasibility. See the [Roadmap](ROADMAP.md#competitive-follow-up--reports-14-and-24-december-approved-2026-12-26)
and [acceptance checklist](COMPETITIVE_ACCEPTANCE_DEC14_DEC24.md).
Extend existing workstreams, preserve original data and approved V11
designs, and distinguish approval from implementation and device
acceptance. This is separate from the seven-item Dec 26 package.

## 2026-12-25 — Visual fidelity as a pre-merge requirement

The owner approved mandatory visual comparison before merging UI changes.
Review the actual candidate screens and relevant interaction states against
approved references on matching fixtures, theme, locale and dimensions.
Correct discrepancies or obtain explicit owner approval of the deviation.
All mandatory CI remains required; visual review and physical-device
acceptance are distinct. See [visual regression](VISUAL_REGRESSION.md).

## 2026-12-25 — Graphify project memory and safe branch preparation

The owner requested shared project memory and a reversible migration of the
GitHub default branch so the free Graphify graph can follow develop. The
first five public project rules were saved and returned as published in the
primary account; code anchoring and cross-account retrieval remain to be
verified. Before edits, recall relevant facts and validate against the current
source; after approved decisions or verified incident lessons, store only
concise public evidence. GitHub remains canonical for approval, queue and CI.
The [migration plan](INFRASTRUCTURE.md#план-обратимой-смены-default-branch-для-graphify)
preserves both branch histories and the old setting; no setting, deployment,
access or branch protection change is claimed by this documentation update.

## 2026-12-25 — Shared foundations and visual regression

The owner approved a shared design system, UX audit and automated comparison
of actual screenshots with approved visual references. Use source tokens,
confirmed tooling and synthetic data; distinguish semantic mockup review
from pixel comparison of reviewed compatible actual captures. Never regenerate
accepted baselines automatically. See [visual regression](VISUAL_REGRESSION.md).
The first comparator tests are development-only; real capture/baseline and
native acceptance remain separate. No extra paid services or new app style.

## 2026-12-25 — Shared design-tool baseline

The owner requested continuous synchronization of design plugins and skills
between the two development agents. Keep the approved baseline and material
availability changes in the [multi-agent protocol](MULTI_AGENT_PROTOCOL.md#shared-design-tool-baseline).
Verify each account independently, use the existing design system and approved
mockups, and do not purchase credits or enable paid services or broader
permissions without separate owner approval.

## 2026-12-24 — Localization priorities

The owner prioritized Galician and Welsh to reach 70 non-preview languages.
Preserve the unfinished Dzongkha and Greenlandic packages, but stop work on
both until reactivated. Agent A owns integration, CI and merge; Agent B
prepared Welsh and transferred the candidate for coordinator review.
Do not treat incomplete languages as approved previews; maintain the one-PR
queue and verify the exact develop merge CI before the next PR.

## 2026-12-24 — Divehi manual opt-in preview

The owner approved integrating PR #599 only after all required CI checks pass,
with the Divehi language visibly identified as Preview and selected solely by
an explicit user choice. System mode skips Divehi tags; saved manual selection
persists. Supplemental contextual review is complete, but independent fluent
review and physical-device acceptance remain pending. Preserve the false release
flag and do not claim full localization or store publication. This exception is
specific to Divehi, not permission to publish other incomplete translations.
See [Localization](LOCALIZATION.md#divehi-dv-mv).

## 2026-12-22 — Multi-agent development coordination

The owner approved [Multi-Agent Development Protocol V1](MULTI_AGENT_PROTOCOL.md):
GitHub task reservation and checkpoints, sequential integration and scoped parallel
work, optional notifications through the existing Telegram bot, and owner-controlled
merges. No new bot, server, database or application behavior is approved here.

## 2026-12-22 — Competitive follow-up

The owner approved all 14 explicit Roadmap proposals from the December 20 and
22 competitor reports. Record approvals in the [acceptance checklist](COMPETITIVE_ACCEPTANCE_DEC22.md),
keep the Raw V11 implementation sequence and distinguish product changes,
physical-device verification and research. Garmin approval covers research only.

## 2026-12-21 — Raw V11 precision steps and plate views

Use the same decimal adjustment function for Raw wheel rows, the preview
and the increment buttons. Limit the wheel to 200 rows on either side of
the current load. Keep the exact selection when advancing the window.
Store corrected marks only on the affected stage of a saved recipe.
Existing stage definitions without corrections still generate their
original levels. Keep all parallel CI partitions and the aggregate gate.

## 2026-12-21 — Raw V11 plate templates and pre-workout planning

Keep pre-start prescriptions outside the active workout store until
explicit start. Validate them through the active session reader and
preserve exercise identities for per-session wheel settings. Reuse
the plate storage key and serialized write queue. Read previous arrays
and single recipes as one template. Keep the extra load separate from
the physical markings and reject edits to a stale list.

Retain the six Jest and four search partitions, full static checks,
native exports, database contracts and required aggregate gate.

## 2026-12-21 — Raw V11 set plan and equipment picker

Continue the approved V11 port in the active Raw session. Use the existing
set editor, station projection, catalog and protected removal path. Preserve
snapshot identities when an exercise occurs twice. Plan edits do not mark
sets complete or reset the active rest timer. No new storage format.

Keep the parallel PR checks for subsequent changes. Check all six Jest
partitions and four search partitions alongside static checks, exports
and database contracts. Require the aggregate gate on the tested revision.

## 2026-12-21 — Raw plate ranges and extra load

Extend the approved V11 Raw weight editor with separate cycles per range
and an optional load added once. A shortened final increment preserves the
explicit maximum. An individual plate correction becomes a manual draft.
Retain existing plain arrays on read. The outer Save activates the scale.
Physical device review remains open.

## 2026-12-21 — Raw Performance V2 plate chains (V11)

Approved the V11 sets reference. Replace keyboard-dependent multiline
plate entry with an isolated draft, a ruler or built-in decimal pad,
a scrollable sequence and undo. Use the same interaction for direct
weights and increments. The active workout integration is separate
from the full plan builder. Device acceptance remains open.

## 2026-12-19 — Exercise library and system warm-ups

Following Progress #571, deliver the approved Raw library discovery views
in 5.1. Retain the current Add component, selection, confirmation and
removal behavior. Favorites are local and reset with local data.
The nine destination, set and logging mockups and warm-up personalization
are approved for 5.2. Extend existing set types and workload rules across
surfaces. Device review remains open.

## 2026-12-19 — Progress widget gallery and settings

After Home #569, implement the approved Progress panels as step 4.2 of
Raw Performance V2. Keep the existing Progress storage and draft boundary.
Use a rolling eight-week window alongside the existing metric periods.
The gallery, preview and editor use local history and library artwork.
Native visual acceptance remains pending.

## 2026-12-19 — Direct widget editing in two PRs

Both widget mockups were approved with consistent equipment previews and
the diagonal grip from the Progress panel. Step 4.1 covers Raw Home. Step
4.2 covers the Progress editor and gallery. Reuse the current layout format,
device storage keys, metric projections, equipment assets and detailed
controls. Keep the exercise library Add interaction unchanged. Use actual
workout data in place of illustrative metrics. Native visual review remains
open.

## 2026-12-19 — Workout and optional focus mode

The owner approved step 3 of the Raw Performance V2 plan. Use the approved
active-set panel as the focus reference. Retain the regular navigation and
all workout operations. The two views share the same workout, set validation
and rest deadlines. No dependency, storage schema or history migration.
Native visual acceptance remains pending.

## 2026-12-18 — Competitive Roadmap follow-up

The owner explicitly approved eight additions: P0 history/notes/search/CSV
load testing and before/after redesign usability and speed comparison;
P1 program pause/vacation/return, Mobility & Stretching, training balance,
and optional first-28-days consistency support; P2 photo widget after the
private photo diary; P3 MCP research for ChatGPT and Claude.
See [Roadmap](ROADMAP.md#2026-12-18--competitive-follow-up) and
[acceptance criteria](COMPETITIVE_ACCEPTANCE_DEC18.md). These extend
existing workstreams without duplicating implementation or claiming
device acceptance. December 26 synchronization remains separate.

## 2026-12-18 — Dashboard performance and mockup fidelity

The owner approved the ten-step Raw Performance V2 follow-up plan in ROADMAP
and the mockup comparison rule in DESIGN_SYSTEM. The explicit exception for
Exercise Library Add controls takes precedence over proposed library changes.
This first slice addresses navigation, layout hydration and image latency.
No new dependency, storage key, schema or workout data migration. Device
profiling and visual acceptance remain open.

## 2026-12-17 — Raw Performance V2 and Home widget editing

Approved an additional Raw Performance V2 theme starting with Home and
Workout. Preserve Original, Lime Tempo, all preferences and workout recovery.
Replace the long Home settings list with iOS-style contextual editing. Keep
the existing storage keys and grid geometry. The runtime cover is an optimized
export of the approved generated Studio mockup artwork. Oswald Bold is bundled
with its SIL OFL in assets/raw. No new runtime dependency or schema migration.

## 2026-12-16 — Competitive roadmap and universal data portability

Owner approved P0 synchronization with universal workout import/export;
P1 additional-load availability for all exercise types, adaptive duration
and exercise count, previous-result source selection and reversible exclusion
of atypical sets from analytics; P2 recovery widgets after HealthKit and
Health Connect, and richer Wrapped motion, haptics and achievements.
Consolidate existing CSV import and export under P0 (supersedes the P1.4
priority in the 2026-12-13 entry). Extend existing program, history, analytics,
widget and Wrapped implementations rather than duplicating them.
See [scope and acceptance criteria](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-16).
Implementation and physical-device acceptance remain separate.

## 2026-12-16 — Check Expo compatibility before expensive CI

The owner approved an Expo SDK 58 compatibility update after the Icelandic PR's
tests passed but Expo rejected eight package versions inherited from `develop`.
Align only the versions reported by Expo; keep React Native unchanged. Run the
online SDK preflight before opening future PRs and before CI's full test suite.
Handle drift on unchanged `develop` in a separate maintenance PR; do not disable
the compatibility check to ship a feature.

## 2026-12-16 — Four equipment tiles per row

The owner selected the four-column equipment picker mockup. Use the same
four-column sizing for selected items and catalog results; keep search,
filters, theme accents, and saved choices unchanged.

## 2026-12-15 — Fixed widget sizes and touch editing

The editor and dashboard share grid arithmetic independent of media, font scale and data. Persist explicit sizes including 4×2 in layout v2. Unconfigured full sections keep their natural height. Preserve legacy spacing and support bounded empty cell offsets. Keep start/resume available and retain accessible list controls.

## 2026-12-15 — Plan artwork and equipment picker

Keep the existing per-exercise storage keys and illustrated defaults. Reuse library artwork, multilingual alias dictionaries and tab glass settings. The equipment picker opens from below with header actions and swipe dismissal.

## 2026-12-14 — V4 metric widgets

Keep each custom metric as a separate instance alongside the built-in widgets in v2. Save its type, optional exercise ID and comparison period locally. Recompute from completed history in the selected units. Skip unavailable custom metrics on read and preserve valid rows. Removing a card has no effect on workout records.

## 2026-12-14 — Modular Home and Progress widgets

The approved modular design supersedes the initial fixed-size Home restriction. Keep the existing Home storage key and read legacy order, density and visibility without writing on load. Store version 2 only on explicit save. Progress uses a separate key. Cancel discards drafts and failed writes retain them for retry. Hiding a widget never deletes training data.

## 2026-12-13 — P0 CSV history import

Promote CSV history import to P0. Start with local preview of Hevy and Strong
workouts, row errors and possible duplicates. Follow with exercise mapping,
confirmed additive import and undo. Keep CSV export in P1.4.
See [CSV history import](COMPETITIVE_ROADMAP.md#p0--csv-history-import).

## 2026-12-12 — Competitive follow-up

Owner approved eight refinements: P0 all-theme regression coverage; P1
exact equipment loads, explanations for progression recommendations, gym
compatibility for ready-made programs and interactive chart clarity; P2
annual personal records and optional challenges after Wrapped; P3 desktop
web dashboard discovery without new paid services. Extend existing features
and prior approvals, including the shared Lime Tempo theme, rather than
duplicate systems. See
[competitive specification](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-12).
Implementation and physical-device acceptance remain separate.

## 2026-12-12 — Lime Tempo across the app

Apply Lime Tempo through the shared theme for every screen and its controls.
Keep the saved Original color-mode preference for users returning to Original.

## 2026-12-11 — Lime Tempo replaces BCA

Apply the Stitch graphite and lime palette to the optional Home variant and its
workout rest card. Reuse the saved BCA preference so existing selections stay
active.

## 2026-12-11 — CRESUM Wrapped

Add the approved dynamic annual report in Progress. Use local completed
history and original completion dates. Compare with the previous calendar
year and export individual cards only on demand. Physical-device acceptance
is pending.

## 2026-12-10 — Formatted personal notes

Add optional notes to exercise details and the installed program schedule.
Keep plain entry and add bold, italic, bullets and explicit web links. Save
notes locally with full backup and reset support. Physical-device acceptance
is pending.

## 2026-12-10 — Program start comparison

Compare the first ordinary working set in Workout and saved-session details
with the first comparable set from an earlier session in the same assignment.
Use exact performed variants and distinguish per-side and single-value rep
records. Exclude prior deloads from the reference and still show actuals in a
current deload. Compare across phase changes using recorded history.
Physical-device acceptance is pending.

## 2026-12-10 — Program archive and restore

Implement the approved program archive within Home. A program in use by an
ongoing workout stays current until that workout ends. Restoring an archived
program requires the current slot to be free and retains its original calendar
and assignment ID. When a new program is explicitly accepted, the previous
assignment is kept in the archive. Automated regression coverage includes
offline persistence and backup. Physical-device acceptance is pending.

## 2026-12-10 — Competitive follow-up

Owner approved eight refinements: P0 adaptive 60/120 Hz interaction and workout
change integrity; P1 scoped exercise ordering, program archive, in-workout
baseline comparison and formatted notes; P2 dynamic Wrapped and unified
integrations center. Extend existing features and the 2026-12-06 approval
without duplicating systems. See
[competitive specification](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-10).
Implementation and device acceptance remain pending.

## 2026-12-06 — Competitive roadmap follow-up

The owner approved six additions: P0 multi-year history performance at 1,000,
5,000 and 10,000 workouts; P1 multi-phase programs, fast text entry for sets,
completed-program reporting and a program equipment checklist; P2 CRESUM
Wrapped. Extend current behavior rather than duplicate programs, deload, set
entry or analytics. This decision approves scope and priority, not feature
implementation or release. See the
[roadmap](ROADMAP.md#competitive-follow-up--approved-2026-12-06) and
[acceptance criteria](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-06).

## 2026-12-05 — Oracle CI rollout

Move post-merge Quality checks and Hermes export to the existing Oracle ARM64
runner, then validate PostgreSQL 17 contracts in a separate stage. The first
rollout used the pilot profile of 150% CPU and 6 GiB RAM. The owner subsequently
confirmed CPUQuota=200%, MemoryHigh=8G, MemoryMax=9G and CPUWeight=50. Verify
that profile in both Oracle jobs. Keep the unprivileged account, hosted pull
request checks, and separate macOS/Xcode workflow. Observe Expo Preview during
rollout. See [infrastructure](INFRASTRUCTURE.md#перенос-quality-checks).

## 2026-12-03 — Active workout on system surfaces

The owner scheduled the full workout display after the barbell calculator and
raised it from P2 to P1 in [issue #440](https://github.com/FazuzuDE/CRESUM/issues/440).
Use the committed active workout and its rest deadline. Open Workout from the
system display and apply rest commands through the existing workout store.
[Product behavior](PRODUCT.md#workout-on-the-lock-screen-and-dynamic-island).

## 2026-12-03 — Barbell plate calculator

The owner selected the plate calculator as the next P1 delivery. Calculate
symmetrical barbell loading with the selected workout unit and editable
plate-pair stock. Applying a result updates only the draft weight. See
[the product behavior](PRODUCT.md#barbell-plate-calculator).

## 2026-12-03 — Immediate record feedback

Show a brief Workout banner after a working set improves a comparable record
and its local write succeeds. Weight, repetitions at the same load, and
estimated 1RM remain distinct. See
[the competitive specification](COMPETITIVE_ROADMAP.md#p1--immediate-personal-record-feedback).

## 2026-12-02 — Competitive follow-up

Owner approved eight additional P0–P3 directions. Extend existing Home
customization, timers, set types and analytics instead of duplicating them.
See [competitive specification](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-02).
Approval does not establish implementation, native acceptance, third-party
API availability or provider selection.

## 2026-12-02 — Native rest countdown prototype

The owner approved a [native preview](COMPETITIVE_ROADMAP.md#p1--workout-live-activity-and-android-ongoing-display)
for the current workout rest timer. Use its saved deadline with iOS Live
Activities and an Android ongoing notification. Physical-device acceptance
is pending.

## 2026-11-30 — Manual deload week

The owner approved implementing the [deload specification](COMPETITIVE_ROADMAP.md#p1--deload).
Use the existing program week, an explicit confirmation and editable working-set
targets. Lower weight only when the program prescribes a supported load.
Capture the applied changes at start and return to the underlying program after
the chosen week. Keep the plan and snapshot in local backups.

## 2026-11-30 — Local gym profiles

Gym selection is optional and applies when a new workout starts. Save
user-authored machine settings by exact exercise identity and capture the
gym context in that workout so profile edits never rewrite old sessions.
Use the existing equipment taxonomy, local workout document and full backup.

## 2026-11-30 — Cloud history for set types

The owner approved syncing warm-up and working set types through the existing
completed-history flow. Keep older records unclassified and reuse mutation
receipts when the new client retries blocked uploads. Protect typed workouts
from legacy readers and writers. The repository migration and hosted
deployment have separate acceptance.

## 2026-11-30 — Competitive follow-up

Owner approved twelve additional directions across P0–P3. Extend existing
workstreams and preserve stable IDs, history, offline Core and approved UI.
See [competitive specification](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-11-30).
This approval is not implementation, native acceptance or vendor selection.

## 2026-11-29 — Machine wordmark placement and editability

The owner approved the pilot r5 wordmark layout. On comparable machine bases,
center it on the front metal face between the dark fittings and below the
bright reflection, keeping the high-to-low cable wood chop as the visual
reference. Keep the artwork clean and the logo editable separately, following
the kettlebell admin pattern. See [Design System](DESIGN_SYSTEM.md) and
[Branding](superpowers/specs/2026-11-08-branding-admin-design.md).

This approval covers the preview and placement rule. Production-size exercise
frames and integration of these placements with the live publisher are separate
deliverables.

## 2026-11-28 — Opt-in bca Home design

The owner approved the «Маршрут» concept as a second switchable variant named **bca**. Keep the current Home as **Original**, the default. Place the selector under Profile → Appearance, save it locally, and reuse existing workout state and navigation. Device acceptance is pending.

## 2026-11-28 — Competitive follow-up

Owner approved nine additional P0–P2 directions from the November 28 review.
They extend existing implementations and priorities; see
[competitive specification](COMPETITIVE_ROADMAP.md). No native acceptance,
vendor selection, automatic data sharing or feature launch is implied.

## 2026-11-26 — Competitive roadmap P0–P3

Owner approved all 13 directions from the competitor review. See [the specification](COMPETITIVE_ROADMAP.md), [Product](PRODUCT.md), [Roadmap](ROADMAP.md) and [Design System](DESIGN_SYSTEM.md). Existing functionality must be reused; device and implementation acceptance remain open. P3 is sequenced after Core and platform foundations, not a vendor or launch approval.

## 2026-11-25 — Same languages in test and final builds

Show every bundled registry language in test and final builds. The language
wheel and device detection do not depend on acceptance flags. Keep pending
checks recorded honestly and do a final pass before store publication. See
[Product Definition](PRODUCT.md).

## 2026-11-25 — Dutch localization and contributor checks

Dutch uses the existing offline catalogs and search. For new app-controlled
content, missing or empty Dutch messages and missing catalog labels/aliases fail
the existing CI check. Unchanged English requires an exact, justified Dutch
exception. Built-in plans require localized titles, days and linked exercises.
Dutch acceptance evidence tracks browser, both device platforms and
linguistic checks separately from availability.

## 2026-11-24 — Cardio timing in an active workout

Start cardio timing only on the user's explicit action at the equipment.
Record its active duration separately. See [Product Definition](PRODUCT.md).

## 2026-11-24 — Exercise removal during a workout

The green V7 action removes the selected exercise from the current workout.
When the exercise has progress, offer Cancel, Save and remove, and Remove
without saving using the V7 contour. Use «Старт» and «Финиш» for exercise
phases in Russian. See [Product Definition](PRODUCT.md) and
[Design System](DESIGN_SYSTEM.md).

## 2026-11-24 — Exercise library add button

Use the approved V7 contour for workout and template exercise selection,
including the action at the top of the opened guide. The selected state follows
the actual exercise variant. See [Design System](DESIGN_SYSTEM.md).

## 2026-11-23 — Workflow for adding exercises and equipment

An exercise or machine name is sufficient to begin the
[exercise addition workflow](EXERCISE_ADDITION_WORKFLOW.md). Keep display
dimensions and approved export quality consistent with the target surface.
Prepare both character variants as one review set and continue through
integration, validation and PR after visual acceptance.

For every new exercise, machine, or variant, add the canonical library entry
with translations and mandatory search synonyms in all registry locales first.
Then connect consumers to that record by its stable ID.

## 2026-11-22 — Muscle Map guide and history

Approved the slogan-line return control, an illustrated bench-press guide,
grouped muscle counts for the selected period, and the reusable function
descriptions and exercise examples across the catalog. Empty muscle history
opens discovery with the current muscle selected.

## 2026-11-22 — Match the fixed header glass to the dock

Use the dock's shared glass material across the fixed header in response to
the Progress screenshot. Keep the header edge-to-edge and retain its separate
opacity control and opaque accessibility fallback.

## 2026-11-22 — Fixed branding and grouped Profile

Keep the brand and localized slogan fixed above scrolling pages with equal
spacing around the brand block. Adopt grouped Profile settings and move the
transparency control into Appearance. Preserve the dock layout and glass
material unless a change to the dock is explicitly requested.

## 2026-11-18 — Language-wheel selection haptics

Add iOS-style selection feedback as the centered row changes during drag or
momentum. Keep taps and accessibility adjustments tactile. Settle the draft
and recenter without an extra pulse.

## 2026-11-18 — Language-wheel feedback and selection contrast

Physical iPhone feedback called out lagging clicks during fast scrolling, the
System language button changing color during motion, and low-contrast selection
rules. Start each eligible click from a prepared player and rewind it after
playback. Keep the System button visually stable while wheel motion blocks taps.
Use the stronger shared selection rules for all AppPicker wheels.

## 2026-11-17 — Repository-first account handoff

The user requested preserving as much actionable CRESUM context as possible in
GitHub before changing ChatGPT accounts. Add a discoverable START_HERE entry,
public Mobile continuity notes, dated verified refs/PR state, and indexes of
existing owning documents and runtime asset metadata. Keep private production
context in its private repository. Distinguish verified code, chat-approved intent,
implementation, merge, deployment, device acceptance and missing source binaries.
Do not publish credentials, personal chat history or master reference binaries.
Refresh live refs before resuming; snapshots are not a dashboard. This documents
the handoff workflow and does not authorize automatic merges or new runtime work.

## 2026-11-17 — All-language text and search synonyms

User approved implementing multilingual search and made complete translation into
every language currently present a permanent requirement for all future additions.
Searchable catalog content also requires natural synonyms, local gym slang and
abbreviations where applicable in every current language. The rule includes
selectable locales awaiting release acceptance and expands automatically as
languages/catalogs grow. Search remains offline, shared and independent of saved
identity; variant meanings and historical/user-entered content remain unchanged.
Synchronized to AGENTS, PRODUCT, LOCALIZATION and EXERCISE_LIBRARY; implementation
and coverage checks prepared on the feature branch, integration pending.

## Bottom dock motion and transparency — 2026-11-16

The user approved the floating dock and requested a sliding selection pill
and a Profile transparency control for testing the glass appearance.

## CRESUM Growth Foundation — approved 2026-11-09

User approved the marketing strategy as an independent roadmap workstream.
Priority is organic short-form content, localized store discovery, trainer/
micro-creator partnerships, educational exercise search pages, and later
voluntary results sharing/referral proposals. First market focus is Germany,
then tested multilingual expansion. Initial release remains free, with no
ads/subscriptions. Proposed success metrics, optional budget and milestone
install counts are planning hypotheses, not verified results or commitments.
The approved next action is to record the strategy in `docs/ROADMAP.md` and
`docs/GROWTH.md`, separate from active equipment/illustration PRs.
No campaign spend, app feature delivery, analytics SDK or launch is authorized
or completed merely by this decision.

## Female Resistance Band Pull-Apart — 2026-11-07

User approved the rear three-quarter pair (libfile_a09956fc772481918c38a1e481e71cfb).
Left START reaches forward and right FINISH spreads the arms at shoulder height.
The band passes in front of the chest. Exact 887-square WebP crops complete
the female artwork rollout at 68 of 68 pairs. Device QA and source archive
upload remain pending.

## Female Pull-Up — 2026-11-07

User selected the first three-quarter preview, with an extended hang at START
and chin above the bar at FINISH. Female coverage reaches 67 of 68 pairs.
Bar registration differs between phases. Device QA and source archive upload
remain pending.

## Female Assisted Pull-Up — 2026-11-07

User approved the assisted pair (libfile_32a6fd03e0d88191b114ad324d7cfc24).
Left START shows the lowered knee platform and right FINISH shows it raised.
Exact 887-square WebP crops bind only to the assisted variant.
Female coverage reaches 66 of 68 pairs. Device QA and source archive upload
remain pending.

## Female Straight-Arm Cable Pulldown — 2026-11-07

User approved the single-tower pair (libfile_bb4e0850f4408191879de5d9e7a800f4).
Left START reaches toward the pulley and right FINISH lowers the bar near the
knees. Matching inset crops remove the decorative borders without resampling.
Female coverage reaches 65 of 68 pairs. Device QA and source archive upload
remain pending.

## Female Reverse-Grip Lat Pulldown — 2026-11-07

User approved source libfile_5833ae98787c81918a1bc35bf3125d37. LEFT overhead
START and RIGHT upper-chest FINISH with the selected weight stack lifted.
Exact 887-square WebP crops bind only to the reverse-grip variant.
Female coverage reaches 64 of 68 pairs, with 4 pairs / 8 frames remaining.
Detailed joint mechanics and device acceptance remain provisional. Source
archive upload remains pending.

## Female Close Neutral Ergonomic-Handle Lat Pulldown — 2026-11-07

User approved the corrected grip in source libfile_e46d8b4c43e8819196f46ca7537c0b34.
Left overhead START and right upper-chest FINISH, with each hand on a separate
rounded side of the ergonomic handle. The exact 887-square WebP crops bind only
to the ergonomic-handle variant. Female coverage reaches 63 of 68 pairs, with
5 pairs / 10 frames remaining. Detailed joint mechanics and device acceptance
remain provisional. Source archive upload remains pending.

## Female Close Neutral V-Handle Lat Pulldown — 2026-11-07

User approved `exec-af210f0f-afb2-496a-9e94-b0085769991b.png`: overhead START on
the left and upper-chest FINISH on the right, with the selected weight stack
lifted. The two exact 887-square WebP crops bind to the V-handle variant.
Female coverage reaches 62 of 68 pairs, with 6 pairs / 12 frames remaining.
Detailed joint mechanics and native device QA remain provisional. Source archive
upload remains pending.

## Female Wide-Grip Lat Pulldown — 2026-11-07

User approved the wide overhand pair, LEFT overhead START and RIGHT upper-chest
FINISH with the selected weight stack lifted. Source retained as
libfile_799d1098bb788191b94851e295a0c8dd. Exact 887-square WebP crops use the
shared contain layout and bind only to the wide pronated bar variant.
Female coverage reaches 61 of 68 pairs, with 7 pairs / 14 frames remaining.
Detailed joint mechanics and native device QA remain provisional. Source archive
upload remains pending.

## Female Seated Cable Row with close neutral V-handle — 2026-11-07

User approved the screenshot restoration, with START on the left and FINISH on
the right. The restoration is retained as source libfile_82cbd90337608191b0517549ae9dad10.
Two 887-square WebP exports use the exact variant ID and shared contain layout.
Female coverage reaches 60 of 68 pairs, with 8 pairs / 16 frames remaining.
Detailed joint mechanics and device acceptance remain provisional. Source archive
upload remains pending.

## Female Machine High Row — 2026-11-07

Approved exec-15a80aee-f3ca-4abb-8d1b-8841dd6145f9.png,
source libfile_9ed5db4bf8908191b01ac03d6c2809bd. LEFT handles-extended START / RIGHT
handles-pulled FINISH, plate-loaded high row.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only machine-high-row/Female; 59 Female pairs, 9 pairs / 18 frames remain.
Preserve Male, guide, exercise muscle roles,
stable IDs and History. Detailed hand/joint mechanics, wrist and elbow alignment,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Seated Cable Row preview
requires separate approval.

## Female Chest-supported Dumbbell Row — 2026-11-07

Approved exec-f0600c30-6410-4115-b0f0-1f775eb7a277.png,
source libfile_b48c9a4332108191b86c1cc2d35d362b. LEFT dumbbell-lowered START / RIGHT
dumbbell-raised FINISH, incline bench chest-supported row.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only chest-supported-dumbbell-row/Female; 58 Female pairs, 10 pairs / 20 frames remain.
Preserve Male, guide, exercise muscle roles,
stable IDs and History. Detailed hand/joint mechanics, wrist and elbow alignment,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Machine High Row preview
requires separate approval.

## Female One-arm Dumbbell Row — 2026-11-07

Approved exec-dea781f1-8d17-4ccc-9bc0-1d8964861680.png,
source libfile_ccb65136af508191a94e36a88f1634f3. LEFT dumbbell-lowered START / RIGHT
dumbbell-raised FINISH, bench-supported one-arm row.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only one-arm-dumbbell-row/Female; 57 Female pairs, 11 pairs / 22 frames remain.
Preserve Male, guide, exercise muscle roles,
stable IDs and History. Detailed hand/joint mechanics, wrist and elbow alignment,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Chest-supported Dumbbell Row preview
requires separate approval.

## Female Barbell Bent-over Row — 2026-11-07

Approved exec-a084529d-7a07-4310-b75a-a8495435f1ec.png,
source libfile_3c4d0dfa79cc8191961cc9a95778475f. LEFT bar-lowered START / RIGHT
bar-raised FINISH, standing bent-over row.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only barbell-bent-over-row/Female; 56 Female pairs, 12 pairs / 24 frames remain.
Preserve Male, guide, exercise muscle roles,
stable IDs and History. Detailed hand/joint mechanics, wrist and elbow alignment,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female One-arm Dumbbell Row preview
requires separate approval.

## Female Reverse Pec Deck — 2026-11-07

Approved exec-f3d7bfdb-6a7e-4af8-b7e0-848c74124480.png,
source libfile_9dd4fc4c9a1481919ec8a1db1216922a. LEFT arms-forward START / RIGHT
arms-open FINISH, seated reverse fly with chest support.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only reverse-pec-deck/Female; 55 Female pairs, 13 pairs / 26 frames remain.
Preserve Male, guide, exercise muscle roles,
stable IDs and History. Detailed hand/joint mechanics, wrist and elbow alignment,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Barbell Bent-over Row preview
requires separate approval.

## Female Cable Lateral Raise — 2026-11-07

Approved exec-17528a13-578b-49de-8d0d-ead7a7c0f185.png,
source libfile_1285a354fbd48191acaea47aaacc9f6c. LEFT arms-down START / RIGHT
shoulder-height FINISH, standing single-arm cable raise.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only cable-lateral-raise/Female; 54 Female pairs, 14 pairs / 28 frames remain.
Preserve Male, guide, exercise muscle roles,
stable IDs and History. Detailed hand/joint mechanics, wrist and elbow alignment,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Reverse Pec Deck preview
requires separate approval.

## Female Dumbbell Lateral Raise — 2026-11-07

Approved exec-0818bed1-d707-46fe-8f61-ddd8d2efba4f.png,
source libfile_30df80f3ff4c8191873c58c673354159. LEFT arms-down START / RIGHT
shoulder-height FINISH, standing bilateral raise.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only dumbbell-lateral-raise/Female; 53 Female pairs, 15 pairs / 30 frames remain.
Preserve Male, guide, exercise muscle roles,
stable IDs and History. Detailed hand/joint mechanics, wrist and elbow alignment,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Cable Lateral Raise preview
requires separate approval.

## Female Machine Shoulder Press — 2026-11-07

Approved exec-348f643d-fd26-4180-bb3b-5ea7468f78d3.png,
source libfile_5d5ecadfc32081919a3b3f8c4cd244c6. LEFT shoulder-level START / RIGHT
overhead FINISH, seated machine press.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only machine-shoulder-press/Female; 52 Female pairs, 16 pairs / 32 frames remain.
Preserve Male, guide, front-delts and side-delts Primary/triceps Secondary,
stable IDs and History. Detailed hand/joint mechanics, grip and lever geometry,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Dumbbell Lateral Raise preview
requires separate approval.

## Female Barbell Overhead Press — 2026-11-07

Approved exec-12488cc4-d17d-4a24-9b1a-1c103441d7c7.png,
source libfile_e249df6690188191870143145fc36c2f. LEFT upper-chest START / RIGHT
overhead FINISH, standing strict barbell press.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only barbell-overhead-press/Female; 51 Female pairs, 17 pairs / 34 frames remain.
Preserve Male, guide, front-delts and side-delts Primary/triceps and abs Secondary,
stable IDs and History. Detailed hand/joint mechanics, grip width and bar alignment,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Machine Shoulder Press preview
requires separate approval.

## Female Dumbbell Shoulder Press — 2026-11-07

Approved exec-676c8366-0058-43a9-8f0c-c3a894065d20.png,
source libfile_f56163ea2fb88191b9c66e9c634cf955. LEFT shoulder-level START / RIGHT
overhead FINISH, two dumbbells and upright bench.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only dumbbell-shoulder-press/Female; 50 Female pairs, 18 pairs / 36 frames remain.
Preserve Male, guide, front-delts and side-delts Primary/triceps Secondary,
stable IDs and History. Detailed hand/joint mechanics, bench angle and dumbbell alignment,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Barbell Overhead Press preview
requires separate approval.

## Female Push-up — 2026-11-06

Approved exec-c2abdb4b-d9b7-4691-8e79-b9d9c90d537e.png,
source libfile_8281d56e729881919bc12edde5353140. LEFT lowered START / RIGHT
extended-arm FINISH, standard floor push-up on palms and toes.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only push-up/Female; 49 Female pairs, 19 pairs / 38 frames remain.
Preserve Male, guide, chest Primary/triceps, front-delts and abs Secondary,
stable IDs and History. Detailed hand/joint mechanics, neck/trunk/pelvis alignment,
registration and device acceptance provisional. Source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Dumbbell Shoulder Press preview
requires separate approval.

## Female Cable Chest Fly — 2026-11-06

Approved repaired exec-e65aa34e-f37d-4833-97c6-42b5add862ea.png.
LEFT open-arm START / RIGHT converged FINISH, high-pulley crossover and split
stance. Exact 887-square RGB WebP92/method6 halves, shared contain, no resizing.
Initial exec-65da44f4-bbae-46a0-a79c-2909f6a37b9c.png retained as repair input;
exact generation/repair prompts and input hashes recorded. Only cable-chest-fly
Female binding; 48 Female pairs, 20 pairs / 40 frames remain. Preserve Male,
guide, chest Primary/front-delts Secondary, IDs and History. Detailed joints,
cable/pulley path, plate counts/motion ratio, registration and device acceptance
provisional. Source retained; archive pending, Oracle deferred.
Next Female Push-up preview requires separate approval.

## Female Pec Deck Fly — 2026-11-06

Approved exec-155c73cd-d80b-413d-8991-24847c43428c.png,
source libfile_9bbe9374fa9c8191a460a2a91a0c0ade. LEFT open-arm START / RIGHT
converged FINISH, silver selectorized machine with selected stack raised.
Exact 887-square RGB WebP92/method6 halves, shared contain, no resampling.
Only pec-deck-fly/Female; 47 Female pairs, 21 pairs / 42 frames remain.
Preserve Male, guide, chest Primary/front-delts Secondary, stable IDs and History.
Detailed grip/joints, rigid lever dimensions, registration, plate-count continuity
and device acceptance provisional. Exact source/prompt/input chain retained;
archive pending, Oracle deferred. Next Female Cable Chest Fly preview requires
separate approval.

## Female Machine Chest Press — 2026-11-06

Approved original LEFT START and separately regenerated FINISH based on START.
Sources libfile_daea24facd808191beb0591a203ff427 and
libfile_da74514bf9608191aa2b4260db6ff9ec; phase-specific source/crop hashes and
exact prompts retained. Original RIGHT and two mechanism repairs rejected.
Exact 887-square START and 1254-square FINISH RGB WebP92/method6, no resampling,
shared contain. Only machine-chest-press/Female binding; 46 Female pairs,
22 pairs / 44 frames remain. Male, guide, chest Primary/triceps and front-delts
Secondary, stable IDs and History preserved. Detailed linkage geometry,
registration, grip/joints and device acceptance provisional. Archive pending,
Oracle deferred. Next Female Pec Deck Fly preview requires approval.

## Female Incline Dumbbell Press — 2026-11-06

Approved exec-6ba688d1-993f-4261-b9fe-731486585e05.png,
source libfile_c8f69928dd388191a6c9899d4a7df049. LEFT lowered START / RIGHT pressed
FINISH, two dumbbells on inclined bench. Exact 887-square RGB WebP92/method6
halves. Only incline-dumbbell-press/Female; 45 Female pairs. Preserve Male/guide,
chest Primary/triceps and front-delts Secondary/IDs/History. Detailed grip/joints,
support/feet/weight dimensions/registration/incline/device acceptance provisional.
Original and prompt/input chain retained; archive pending, Oracle deferred.
Next Female Machine Chest Press preview requires separate approval.

## Female Dumbbell Bench Press — 2026-11-06

Approved exec-d576c286-39a0-41d1-acd5-1b3785a5b7de.png,
source libfile_df2d4c0aff8081919f8557304152025d. LEFT lowered START / RIGHT pressed
FINISH, two dumbbells and flat bench. Exact 887-square RGB WebP92/method6 halves.
Only dumbbell-bench-press/Female; 44 Female pairs. Preserve Male/guide/chest Primary,
triceps and front-delts Secondary/IDs/History. Detailed grip/joints/support/feet,
weight dimensions/registration/device acceptance provisional. Original and prompt/
input chain retained; archive pending, Oracle deferred. Next Female Incline
Dumbbell Press preview requires separate approval.

## Female Barbell Bench Press — 2026-11-06

Approved exec-f622d59f-fb23-4553-88dc-eec48cb6ca3d.png,
source libfile_97df2dbf033481918ebb1b6820105b8d. LEFT lowered START / RIGHT pressed
FINISH, standard grip flat bench. Exact 887-square RGB WebP92/method6 halves.
Only barbell-bench-press/Female; 43 Female pairs. Preserve Male/guide/chest Primary,
triceps and front-delts Secondary/IDs/History. Detailed grip/joints/clearance,
support/safety setup/registration/device acceptance provisional. Original and
prompt/input chain retained; archive pending, Oracle deferred. Next Female
Dumbbell Bench Press preview requires separate approval.

## Female Assisted Dip Machine — 2026-11-06

Approved exec-dae28656-7784-4662-8750-9605099f9df0.png,
source libfile_9158bfe6b4a0819187ee5b450a5688a1. LEFT upper START / RIGHT lower
FINISH, knee platform lowers with athlete and selected counterweight rises.
Exact 887-square RGB WebP92/method6 halves; only assisted-dip-machine/Female.
42 Female pairs including #216. Preserve Male, guide, triceps Primary/chest and
front-delts Secondary, IDs and History. Detailed grip/joints/knee contact,
stack/hidden reeving/registration/device acceptance provisional. Original and
prompt/input chain retained; archive pending, Oracle deferred. Next Female
Barbell Bench Press preview requires separate approval.

## Female Close-Grip Bench Press — 2026-11-06

User approved repaired exec-8b02ba38-ffc7-45e9-80be-ccc957d481cc.png,
source libfile_6100cad746c48191abeb0e4b3a349a6f. LEFT lowered START / RIGHT pressed
FINISH; corrected bar path toward head/above shoulders. Exact 887-square RGB
WebP92/method6 halves. Only close-grip-bench-press/Female; 41 Female pairs.
Preserve Male, shoulder-width guide, triceps Primary/chest and front-delts
Secondary, stable IDs and History. Detailed grip/joints/clearance/safety setup,
registration and device acceptance remain provisional. Both originals and exact
prompt/input chains retained; archive pending, Oracle deferred. Next Female
Assisted Dip Machine preview requires separate approval.

## Female Lying Barbell Triceps Extension — 2026-11-06

Approved after #214 merged. Source exec-12ff5375-9f60-41e4-9e75-cd3f523c8817.png,
native libfile_5d178717944c81918364525bd260ee4d. LEFT bent START / RIGHT extended
FINISH, straight bar and silver bench. Exact 887-square RGB WebP92/method6
halves; only lying-barbell-triceps-extension/Female. 40 Female pairs.
Preserve Male, guide, triceps Primary/no Secondary, IDs and History. Detailed
grip/joint alignment, forehead clearance, support/feet, registration and native
device/accessibility QA remain provisional. Original/prompt/reference hashes
retained; cumulative archive pending, Oracle deferred. Next: Female Close-Grip
Bench Press preview, requiring separate approval.

## Female Dumbbell Overhead Triceps Extension — 2026-11-06

Approved after #213 merged. Source exec-89a659af-1e53-4a60-bb7b-473f53a48b2c.png,
native libfile_098eb20711808191a98f38cbe68aba7c. LEFT bent START / RIGHT extended
FINISH, one dumbbell with two-hand support. Exact 887-square RGB WebP92/method6
halves; only dumbbell-overhead-triceps-extension/Female. 39 Female pairs.
Preserve Male, guide, triceps Primary/no Secondary, IDs and History. Detailed
hand contacts, joint/torso alignment, registration and device/accessibility QA
remain provisional. Original/prompt/reference hashes retained; cumulative archive
pending, Oracle deferred. Next: Female Lying Barbell Triceps Extension preview,
requiring separate approval.

## Female Overhead Cable Triceps Extension — 2026-11-06

After #212 merged to develop, user approved the shown pair
`exec-3cf59c3f-0a50-4e4f-8861-70792ed541c5.png`, native source
`libfile_06e566136fb881918ef159befb8a4f4b`. LEFT bent-elbow START / RIGHT
extended overhead FINISH, rope and head-height cable outlet. Bind only
overhead-cable-triceps-extension/Female. Exact 887-square RGB WebP92/method6
halves, shared contain; no retouch, resampling, padding or independent placement.
Thirty-eight Female pairs alongside 68 Male pairs. Preserve pulley-setup-varies
guide, triceps Primary/no Secondary, stable IDs and workout History.
Broad phase/material/framing review completed; detailed grip/wrist/elbow/shoulder,
body/machine registration, stack/hidden reeving, tight upper FINISH margin and
native device/accessibility acceptance remain provisional. Original source,
exact prompt and actual reference hashes retained; cumulative checkpoint pending,
Oracle deferred. Next Female Dumbbell Overhead Triceps Extension is preview-only
and requires separate approval.

## Female Cable Triceps Pushdown — 2026-11-06

After #211 merged to develop, user approved the shown pair
`exec-c378f264-c80a-4ca3-ae05-ad60fccb8753.png`, native source
`libfile_1a510d0256608191a7c88e49347ed9a1`. LEFT bent-elbow START / RIGHT
extended FINISH with rope. Bind only cable-triceps-pushdown/Female. Exact
887-square RGB WebP92/method6 halves, shared contain; no retouch, resampling,
padding or independent phase placement. Thirty-seven Female pairs alongside
68 Male pairs. Preserve attachment-unspecified high-cable guide, triceps
Primary/no Secondary, stable IDs and workout History. Rope is an illustrative
attachment choice and does not narrow catalog semantics.
Broad phase/material/framing review completed; detailed grip/wrist/elbow/shoulder,
body/machine registration, plate counts/hidden reeving and device/accessibility QA
remain provisional. Original source, exact prompt and actual reference hashes
retained; cumulative checkpoint pending, Oracle deferred. Next Female Overhead
Cable Triceps Extension is preview-only and requires separate approval.

## Female Cable Biceps Curl — 2026-11-06

After #210 merged to develop, user approved the shown pair
`exec-6e88e677-26ca-49de-b138-56d0f01e6502.png`.
LEFT lowered START / RIGHT curled FINISH. Bind only cable-biceps-curl/Female.
Exact 887-square RGB WebP92/method6 halves; shared contain, no retouch,
resampling, padding or independent phase placement. Thirty-six Female pairs
alongside 68 Male pairs. Preserve attachment-unspecified low-cable guide,
biceps Primary/forearms Secondary, stable IDs and workout History.
Short straight bar is an illustration choice, not a new attachment restriction.
Broad phase/material/frame review completed; detailed grip, wrist/elbow/shoulder,
body/machine registration, stack/hidden reeving and device/accessibility QA remain
provisional. Original source, exact prompt and actual reference hashes retained;
cumulative checkpoint pending; Oracle deferred. Next Female Cable Triceps
Pushdown is preview-only and requires separate approval.

## Female Hammer Curl and EZ integration recovery — 2026-11-06

User approved `exec-8a6fcf17-b901-4851-b1cc-2bc6fd09f520.png`, native source
`libfile_ba9aac18e004819197667a7a2cfe0c53`. LEFT lowered START / RIGHT curled
FINISH with neutral-grip dumbbells. Bind only `hammer-curl`/Female. Exact
887-square RGB WebP92/method6 halves, shared contain, no retouch/resampling,
padding or independent transforms. Preserve Male, neutral-grip guide, biceps
and forearms Primary, no Secondary, stable IDs and History; no supinated curl substitute.

#208 merged to develop, but #209 merged into assets/female-barbell-curl rather
than develop. Carry the approved EZ pair unchanged into this develop-targeted PR
alongside Hammer Curl; do not treat #209's closure as develop integration.
Coverage after integration: 68 Male plus thirty-five Female pairs.
User-selected-provisional: detailed fingers/thumb/neutral grip, wrist/elbow/
shoulder/torso, dumbbell/body registration and device/accessibility QA remain open.
Fine white source panel boundary retained. Original, exact prompt and actual
reference hashes retained. Cumulative archive pending; Oracle deferred.
Next: Female Cable Biceps Curl preview, separate approval.

## Female EZ-Bar Biceps Curl — 2026-11-06

User approved `exec-cde40da4-b5eb-43d5-b15b-e23a5fe2c906.png`, native source
`libfile_c5316095cfa48191a808659c686e324f`, while reporting #208 merged
(repository confirmation pending at selection). LEFT lowered START / RIGHT curled
FINISH. Bind only `ez-bar-curl`/Female. Exact 887-square RGB WebP92/method6
halves, shared contain, no retouch/resampling/padding or independent transforms.
Preserve Male, standing angled EZ-bar guide, biceps Primary, forearms Secondary,
stable IDs and History. Keep distinct from straight-bar and dumbbell curls.

Coverage: 68 Male plus thirty-four Female pairs. User-selected-provisional:
broad phases, identity/outfit, EZ bar and full-frame fit reviewed; detailed
fingers/thumb/angled grip, wrist/elbow/shoulder/torso and equipment/body
registration, native device/accessibility QA remain open. Original, exact prompt
and actual input hashes retained. Cumulative checkpoint pending; Oracle deferred.
Next: Female Hammer Curl preview, separate approval.

## Female Straight-Bar Biceps Curl — 2026-11-06

After merging #207, user approved `exec-6c24c4de-3704-4150-8fb8-380a8dde3347.png`,
native source `libfile_918a600f93d08191b2a4ea27020fbfcc`. LEFT bar at thighs
START / RIGHT elbows flexed bar raised FINISH, straight-bar standing supinated curl.
Bind only `barbell-curl`/Female. Exact 887-square RGB WebP92/method6 halves,
shared contain, no retouch/resampling/padding or independent phase transforms.
Preserve Male, guide, biceps Primary, forearms Secondary, stable IDs and History.
Do not substitute EZ bar or dumbbell curl artwork.

Coverage: 68 Male plus thirty-three Female pairs. User-selected-provisional:
broad phase difference, identity/outfit, straight bar and full-frame fit reviewed;
exact fingers/thumb/grip, wrist/elbow/shoulder positions, torso control,
bar/plate/body registration and device/accessibility acceptance remain open.
Fine source panel boundary retained. Original, exact prompt and actual reference
hashes retained. Cumulative checkpoint pending; Oracle deferred. Next: Female
EZ-Bar Biceps Curl preview, separate approval.

## Female Dumbbell Biceps Curl — 2026-11-06

After merging #206, user approved `exec-20aba379-f057-4a0c-91a3-21c37014855f.png`,
native source `libfile_4151f57740948191a84457a2300be88d`. LEFT arms lowered START /
RIGHT both elbows flexed FINISH, supinated dumbbell curl. Bind only
`dumbbell-biceps-curl`/Female. Exact 887-square RGB WebP92/method6 halves,
shared contain, no retouch/resampling/padding or independent phase transforms.
Preserve Male, guide, biceps Primary, forearms Secondary, stable IDs and History.
Standing bilateral appearance does not redefine generic catalog scope.

Coverage: 68 Male plus thirty-two Female pairs. User-selected-provisional:
broad phase difference, identity/outfit, two dumbbells and full-frame fit reviewed;
exact fingers/thumb/grip, supination/wrist/elbow/shoulder positions, torso control,
dumbbell/body registration and device/accessibility acceptance remain open.
Original, exact prompt and actual reference hashes retained. Cumulative checkpoint
pending; Oracle deferred. Next: Female Straight-Bar Biceps Curl preview,
separate approval.

## Female Kettlebell Goblet Squat — 2026-11-06

After merging #205, user approved `exec-b5fc902d-b2e0-4ec1-80a7-449585d04611.png`,
native source `libfile_7800f2c707688191a654c3017e114dbc`. LEFT upright START /
RIGHT lowered goblet squat FINISH, one kettlebell held at chest by handle horns.
Bind only `kettlebell-goblet-squat`/Female. Exact 887-square RGB WebP92/method6
halves, shared contain, no retouch/resampling/padding or independent phase transforms.
Preserve existing dumbbell Female pair, both Male pairs, guide, quadriceps/glutes
Primary, hamstrings/adductors/abs Secondary, concrete equipment IDs and History.

Coverage: 68 Male plus thirty-one Female pairs. User-selected-provisional:
broad phase difference, identity/outfit, single kettlebell and full-frame fit
reviewed; exact fingers/thumbs/horn contacts, wrists/elbows, knee tracking,
lumbar/pelvic alignment, foot/bell registration and device/accessibility acceptance
remain open. Fine panel boundary retained in exact source crop. Original, exact
prompt and actual reference hashes retained. Cumulative source checkpoint pending;
Oracle deferred. Next: Female Dumbbell Biceps Curl preview, separate approval.

## Female Barbell Deadlift — 2026-11-06

After merging #204, user approved `exec-b61ac022-b849-4992-98ac-43124fc75e91.png`,
native source `libfile_90e59db0bab88191822d49bb588f4d8c`. LEFT conventional setup
with bar on floor START / RIGHT upright bar at thighs FINISH, double-overhand grip.
Bind only `barbell-deadlift`/Female. Exact 887-square RGB WebP92/method6 halves,
shared contain, no retouch/resampling/padding or independent phase transforms.
Preserve Male, generic guide, glutes/hamstrings/lower-back Primary,
traps/forearms/quadriceps Secondary, stable IDs and History. Not Romanian or sumo.
Existing Male-only finish translation remains Male-only; Female has no transform.

Coverage: 68 Male plus thirty Female pairs. User-selected-provisional: broad
floor-to-standing phases, identity/outfit, free barbell and full-frame fit reviewed;
exact grip/wrist, bar-to-shin/thigh path, knee tracking, lumbar/pelvic alignment,
foot/bar/plate registration and device/accessibility acceptance remain open.
Original, exact prompt and actual reference hashes retained. Cumulative source
checkpoint pending; Oracle deferred. Next: Female Kettlebell Goblet Squat preview,
separate approval.

## Female Barbell Front Squat — 2026-11-06

After merging #203, user approved `exec-f661d634-6d85-458f-9802-99289dec0170.png`,
native source `libfile_5ce04a9185908191ac57b0fff922c0aa`. LEFT upright START /
RIGHT lowered front squat FINISH with crossed-arm front rack. Bind only
`barbell-front-squat`/Female. Exact 887-square RGB WebP92/method6 halves,
shared contain, no retouch/resampling/padding or independent phase transforms.
Preserve Male, generic guide, quadriceps/glutes Primary, abs/upper-back Secondary,
stable IDs and History. Crossed-arm appearance does not redefine generic catalog
grip. Retain natural head descent.

Coverage: 68 Male plus twenty-nine Female pairs. User-selected-provisional:
broad phase difference, identity/outfit, front rack and full-frame fit reviewed;
exact hand/bar/anterior-shoulder contacts, elbow/neck position, knee tracking,
pelvis/torso alignment, foot/bar/plate registration and device/accessibility
acceptance remain open. Original, exact prompt and actual reference hashes retained.
Cumulative source checkpoint pending; Oracle deferred. Next: Female Barbell Deadlift
preview, separate approval.

## Female Barbell Back Squat — 2026-11-06

After merging #202, user approved `exec-620779f5-b23a-4fba-aa15-91285038d01e.png`,
native source `libfile_aeb6432c45cc8191827d13dc698cd83d`. LEFT upright START /
RIGHT lowered squat FINISH with free barbell across upper back. Bind only
`barbell-back-squat`/Female. Exact 887-square RGB WebP92/method6 halves,
shared contain, no retouch/resampling/padding or independent phase transforms.
Preserve Male, guide, quadriceps/glutes Primary, hamstrings/adductors/lower-back
Secondary, stable IDs and History. Not Smith or front squat; retain natural head descent.

Coverage: 68 Male plus twenty-eight Female pairs. User-selected-provisional:
broad phase difference, identity/outfit, free barbell and full-frame fit reviewed;
exact grip/wrist/bar-to-upper-back contacts, knee tracking, pelvis/torso alignment,
foot/bar/plate registration and device/accessibility acceptance remain open.
Original, exact prompt and actual reference hashes retained. Cumulative source
checkpoint pending; Oracle deferred. Next: Female Barbell Front Squat preview,
separate approval.

## Female Smith Machine Squat — 2026-11-06

After merging #201, user approved `exec-c346dff0-825c-4474-90c5-a07118371362.png`,
native source `libfile_4b28f38801b48191a14ac21198680df5`. LEFT upright START /
RIGHT lowered squat FINISH in silver Smith machine. Bind only
`smith-machine-squat`/Female. Exact 887-square RGB WebP92/method6 halves,
shared contain, no retouch/resampling/padding or independent phase transforms.
Preserve Male, guide, quadriceps/glutes Primary, hamstrings/adductors Secondary,
stable IDs and History. Not free-bar back squat; retain natural head descent.

Coverage: 68 Male plus twenty-seven Female pairs. User-selected-provisional:
broad phase difference, identity/outfit, silver guided machine and full-frame fit
reviewed; exact grip/wrist/bar-to-upper-back contacts, knee tracking, pelvis/torso
alignment, carriage/rail/plate continuity, rigid registration and device/accessibility
acceptance remain open. Original, exact prompt and actual reference hashes retained.
Cumulative source checkpoint pending; Oracle deferred. Next: Female Barbell Back
Squat preview, separate approval.

## Female Bulgarian Split Squat — 2026-11-06

After merging #200, user approved `exec-92bd9190-40fa-40f4-8798-2fae1e91780d.png`,
native source `libfile_03a32c2251248191abea4f80b64ea507`. LEFT upper split stance
START / RIGHT lowered FINISH, rear foot supported on bench, two dumbbells at sides.
Bind only `bulgarian-split-squat`/Female. Exact 887-square RGB WebP92/method6
halves, shared contain, no retouch/resampling/padding or independent phase transforms.
Preserve Male, guide, quadriceps/glutes Primary, hamstrings/adductors Secondary,
stable IDs and History. Retain natural head descent; no side-specific anatomy claim.

Coverage: 68 Male plus twenty-six Female pairs. User-selected-provisional:
broad phase difference, identity/outfit, rear-foot bench support, two dumbbells
and full-body fit reviewed; exact grip/wrist, shoe/pad contacts, knee tracking,
pelvis/torso alignment, bench/body registration and device/accessibility acceptance
remain open. Original, exact prompt and actual reference hashes retained.
Cumulative source checkpoint pending; Oracle deferred. Next: Female Smith Machine
Squat preview, separate approval.

## Female Dumbbell Reverse Lunge — 2026-11-06

After merging #199, user approved `exec-fa5e2f97-34e0-4b28-a071-754be70858a5.png`,
native source `libfile_a30cc02391388191ba0ac48bf3853599`. LEFT standing START /
RIGHT lowered reverse lunge FINISH, two dumbbells hanging at sides. Bind only
`dumbbell-reverse-lunge`/Female. Exact 887-square RGB WebP92/method6 halves,
shared contain, no retouch/resampling/padding or independent phase transforms.
Preserve Male, guide, quadriceps/glutes Primary, hamstrings/adductors Secondary,
stable IDs and History. Retain natural head descent; no side-specific anatomy claim.

Coverage: 68 Male plus twenty-five Female pairs. User-selected-provisional:
broad phase difference, identity/outfit, two dumbbells and full-body fit reviewed;
exact grip/wrist, front/rear foot contacts, knee tracking, pelvis/torso alignment,
rigid registration and device/accessibility acceptance remain open. Original,
exact prompt and actual reference hashes retained. Cumulative source checkpoint
pending; Oracle deferred. Next: Female Bulgarian Split Squat preview, separate approval.

## Female Dumbbell Floor Glute Bridge — 2026-11-06

After merging #198, user approved final edited pair
`exec-2dfdd5a6-7477-4c6b-a8d6-2d0e772c8af6.png`: LEFT pelvis lowered START /
RIGHT pelvis raised FINISH, single dumbbell stabilized across hips. Bind only
`dumbbell-floor-glute-bridge`/Female. Exact 887-square RGB WebP92/method6 halves,
shared contain, no retouch/resampling/padding or independent phase transforms.
Preserve Male, floor-supported guide, glutes Primary/hamstrings Secondary, IDs
and History. Not bench-supported hip thrust.

Coverage: 68 Male plus twenty-four Female pairs. User-selected-provisional:
broad movement/identity/outfit continuity and framing reviewed; exact head/neck/
ponytail support, lumbar/pelvic alignment, dumbbell/grip contact, registration
and device/accessibility acceptance remain open. The targeted edit requested
floor-supported head/neutral neck; prompt intent is not certification of contact.
Both generation prompts, actual input hashes and original PNG hashes retained.
Cumulative source checkpoint pending; Oracle deferred. Next: Female Dumbbell
Reverse Lunge preview, separate approval.

## Female Bodyweight Step-up — 2026-11-06

User reattached and approved `0258ADA8-E4ED-4D35-ACCE-DCABFF935A6E.jpeg`,
native source `libfile_00abb08fb7cc8191959666110022d3d5`. LEFT one whole foot on
platform, trailing foot on floor START / RIGHT standing tall with both feet on
platform FINISH. Bind only `bodyweight-step-up`/Female. Exact 768-square RGB
WebP92/method6 halves, shared contain; no retouch/resampling/padding or independent
phase transforms. Preserve natural head rise, Male pair, unloaded each-lead-side
guide, quadriceps/glutes Primary, hamstrings Secondary, stable identity and History.

Coverage: 68 Male plus twenty-three Female pairs. User-selected-provisional:
broad setup, phases, identity/outfit and full-frame fit reviewed; exact foot
contacts, knee tracking, step height, registration, dynamic control and device/
accessibility acceptance remain open. Retain the supplied JPEG in Git; historical
generation PNG, prompt and exact inputs unavailable, not reconstructed. Cumulative
source checkpoint pending; Oracle deferred. Next: Female Dumbbell Floor Glute
Bridge preview, separate approval.

## Female Standing Cable Anti-rotation Press — 2026-11-05

User approved `exec-bcd5029d-64cb-4b86-88e2-7f8248143319.png`, native source
`libfile_3388ab0e079081918ca0085bd34c1eb0`. LEFT handle at sternum START / RIGHT
extended arms FINISH with raised load. Bind only
`standing-cable-anti-rotation-press`/Female. Exact 887-square RGB WebP92/method6
halves, shared contain, no retouch/resampling/padding or phase transforms.
Preserve Male, guide, abs Primary, no Secondary mapped, identity and History.
Repeat opposite orientation; no side-specific anatomical certification.

Coverage: 68 Male plus twenty-two Female pairs. User-selected-provisional: exact
grip/handle/cable contacts, torso/pelvis/stance, rigid registration, selector/plate
continuity and device/accessibility acceptance remain open. Raised load does not
certify plate counts. Exact source/prompt/input hashes retained; cumulative
checkpoint pending; Oracle deferred. Next: Female Bodyweight Step-up preview,
separate approval.

## Female Farmer’s Carry — 2026-11-05

User approved `exec-e3615fe7-64cf-4ab8-92ec-7499c3996a60.png`, native source
`libfile_fbe077bd8d7c8191a4051f25e69ae979`. LEFT standing START / RIGHT walking
phase FINISH with two dumbbells. Bind only `farmers-carry`/Female. Exact 887-square
RGB WebP92/method6 halves, shared contain, no retouch/resampling/padding or phase
transforms. Preserve Male, distance measurement, guide, forearms/traps Primary,
abs/glutes Secondary, identity and History. Not a shrug or lunge.

Coverage: 68 Male plus twenty-one Female pairs. User-selected-provisional: grip,
wrist/gait/foot contacts, dumbbell continuity, torso control and camera registration
remain unverified, as does device/accessibility acceptance. Stills cannot certify
walking distance or dynamic control. Exact source/prompt/input hashes retained;
cumulative checkpoint pending; Oracle deferred. Next: Female Standing Cable
Anti-rotation Press preview, separate approval.

## Female Dumbbell Shrug — 2026-11-05

User approved `exec-69de3f14-026b-45e3-bdd3-c313ef19ac88.png`, native source
`libfile_887a08161a0c8191a1ff9fd697d0acf3`. LEFT lowered shoulders START /
RIGHT elevated shoulders FINISH, extended arms with two dumbbells. Bind only
`dumbbell-shrug`/Female. Exact 887-square RGB WebP92/method6 halves; shared contain,
no retouch/resampling/padding or independent transforms. Preserve Male, guide,
traps Primary, forearms Secondary, identity and History. Not a curl or carry.

Coverage: 68 Male plus twenty Female pairs. User-selected-provisional: exact grip,
wrist/scapular/elbow/neck mechanics, dumbbell continuity, fixed foot/body registration
and device/accessibility acceptance remain open. Fine source panel-edge line retained.
Exact source/prompt/input hashes recorded; cumulative checkpoint pending, Oracle
deferred. Next: Female Farmer’s Carry preview, separate approval before binding.

## Female Back Extension — 2026-11-04

User approved edited original `exec-1073df8c-6b4c-4223-bb6a-8d7f5ee5bf11.png`:
RIGHT deeper hip-flexion START / LEFT aligned-body FINISH. Bind only
`back-extension`/Female. Exact 887-square RGB WebP92/method6 halves, shared contain,
no resampling/padding or independent transforms. Preserve Male, generic guide,
lower-back Primary, glutes/hamstrings Secondary, stable identity and History.

Nineteen Female pairs alongside 68 Male pairs. User-selected-provisional: exact
spinal/pelvic motion, support contacts, handle/frame registration and device/
accessibility acceptance remain open. Exact edit prompt/input/source hashes retained;
prior generation prompt unavailable. Reference native source is
`libfile_001e455068588191b7d8cc389f127776`. Cumulative checkpoint pending; Oracle
deferred. Next: Female Dumbbell Shrug preview, separate approval.

## Female Cable Crunch — 2026-11-04

User approved native source `libfile_435ebfecb8808191afafb38530d20ec8`,
`Женщина выполняет скручивания на верхнем блоке.png`. Bind only
`cable-crunch`/Female: LEFT upright START / RIGHT flexed-trunk FINISH;
selected load visibly rises. Exact 887-square RGB WebP92/method6 halves,
shared contain without retouch/resampling/padding or independent transforms.
Preserve Male, generic posture/attachment-unspecified guide, abs Primary,
no Secondary, stable identity and History. Standing rope setup remains an
illustration example, not a narrowing of the generic exercise.

User-selected-provisional: exact plate/selector continuity, hidden reeving,
rope/grip contacts, spinal/pelvic motion, rigid registration and device/
accessibility acceptance remain open. Exact original/hash retained; original
prompt and actual generation inputs could not be recovered in this resumed
session and are explicitly missing, not reconstructed. Cumulative checkpoint
pending; Oracle deferred. Coverage: 68 Male plus eighteen Female pairs.
Next: Female Back Extension preview, separate approval before registration.

## Female Hanging Knee Raise — 2026-11-04

User approved `exec-a33b95d1-a2ec-4f67-aa10-b638d77037f6.png`, native source
`libfile_1c71415d2e888191b768740af6414eda`. Bind only `hanging-knee-raise`/Female:
LEFT lowered legs START / RIGHT bent knees raised FINISH, extended arms and
overhead overhand grip. Exact 887-square RGB WebP92/method6 halves, shared contain,
no retouch/resampling or independent transforms. Preserve Male, guide, abs Primary,
forearms Secondary, stable identity and History. Keep straight-leg hanging and
supported captain chair variants separate. Hip-flexor taxonomy coverage remains
partial; no guessed masks or coefficients added.

Exact original/prompt/input hashes retained. User-selected-provisional: exact grip,
thumb/bar contacts, shoulder/elbow alignment, hip/knee range, pelvic curl, fixed
frame/body registration and device/accessibility acceptance remain open. Cumulative
checkpoint pending; Oracle deferred/unverified. Coverage: 68 Male plus seventeen
Female pairs. Next: Female Cable Crunch preview, separate approval.

## Female Hanging Straight Leg Raise — 2026-11-04

User approved `exec-976e14aa-6241-47ae-afc9-47b4c205fe0e.png`, native source
`libfile_5c65967c5b3c81918fc62022fefe3bdf`. Bind only
`hanging-straight-leg-raise`/Female: LEFT lowered straight legs START / RIGHT
near-horizontal straight legs FINISH, extended arms and overhead overhand grip.
Exact 887-square RGB WebP92/method6 halves, shared contain, no retouch/resampling
or independent transforms. Preserve Male, guide, abs Primary, forearms Secondary,
stable identity and History. Keep bent-knee hanging/captain chair variants separate.
Hip-flexor coverage remains partial in the taxonomy; no guessed mask/coefficient.

Exact original/prompt/input hashes retained. User-selected-provisional: exact
grip/thumb/bar contacts, shoulder/elbow alignment, knee extension, pelvic curl,
frame/body registration and device/accessibility acceptance remain open. Cumulative
checkpoint pending; Oracle deferred/unverified. Coverage: 68 Male plus sixteen
Female pairs. Next: Female Hanging Knee Raise preview, separate approval.

## Female Captain’s Chair Knee Raise — 2026-11-04

User approved `exec-9f2d88de-4664-45f9-8636-f823a669ec35.png`, native source
`libfile_838e30eed9a881919ca221b8b41a5020`. Bind only
`captains-chair-knee-raise`/Female: LEFT lowered legs START / RIGHT raised bent
knees FINISH, supported forearms/back and vertical handles, feet airborne.
Exact 887-square RGB WebP92/method6 halves, shared contain, no retouch/resampling
or independent transforms. Preserve Male, guide, abs Primary, no Secondary mapped,
stable identity and History. Keep hanging variants separate. Hip-flexor coverage
remains partial in the current taxonomy; no guessed mask or coefficient added.

Exact original/prompt/input hashes retained. User-selected-provisional: detailed
hand/forearm/back contacts, shoulder position, hip/knee range, pelvic curl, fixed
frame registration and device/accessibility acceptance remain open. Cumulative
checkpoint pending; Oracle deferred/unverified. Coverage: 68 Male plus fifteen
Female pairs. Next: Female Hanging Straight Leg Raise preview, separate approval.

## Female Plank — 2026-11-04

User approved `exec-9eb29b3c-6802-4817-b88e-6b261523b4f6.png`, native source
`libfile_94f526f1414081919f097dfb162fcac7`. Bind only `plank`/Female: LEFT side
START / RIGHT three-quarter FINISH view of one static forearm hold, not up/down
repetitions. Exact 887-square RGB WebP92/method6 halves, shared contain, no retouch,
resampling or independent transforms. Preserve Male, duration measurement, guide,
abs Primary, glutes Secondary, stable identity and History.

Exact original/prompt/input hashes retained. User-selected-provisional: detailed
forearm/hand/toe contacts, shoulder/elbow alignment, hip height, neutral spine,
body-scale/camera registration and device/accessibility acceptance remain open.
Two views do not certify hold duration or dynamic control. Cumulative checkpoint
pending; Oracle deferred/unverified. Coverage: 68 Male plus fourteen Female pairs.
Next: Female Captain’s Chair Knee Raise preview, separate approval before binding.

## Female Kettlebell Swing — 2026-11-04

User approved `exec-5c9b08c7-f768-40c1-929a-ae4bd8509ec8.png`, native source
`libfile_6712d4f8816c8191810528fa2023eb48`. Bind only `kettlebell-swing`/Female:
LEFT backswing START / RIGHT upright shoulder-height FINISH. One bell, two hands,
hip-hinge configuration. Exact 887-square RGB WebP92/method6 halves, shared contain,
no retouch/resampling or independent transforms. Preserve Male, guide, glutes/
hamstrings Primary, lower-back/forearms Secondary, stable identity and History.

Exact original/prompt/input hashes retained. User-selected-provisional: detailed
grip/wrist contacts, hip/knee range, neutral spine, foot/camera registration and
bell continuity remain unverified. Two stills do not certify dynamic hip drive.
Device/accessibility acceptance remains pending; cumulative checkpoint pending,
Oracle deferred/unverified. Coverage: 68 Male plus thirteen Female pairs.
Next: Female Plank preview, separate approval before registration; static hold,
not up/down repetitions.

## Female Machine Hip Adduction — 2026-11-04

User approved `exec-608cd848-0d8b-4388-9b36-b7ce7aaf3aa4.png`, native source
`libfile_b7de0051108c8191ab1719fbc185aea7`. Bind only `machine-hip-adduction`/Female:
LEFT apart START / RIGHT inward FINISH with raised selected load. Exact 887-square
RGB WebP92/method6 halves, shared contain, no retouch/resampling or independent
transforms. Preserve Male, guide, adductors Primary, no Secondary mapped, stable
identity and History. Do not substitute outward abduction.

Exact original/prompt/input hashes retained. User-selected-provisional: detailed
pad/contact, hip/knee range, linked arms/footrests, rigid registration and plate/
selector continuity remain unverified, as does device/accessibility acceptance.
Raised load is not plate-count certification. Cumulative checkpoint pending;
Oracle deferred/unverified. Coverage: 68 Male plus twelve Female pairs.
Next: Female Kettlebell Swing preview, separate approval before registration.

## Female Seated Calf Raise — 2026-11-04

User approved `exec-85f15a9b-3e52-4982-9827-24b92b406a5b.png`, native source
`libfile_5a5366b4d4dc819181e6c5b1a4c15018`. Bind only `seated-calf-raise`/Female:
LEFT lowered heels START / RIGHT raised heels FINISH with thigh-pad/load lever.
Exact 887-square RGB WebP92/method6 halves, shared contain, no retouch/resampling
or independent transforms. Preserve Male/standing variants, guide, calves Primary,
stable identity and History.

Exact original/prompt/input hashes retained. User-selected-provisional: detailed
contacts, ankle/knee range, lever/load mechanics, frame/foot registration and
physical-device/accessibility QA remain open. Cumulative checkpoint pending;
Oracle deferred/unverified. Coverage: 68 Male pairs plus eleven Female pairs.
Next: Female Machine Hip Adduction preview, separate approval before registration.

## Female Standing Calf Raise — 2026-11-04

User approved `exec-d2d7eb7c-3383-4bae-b875-f1dd850ca5c6.png`, native source
`libfile_c0c1121bc7c08191a0298427e621bc70`. Bind only `standing-calf-raise`/Female:
LEFT lowered heels START / RIGHT raised heels FINISH with raised selected load.
Exact 887-square RGB WebP92/method6 halves, shared contain, no retouch/resampling
or independent transforms. Preserve Male, guide, calves Primary, identity and
History. Keep seated calf raise separate.

Exact original/prompt/input hashes retained in Female manifests. Status remains
user-selected-provisional: forefoot/platform/shoulder/hand contacts, ankle/knee
range, mechanics, registration, plate/selector continuity and device/accessibility
acceptance remain unverified. Raised load does not certify total plate counts.
Cumulative checkpoint pending; Oracle deferred/unverified. Coverage: 68 Male pairs
plus ten Female pairs. Next: Female Seated Calf Raise preview.

## Female Cable Glute Kickback — 2026-11-04

User approved `exec-92068298-d2f4-4bed-881e-52c310afd065.png`, native source
`libfile_6c091e065df08191a6eca0847a93588a`. Bind only `cable-glute-kickback`/Female:
LEFT neutral START / RIGHT backward-extension FINISH with raised load. Exact
887-square RGB WebP92/method6 halves, shared contain, no retouch/resampling or
independent transforms. Preserve Male, guide, glutes Primary, hamstrings Secondary,
stable identity and History. Repeat sides; no anatomical-side certification.

Original, exact prompt and actual input hashes retained in Female manifests.
User-selected-provisional: cuff/contact/cable routing, joint angles, pelvis,
registration and plate/selector continuity remain unverified, as does device/
accessibility acceptance. Visible raised load does not certify total plate counts.
Cumulative checkpoint pending; Oracle deferred/unverified. Coverage: 68 Male pairs
plus nine Female pairs. Next: Female Standing Calf Raise preview.

## Female Barbell Hip Thrust selected pair — 2026-11-04

User approved `exec-c327a863-46d6-4d07-a648-00ae79527b55.png`, native source
`libfile_78c7540fecb88191b708203aef16bd69`. Bind only `barbell-hip-thrust`/Female:
LEFT lowered pelvis START / RIGHT raised pelvis FINISH, padded barbell and bench
support. Exact 887-square RGB WebP92/method6 halves, shared contain; no labels,
retouch, resampling, padding or independent phase transforms. Preserve Male files,
bench-supported guide, glutes Primary, hamstrings/quadriceps Secondary, stable
identity and History. Do not reuse for floor-supported bridge variants.

Exact prompt, actual Female Master/Male bench-phase references and original/export
hashes are recorded in the Female manifest/prompt file. User-selected-provisional:
detailed support/grip/pad contacts, neck/lumbar alignment, joint angles, bar/plate
consistency, bench/foot registration and device/accessibility QA remain open.
Cumulative checkpoint pending; Oracle deferred/unverified. Coverage: 68 Male
pairs plus eight Female pairs. Next: Female Cable Glute Kickback preview with
separate approval before registration.

## Female Barbell Romanian Deadlift selected pair — 2026-11-04

User approved `exec-127a799e-767b-47e0-a1f4-2027e5ae0bdc.png`, native source
`libfile_e5c496fa2c588191bba44f6188dba66e`. Bind only
`barbell-romanian-deadlift`/Female: LEFT lowered hip-hinge START / RIGHT upright
FINISH, matching existing Male endpoints. Exact 887-square RGB WebP92/method6
halves, shared contain; no labels, retouch, resampling, padding or independent
phase transforms. Preserve Male/dumbbell files, top-down guide, hamstrings/glutes
Primary, lower-back/forearms Secondary, stable identity and History.

Exact prompt, actual Female Master/Male movement references and original/export
hashes are recorded in the Female manifest/prompt file. User-selected-provisional:
detailed grip/contact, knee/hip/spine angles, depth, bar/plate consistency,
foot/camera registration and device/accessibility QA remain open. Cumulative
checkpoint pending; Oracle deferred/unverified. Coverage: 68 Male pairs plus
seven Female pairs. Next: Female Barbell Hip Thrust with bench support, with
separate approval before registration.

## Female Dumbbell Romanian Deadlift selected pair — 2026-11-04

User approved `exec-c191b8ef-5f5d-4292-ace1-4905256e1632.png`, native source
`libfile_616a916f40408191817e859da5c24e93`. Bind only
`dumbbell-romanian-deadlift`/Female: LEFT lowered hip-hinge START / RIGHT upright
FINISH, matching existing Male endpoints. Exact 887-square RGB WebP92/method6
halves, shared contain; no labels, retouch, resampling, padding or independent
phase transforms. Preserve Male files, top-down guide, hamstrings/glutes Primary,
lower-back/forearms Secondary, stable identity and History. Keep barbell separate.

Exact prompt, actual Female Master/Male movement inputs and original/export
hashes are recorded in the Female manifest/prompt file. Status remains
user-selected-provisional: detailed grip/dumbbell separation, knee/hip/spine
angles, depth, foot/camera registration and device/accessibility QA remain open.
Cumulative checkpoint pending, Oracle deferred/unverified. Coverage: 68 Male
pairs plus six Female pairs. Next: Female Barbell Romanian Deadlift preview,
with its own approval before registration.

## Female Seated Leg Curl selected pair — 2026-11-03

User approved `exec-6d170ace-fc9e-4deb-bc5f-c3b4967aa2de.png`, native source
`libfile_19cd12453e6c8191b6dfe540789cc8a5`. Integrate only `seated-leg-curl`/Female:
LEFT near-extended START / RIGHT flexed FINISH with selected load raised.
Exact 887-square RGB WebP92/method6 halves, shared contain; no labels, retouch,
resampling, padding or independent phase transforms. Preserve Male and prone-curl
files, seated guide, hamstrings Primary mapping, stable identity and History.

Exact prompt and actual Female Master/Male machine-phase input hashes, original
and exports are recorded in the Female manifest/prompt file. User-selected-
provisional: detailed contacts, thigh restraint, roller/pivot path, knee range,
rigid registration, plate/selector continuity and physical-device/accessibility QA
remain open. Cumulative checkpoint pending, Oracle deferred/unverified. Coverage:
68 Male pairs plus five Female pairs. Next: Female Dumbbell Romanian Deadlift,
with its own pair approval before registration.

## Female Lying Leg Curl selected pair — 2026-11-03

User approved `exec-2da36cbf-5b42-43c4-954c-422cb1f72504.png`, native source
`libfile_99d34828d8248191be94784f0fb4f0c6`. Integrate only `lying-leg-curl`/Female:
LEFT near-extended START / RIGHT flexed FINISH, selected load visibly raised.
Exact 887-square RGB WebP92/method6 halves with shared contain; no labels,
retouch, resampling, padding or independent phase transforms. Preserve Male files,
prone guide, hamstrings Primary mapping, stable identity and History. Do not reuse
for `seated-leg-curl`.

Exact prompt, actual Female Master and Male machine/phase input hashes, original
and export hashes are retained in the Female manifest/prompt file. Status remains
user-selected-provisional: far-leg detail is largely occluded; detailed contacts,
knee range, lever/pivot path, fixed registration, plate/selector continuity and
physical-device/accessibility QA remain open. Cumulative source checkpoint pending;
Oracle deferred/unverified. Coverage: 68 Male pairs plus four Female pairs.
Next: Female Seated Leg Curl preview, with separate approval before registration.

## Female Leg Extension selected pair — 2026-11-03

User approved `exec-058d92a7-edc4-4194-8295-503119b47c96.png`, native source
`libfile_3213e0159f388191ac87c9d2ba0b424d`. Integrate only `leg-extension`/Female:
LEFT bent-knee START / RIGHT near-extended-knee FINISH with selected load raised.
Exact 887-square RGB WebP92/method6 halves, shared contain; no labels, retouch,
resampling, padding or independent phase transforms. Preserve Male files, guide,
quadriceps Primary mapping, stable identity and History.

Actual Female Master plus existing Male machine/phase references and exact prompt
are recorded with source/export hashes in the Female manifest and prompt file.
User-selected-provisional: detailed contacts, pivot/roller path, knee range,
fixed-frame registration, plate/selector counts and device/accessibility QA remain
open. Prompted counts are not output certification. Original remains in its native
persistent source; cumulative checkpoint pending, Oracle deferred/unverified.
Coverage after integration: 68 Male pairs and three Female pairs. Next: Female
Lying Leg Curl, with its own pair approval before runtime registration.

## Female Leg Press selected pair — 2026-11-03

User approved `Жим ногами: старт и финиш.png`, native source
`libfile_cfd637d96434819195196a52391d1531`. Integrate only `leg-press`/Female:
LEFT extended START / RIGHT bent FINISH, matching existing Male phase semantics.
Exact 887-square RGB WebP92/method6 halves with shared contain; no labels,
resampling, padding, retouch or independent phase transforms. Preserve both Male
files, existing generic identity, guide, muscles and History. The inclined
plate-loaded illustration does not narrow the generic ID's meaning.

Status is user-selected-provisional: fixed-frame/rail registration visibly differs
between panels; exact contacts, knee extension/depth, machine mechanics and
physical-device/accessibility QA remain open. Source/export hashes are recorded
in `assets/exercises/leg-press/female/technique-manifest.json`. Exact historical
imagegen prompt and actual input references were not recovered; record them as
missing rather than reconstructing provenance. Original remains in its native
persistent source; cumulative checkpoint pending and Oracle deferred/unverified.
Runtime coverage: 68 Male pairs and two Female pairs. Next: Female Leg Extension.

## 2026-11-03 — Exercise illustration character

Approved by Ihor: choose Male/Female in one first-run welcome window and change it
through a Profile selector. One persisted preference drives all exercise artwork;
presentation must not create another exercise or alter history. The generated
Female dumbbell Goblet Squat pair is accepted for integration. After the technical
foundation, continue all remaining Female exercises and add each approved pair to
code immediately, as with Male production. Pending Female pairs use a localized
placeholder without opposite-model substitution. Implementation uses existing
onboarding/backup persistence and a shared React context; no data schema bump.

## Pull-up silver-rack replacement — 2026-11-03

User approved `exec-5225ada9-1b5a-41b6-8fef-084f5f8020e5.png` after merging #174.
Replace only Male `pull-up` phases: LEFT nearly straight-arm hang START / RIGHT
chin above bar FINISH. Preserve overhand bodyweight pull-up, crossed airborne
feet, straight bar, guide, muscles, stable ID and History. Exact 887-square RGB
WebP92/method6 halves, shared contain; no labels, resampling, padding or independent
transforms. Retain dark manifest/original prompts and selection history, exact new
prompt and actual four-input provenance with Male Master. User-selected-provisional:
bar/rack placement differs between panels; fixed registration, detailed grip,
biomechanics and device/accessibility QA remain open. Oracle deferred; cumulative
source checkpoint pending. Coverage remains 68 pairs / 136 frames. This closes the
identified dark structural palette queue after integration, not all visual QA.
Next: Female Master review, then 3–5 pilots before full Female production.

## Chest-supported Dumbbell Row silver-bench replacement — 2026-11-03

User approved `exec-051a0a30-f4ba-4bbb-99e7-a8d4f9c9cb2e.png` after merging #173.
Replace only Male `chest-supported-dumbbell-row` phases: LEFT arms hanging START /
RIGHT elbows back, dumbbells near lower ribs FINISH. Preserve bilateral neutral
grip, incline chest support, floor-planted feet, guide, muscles, stable ID and
History. Exact 887-square RGB WebP92/method6 halves, shared contain; no labels,
resampling, padding or independent transforms. Retain dark manifest and original
prompts, plus exact new prompt and actual four-input provenance with Male Master.
User-selected-provisional: far-hand contact, dumbbell/bench clearance, rigid
registration and device/accessibility QA remain open. Oracle deferred; cumulative
source checkpoint pending. Coverage remains 68 pairs / 136 frames. After this
replacement, the remaining dark structural follow-up is the pull-up rack.

## One-arm Dumbbell Row silver-bench replacement — 2026-11-03

User approved `exec-28d9d392-a3e0-44b9-b3c3-98390e4802b5.png` after merging #172.
Replace only existing Male `one-arm-dumbbell-row` phases: LEFT lowered dumbbell
START / RIGHT dumbbell-at-hip FINISH. Preserve selected near-arm movement, far-side
palm/knee bench support, planted near-side foot, guide, muscles, ID and History.
Prompt intended right working arm/left support; visible laterality is unverified
and may read oppositely. Do not mirror or claim anatomical side verification. Exact
887-square RGB WebP92/method6 halves, shared contain; no labels, resampling,
padding or independent transforms. Retain prior dark manifest/prompts and actual
four-input provenance including Male Master; pin chest-supported-row's historical
style input. User-selected-provisional: detailed hand/support contact, rigid
registration and device/accessibility QA remain open. Oracle deferred; cumulative
source checkpoint pending. Coverage remains 68 pairs / 136 frames. After this
replacement, dark structural follow-ups are chest-supported row and pull-up rack.

## Male palette audit follow-up — 2026-11-03

The 68-pair palette/integrity review found three remaining dark structural frames:
one-arm dumbbell row bench, chest-supported dumbbell row bench and pull-up rack.
Continue the approved silver-style work in that order before Female Master/pilots.
See `qa/2026-11-03-male-artwork-style-audit.md` and its pinned hash inventory.
This is triage, not final biomechanics or device acceptance; no new image is
approved merely by inclusion in the queue. Existing dark pads/plates/shrouds stay.

## Close-neutral Seated Row silver-frame replacement — 2026-11-03

User approved `exec-730a8d8a-3b7f-4c10-a8d0-f95d4377f57e.png` after merging #171.
Replace only Male `seated-cable-row-close-neutral-v-handle` phases: LEFT extended
START / RIGHT handle-to-abdomen FINISH. Exact 887-square RGB WebP92/method6 halves,
shared contain, no labels or independent transforms. Fine source edge/divider
pixels are retained. Preserve guide, muscles, stable ID, generic row placeholders,
History and shared V-handle thumbnail. Retain old manifest/prompts, actual five
input hashes including Male Master, and pin the one-arm-row historical style input.
User-selected-provisional: detailed far-hand contact, rigid registration and
physical-device/accessibility QA remain open. Opaque shroud conceals stack motion;
no mechanical count/continuity certification. Oracle deferred; source checkpoint
pending. Coverage remains 68 pairs / 136 frames. First five dark-frame replacements
are prepared; review the remaining Male set before Female Master production.

## Reverse-grip Pulldown silver-frame replacement — 2026-11-03

User approved `exec-cab5b068-bbf5-4e28-b881-d4203cada00e.png` after merging #170.
Replace only existing Male reverse-grip phase files: LEFT overhead START / RIGHT
bar-to-upper-chest FINISH, front three-quarter view. Exact 887-square RGB WebP92/
method6 halves, shared contain, no labels/resampling/independent transforms.
Preserve stable ID, guide, muscles, History and unrelated attachment thumbnails.
The pictured inner-section supinated grip is a visual example, not a new canonical
width/attachment qualifier. Retain dark-frame revision2 manifest, historical
occlusion-repair exports, prior prompts and actual five-input provenance including
Male Master. User-selected-provisional: detailed hand/wrist/grip, plate-count/
selector continuity, registration and device/accessibility QA remain open.
Review observed about 15 START plates versus 8 raised + 11 stationary FINISH
plates, a selector-row shift and disappearing white holes. Retain selected bytes
with this known limitation; prompted counts are not output certification. Oracle remains deferred;
cumulative source checkpoint pending. Coverage remains 68 pairs / 136 frames.
Next: close-neutral seated cable row with V-handle in silver equipment style.

## Wide-pronated Pulldown silver-frame replacement — 2026-11-03

User approved repaired `exec-9800178c-486d-49d5-afdd-8679e0b3421f.png` after
front-camera correction of the first silver candidate's behind-neck appearance.
LEFT raised-arm START / RIGHT bar-to-upper-chest FINISH, front three-quarter view.
Replace only existing Male wide-pronated phase files with exact 887-square RGB
WebP92/method6 halves; shared contain, no labels or independent transforms.
Preserve wide-bar thumbnail, guide, muscles, stable ID and History. Retain the
superseded dark manifest, both exact prompts and actual input/output hashes.
Actual Male Master supplied to both calls; equipment references remain separate.
User-selected-provisional: exact grip/contact, machine registration, plate-count/
selector continuity and device/accessibility QA remain open. Prompted plate counts
are not certified output counts. Review observed about 15 START plates versus
8 raised + 11 stationary FINISH plates and a selector-row difference; the selected
bytes are retained with this known visual limitation. Oracle deferred; cumulative source checkpoint
pending. Coverage remains 68 pairs / 136 frames. Next: reverse-grip pulldown.

## V-handle Pulldown silver-frame replacement — 2026-11-03

User approved `exec-b5aa94a7-091e-4d63-ae0c-30f4474b7858.png` after merging #168.
Replace only Male `lat-pulldown-close-neutral-v-handle` phase files: LEFT raised-arm
START / RIGHT handle-to-upper-chest FINISH, exact 887-square RGB WebP92/method6
halves, shared contain, no labels/resampling/padding/independent transforms.
Preserve attachment thumbnail, guide, muscles, identity and History. Actual inputs
were the old exact pair, Male Master, equipment style and approved silver ergonomic
sheet; the latter is a style reference, not an attachment substitution. Retain
verbatim prompt, hashes, superseded manifest and pinned historical references.
User-selected-provisional: detailed hand/handle geometry, rigid registration,
plate/selector continuity and device/accessibility QA remain open. Review observed
different selector-hole counts between phases; preserve selected bytes and record
this known visual discrepancy in the manifest. Oracle deferred;
no verified PC backup. Coverage remains 68 pairs / 136 frames across 70 records.
Next: wide-pronated pulldown silver-frame preview, then reverse grip and seated row.

## Ergonomic Pulldown silver-frame replacement — 2026-11-03

User approved the silver-frame preview, requested removal of START/FINISH labels,
then explicitly approved replacing the old pair. Select
`exec-6a64b539-ba4f-443b-b68a-20d0c0eb0d70.png`: LEFT START / RIGHT FINISH,
exact 887-square RGB WebP92/method6 crops with shared contain and no independent
transforms. Replace only existing Male ergonomic-handle phase files; preserve
attachment thumbnail, stable identity, guides, muscles, History and fallbacks.
Retain superseded dark-frame metadata, exact two-call prompts and actual hashes.
The first call used existing phase images and the equipment-style reference;
the second used that silver preview. The actual Male Master was not supplied.
Disclose that reference-rule deviation rather than inventing an input. Generative
label removal is not a lossless pixel-preserving edit. User-selected-provisional:
detailed hand/contact anatomy, rigid registration, plate/selector continuity and
physical-device/accessibility acceptance remain open. No verified Oracle/PC backup.
Coverage remains 68 pairs / 136 frames across 70 records; this replaces a pair.
Next: V-handle pulldown silver-frame preview, followed by wide/reverse pulldowns
and close-neutral seated row. Show future exercise sheets without baked-in labels.

## Dumbbell Floor Glute Bridge selected Male pair — 2026-11-03

User approved r1 `exec-1a741a4e-250d-4169-98df-17ff2dcc6991.png`.
LEFT lowered-pelvis START / RIGHT raised-pelvis FINISH, one dumbbell stabilized
across hips. Preserve the existing floor-supported guide, glutes Primary and
hamstrings Secondary, stable identity and History; no bench hip-thrust substitution.
Bind only `dumbbell-floor-glute-bridge` / Male via shared phase/anatomy viewers.
Exact 887-square RGB WebP92/method6 half-sheet crops, shared contain; no retouch,
resampling, padding or independent transforms. Retain original, exact prompt and
actual movement/Male Master hashes. User-selected-provisional: exact head/neck
contact, lumbar/pelvic alignment, foot registration, dumbbell/grip support and
device/accessibility QA remain open. No new source review or muscle-role change.
Oracle archive pending/unverified. Coverage after integration: 68 Male pairs /
136 frames across 70 catalog records. Generic `seated-cable-row` and `lat-pulldown`
remain unspecified placeholders; their specific illustrated variants stay separate.
Next: catalogue/visual QA review and cumulative source-archive checkpoint.

## Bodyweight Step-up selected Male pair — 2026-11-03

User selected reference pose 2 as START and pose 3 as FINISH (left-to-right)
and approved r1 `exec-e5a982bc-3fa5-4932-96a9-d6d7e3b31270.png`.
LEFT one whole foot on step/trailing foot on floor START; RIGHT tall standing
with both feet on platform FINISH. Preserve natural head rise, common scale
and platform framing; do not independently resize/translate phases to align heads.
Bind only `bodyweight-step-up` / Male via shared phase/anatomy viewers.
Preserve unloaded equipment, each-lead-side guide/perSide contract, stable ID
and History, quadriceps/glutes Primary and hamstrings Secondary. Exact 887-square
RGB WebP92/method6 half-sheet crops, shared contain; no retouch, resampling,
padding or independent transforms. Retain original, exact prompt and actual
movement/Male Master hashes. User-selected-provisional: exact platform height,
foot contact, knee alignment, camera registration and device/accessibility QA
remain open. No new source review or muscle-role change. Oracle archive remains
pending/unverified. Coverage after integration: 67 Male pairs / 134 frames across
70 catalog records. Next: Dumbbell Floor Glute Bridge.

## Standing Cable Anti-rotation Press selected Male pair — 2026-11-03

User approved r2 `exec-bb64b703-43a5-46b7-aafd-2b4b0b2e0f35.png` after
rejecting the strange hybrid frame in r1. Use the revised straight single
cable tower; LEFT handle-at-chest START / RIGHT arms-forward FINISH, steady
trunk and feet. The raised FINISH stack is visible; exact plate count/selected
group continuity, hidden routing and cable/body clearance are not certified.
Bind only `standing-cable-anti-rotation-press` / Male through shared phase and
anatomy viewers. Preserve the existing anti-rotation/both-sides guide, perSide
contract, abs Primary/no Secondary, stable identity and History; pair shows one
side. Exact 887-square RGB WebP92/method6 half-sheet crops, shared contain;
no retouch, resampling, padding or independent transforms. Retain both actual
prompts and input/output hashes, including rejected r1. User-selected-provisional:
detailed equipment/grip/biomechanics and device/accessibility QA remain open.
Oracle archive pending/unverified; no new source review or muscle-role change.
Coverage after integration: 66 Male pairs / 132 frames across 70 catalog records.
Next: unloaded Bodyweight Step-up.

## Farmer's Carry selected Male pair — 2026-11-02

User approved r3 `exec-094435fd-5939-482e-9ba7-7acff2e63a92.png`.
LEFT stationary carry-ready START / RIGHT walking-step FINISH; these are
instructional slots for continuous distance-based walking, not a repetition
or the end of a set. Earlier nearly repeated walking-step candidates superseded.
Bind only existing `farmers-carry` / Male through shared phase/anatomy viewers.
Preserve distance measurement, existing walking guide, stable ID and History,
forearms/traps Primary and abs/glutes Secondary. Exact 887-square RGB WebP92/
method6 half-sheet crops, shared contain; no retouch, resampling, padding or
independent transforms. Record actual three-generation input/output chain and
prompt provenance. User-selected-provisional: exact gait, grip anatomy and
physical-device/accessibility QA remain open. No new source review or muscle-role
change. Oracle upload pending/unverified. Next: Standing Cable Anti-rotation Press
(Pallof press). Coverage after integration: 65 Male pairs / 130 frames across
70 catalog records; Female fallbacks remain separate.

## Dumbbell Shrug selected Male pair — 2026-11-02

User approved r1 `exec-429be543-1509-4f10-b426-8834135b47c0.png` after requesting
an unmistakable FINISH so users understand that the shoulders perform the motion.
LEFT lowered shoulders START / RIGHT distinctly elevated shoulders FINISH.
Use pose contrast with long arms and stable trunk/head intent, not colored overlays;
this selection does not authorize exaggerated range in unrelated exercises.
Bind only existing `dumbbell-shrug` / Male through shared phase/anatomy viewers.
Preserve the existing shoulder-elevation guide, traps Primary, forearms Secondary,
stable ID and History. Exact 887-square RGB WebP92/method6 half-sheet crops,
shared contain; no retouch, resampling, padding or independent transforms.
Original, verbatim prompt and actual supplied movement/Male Master hashes retained.
User-selected-provisional: exact shoulder/scapular range, head/pelvis registration,
elbow/wrist/grip anatomy and physical-device/accessibility QA remain open.
No new source review or muscle-role change. Oracle upload remains pending/unverified.
Next exercise: two-dumbbell Farmer's Carry.

## Back Extension selected Male pair and reversed phases — 2026-11-02

User approved r1 `exec-6ccbda2b-067a-459f-b2fa-ad1a574e94d8.png` with the
explicit correction: "Поменяй местами старт и финиш, и утверждаю".
START is the upper straight-body position, cropped from the source RIGHT half;
FINISH is the lowered torso position, cropped from the source LEFT half.
Use exact 887-square RGB WebP92/method6 crops without retouch, resampling,
padding or independent transforms. Preserve the original and verbatim prompt;
record generated order separately from the subsequently selected export order.
The 45-degree bench with arms crossed is an illustration example, not a
narrowing of generic `back-extension` geometry. Preserve the existing guide,
lower-back Primary, glutes/hamstrings Secondary, stable ID and saved History.
Bind Male only through shared phase/anatomy viewers; other fallbacks remain.
Actual pose reference and Male Master hashes retained. User-selected-provisional:
detailed hip/pad/ankle contact, spinal/hip alignment, registration and device/
accessibility QA remain open. No new source review or muscle-role change.
Oracle upload remains pending/unverified. Next exercise: dumbbell shrug.

## Cable Crunch selected Male pair — 2026-11-02

User approved r1 `exec-88568fb4-2038-4f4d-bcc1-c29e832e66c6.png`.
Bind LEFT upright START / RIGHT trunk-flexed FINISH only to existing
`cable-crunch` / Male through shared phase and anatomy viewers.
Standing rope setup is an illustration example; preserve the generic posture and
attachment scope, existing ACE331 guide, abs Primary/no Secondary, stable ID
and History. No kneeling variant or data migration is introduced.
Use exact 887-square RGB WebP92/method6 crops, shared contain, without retouch,
resampling, padding or independent placement. Retain original, exact prompt,
actual supplied pose reference and Male Master hashes. Selected load visibly
rises on FINISH; exact plate counts, selector continuity and hidden reeving are
not certified. User-selected-provisional: detailed grips/rope clearance,
spinal/pelvic motion, rigid registration and device/accessibility QA remain open.
No new source review or muscle-role change. Oracle source upload remains pending;
no verified backup claim. Next exercise: back extension.

## Hanging Knee Raise selected Male pair — 2026-11-02

User approved r1 `exec-b477fa44-2256-4c17-b63e-37fa4040685c.png`.
Bind LEFT lowered START / RIGHT bent-knees-raised FINISH only to existing
`hanging-knee-raise` / Male through the shared phase and anatomy viewers.
Exact 887-square RGB WebP92/method6 halves, no retouch, resampling, padding
or phase-specific transforms. Preserve the existing bent-knee guide, abs Primary,
forearms Secondary, stable ID and saved History. Straight-leg and supported
Captain’s Chair variants retain independent images and identities.
Actual inputs: supplied movement poster, Male Master and selected straight-leg
pair as station/style reference. Record original, exact prompt and all hashes.
User-selected-provisional: detailed grip/contact, pelvic motion, exact frame
registration and physical-device/accessibility review remain open.
No new source review or muscle-role change. Oracle archive remains pending-upload;
no verified backup claim. Next exercise: cable crunch with a rope attachment.

## Hanging Straight Leg Raise — 2026-11-02

User approved r1 `exec-63750832-c16f-4f80-a513-a3a91d7018ff.png`.
Add stable `hanging-straight-leg-raise`: overhead bar, straight-leg raise to
approximately horizontal, bodyweight, abs Primary and forearms Secondary.
Hip flexors participate but lack a dedicated current taxonomy region; this map
is partial and does not quantify muscle recruitment. Do not rename or reinterpret
`hanging-knee-raise` or `captains-chair-knee-raise`, their guides or saved history.
Independently authored EN/RU/DE/FR guide follows PureGym's Hanging Leg Raises,
checked 2026-11-02: https://www.puregym.com/exercises/abs/hanging-leg-raises/.
LEFT lowered START / RIGHT raised FINISH; exact 887-square RGB WebP92/method6
crops, shared contain, no retouch/resampling/padding or phase transforms.
Male only through shared phase/anatomy viewers; no Female or attachment image.
Actual source, prompt and reference hashes recorded. User-selected-provisional:
exact hand contact, pelvic motion, registration and device/accessibility QA open.
Oracle source upload remains pending; no verified backup claim.

## Captain’s Chair Knee Raise — 2026-11-02

User approved r1 `exec-341c9532-d508-4da4-a00a-10f9c1cc3530.png`.
Add separate stable `captains-chair-knee-raise` identity: forearm/back support,
machine equipment, abs Primary; no Secondary mapped. Hip flexors also participate,
but current taxonomy has no dedicated hip-flexor region; no guessed mask added.
Do not reinterpret `hanging-knee-raise` history, overhead-bar guide or forearm role.
Independent authored guide and EN/RU/DE/FR labels/text; ACE Captain’s Chair
instructions (2001, p. 11) checked 2026-11-02:
https://www.acefitness.org/getfit/studies/bestworstabexercises.pdf
This source supports setup and controlled knee raise/lowering, not certification
of generated joint angles or an exercise ranking claim.
LEFT lowered START / RIGHT raised FINISH, exact 887-square RGB WebP92/method6
halves. Male only via shared viewers. Original, exact prompt and input hashes
retained. User-selected-provisional: exact contacts, pelvic curl, frame clearance,
registration and device/accessibility QA pending. Archive pending-upload.

## Plank selected Male static views — 2026-11-02

User approved r1 `exec-7e769c85-08bc-40fa-b999-1c0f561109af.png`.
LEFT side view / RIGHT three-quarter view show the SAME forearm plank hold.
Existing start/finish asset slots contain alternate views, not movement phases.
Exact 887-square RGB WebP92/method6 halves, no retouch or resampling.
Bind only `plank`/Male through shared phase/anatomy viewers. Preserve duration
measurement, stable identity/history, guide, abs Primary and glutes Secondary.
Female/attachment fallbacks remain. Actual source, prompt and references retained.
User-selected-provisional: exact support contacts, alignment, proportions and
device/accessibility QA pending. No new source review. Archive pending-upload.

## Kettlebell Swing selected Male pair — 2026-11-02

User approved r1 `exec-fdabb5b4-95fa-4594-a609-eeaf5d9ca2ce.png`.
LEFT backswing START / RIGHT shoulder-height FINISH. Exact 887-square
RGB WebP92/method6 halves without retouch, padding or resampling.
Bind only `kettlebell-swing`/Male through shared phase/anatomy viewers.
Preserve stable identity/history, existing guide, glutes/hamstrings Primary
and lower-back/forearms Secondary. Female and attachment fallbacks remain.
Original, exact prompt and actual references retained. User-selected-provisional:
exact grip, bell clearance, joint angles, registration and device/accessibility
QA pending. No new source review. Archive pending-upload.

## Machine Hip Adduction selected Male pair — 2026-11-02

User approved r1 `exec-737811b0-abe5-49b1-a7b8-3aefe50704f6.png`.
LEFT thighs-spread START / RIGHT thighs-together FINISH. Exact 887-square
RGB WebP92/method6 halves; no retouch, resampling, padding or phase transforms.
Bind only `machine-hip-adduction`/Male through shared phase/anatomy viewers.
Preserve guide, stable identity/history, adductors Primary and no Secondary.
Other variants, Female and attachment fallbacks remain. Original, exact prompt
and actual references retained. User-selected-provisional: exact medial pad/thigh,
grip contacts, hip/knee range, linkage/plate counts, rigid registration and
device/accessibility QA pending. Selected load visibly rises; this is not
mechanical certification. No new source review. Archive pending-upload;
no per-exercise ZIP or verified PC/Oracle backup claim.

## Seated Calf Raise selected Male pair — 2026-11-02

User approved r1 `exec-32a3c0e2-38ae-4863-a196-6437dc58c510.png`.
LEFT lowered-heels START / RIGHT raised-heels FINISH on plate-loaded machine.
Exact 887-square RGB WebP92/method6 halves; no retouch, resampling, padding
or phase transforms. Bind only `seated-calf-raise`/Male through shared viewers.
Preserve guide, stable identity/history, calves Primary and no Secondary.
Standing/other variants, Female and attachment fallbacks remain. Original,
exact prompt and actual references retained. User-selected-provisional: exact
forefoot/step, thigh/hand contacts, ankle/knee range, pivot/linkage, rigid
registration and device/accessibility QA pending. Lever and plate visibly rise;
this is not mechanical certification. No new source review. Archive pending-upload;
no per-exercise ZIP or verified PC/Oracle backup claim.

## Standing Calf Raise selected Male pair — 2026-11-02

User approved r1 `exec-3d8dba75-5da8-448f-b42d-d1d869a7d24c.png`.
LEFT lowered-heels START / RIGHT raised-heels FINISH. Exact 887-square
RGB WebP92/method6 halves; no retouch, resampling, padding or phase transforms.
Bind only `standing-calf-raise`/Male through shared phase/anatomy viewers.
Preserve guide, stable identity/history, calves Primary and no Secondary.
Other variants, Female and attachment fallbacks remain. Original, exact prompt
and actual references retained. User-selected-provisional: exact forefoot/step,
shoulder/hand contacts, ankle range, linkage/plate counts, rigid registration
and device/accessibility QA pending. Selected plates and shoulder carriage
visibly rise; this is not mechanical certification. No new source review.
Archive pending-upload; no per-exercise ZIP or verified PC/Oracle backup claim.

## Cable Glute Kickback selected Male pair — 2026-11-02

User approved r6 `exec-a698ceac-cf30-4646-9b86-af9622ae0938.png` after
requesting START cuff on left/foreground ankle. LEFT START / RIGHT FINISH.
Exact 887-square RGB WebP92/method6 halves; no retouch, resampling, padding
or phase transforms. Bind only `cable-glute-kickback`/Male via shared viewers.
Preserve guide, stable identity/history, glutes Primary and hamstrings Secondary.
Other variants, Female and attachment fallbacks remain. New-reference lineage
r4–r6 and exact prompts retained; earlier rejected setup is not selected.
Keep user-selected-provisional: exact same-leg/laterality continuity after cuff
relocation, hip/knee angles, cable/ankle contacts, plate counts, machine registration
and device/accessibility QA remain unverified. Selected plates visibly rise;
this is not mechanical certification. No new source review. Archive pending-upload;
no per-exercise ZIP or verified PC/Oracle backup claim.

## Barbell Hip Thrust selected Male pair — 2026-11-02

User approved r2 `exec-d87e64f6-007a-40b3-a5c5-0e2a6134c9f9.png` after
requesting a straighter FINISH. LEFT lowered START / RIGHT raised FINISH.
Exact 887-square RGB WebP92/method6 halves; no retouch, resampling, padding
or phase transforms. Bind only `barbell-hip-thrust`/Male through shared
phase/anatomy viewers. Preserve guide, stable identity/history, glutes Primary
and hamstrings/quadriceps Secondary. Other variants, Female and attachment
fallbacks remain. Original r1/r2, exact prompts and actual input lineage retained.
Keep user-selected-provisional: exact shoulder/bench contact, hip/knee angles,
grip/bar clearance, rigid registration and device/accessibility QA pending.
No new source review. Archive pending-upload; no per-exercise ZIP or verified
PC/Oracle backup claim.

## Dumbbell Romanian Deadlift selected Male pair — 2026-11-02

User approved r5 `exec-4a206252-4dc8-4c52-a471-9cb65c275cec.png`,
confirmed with attached JPEG. LEFT lowered START / RIGHT upright FINISH.
Exact 887-square RGB WebP92/method6 halves; no retouch, resampling, padding
or phase transforms. Bind only `dumbbell-romanian-deadlift`/Male through
shared phase/anatomy viewers. Preserve existing top-down guide, identity/history,
hamstrings/glutes Primary and lower-back/forearms Secondary. Barbell/conventional
variants remain separate. Female/attachment fallbacks remain. Prompt lineage r2–r5
and actual input hashes retained. Status user-selected-provisional: fine grip,
angles, perspective/proportions and device/accessibility QA pending. No new source
review. Source archive pending-upload; no per-exercise ZIP or verified PC/Oracle
backup claim.

## Barbell Romanian Deadlift selected Male pair — 2026-11-02

User approved r2 `exec-ec379290-d25f-42a9-80ce-5ce9be06a5fe.png` and
explicitly corrected the labels: RIGHT lowered hip-hinge START / LEFT upright
FINISH. Export exact 887-square halves as RGB WebP92/method6, without retouch,
resampling, padding or phase-specific transforms. Bind only
`barbell-romanian-deadlift`/Male through shared phase/anatomy viewers.
The endpoint display order does not change the existing top-down technique guide.
Preserve stable identity/history, hamstrings/glutes Primary and lower-back/
forearms Secondary. Conventional deadlift and dumbbell variants stay separate;
Female, attachment and unsupported-variant fallbacks remain. Actual movement
reference and Male Master, original and exact prompt retained; provenance records
the user's phase-order override of the generation prompt. No per-exercise ZIP;
archive pending-upload and PC/Oracle backup unverified. Keep
user-selected-provisional: exact grip contacts, hinge/knee angles, bar clearance,
proportion matching and device/accessibility QA are not independently certified.
No new guide/source review.

## Seated Leg Curl selected Male pair — 2026-11-02

User approved r1 `exec-a247562e-6850-448a-b37d-976331ca8c61.png`.
Use exact 887-square LEFT near-extended START / RIGHT flexed FINISH halves,
RGB WebP92/method6, without retouch, resampling, padding or phase-specific
transforms. Bind only `seated-leg-curl`/Male through shared phase/anatomy viewers.
Thigh restraint remains above the thighs; selected top weight group rises in
FINISH. Preserve stable identity/history, existing seated knee-flexion guide,
hamstrings Primary and calves Secondary. Female, attachment and unsupported
variant fallbacks remain. Actual user pose/machine example and Male Master,
original and exact prompt retained for visual-block checkpoint. No per-exercise
ZIP; archive pending-upload and PC/Oracle backup unverified. Keep
user-selected-provisional: exact pivot/lever mechanics, roller/ankle and grip
contacts, knee range, plate/pin counts, rigid machine registration and device/
accessibility QA are not independently certified. No new guide/source review.

## Lying Leg Curl selected Male pair — 2026-11-02

User approved r1 `exec-a692121d-5692-4a9e-bbf0-6aa9d79db052.png`.
Use exact 887-square LEFT lowered/near-extended START / RIGHT flexed FINISH
halves, RGB WebP92/method6, without retouch, resampling, padding or phase-specific
transforms. Bind only `lying-leg-curl`/Male through shared phase/anatomy viewers.
Selected top weight group rises in FINISH. Preserve stable identity/history,
existing prone knee-flexion guide, hamstrings Primary and calves Secondary.
Female, attachment and unsupported-variant fallbacks remain. Actual user
pose/machine example and Male Master, original and exact prompt retained for
visual-block checkpoint. No per-exercise ZIP; archive pending-upload and
PC/Oracle backup unverified. Keep user-selected-provisional: exact pivot/lever
mechanics, roller/ankle and grip contacts, hip/neck posture, knee range,
plate/pin counts, rigid machine registration and device/accessibility QA
are not independently certified. No new guide/source review claimed.

## Leg Extension selected Male pair — 2026-11-02

User approved r1 `exec-9fe7942e-82b7-4714-bbcb-e2e7107d909b.png`.
Use exact 887-square LEFT bent-knee START / RIGHT extended-knee FINISH halves,
RGB WebP92/method6, without retouch, resampling, padding or phase-specific
transforms. Bind only `leg-extension`/Male through shared phase/anatomy viewers.
Selected top load group rises in FINISH. Preserve stable identity/history,
existing seated knee-extension guide, quadriceps Primary and no Secondary.
Female, attachment and unsupported-variant fallbacks remain. Actual user
pose/machine example and Male Master, original and exact prompt retained for
visual-block checkpoint. No per-exercise ZIP; archive pending-upload and
PC/Oracle backup unverified. Keep user-selected-provisional: exact pivot/lever
mechanics, roller/shin and grip contacts, knee range, plate/pin counts, rigid
machine registration and device/accessibility QA are not independently
certified. No new guide/source review claimed.

## Bulgarian Split Squat selected Male pair — 2026-11-01

User approved r1 `exec-0164cd81-4e39-4079-b621-c3bce9dc17ff.png`.
Use exact 887-square LEFT upper START / RIGHT lowered FINISH halves,
RGB WebP92/method6, without retouch, resampling, padding or phase-specific
transforms. Bind only `bulgarian-split-squat`/Male through shared phase and
anatomy viewers. Preserve stable identity/history, existing guide,
quadriceps/glutes Primary and hamstrings/adductors Secondary. Female,
attachment and unsupported-variant fallbacks remain. Actual user pose example
and Male Master, original and exact prompt retained for the visual-block
checkpoint. No per-exercise ZIP; archive pending-upload and PC/Oracle backup
unverified. Keep user-selected-provisional: fine grip/finger and rear-foot
contacts, stance/knee/depth geometry, exact bench registration and device/
accessibility QA are not independently certified. No new guide/source review.

## Dumbbell Reverse Lunge selected Male pair — 2026-11-01

User reselected original r1 `exec-2899adcb-cda5-483c-84b2-49837e87d32c.png`
after discussing proportions. LEFT standing START / RIGHT lowered FINISH, exact
887-square RGB WebP92/method6 crops. No retouch, resampling, padding or phase-specific
transforms. Bind only `dumbbell-reverse-lunge`/Male through shared viewers; preserve
stable identity, guide, quadriceps/glutes Primary and hamstrings/adductors Secondary.
Female, attachment and unsupported-variant fallbacks remain. Status is
user-selected-provisional: fine grip/rear-toe contacts, knee/depth geometry,
proportions/registration and device/accessibility QA not independently certified.
No exact Male Master proportion-match claim. Original and actual input files retained;
exact original prompt unavailable in restored workspace, explicitly marked missing.
No new guide/source review or per-exercise ZIP. Archive pending-upload; PC/Oracle
backup unverified.

## Dumbbell Goblet Squat selected Male pair — 2026-10-31

User approved exec-638a92dc-7f30-476e-95b6-4faacd4ceb75.png. Exact887-square
LEFT standing START / RIGHT lower FINISH, RGB WebP92/method6, no retouch or
resampling. Bind only goblet-squat/Male; preserve kettlebell choice and guide,
IDs/history, shared viewers/map/statistics. Fine head/palm contacts, stance,
depth, center-divider edge and device/accessibility remain provisional.
Original/exact prompt/actual inputs retained; no ZIP, archive pending-upload.
This supersedes earlier pending-selection/placeholder status for this source.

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

## Smith Machine Squat selected Male pair — 2026-10-31

User approved r1 `exec-28cae04d-aa85-4431-abb9-43c912f4e049.png`.
Exact 887-square LEFT standing START / RIGHT lower FINISH crops, RGB WebP92/method6.
Vertical-guide Smith example does not narrow generic smith-machine-squat identity.
Bind only `smith-machine-squat`/Male; preserve stable IDs and generic smith-machine-squat identity, existing
guide, quadriceps/glutes Primary and hamstrings/adductors Secondary,
shared viewers and other/Female/attachment fallbacks. No retouch/resampling/
padding/phase-specific transforms. Actual user pose sheet and Male Master,
original/exact prompt retained for final checkpoint; no per-exercise ZIP.
Status user-selected-provisional: precise hand/bar/shoulder contacts, squat depth,
rigid frame/guide/carriage geometry and registration and device/accessibility not
independently certified. Existing guide unchanged; no new live source review.
PC/Oracle backup unverified.

## Leg Press selected Male pair — 2026-10-31

User approved r1 `exec-9a36f9a9-2167-4c81-940f-ed39f5cd891b.png`.
Exact 887-square LEFT extended START / RIGHT bent FINISH crops, RGB WebP92/method6.
45-degree plate-loaded example does not narrow generic leg-press identity.
Bind only `leg-press`/Male; preserve stable IDs and generic leg-press identity, existing
guide, quadriceps/glutes Primary and hamstrings/adductors Secondary,
shared viewers and other/Female/attachment fallbacks. No retouch/resampling/
padding/phase-specific transforms. Actual user pose sheet and Male Master,
original/exact prompt retained for final checkpoint; no per-exercise ZIP.
Status user-selected-provisional: precise foot/handle/padding contacts, knee extension/depth,
rigid frame/rail/sled geometry/registration and device/accessibility not
independently certified. Fixed-frame/rail positioning visibly differs across phases.
Existing guide unchanged; no new live source review.
PC/Oracle backup unverified.

## Barbell Front Squat selected Male pair — 2026-10-31

User approved r1 `exec-8b8a0698-fede-4d7e-becc-1b510c55aa6f.png`.
Exact 887-square LEFT standing START / RIGHT lower FINISH crops, RGB WebP92/method6.
Cross-arm rack example does not narrow generic front-rack identity.
Bind only `barbell-front-squat`/Male; preserve stable IDs and generic front-rack identity, existing
guide, quadriceps/glutes Primary and abs/upper-back Secondary,
shared viewers and other/Female/attachment fallbacks. No retouch/resampling/
padding/phase-specific transforms. Actual user pose sheet and Male Master,
original/exact prompt retained for final checkpoint; no per-exercise ZIP.
Status user-selected-provisional: precise bar/hand/shoulder contacts, elbow height/neck
angles, stance/bar geometry/registration, depth and device/accessibility not
independently certified. Existing guide unchanged; no new live source review.
PC/Oracle backup unverified.

## Barbell Back Squat selected Male pair — 2026-10-31

User approved r1 `exec-8555e880-10c1-4897-a77f-d140d5c0a5e3.png`.
Exact887-square LEFT standing START / RIGHT lower FINISH crops, RGB WebP92/method6.
Bind only `barbell-back-squat`/Male; preserve stable IDs/legacy alias, existing
guide, quadriceps/glutes Primary and hamstrings/adductors/lower-back Secondary,
shared viewers and other/Female/attachment fallbacks. No retouch/resampling/
padding/phase-specific transforms. Actual user pose sheet and Male Master,
original/exact prompt retained for final checkpoint; no per-exercise ZIP.
Status user-selected-provisional: precise bar/hand/shoulder contacts, wrist/neck
angles, stance/bar geometry/registration, depth and device/accessibility not
independently certified. Existing guide unchanged; no new live source review.
PC/Oracle backup unverified.

## Push-Up selected Male pair — 2026-10-31

User approved r1 `exec-16a5e257-fa76-4204-ac62-dc610485a205.png`.
Exact887-square LEFT lower START / RIGHT upper FINISH crops, RGB WebP92/method6.
This pair illustrates the upward press, not full-cycle setup order. Preserve
existing guide, stable `push-up` identity, chest Primary and triceps/front-delts/
abs Secondary, shared viewers and all other/Female/attachment fallbacks.
No retouch/resampling/padding/phase-specific transforms. Actual two pose inputs
and Male Master retained with original/exact prompt for final checkpoint; no ZIP.
Status user-selected-provisional: precise hand/finger contacts, toe support,
elbow angles, plank alignment/registration and device/accessibility not certified.
No new live source review claimed. PC/Oracle backup unverified.

## Pec Deck Fly selected Male pair — 2026-10-31

User approved r1 `exec-71005bce-5bdb-4c9b-9a5d-24c77c88e307.png`.
Exact887-square LEFT open START / RIGHT closed FINISH, RGB WebP92/method6;
no retouch/resampling/padding/phase-specific transforms. Bind only existing
`pec-deck-fly`/Male. Preserve chest Primary/front-delts Secondary, shared
phase/anatomy viewers, generic handle/forearm-pad guide, IDs/History/data and
other/Female/attachment fallbacks. Vertical-handle machine is an example,
not a narrowing of the saved identity. Retain original/exact prompt/actual
inputs for final checkpoint; no ZIP. Keep user-selected-provisional: precise
plate counts/hidden linkage, rigid lever dimensions, hand/wrist contacts,
elbow-angle fidelity and device/accessibility not certified. PC/Oracle unverified.

## Cable Chest Fly selected Male pair — 2026-10-31

User approved latest side-view r5 `exec-191fd8b7-40a3-4097-bfc5-6f1db0a51cb7.png`.
Exact887-square LEFT bent-elbow START / RIGHT hands-together FINISH halves,
RGB WebP92/method6; no retouch/resampling/padding/phase-specific transforms.
Bind only `cable-chest-fly`/Male, retaining chest Primary and front-delts
Secondary(no triceps), shared phase/anatomy viewers, stable IDs/History/data
and other/Female/attachment fallbacks. High-to-low camera/pose is an example,
not a narrowing of generic pulley-angle-varies identity or existing guide.
User corrections: visible elbow bend at START and side-three-quarter view.
Retain5originals/exact prompts/actual input lineage for final checkpoint,
no per-exercise ZIP. Keep user-selected-provisional: exact plate counts/hidden
mechanism, far-stack occlusion, constant elbow-angle fidelity across phases,
detailed hand/cable contacts, frame registration and device/accessibility
not certified. PC/Oracle backup unverified.

## Machine Chest Press selected Male pair — 2026-10-31

User approved r1 `exec-02ab8a98-b93d-4f96-9d3c-3ca1f33591e1.png`.
Use exact887-square LEFT bent START / RIGHT extended FINISH halves,
RGB WebP92/method6; no retouch/resampling/padding/phase-specific transforms.
Bind existing `machine-chest-press`/Male, retain chest Primary and
triceps/front-delts Secondary, shared viewers/map, stable IDs/History/data
and unrelated/Female/attachment fallbacks. Overhead-pivot plate-loaded machine
is an illustration example, not a narrowing of generic machine identity.
Both moving plates rise with the pressing levers. Guide revision2 replaces
stack-only return cue with equipment-neutral controlled return in EN/RU/DE/FR;
ACE188 source/scope unchanged. Actual user pose sheet and Male Master informed
generation; retain original/exact prompt/actual inputs for final checkpoint,
no per-exercise ZIP. Keep user-selected-provisional: exact rigid lever/pivot
geometry, grip contacts, tight FINISH upper margin and device/accessibility
not certified. PC/Oracle backup unverified.

## Flat Dumbbell Bench Press selected Male pair — 2026-10-31

User approved r1 `exec-4be5134f-8839-4977-955e-6ab36d4b2f5a.png`.
Use exact887-square LEFT lower START / RIGHT extended FINISH halves,
RGB WebP92/method6; no retouch/resampling/padding/phase-specific transforms.
Bind only existing `dumbbell-bench-press`/Male. Retain chest Primary,
triceps/front-delts Secondary, existing ACE19 guide, shared viewers/map,
stable IDs/History/data and unrelated/Female/attachment fallbacks.
Actual user pose sheet and Male Master informed generation. Retain original,
exact prompt and inputs locally for final checkpoint, no per-exercise ZIP.
Keep user-selected-provisional: precise wrist/grip contacts, far-foot
occlusion, exact bench/body registration and device/accessibility not certified.
No new live primary-source recheck claimed; ACE19 guide unchanged.
PC/Oracle backup unverified.

## Incline Dumbbell Press selected Male pair — 2026-10-31

User approved r1 `exec-fe91dc7e-1678-4623-b7b5-3060cb76feb6.png`.
Use exact 887-square LEFT lower START / RIGHT extended FINISH halves,
RGB WebP92/method6; no retouch/resampling/padding/phase-specific transforms.
Bind only existing `incline-dumbbell-press`/Male. Keep chest Primary and
front-delts/triceps Secondary, existing ACE25 guide, shared viewers/map,
stable IDs/History/data and unrelated/Female/attachment fallbacks. The pictured
approximately45-degree incline does not redefine the angle-unspecified ID.
User highlighted upper chest, anterior deltoid and triceps: upper chest means
pectoralis-major clavicular region, not an isolated muscle. Existing parent
map remains; no unreviewed regional mask, isolation claim or load fraction.
Actual user pose sheet and Male Master informed generation. Retain original,
exact prompt and inputs locally for final checkpoint, no per-exercise ZIP.
Keep user-selected-provisional: detailed wrist/finger contacts, registration,
bench geometry, tight top margin and device/accessibility not certified.
PC/Oracle backup unverified. ACE25 rechecked; dumbbell-specific regional context
is indexed abstract https://pubmed.ncbi.nlm.nih.gov/26464884/ (phase-dependent).

## Barbell Bench Press selected Male pair — 2026-10-31

User approved r1 `exec-3e3e0607-f1cc-4b41-a513-5538d9a619f4.png`.
Use exact 887-square LEFT lower START / RIGHT extended FINISH halves,
RGB WebP92/method6; no retouch/resampling/padding/phase-specific transforms.
Bind only existing `barbell-bench-press`/Male, retaining shared viewers/map:
chest Primary, triceps/front-delts Secondary. Existing ACE5 guide, stable IDs,
History/data and unrelated/Female/attachment fallbacks remain unchanged.
Actual user pose sheet and Male Master are generation inputs. Original, exact
prompt and actual references retained locally for end-of-block checkpoint.
No per-exercise ZIP per user request. Keep user-selected-provisional: precise
lower-bar chest location, wrist/finger contacts, rack registration/safety setup
and device/accessibility acceptance are not certified. PC/Oracle unverified.

## Source checkpoint timing — 2026-10-31

User approved skipping ZIP creation after each exercise to conserve limits.
Retain originals, exact prompts and input provenance continuously; prepare the
cumulative archive at the end or on request. Oracle remains deferred.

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

## User-reference illustration workflow — approved 2026-10-31

Name the next exact exercise/configuration first. The user supplies START and
FINISH reference images; adapt them into one consistent CRESUM pair with the
actual Male Master, then obtain pair selection before integration. Keep equal
scale/full-frame fit and independently check exact-variant mechanics/materials.
A reference image does not redefine catalog identity or certify biomechanics.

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

### Rear-shoulder reuse and binding — 2026-10-30

User confirmed these masks already existed and approved revised screenshot settings: left inset3.5/inward0/Y0; right inset3/inward-1.5/Y0 (source X+1.5). Reuse, do not retrace. Bind as disclosed schematic rear-shoulder region; exact head boundary remains provisional.

## 2026-10-29 — Upper-back projection r3 selected

User approved screenshot244AF30D: inset0/0, inward0/0, Y0/-1.5 source px.
Preserve exact r3 paths and independent masks;70% is preview-only. Integrate
as a schematic upper-back projection beneath trapezius, with EN/RU/DE/FR
explanation. Rendering gives Primary precedence over Secondary, ties to the
projection, without double tint or changes to group counts/accepted contours.
Source/previous94 regions and36 unresolved identities remain unchanged. Rear
Delts/Adductors and physical-device acceptance stay open.

## 2026-10-29 — Compact per-exercise muscle card, option3 approved

User selected option3 of the three-screen comparison: compact anatomical
front/back summary under movement controls, exact Primary/Secondary labels,
and More details for a larger map. Reuse current roles and accepted SVG masks,
keep all unmapped groups in text with a coverage explanation; no percentages
or calculated physiological load. Sync owning PRODUCT/DESIGN_SYSTEM/ROADMAP
and implement offline in EN/RU/DE/FR. Device acceptance stays open.

## 2026-10-29 — Dumbbell curl pair and supplementary-source approach accepted

The user approved the clear bilateral START/FINISH pair based on actual Male
Master and the supplied alternating-curl example. Integrate exact887-square
source halves for existing Male dumbbell-biceps-curl only, with shared contain,
full provenance and provisional independent biomechanics/device scope; preserve
generic identity, guides, muscles, data, attachments and Female fallbacks.

Gymbot is accepted as supplementary discovery, with independently authored
CRESUM content and exact-variant technical verification against authoritative
sources. Only the category landing page was inspected; no blanket reliability,
reuse rights, bulk import or guide replacement is asserted. Owning source rules
are recorded in EXERCISE_LIBRARY.md.

## 2026-10-29 — Band Pull-Apart Male pair selected

The user approved the single-generation START/FINISH pair based on the supplied
pose example and original Male Master. Integrate exact 887-square source halves
for existing Male resistance-band-pull-apart only; retain shared square contain,
complete provenance and provisional independent biomechanics/device scope.
Preserve generic identity, instructions, muscles, data, attachments and Female
fallbacks. Source-archive preparation does not certify PC/Oracle backup.

## 2026-10-29 — Reverse Pec Deck template pair and raised FINISH load selected

The user chose the supplied rear-fly template, approved the pair subject to
visible FINISH load movement and explicitly accepted repaired r6. Integrate exact
887-square source halves for existing Male reverse-pec-deck only; preserve
identity, instructions, muscles, data, attachments and Female fallbacks. Keep
all six prompt/source records, selected WebP hashes and provisional independent
mechanics/device acceptance. Source archiving does not certify PC/Oracle backup.

## 2026-10-29 — Selected Cable Lateral Raise pair

Integrate the user-approved Male pair r2 after targeted manufacturer-marking
removal. Preserve exact half-sheet crops, common scale and shared square contain.
The pictured waist-height setup, working side, station and handle do not narrow
the generic exercise ID or change guides, muscles, History or attachment contracts.
EXERCISE_ASSETS.md owns export details, full original/repair prompt lineage and
provisional mechanics/device/archive review scope.

## 2026-10-29 — Selected Dumbbell Lateral Raise pair

Integrate the user-approved single-generation Male lateral-raise pair as exact
separate half-sheet crops, retaining the common scale and dense square framing.
Preserve the standing exercise, stable/legacy identity, guide, qualitative muscles,
History and attachment contracts. EXERCISE_ASSETS.md owns export, complete actual
reference/prompt provenance and provisional device/biomechanics/archive scope.

## 2026-10-28 — Selected Machine Shoulder Press pair

Integrate the user-approved single-generation Male shoulder-machine pair as
exact separate half-sheet crops, preserving dense framing and shared scale.
Retain actual Master/style and official HS-SP photo/prompt provenance. The
machine and grip are visual production choices, not new canonical restrictions;
guide, muscles, History and attachments remain unchanged. EXERCISE_ASSETS.md
owns crop details and provisional linkage/device/archive review scope.

## 2026-10-28 — Dense framing and selected barbell overhead press pair

The user requested fuller use of the frame while preserving image quality and
pair harmony. DESIGN_SYSTEM.md owns the shared-scale motion-envelope rule:
large readable subjects, modest margins, no independently reduced START or
artificial upscaling. Integrate the selected single-generation barbell press pair
as separate exact source crops with common 32px padding and full provenance.
Preserve existing exercise semantics and provisional mechanics/device scope.
EXERCISE_ASSETS.md owns crop/export details and pending archive status.

## 2026-10-28 — Shoulder press pair and single-generation workflow

Integrate user-selected seated shoulder-press START r2 / FINISH r1 through
existing Male-only resolver and shared square contain, preserving generic
standing/seated identity, guide, muscles and History. Keep exact sources and
full Master/style/prompt lineage with provisional biomechanics/device scope.
For subsequent exercises, generate START and FINISH together in one request,
without preliminary duplicate START; keep separate runtime phase files and
record crop bounds if splitting a source sheet. EXERCISE_ASSETS.md owns details.

## 2026-10-28 — Conventional Barbell Deadlift pair selected

The user accepted START r2 and FINISH r1 separately. Integrate exact generated
sources through the existing Male-only artwork resolver, retaining complete
Master/style and generation lineage. Use shared square contain presentation
with a small whole-image FINISH vertical alignment; keep image proportions and
selected pixels. Preserve canonical and legacy identity, guide, muscles, History
and attachments. EXERCISE_ASSETS.md owns selected sources and provisional
mechanics/device scope; source backup remains pending for the full PC checkpoint.

## 2026-10-28 — User-selected Cable Straight-Arm Pulldown illustration pair

Accept the new diagram-based Male START and final FINISH as selected visual
artwork, without further retouch. Integrate exact generated PNG exports through
the existing shared artwork resolver and default square contain presentation.
Keep IDs, guide, muscles, saved data and attachment contracts unchanged. Preserve
actual Master/style and full generation provenance. Keep provisional mechanics
scope explicit: FINISH connector centering/occlusion and independent device QA
remain unresolved despite visual selection. Source backup stays pending until
the next full PC archive checkpoint; no Oracle upload is asserted.

## 2026-10-28 — Plate-loaded Machine High Row pair selected

The user's lever/disc reference replaced the earlier MTS production example.
START was selected through the supplied JPEG ("Вот эта"); the FIRST FINISH was
explicitly selected through its supplied JPEG ("Первая утверждаю"). Integrate
those exact selected sources and their separate PNG generation provenance for
existing `machine-high-row` / Male, using light equipment style v1 and shared
square contain rendering. Retain generic catalog/guide/muscle/History semantics.
The later FINISH r2 is unselected. Local upper hardware variation and independent
mechanics/device acceptance stay open; selection is `user-selected-provisional`.
EXERCISE_ASSETS.md owns the selection and source-retention scope.

## 2026-10-28 — Selected gravitron establishes equipment visual style v1

After merging PR #105, the user asked to fix the last gravitron image's equipment
design as a more pleasant direction for CRESUM. Freeze an exact independent
copy of image 4 FINISH as `cresum-equipment-style-v1`, with source hashes and
approval scope. Use its satin silver-gray frames, graphite enclosures, dark
matte upholstery and soft white-studio rendering for new or explicitly revised
exercise illustrations. DESIGN_SYSTEM.md owns this visual language;
EXERCISE_ASSETS.md owns reference use and continuity review. Real-machine
geometry, actual character Master, detailed mechanics/device QA and source
backup retain their separate authority and recorded scope.

## 2026-10-28 — Photo-based assisted pull-up pair and card harmony selected

The user approved image 2 START and image 4 FINISH after rejecting a generic
rack-like gravitron, with the priority that exercise-card images have harmonious
proportions/sizes. Integrate exact selected Male assets only for assisted-pull-up,
with shared contain framing and small uniform presentation alignment; retain
source/reference/prompt provenance. Do not change catalog/history/muscles or
borrow free pull-up/Female artwork. Independent mechanics/device acceptance
remains open. The visual harmony requirement is recorded in DESIGN_SYSTEM.md.

## 2026-10-28 — Overhand pull-up pair selected

The user selected corrected FINISH via an uploaded JPEG ("Вот это винишь")
and approved aligned START ("Утверждаю"). Integrate those exact visual choices
provisionally as local `pull-up` / Male phases. Preserve original sources,
exports, hashes, prompts and phase selection history. Do not borrow this pair
for assisted pull-ups or change the guide, grip scope, muscles or History.
Slight frame alignment variation, independent biomechanics and physical-device
acceptance remain open. PC source ZIP checkpoints continue; Oracle stays deferred.

## 2026-10-27 — Barbell row pair selected; PC source archive checkpoints

The user selected both Male barbell-bent-over-row phases. Integrate exact local
exports provisionally without restricting the generic grip or changing saved
exercise identity, guide or muscle roles. Independent biomechanics/device
acceptance remains open. Oracle uploads are deferred: prepare an up-to-date
source ZIP for PC download after major visual blocks or at work completion.
The private versioned Oracle bucket exists, but no object upload is confirmed.

## 2026-10-27 — Chest-supported dumbbell row pair selected

Approved — pending integration. After START selection, the user accepted
FINISH ("Утверждаю"). Preserve both exact exports and prompt/source provenance
and connect them provisionally to the existing `chest-supported-dumbbell-row`
/ Male guide, including expanded viewing. Keep the two-arm incline-bench
identity, technique, muscle mapping, History and saved workouts unchanged.
Independent detailed hand/anatomy/biomechanics review and physical-device
acceptance remain open; Oracle upload stays pending. This supersedes the
FINISH-pending/runtime-unavailable checkpoint below.
PR #102 uses display version `0.1.02` (package/Expo `0.1.2`).

## 2026-10-27 — Chest-supported dumbbell row START selected

Approved — pending pair selection and integration. The user accepted the Male
START ("Отлично, далее"). Preserve the exact selected export and provenance,
then generate FINISH with the same character, incline bench, two dumbbells,
camera and chest/foot support contacts. FINISH remains a draft until selected.
No runtime binding, catalog/history/muscle change or Oracle upload is claimed.

## 2026-10-27 — One-arm dumbbell row pair selected

Approved — pending integration. After START selection, the user accepted FINISH
("Утверждаю"). Preserve both exact exports and source/prompt provenance and
connect them provisionally to the existing `one-arm-dumbbell-row` / Male guide,
including the expanded illustration. Keep IDs, History, catalog/muscle data
and technique content unchanged. Full-frame and reduced-preview comparison
is recorded separately from independent anatomy/biomechanics and physical
phone acceptance, which remain open. Oracle upload remains pending.
This supersedes the FINISH-pending/runtime-unavailable checkpoint below.
PR #101 uses display version `0.1.01` (package/Expo `0.1.1`).

## 2026-10-27 — One-arm dumbbell row START selected

Approved — pending pair selection and integration. The user accepted the Male
START ("Утверждаю, продолжай"). Retain its exact selected export and provenance,
then generate FINISH against the same character, flat bench, dumbbell, camera
and support contacts. FINISH remains a draft until separately selected. No
runtime image binding, catalog/history change or Oracle upload is claimed.

## 2026-10-27 — Correct source-check date presentation

Under the user's instruction to continue development, close the Sources-panel
follow-up deferred in #98. Display each source's own checked date beside its
link in EN/RU/DE/FR, using a fixed calendar-date time zone. Preserve the existing
source catalog, technique content, identities and artwork; no new source review
is claimed. PR #100 uses the approved display version `0.1.00` (package `0.1.0`).

## 2026-10-27 — Version encodes the PR number

Approved — pending integration. The user requires #98 → `0.0.98` and
#105 → `0.1.05`. Calculate from the actual PR number, carry patch/minor in
base 100 and pad the visible patch to two digits. Normalize package/Expo
SemVer and preserve the padded user-facing display. Add a deterministic stamp
command and a read-only PR-metadata CI guard; no automatic merges, deployment,
build-counter changes or data/schema migration. See PR_VERSIONING.md.

## 2026-10-27 — Corrected seated row pair selected

Approved — pending integration. The user accepted the START/FINISH pair after
the extra unheld central post was removed in both frames. Preserve the corrected
sources, exact prompts and hashes and connect them locally. Implementation uses
an additive close-neutral V-handle child of seated cable row to avoid assigning
a grip to the unspecified generic ID or migrating old history. Reuse the same
isolated attachment thumbnail; add specific guide/name translations. Independent
hand-contact and shrouded-stack checks and physical-device acceptance remain
open; Oracle upload remains pending. No backend/schema changes.

## 2026-10-27 — Male Master and material quality reaffirmed

Approved — pending Git sync. After merging #96, the user re-supplied the
five-view Male Master and reported uneven character/machine colors and textures
in recent generations. Use the Master sheet alongside the accepted machine
reference for future generations; inspect skin, outfit, lighting and machine
material continuity before presenting candidates. See EXERCISE_ASSETS.md.
No new image or retrospective QA approval is implied.

## 2026-10-27 — Reverse-grip visual pair accepted

The user accepted FINISH source `exec-5d533486-cd2e-44bc-a550-c0f60c1d8169.png`
after START acceptance and disclosure of the open stack reconciliation. Connect
the exact Male reverse-grip pair provisionally, preserving the accepted original
FINISH rather than unsuccessful repairs that changed the character/plate count.
The stack inconsistency remains an explicit open review item; this is not
completed biomechanical QA. Preserve phase/variant boundaries, stable IDs and
current muscle roles. Female and generic exercises do not borrow the pair.

## 2026-10-27 — Reverse-grip Male START selected

The user accepted START source `exec-d74bf8ae-4eba-4fb7-afc7-d55866f70bf7.png`.
Retain its export, exact prompt and hashes in the reverse-grip asset folder.
The illustration uses the existing long chrome bar with a supinated grip on
its straight inner sections. This is a visual production choice, not a newly
frozen attachment/width contract. FINISH review and runtime binding are pending.

## 2026-10-27 — Oracle activation deferred

The user deferred Oracle setup/backfill after console access was unavailable
and resumed app development. Keep the approved source-storage design and pending
inventory; no bucket/upload is claimed. Local runtime artwork remains available.

## 2026-10-27 — Oracle visual-source archive approved

The user approved the storage scheme: private versioned Oracle Object Storage
for original PNGs, references, intermediate candidates, 3D assets and available
prompts; GitHub for selected runtime WebP exports and provenance manifests;
local app assets preserve offline behavior. New generation workflow is
generate, archive original, verify upload, select/review and integrate.

Actual OCI access and uploads are pending. See VISUAL_STORAGE.md and the local
backfill inventory. This approval does not assert that a bucket exists or any
source is remotely backed up, and does not activate Oracle marketing services.

## 2026-10-27 — Wide pronated pair integration approved

The user approved connecting the selected Male START and stack-repaired FINISH
to the exact wide-pronated variant. Eight raised and twelve stationary plates
were checked in the repaired FINISH, with the pin in the bottom raised plate.
The shared resolver now serves both phases locally, including expanded viewing.
Keep the original selected FINISH export and historical selection manifest;
`technique-manifest.json` identifies the current runtime pair and repair chain.
Other variant/model boundaries and all muscle/History semantics remain intact.
User acceptance does not certify biomechanics or physical-device readability.

## 2026-10-27 — Wide pronated START/FINISH selected

The user accepted the latest Male wide-pronated pair ("Принимем"). Exact source
filenames/hashes and retained WebP exports are recorded in
`assets/exercises/lat-pulldown-wide-pronated-bar/technique-selection.json`.
Selection covers this exact variant only. Runtime binding remains pending;
visual selection does not claim a passed biomechanics gate. Review stack
plate/selector continuity and front-of-body bar clearance before final pair QA.

## 2026-10-27 — V-handle START/FINISH provisionally selected

The user accepted the latest Male V-handle technique pair for current use and
allowed later replacement. START source `exec-3e046d01-d7c1-40e0-8b91-c8a0f7861000.png`;
FINISH source `exec-25262683-9da3-4584-b06a-5f3209f0015b.png`. Connect only the
existing exact V-handle variant. Keep source/output hashes and prompt provenance.
This does not close outstanding hand/attachment biomechanics QA, authorize
Female/other-variant fallback, or change exercise/muscle/History semantics.

## 2026-10-26 — Wide pronated bar thumbnail approved

The user approved the isolated chrome wide bar with symmetrical angled ends and
central swivel attachment. Integrate it only as the equipment thumbnail for
`lat-pulldown-wide-pronated-bar`, retaining prompt/reference/hash provenance.
Preserve existing muscle roles and stored variant identities. This does not
approve athlete hand contact, technique phase images, measured bar geometry or
the separately pending wide/medium ergonomic attachments.

## 2026-10-26 — V-handle thumbnail approved

The user approved the generated isolated chrome close-neutral double-grip
attachment. Integrate the transparent thumbnail under the existing exact
`lat-pulldown-close-neutral-v-handle` ID and preserve its prompt/reference/hash
provenance. This approval covers equipment appearance only, not athlete grip,
START/FINISH or new muscle emphasis. Keep those technique assets pending and
all stored exercise identities unchanged.

## 2026-10-25 — Contextual attachment picker and grouped sets approved

Status: Approved — documented on a focused branch; integration pending.

The user approved the revised exercise configuration: tap the current attachment
row to open a bottom-sheet list of compatible equipment; choose and return to
configuration without permanent short/medium/wide chips. Optional accessories
have a no-accessory baseline; mandatory handles cannot be removed; irrelevant
or single-choice pickers are omitted. One exercise/station card groups ordered
attachment-specific sets without merging variant records or double-counting.
Descriptions, qualitative muscle roles and images follow the exact configuration.
The compact ergonomic attachment is distinct from the existing V-handle;
medium/wide ergonomic examples do not establish reviewed variants or artwork.

Record the agreed UX in PRODUCT and DESIGN_SYSTEM and staged delivery in ROADMAP.
The accompanying implementation plan is proposed for review; this documentation
does not report app implementation, production asset promotion or device QA.

- 2026-10-24 implementation checkpoint: continue approved multilingual Task8
  with a representative 16-case exported-web smoke matrix (four locales,
  320/390px, normal/expanded labels). Fix reproduced action-label overflow in
  shared buttons and Exercise Library; preserve exact routine storage and
  production release flags. This does not close full web/native or linguistic
  acceptance; see LOCALIZATION.md for evidence and exclusions.

- 2026-10-24: User requested Add Exercise on ready-made plan details and Apple-style
  left-swipe exercise actions. Reuse the existing editor; preserve built-in
  definitions by saving edited plans as personal copies, with an explicit hint.

## 2026-10-22 — Four-language automated coverage and acceptance gates

After merged #73/#74, complete the automated localization acceptance checkpoint.
Track exact file/text/syntax-context classifications separately from actual web
and native acceptance. All EN/RU/DE/FR message packs are connected; missing keys,
parameters, required plural branches and catalog labels fail CI. New/unclassified
source usage also fails CI, including an internal token moved into visible JSX.
Keep the pseudo-locale in test utilities and out of production registration and
imports. Default-created or edited saved workout titles remain canonical data;
do not relabel them by English string equality. Mark a missing conflict name with
presentation metadata instead.

Native build/export evidence does not replace 320/390px browser layout, physical
Hermes, Dynamic Type, screen-reader, Files/share and foreground-language acceptance.
The current cloud browser cannot connect to the local preview server. Record those
checks as pending and retain RU/DE/FR release flags as false until evidence exists.
Later top-30 language selection and RTL validation remain separate approved scope.

## 2026-10-22 — Localization execution and ongoing coverage rule approved

The user delegated implementation and thorough verification and requested clear
visibility of translated versus untranslated areas. Execute the approved plan
inline with an independent checkpoint/branch review. Include every enabled
language with new app-controlled copy in the same change; author migration packs
in EN/RU/DE/FR together. Add structural CI checks and a per-file pending-copy
inventory. Foundation/settings/catalog/library work is an intermediate checkpoint,
not full app-wide translation. Do not enable incomplete locales or label source
candidate counts as a translation completeness percentage.

## 2026-10-21 — Multilingual written specification approved

The user confirmed the written specification in PR #70. Prepare the linked
eight-task implementation plan with persistent selection, typed offline copy,
catalog identity preservation, safe formatting and full-flow acceptance. Plan
review and execution-method selection are the next checkpoint; runtime language
support is not implemented by this documentation change.

## 2026-10-21 — Multilingual scope approved; later expansion to 30 languages

The user approved Russian, German and French with retained English, device-based
initial selection, a persistent Profile control, offline messages/catalog copy,
localized formatting and preservation of user content and workout/history data.
The user additionally requested later expansion to the top 30 languages. Build
extensible message/locale contracts now; choose the additional markets/languages
separately rather than inventing a ranking. The written specification is a
reviewable proposal; implementation planning follows its review. Physical iPhone
Muscle Map acceptance remains pending independently of this work.

## 2026-10-21 — Integrate selected anatomical character before admin work

The user approved replacing the old in-app schematic mannequin with the selected
character and accepted masks after discovering the review assets were not yet
connected. Integrate the same source and geometry in the factual map, preserving
17 parent counts, History and source-set drilldown. Substitute the four accepted
chest partitions for two whole-chest regions; no distinct regional participation
is inferred. Keep all 36 unresolved records unassigned and neutral, retain counts
for groups without accepted map regions, and label lumbar projection semantics.
This rendering integration takes priority over the proposed content admin.
Device visual/compositing acceptance remains distinct from automated checks.

## 2026-10-21 — Presentation wordmark selected; admin direction requested

The user selected the CRESUM lettering in the presentation's phone mockup and
requested gradual administration tooling for fast content changes. Replace the
shared header's system-font lettering with a compact centered vector
interpretation, using existing textPrimary and a 124 × 18 pt frame. Preserve
existing per-screen tagline visibility. Keep UI text system-native.

Record content administration as requested direction, with exercises, technique,
illustration references and reviewed muscle mappings proposed as the first scope.
Architecture and implementation remain for review; this record creates no admin
service, permissions, database changes or remote content delivery. Preserve
exercise identity, historical meaning and offline Core. Logo implementation and
documentation belong in a focused branch separate from chest evidence PR #67.

## 2026-10-20 — Abdominal appearance accepted; four blocks remain

Approve the combined selected abdominal/external-oblique appearance across all
ten regions. The latest image(20261020-124247).png confirms the upper pair:
anatomical L/R inset 0/1, inward −0.5/+1.5, Y +2.5/+3.5 source px. Only the
upper-right Y changes from +3 to +3.5; all other 29 selected values are retained.

| Part                | Left inset / inward / Y | Right inset / inward / Y |
| ------------------- | ----------------------- | ------------------------ |
| Rectus upper        | 0 / −0.5 / +2.5         | 1 / +1.5 / +3.5          |
| Rectus middle-upper | +0.5 / 0 / +1.5         | 0 / +1.5 / +1            |
| Rectus middle-lower | 1 / +1.5 / 0            | 1 / +3 / 0               |
| Rectus lower        | +0.5 / 0 / −0.5         | +0.5 / +1.5 / −0.5       |
| External oblique    | 1 / −1.5 / +3.5         | 1 / 0 / +3               |

Save visual approval in selection metadata and selected geometry, regenerate the
upper-right selected mask/union and restore all 30 controls. Preserve baseline
contours and the other nine selected raster/vector masks byte-for-byte. Retain
26 raw-float interior overlap pixels (29 after PNG alpha quantization) and
34 clipped background pixels in the report for
combined boundary review. Keep the existing abs parent, neutral navel/linea alba,
runtime opacity and separation of visual rectus segments from anatomical/load
units. The screenshot's 100% is preview-only; exact anatomical validation and
production integration remain separate.

Continue with the six existing serratus visible-patch selections. Preserve their
18 parameters, all baseline/selected geometry, null group IDs and selected-but-
unapproved status; do not add hidden connections or lower interdigitating areas.
Horizontal review shifts now match Y at ±10 px, with 0.5 px steps. Four review
blocks / 16 regions remain, followed by combined front/back boundary review and
separate production assembly. No exercise mapping or score changes.

## 2026-10-20 — Soleus screenshot selections accepted; five blocks remain

Approve the screenshot-selected soleus revision-3 appearance. Preserve four
independent selected regions and all twelve review defaults from image(9).png
(lateral windows) and image(10).png (medial windows), anatomical L/R source px:

| Window          | Left inset / inward / Y | Right inset / inward / Y |
| --------------- | ----------------------- | ------------------------ |
| Lateral visible | −1 / −1 / −5            | +0.5 / −3 / −6           |
| Medial visible  | −1 / +3 / −1            | −1 / +0.5 / +1           |

Back inward maps left to +X/right to −X. Save selected SVG/PNG/geometry apart
from the unchanged revision-3 baseline and byte-exact revision-1/2 archives.
The selected set has zero mutual interior overlap, 52 background pixels clipped
and 42 interior pixels of contact with accepted gastrocnemius. Retain the user's
selected settings; combined calf boundaries remain pending. Opacity stays a
runtime variable; the screenshots' 80% is preview-only. Exact identity and distal
muscle/aponeurosis transition remain provisional, group IDs null. No mapping,
score or production-renderer changes.

Continue with the existing abdominal/external-oblique selection for combined
review. Preserve all 30 saved settings and all baseline/selected mask geometry;
do not promote its `user-selected-parameters` status. Extend horizontal review
shifts to ±10 source px, matching the established controls; retain 0.5 px steps.
The remaining queue is five blocks / 26 regions, followed by combined front/back
boundary review and separate production assembly.

## 2026-10-20 — Soleus revision 3 after inexact-border feedback

Replace the narrow isolated soleus patches with revision-3 visible longitudinal
bands retraced between source grooves. The former upper cutoffs sat midway down
the exposed bands. Lateral windows now begin alongside the gastrocnemius margins;
medial windows follow the exposed lower-side bands. Retain the central Achilles,
accepted gastrocnemius and hidden coverage outside the candidates.

Store explicit independent left/right edge guides per window and interpolate
each edge monotonically to avoid periodic-spline shoulder bulges. Keep the source
fixed. Recover each calf clip independently in the reviewed area: whole-component
hole filling can bridge the inter-leg background through the ground shadow.
This local clip applies only to the soleus study; prior study masks are unchanged.
Archive revision 2 byte-for-byte, alongside revision 1. Both remain unapproved.

Revision 3 is still a boundary/identity candidate, including uncertain distal
muscle/aponeurosis transition. Keep four independent windows, null group IDs,
0.5 px inset/X/Y controls, ±10 px shifts and runtime-variable opacity. No exercise
mapping, scores or production rendering changes; the review queue stays six blocks.

## 2026-10-20 — Soleus revision-2 border review

Retrace the four soleus visible-window candidates independently after enlarged
source review. Revision 2 reshapes the upper shoulders, follows the longitudinal
grooves, brings the medial margins inside the source silhouette and replaces the
long lower tips with conservative gradual tapers. Baseline geometry should not
rely on silhouette clipping to form its border; retain clipping for review shifts.

Archive every revision-1 study file byte-for-byte under `soleus-surface-study/revision-1/`.
Revision 2 remains unapproved; medial/lateral refer to exposed windows, not
separate heads. Exact identity and muscle/aponeurosis transition stay provisional.
Preserve accepted gastrocnemius and every prior selection, null load-group IDs,
independent 0.5 px inset/X/Y controls, ±10 px shifts and runtime opacity. No
mapping, score or production-renderer changes. The remaining queue stays six blocks.

## 2026-10-20 — Fibularis longus selection accepted; remaining review queue

Approve image(7).png fibularis-longus revision-2 selected appearance: anatomical
L/R inset −1.5/−1.5, inward −1/+2.5, Y −3/0 source px. Save separate selected
SVG/PNG/geometry and restore all six review defaults. Keep revision-2 baseline,
revision-1 archive and previous selected masks byte-identical. Selected masks
have no mutual interior overlap; the selected tibialis-anterior contact is
1 interior pixel and remains recorded for combined boundary review. Exact
identity stays provisional, group IDs null and opacity runtime-variable.

Continue with four partial distal posterior-leg strip candidates proposed as
soleus: an exposed medial and lateral window per side. These are windows of one
muscle, not separate heads. Exclude accepted gastrocnemius, central Achilles
tendon, retinacula, foot and hidden coverage. New identity, boundaries and
muscle/aponeurosis transition remain pending; do not add a broad hidden soleus
envelope. Keep independent 0.5 px inset/X/Y controls, ±10 px shifts and null
load-group IDs. No exercise mapping or score changes.

Current bounded review queue: soleus, abdominal/external-oblique surfaces,
serratus, anterior/lateral deltoid, hamstrings and tibialis anterior. Six review
blocks, not six anatomical muscles; five already have selected parameters.
After these, perform combined front/back boundary review and production assembly
as separate work. Deferred/hidden structures are excluded from this count.

## 2026-10-20 — Fibularis longus boundaries refined for review

Refine both fibularis-longus candidate contours independently against the source
longitudinal grooves: reshape upper shoulders and side arcs, replace the early
y≈936 cutoffs with gradual visible tapers ending near y≈973. Preserve revision 1
byte-for-byte under `fibularis-longus-surface-study/revision-1/`.
Revision 2 remains an unapproved boundary/structure candidate; do not treat this
request as acceptance. Keep null group IDs, runtime opacity and independent
0.5 px inset/X/Y controls. Exclude adjacent tibialis anterior, distal tendons,
retinacula, foot and hidden coverage. Prior selected masks and their approval
statuses remain unchanged; no taxonomy, exercise mapping or score changes.

## 2026-10-20 — SCM selected appearance accepted; lateral-leg continuation

Approve image(6).png neck appearance: anatomical L/R inset −2.5/−2.5,
inward −0.5/−3.5, Y −5/−6 source px. Save separate selected SVG/PNG/geometry
and matching review defaults; baseline contours and prior approvals stay unchanged.
Exact identity, head separation and combined boundaries remain provisional;
group IDs stay null and opacity remains runtime-variable.

Continue with two independent proximal lateral-leg strips proposed as partial
fibularis longus surfaces. New identity, separation from neighboring extensors
and fibularis brevis, and boundaries remain pending. Exclude selected tibialis
anterior, hidden coverage, distal tendons, retinacula and foot. Prior tibialis
status remains selected, not approved. Keep null load-group IDs, independent
0.5 px inset/X/Y controls, ±10 px shifts and runtime opacity; no score changes.

## 2026-10-20 — TFL selected appearance accepted; anterior-neck continuation

Approve image(5).png TFL appearance: anatomical L/R inset 0/−1, inward
−0.5/+1, Y −2.5/−2 source px. Save separate selected SVG/PNG/geometry and
matching review defaults; baseline contours and previous approvals stay unchanged.
Exact identity, combined boundaries and distal muscle/fascia transition remain
provisional; group IDs stay null and opacity remains runtime-variable.

Continue with two independent exposed anterior-neck oblique bands proposed as
partial sternocleidomastoid surfaces. New identity and boundaries remain pending.
Defer separate sternal/clavicular heads where the stylized source lacks clear
separation. Exclude central throat, adjacent neck triangles and hidden cranial,
sternal and clavicular attachments. Keep null load-group IDs, independent 0.5 px
inset/X/Y controls, ±10 px shifts and runtime opacity; no mapping/score changes.

## 2026-10-20 — Gracilis selected appearance accepted; TFL continuation

Approve image(4).png gracilis appearance: anatomical L/R inset −2/−1.5,
inward 0/+1.5, Y 0/+2 source px. Save separate selected SVG/PNG/geometry and
matching review defaults; baseline contours and earlier approvals stay unchanged.
Exact identity, combined medial-thigh boundaries and distal continuation remain
provisional; group IDs stay null and opacity remains runtime-variable.

Continue with two small independent proximal anterolateral-thigh patches
proposed as partial tensor fasciae latae surfaces. New boundaries, identity
and distal muscle/fascia transition remain pending. Exclude iliotibial tract,
hidden coverage, attachments and neighboring accepted sartorius/quadriceps.
Keep separate 0.5 px inset/X/Y controls, ±10 px shifts, null load-group IDs
and runtime-variable opacity; no training taxonomy, mappings or coefficients.

## 2026-10-20 — Adductor longus revision 2 accepted; gracilis continuation

Approve image(3).png selected revision-2 appearance: anatomical L/R inset
0/−0.5, inward −0.5/+1.5, Y +1.5/+0.5 source px. Save separate selected
SVG/PNG/geometry, matching review defaults and superseded revision-1 files
unchanged in the archive. Baseline revision 2 remains draft; exact anatomical
identity and combined boundaries remain provisional, with null group IDs.
Runtime opacity is not fixed by the screenshot's preview percentage.

Continue with two independent most-medial exposed thigh-strip candidates
proposed as partial gracilis surfaces. Exclude neighboring adductors,
accepted sartorius, hidden proximal coverage and distal tendons/insertions.
Exact identity and new boundaries remain pending. Preserve independent
0.5 px inset/X/Y controls, ±10 px shifts, null load-group IDs and runtime
opacity. No taxonomy, exercise mappings or load coefficients are changed.
Record neighboring contact for combined review; do not alter prior approvals.

## 2026-10-20 — Sartorius accepted; medial-thigh continuation

Approve 83F8AACA revision-2 appearance: anatomical L/R inset −1/−0.5, inward
−1/+1, Y +3.5/+2 source px. Save separate selected SVG/PNG/geometry and restore
review defaults. Keep baseline/archive drafts and earlier approvals unchanged;
exact identity and combined boundaries remain provisional, group IDs null.

Prepare two small proximal medial-thigh patches proposed as adductor longus.
Exact identity and separation from pectineus remain pending. Exclude adjacent
sartorius, long medial strips, hidden coverage and attachments. Retain separate
0.5 px inset/X/Y controls, ±10 px shifts and runtime-variable opacity without
changing taxonomy, exercise mappings, load coefficients or production rendering.

## 2026-10-20 — Sartorius contour revision 2 requested

User requested more accurate boundaries. Audit both sides enlarged against
the source and prior outline. Retrace proximal/longitudinal grooves, remove
the premature distal cutoff/bulge and follow the visible narrow medial strips.
Do not imply full muscle coverage, confirmed belly/tendon separation or a
traced insertion. Archive revision 1 unchanged as superseded/unapproved.
New contours and identity remain pending, group IDs null. Preserve independent
0.5 px inset/X/Y controls, runtime opacity and all earlier accepted masks.

## 2026-10-20 — Teres minor accepted; sartorius continuation

Approve 8F7FA941 selected appearance: anatomical L/R inset −0.5/0, inward
+1/−1, Y −0.5/−0.5 source px. Save selected SVG/PNG/geometry and restore
review defaults; baseline contours and prior masks remain unchanged. Exact
identity and combined scapular boundaries remain provisional, group IDs null.

Continue with independent visible oblique sartorius band candidates on the
front thighs. Exclude unclear distal coverage, tendons and neighboring patches.
New boundaries/identity remain pending, group IDs null. Preserve independent
0.5 px inset/X/Y controls, ±10 px shifts and runtime-variable opacity without
changing training taxonomy, exercise mappings or production rendering.

## 2026-10-20 — Execution recovered; teres major exports and teres minor study

Complete the pending IMG_8243 selection exports: anatomical L/R inset 0/0,
inward −1/−2.5, Y 0/0 source px. Restore review defaults and retain baseline
contours and prior approvals unchanged. Selected appearance is visually
approved; exact identity and combined boundaries remain provisional.

Prepare two independent small triangular teres minor surface candidates,
excluding hidden coverage and neighboring accepted patches. New identity and
boundaries remain pending, with null group IDs, orange fill, independent
0.5 px inset/X/Y controls and ±10 px shifts. Opacity stays runtime-variable;
no training taxonomy, exercise mapping or production renderer changes.

## 2026-10-20 — Teres major approved; execution blocked

User approved IMG_8243 teres major revision-1 appearance: anatomical L/R
inset 0/0, inward −1/−2.5, Y 0/0 source px. Save the selection separately;
baseline contours and previous approvals remain unchanged. Opacity stays a
per-muscle runtime variable; exact identity and load assignment remain open.
Selected SVG/PNG/geometry regeneration and review verification are pending
because the execution environment is unavailable. Next requested target is
teres minor; its contours have not been prepared or approved.

## 2026-10-19 — Infraspinatus accepted; teres major continuation

Approve IMG_8242 selected appearance: anatomical L/R inset −1/0.5, inward
+2.5/−1.5, Y +1/+1 source px. Retain separate selected exports and matching
review defaults; baseline contours stay draft. Exact identity and combined
boundaries remain provisional, group IDs null. Continue with independent
lower oblique teres major surface candidates, excluding adjacent patches and
hidden coverage. New boundaries/identity remain pending; preserve accepted
geometry and runtime opacity without changing load taxonomy or coefficients.

## 2026-10-19 — Brachialis approved; infraspinatus continuation

User approved screenshot 29F75C56 revision-2 appearance: anatomical L/R
inset 1.5/0.5, inward 0/+3, Y 0/−1 source px. Save selected geometry and
SVG/PNG exports as visually-approved; preserve baseline and previous masks.
Exact identity and combined biceps boundaries remain provisional, group IDs
null. Continue with two exposed scapular infraspinatus candidates, excluding
neighboring oblique patches and hidden coverage. New identity and boundaries
remain pending. Independent controls and runtime opacity are preserved; no
load coefficients, taxonomy or production mapping changes are authorized.

## 2026-10-19 — Brachialis contour revision 2

After enlarged source/outline comparison, restore the proximal exposed area
below deltoid, reduce gaps along the biceps-side groove, retrace the lateral
border and extend the distal taper to the visible endpoint above pale elbow
tissue. Trace both sides independently; archive revision 1 byte-identically as
superseded/unapproved. New contours/identity remain draft, group IDs stay null,
and prior accepted masks, inset/X/Y controls and runtime opacity are preserved.

## 2026-10-19 — Anconeus appearance approved; brachialis continuation

User approved 147BE5D0 settings: anatomical L/R inset −1/0.5, inward 0/0.5,
Y 0/−1 source px. Save visually-approved selection and selected exports;
retain null load-group IDs, baseline drafts and flexible runtime opacity.
Continue with separate lateral visible brachialis proposals on the front view.
Hidden surfaces beneath biceps and ambiguous head separation are deferred;
new boundaries and identity remain draft. Keep load-group IDs null, without
changing accepted biceps masks, exercise mappings or the 17-group taxonomy.

## 2026-10-19 — ECRL selected appearance approved; anconeus continuation

User approved E30982CF revision-2 appearance: anatomical L/R inset −1/−2,
inward 0/0, Y −2.5/−2 source px. Save visually-approved selection and selected
SVG/PNG/geometry with matching review defaults; retain baseline drafts and
runtime opacity. Exact identity and combined boundaries remain provisional.
Continue with independent anconeus visible-surface candidates; no existing
load-group ID is assigned. ECRB separation is deferred where source boundaries
are ambiguous. No new exercise coefficients or taxonomy group are introduced.

## 2026-10-19 — ECRL contour revision 2

After enlarged source/outline inspection, retrace the proximal edges below
the upper oblique patch, keep lateral boundaries inside the source silhouette
and shorten distal tips near the tendon transition. Trace both sides separately;
archive the superseded unapproved revision-1 exports byte-identically. Record
remaining contact with selected ED for combined review. New contours and exact
identity remain draft; prior approvals, inset/X/Y controls and opacity persist.

## 2026-10-19 — ECU selected appearance approved; ECRL continuation

User explicitly approved ECU revision-2 screenshot settings: anatomical L/R
inset 0/0, inward +3/0, Y −0.5/0 source px. Mark selection and selected geometry
visually-approved while retaining exact paths, transforms and SVG/PNG bytes.
Baseline and archived contours remain drafts; exact identity stays provisional.
Continue with two independently editable ECRL visible-surface candidates under
forearms, retaining inset and X/Y ranges, runtime opacity and prior approvals.
ECRL boundaries/identity remain draft review; hidden continuation and uncertain
separation from ECRB/brachioradialis are not asserted as full-muscle coverage.

## 2026-10-19 — Extensor carpi ulnaris screenshot parameter checkpoint

Save 4297D98E settings for revision 2: anatomical L/R inset 0/0, inward +3/0
and Y −0.5/0 source px. Selected SVG/PNG/geometry and review defaults retain
the independent states. Screenshot submission selects parameters; final visual
approval and exact anatomical identity remain pending. Baseline and archived
exports are unchanged. Opacity remains a per-muscle runtime load variable.

## 2026-10-19 — Extensor carpi ulnaris contour revision 2

Refine both visible-surface proposals after an enlarged source/outline audit.
The first inner edges crossed the diagonal neighboring-muscle groove. Follow
that groove with independent per-side landmarks, fit outer edges to the source
silhouette and shorten distal tips near the tendon transition. Archive revision
1 byte-identically as superseded and unapproved. Revision 2 remains draft;
retain inset/X/Y ranges, runtime opacity and prior accepted masks.

## 2026-10-19 — Extensor carpi ulnaris surface continuation

Continue after selected extensor digitorum approval with bilateral medial
posterior forearm belly proposals for extensor carpi ulnaris. Preserve the
forearms parent, independent inset/X/Y controls, ±10 px shift range and
0.5 px steps. Do not invent hidden origins, head separation or distal tendons.
Boundaries and exact identity remain draft review. Previous approvals and
exercise mappings are unchanged; runtime opacity remains load-controlled.

## 2026-10-19 — Extensor digitorum selected revision-2 appearance approved

User accepted image(2).png. Save anatomical L/R inset 2/0.5, inward −4/−10
and Y −1/−2 source px with visually-approved selected geometry and exports.
Review defaults restore both states. Baseline and archived revision 1 retain
draft status. Opacity 65% is preview-only; runtime intensity remains flexible.
Exact anatomical identity and production integration remain separate.

## 2026-10-19 — Wider extensor digitorum positioning range

Expand independent horizontal review shifts from ±5 to ±10 source px on
both sides. Retain the 0.5 px adjustment step and existing ±10 px vertical
range. This changes review controls and accepted input bounds, not contours.

## 2026-10-19 — Extensor digitorum contour revision 2

Following the requested more precise redraw, trace the central posterior
forearm belly separately on each side, following the proximal elbow groove
and distal taper. Archive the superseded, unapproved revision-1 medial-strip
proposals unchanged. Revision 2 remains draft boundary and structure review;
retain independent inset/X/Y controls, runtime opacity and prior approvals.

## 2026-10-19 — Posterior extensor digitorum surface continuation

Prepare bilateral back-view extensor digitorum visible-belly proposals with
independent inset/X/Y controls. Posterior anatomical left is screen left;
inward positive maps left +X, right −X. Use the posterior body silhouette,
preserve prior approved forearm exports, forearms parent and runtime opacity.
New contours and exact identity remain draft review. Do not invent hidden
surfaces or separate finger compartments on this source.

## 2026-10-19 — Selected FCU surface appearance approved

User explicitly approved the screenshot variant. Save anatomical L/R inset 1/0,
inward +3/+3, Y 0/−1 source px, with visually-approved selection and selected
SVG/PNG/geometry exports. Restore those independent states in review defaults;
retain baseline drafts. Opacity 75% is preview-only and remains runtime-variable.
Approval concerns visible appearance, not expert anatomical validation or new
exercise mappings. Exact FCU assignment on the stylized source stays provisional.

## 2026-10-19 — FCU visible-surface continuation

Resume after selected FCR appearance approval with two medial forearm surface
proposals for flexor carpi ulnaris. Preserve independent side inset/X/Y controls,
forearms parent and runtime opacity. Proximal humeral/ulnar heads cannot be
distinguished on this source; do not invent their separation or hidden surfaces.
New boundaries and exact identity remain under review. Accepted brachioradialis
and FCR selections remain unchanged; exercise mappings are not altered.

## 2026-10-19 — Selected FCR surface appearance approved

User explicitly approved the current bilateral selected surface masks. Record
visually-approved status, preserving anatomical L/R inset 0/0, inward +3/0
and vertical Y +0.5/+2 source px, exact geometry, the forearms parent and
runtime opacity. Baseline files remain drafts. Approval concerns appearance;
the FCR identification remains provisional on the stylized source and is not
expert anatomical validation or production renderer integration.

## 2026-10-19 — Flexor carpi radialis screenshot selection

Save 7FAE89DC screenshot settings, anatomical L/R in source px: inset 0/0,
inward +3/0, Y +0.5/+2. Front-view translations are X −3/0, both down.
Retain baseline candidates and separate selected SVG/PNG/geometry; saved review
defaults restore these values. Screenshot submission selects parameters without
final visual acceptance or confirmation of exact anatomical identity. Runtime
opacity and the existing forearms parent remain unchanged.

## 2026-10-19 — Flexor carpi radialis surface candidates

Continue the per-muscle workflow with bilateral anterior-forearm surface
proposals for flexor carpi radialis. Keep independent inset/X/Y controls,
forearms intended parent and variable runtime opacity. Exact identity and
boundaries are provisional on this stylized source; do not paint the pale
elbow aponeurosis, hidden continuation or long distal tendons. Accepted
brachioradialis selected masks remain unchanged. No exercise mapping changes.

## 2026-10-19 — Brachioradialis revision-2 appearance approved

User explicitly approved the current bilateral selected masks. Mark selection
and selected geometry visually-approved, retaining anatomical L/R inset
0.5/−1, inward −2/−2 and Y +5/+5.5 source px. Preserve exact geometry,
independent side controls, the forearms parent and runtime opacity. Baseline
revision 2 and superseded revision 1 remain unapproved references. This visual
approval does not imply expert anatomical validation or production integration.

## 2026-10-19 — Brachioradialis revision-2 screenshot selection

Save FAEC7F8B settings in anatomical left / right order, source px: inset
0.5 / −1, inward −2 / −2, Y +5 / +5.5. Negative inward moves away from the
body center (front X +2 / −2); positive Y moves down on both sides. Preserve
baseline revision 2, archived revision 1, and separate selected exports. Saved
review defaults restore these values. Status remains user-selected-parameters,
with combined visual appearance and anatomical assignment under review.
Runtime opacity remains independent of geometry.

## 2026-10-19 — Brachioradialis revision 2 boundary refinement

User requested a more detailed redraw of both candidate contours. Inspect the
unchanged source at 6×, retrace the proximal belly below the pale elbow region,
follow the internal neighboring-muscle separator and distal narrowing, and
reduce conversion smoothing to retain those local changes. Archive revision 1
as superseded and unapproved. Revision 2 retains independent half-pixel inset
and X/Y controls with zero defaults, runtime opacity and draft review status.

## 2026-10-19 — Brachioradialis candidates prepared

Continue the independently editable muscle-map review with bilateral visible
brachioradialis belly proposals. Keep intended forearms parent identity and
separate source-pixel inset/inward/vertical controls. Exclude uncertain proximal
continuation, distal tendon and neighboring forearm muscles. Both new contours
and their anatomical assignment remain under review; continuation does not
approve the preceding deltoid selections. Runtime opacity stays variable.

## 2026-10-19 — Front deltoid screenshot parameters saved

Save the four settings from IMG_8232 (anterior) and IMG_8233 (lateral), in
anatomical left / right order and source px: anterior inset 0.5 / −2,
inward 0 / 0, vertical −0.5 / +1; lateral inset 1 / 1, inward +1 / +1,
vertical −1.5 / +0.5. Negative Y is up on either side. Retain baseline
drafts, separate selected SVG/PNG exports and saved review defaults. The
screenshots select parameters; final combined appearance and anatomical head
assignment remain under review. Runtime opacity stays variable.

## 2026-10-19 — Front deltoid split prepared for review

User approved preparing four front-view masks: anterior and lateral deltoid
surfaces, separately for each anatomical side, with independent 0.5-source-pixel
inset, inward X and vertical Y controls. This approves the review scope and
controls, not the candidate boundaries or head assignment. Use visible source
fiber separators as provisional landmarks. Retain existing front-delts and
side-delts parent identities, runtime opacity and unchanged posterior-shoulder
exports; posterior anatomical assignment remains unresolved. New contours stay
draft-boundary-and-head-assignment-review, outside production rendering.

## 2026-10-19 — Serratus-region screenshot parameters saved

Save six candidate settings from IMG_8229, IMG_8230 and 34AC2D9B,
without implying final visual or anatomical approval. Anatomical left / right,
in source px: upper inset −1 / −1, inward +2.5 / +3.5, Y 0 / 0; middle
inset 0 / 0, inward +1.5 / +2.5, Y −1.5 / −0.5; lower inset 1 / 1, inward
−3 / −2.5, Y −1 / 0. Negative Y moves up on both sides. Preserve baseline
candidates and separate selected exports. All load-group IDs stay null and
opacity remains a runtime variable. Review defaults restore the saved values.

## 2026-10-19 — Abdominal screenshot parameters saved

Receive IMG_8224–IMG_8228 settings for all ten abdominal regions. Save separate
selected exports and review defaults; final combined appearance remains under
review. Values below are left / right, in source pixels:

- Rectus upper: inset 0 / 1; inward −0.5 / +1.5; vertical +2.5 / +3.
- Rectus middle-upper: inset 0.5 / 0; inward 0 / +1.5; vertical +1.5 / +1.
- Rectus middle-lower: inset 1 / 1; inward +1.5 / +3; vertical 0 / 0.
- Rectus lower: inset 0.5 / 0.5; inward 0 / +1.5; vertical −0.5 / −0.5.
- External oblique: inset 1 / 1; inward −1.5 / 0; vertical +3.5 / +3.

Vertical positive is down on either side; inward positive maps front left to
negative X and front right to positive X. Preserve the baseline, stable abs
group and runtime opacity; screenshot submission is not expert validation.

## 2026-10-19 — Independent vertical mask positioning

User requested up/down positioning in the active abdominal review. Add an
independent vertical offset for each of the ten side-specific regions, retained
when switching segments. Controls use source pixels, −10 through +10 in 0.5 px
steps; negative Y is up and positive Y is down on either side. Compose X/Y
translation with the chosen inset path. Default Y is zero, so existing geometry
does not move. This approves the control, not any abdominal contour or offset.

## 2026-10-19 — Tibialis anterior revision-2 parameter selection

Saved the user's screenshot variant: bilateral inset 1.5 source px; anatomical
left inward shift −0.5 px, right +1.5 px. The front-view transform maps these
to X shifts +0.5 and +1.5 px respectively. Retain separate selected exports and
baseline drafts. The user's “Так” selects this variant; do not infer expert
anatomical validation or production integration. Both load-group IDs remain
null because the current taxonomy has no tibialis-anterior group. Saturation
65% is preview-only; runtime opacity stays variable.

## 2026-10-18 — Gluteus medius revision 2 visually approved

Status: Approved — saved locally, pending Git synchronization.

Accept bilateral revision-2 surface masks: left inset 1 source px / inward shift
0 px; right inset 1.5 px / inward shift −2 px. Preserve independent selected
exports under the existing `glutes` parent, alongside accepted maximus masks.
Supersedes the rejected first medius contours, which remain archived. Baseline
v2 candidate files retain their original review status; selected exports record
the approval. The screenshot's 85% saturation is preview-only and not geometry.
Runtime load continues to control opacity. No exercise coefficients, production
integration or expert anatomical validation are implied.

## 2026-10-15 — Safe discard of an active workout

Status: Approved — implementation in focused PR, pending Git integration.

Continue the approved audit sequence after PR #47: allow confirmed discard of
the active workout even before the first completed set. Cancel preserves it;
confirmed discard removes only that active session after successful storage,
never creates History or completes a program slot, and retains routines and
existing History. Guard the captured session ID, pending writes and overlapping
mutations. Failed storage retains the session and exposes retry. Use the shared
destructive confirmation and return Home only after a durable success.

Related: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`.

## 2026-10-14 — Reliability audit: start with completion-time safety

Status: Approved — implementation in focused PR, pending Git integration.

The user approved starting with the most critical audit finding and continuing
in priority order. First reject invalid Finish timestamps before persistence,
retain the active workout and all logged data, explain the device-time issue,
and allow retry. Preserve schema/keys and strict non-destructive loading; do not
silently change timestamps. Next: safe discard of an accidentally started
workout. Remaining audit items stay separate from this fix.

Related: `PRODUCT.md`, `ROADMAP.md`.

## 2026-10-14 — Library exercise statistics and centered brand

Status: Approved — pending Git integration

- Implement the approved Library → Statistics → Logged sets mockup using saved
  completed sets, exact variant IDs and existing rolling periods.
- Expose estimated 1RM, period volume and top logged weight with honest missing
  comparison/empty states; paired sets retain both sides and have no 1RM.
- Use a shared centered CRESUM wordmark, preserving the light design system.
- No storage migration, recommendations, new artwork or cross-machine merging.

Related: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`

## 2026-10-13 — Activate approved Wheel / Keypad Set-entry mockup

Status: Approved; implementation in focused PR.

Incomplete weight/repetition cells open a shared draft sheet with native wheels, exact keypad, visible +/- steps, previous completed set and explicit Save/Cancel. Save edits values only; completion/rest remains separate. Preserve bilateral values, precise decimals, snapshot identities and stored history. Initial steps: barbell total 2.5 kg, dumbbell/kettlebell 1 kg, cable/machine 5 kg, fallback 2.5 kg; reps 1. Shared AppPicker owns native feedback. Empty fields open Keypad; explicit Wheel selection initializes missing values to 0 kg / 1 rep, not a recommendation. Recommendations, preference persistence and duration/distance logging are not included. Physical iPhone acceptance remains required.

Related: PRODUCT.md, DESIGN_SYSTEM.md, ROADMAP.md.

This chronological log records approved decisions. The owning product, design, roadmap, and engineering documents remain the detailed sources of truth.

## 2026-10-11 — Goal-based weekly training programs: approved initial basis

Status: Approved — pending Git integration; implementation not started.

- The user approved the researched basis for nine Gym programs: Build muscle,
  Get stronger and General fitness × Beginner, Some experience and Experienced.
  Corrections may follow; preserve the version of any already accepted plan.
- Sources: ACSM, NSCA, ACE, HSS and NHS primary materials. Program movements
  and extracted facts are traceable; the combined CRESUM matrix is our
  adaptation, not a published or validated nine-program package from them.
- Remove Training Environment from new personalization, default to Gym, and
  keep Home workouts manual. Read legacy answers/progress compatibly.
- Retain exercises absent from the library. Library expansion is the next
  prerequisite; do not drop/substitute movements or execute unknown IDs.
- Completion uses START! to accept the shown program and open Home, without
  starting a workout. Show truthful readiness and durable-save/error states.
- Preserve existing custom routines, active workouts, History, offline access
  and schema-v1 compatibility. Targets and actual results remain separate;
  no demographic-derived weights, timed work as reps or cardio estimated 1RM.
- Use versioned authored programs and idempotent acceptance/recovery. Planned
  weekly activity stays distinct from actual completed sessions; missed days
  do not double subsequent volume. Alternative frequency variants need checked
  prescriptions before they can be offered.

Specification: [approved research and prescriptions](superpowers/specs/2026-10-11-goal-training-programs-design.md).
Delivery: [implementation plan](superpowers/plans/2026-10-11-goal-training-programs.md).
Owning rules: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`.

## 2026-10-11 — Selected Profile mockup

Status: Integrated in develop through PR #34 (merge `603a0b8549bc563c1e8a3afb748dfd6eb9296f9e`).

- The user approved Profile's generated light mockup and its implementation
  as a focused PR after Home, Workout and Progress alignment.
- Use the same brand/header language, readable type hierarchy and rounded white
  cards for existing workouts, conditional hidden-workout restoration,
  personalization, local data and About. Create follows the workout rows;
  Restore/reset are compact text actions and Personalization is a chevron row.
- Preserve all existing actions, menus, gestures, destructive confirmations,
  errors, real version metadata, offline data and the shared smooth up-arrow.
- Reuse Home's factual template projection for planned-set counts, including
  legacy defaults/unavailable references. Do not copy demo fixtures or infer
  performed sets. The mockup's About chevron is decorative, not a new route.
- No Account/Auth, cloud sync, new settings, Expo server or automatic merge.
  Native phone/Dynamic Type/gesture review remains required.

Related: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`.

## 2026-10-10 — Full-period volume curves and phone feedback

Status: Approved — pending Git integration

- 1M uses the last 30 local-calendar days for all Progress projections and the
  previous-period comparison. Longer periods retain their selected ranges.
- Keep 1W bars. From 1M onward, draw all saved workout volumes as a smooth
  shape-preserving curve on a real timestamp axis, without invented rest-day
  zeros or extrapolation. Sparse data remains explicit; selected points expose
  factual date/workout/kg details and accessible previous/next actions.
- Keep unavailable comparison in the same right-hand slot using compact
  “No data”, and explicitly darken Workout volumes heading/kg values.
- Preserve History, saved snapshots, analytics formulas and offline storage.

Related: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`.

## 2026-10-10 — Progress comparison and readable chart details

Status: Approved — pending Git integration

- Show factual signed kg volume change against the immediately preceding
  rolling calendar window. Use directional green/red indicators, neutral
  equality/no-data states and no indicator for ALL; avoid strength claims.
- Keep comparison windows adjacent without double-counting the shared
  boundary. Compare completed-set volumes, with usable-record detection and
  an explicit unavailable state rather than a fabricated zero baseline.
- Move TOP PR before the value, align value trailing edges, use consistently
  stacked day/month dates, and dark semibold bar values with white backing
  against regular gray axis ticks. Explicitly retain dark exercise names.
- Preserve existing analytics, periods, History, workout state and schema.
  Browser fixtures stay separate; native layout still needs phone review.

Related: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`.

## 2026-10-10 — Progress typography detail pass

Status: Approved — pending Git integration

- Refine font size, weight and text color against the same selected overview
  reference. Use scoped Progress type roles: 20 pt card headings, 15 pt record
  names, 13 pt periods and 11 pt regular chart labels; preserve the 34 pt screen
  title and 40 pt volume statistic.
- Use black emphasis for headings/key values, existing readable secondary gray
  for metadata, regular-weight units, a secondary-gray unselected exercise
  prompt, and stronger selected-period/wordmark weight.
- Match the browser preview to native styles. Keep other screens, analytics,
  period semantics, stored workouts and test-only fixture separation intact.

Related: `DESIGN_SYSTEM.md`.

## 2026-10-10 — Progress overview mockup fidelity correction

Status: Approved — pending Git integration

- The user selected the overview screenshot as the exact Progress reference
  after reviewing the merged implementation. Correct the visual gaps: a single
  segmented period track with pale-blue selection, larger volume value,
  zero-based scaled chart with dashed grid, factual bar labels/short-month dates
  and narrower card insets.
- This supersedes the earlier full-blue period fill and 24 pt Progress card
  padding. Use a 40/48 pt statistic token and 16 pt Progress card insets.
- Keep analytics, identity, shared periods, full History and local schema v1.
  Demo values remain preview-only; normal-size charts fit seven bars, while
  large-text layouts may repeat the same scale across multiple plot rows.
- Match the browser adaptation to this native correction; device acceptance
  remains necessary for native sheets, Dynamic Type and dock behavior.

Related: `DESIGN_SYSTEM.md`, `PRODUCT.md`, `ROADMAP.md`.

## 2026-10-10 — Selected Progress mockups

Status: Approved — pending Git integration

- Use the approved overview, selected-exercise performance and workout-volume
  sheet mockups as Progress's presentation reference in the Home/Workout style.
- Lead with training volume, then estimated records and logged performance.
  Use existing tokens, spacious white cards, wrapping period controls, factual
  bar values and quiet logged-set/detail rows. Standardize the selected period
  to the existing primary-blue fill; generated controls vary slightly.
- Preserve calculations, identity, shared period semantics, all detail sheets,
  empty states, full History and local schema v1. Mockup data stays test-only;
  no new analysis tabs, muscle map, recommendations or analytics are included.
- Native sheets and Dynamic Type require phone acceptance.

Related: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`.

## 2026-10-10 — Reorder exercises in the active Workout program

Status: Approved — pending Git integration

- Expanded program rows support hold → light haptic and restrained jiggle →
  vertical drag → release to save the position. Stop motion after drop/cancel
  and keep the list open after reorder; regular tap still selects/collapses.
- Persist only the active session's order, retaining the current exercise by
  snapshot ID, set values/completions and rest deadline. Do not edit the source
  template, previous History, or schema v1. Progression uses the reordered list.
- Respect Reduce Motion, provide accessible Move up/Move down, and cancel
  interrupted or saving-disabled gestures. Native vibration/gesture/edge-scroll
  acceptance requires phone review; the chat demonstration uses test data.

Related: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`.

## 2026-10-10 — Selected Workout reference and focused program navigation

Status: Approved — pending Git integration

- Adopt the approved light Workout preview through the existing native screen:
  CRESUM header, elapsed badge, factual summary, spacious exercise card and
  tinted rest card. Keep English Core copy and existing catalog names.
- The user approved the preview with one correction: hide the planned exercise
  list by default. Show the current exercise and **All exercises** to expand
  the full ordered program. **Collapse** closes it; selecting an exercise,
  automatic progression and a new session return to the focused view.
- Expansion is local presentation state only. Preserve entered/completed sets,
  rest deadlines, add/remove-set confirmation, Exercise Library, Next exercise,
  finish/save confirmation, offline persistence and recovery. No fixture data,
  schema migration, new recommendation or pause feature is included.
- Synchronize the approved rules and implementation in a focused PR to
  `develop`; physical-device visual review remains separate from chat approval.

Related: `DESIGN_SYSTEM.md`, `PRODUCT.md`, `ROADMAP.md`.

## 2026-10-09 — Selected Home screenshot alignment

Status: Approved — pending Git integration

- The user selected the earlier greeting/dashboard screenshot as the Home
  reference and approved changing existing CRESUM code, Home first.
- Adopt its light spacious greeting, hero, paired summary cards and training
  week using existing native architecture and tokens. ChatGPT chrome is excluded.
- Four-week stats use trailing 28 local calendar days. Monday–Sunday completion
  marks derive from valid completed History, not a schedule; today is distinct.
- Do not hardcode identity, demo metrics, unsupported workout duration or a
  “Today” assignment. Keep existing English copy, latest results, templates,
  offline persistence and Start/Resume behavior. Other screen restyling remains
  separate. No storage migration, recommendation engine or Expo server launch.

Related: `DESIGN_SYSTEM.md`, `PRODUCT.md`, `ROADMAP.md`.

## 2026-10-05 — CRESUM Male Outfit Presets v1

Status: Approved

Decision: CRESUM Male Master identity is independent from clothing. Two approved Male outfit presets exist: `cresum-male-outfit-blue-gray-v1` revision `1` is active for the first-slice Male Technique profile; `cresum-male-outfit-black-v1` revision `1` is a stored alternative with the historical unspecified sock convention (`null`). Outfit selection is explicit, participates in provenance/hash/staleness and remains locked across START/FINISH. The approved reference image stays external; no binary asset or biomechanics/Core change is included.

Related: `EXERCISE_ASSETS.md`, `DESIGN_SYSTEM.md`, `lib/exercise-assets/specifications.ts`

## 2026-10-03 — First-slice Exercise Asset production profile boundary

Status: Approved — pending Git sync

Decision: Keep the existing Library/adapter authoritative for canonical variant identity and `EXERCISE_BIOMECHANICS.md` authoritative for general movement constraints. The first Male Technique View production profile may select consistent equipment geometry, wrapped thumbs and modest fixed torso presentation within those constraints, without backfilling catalog qualifiers or asserting universal biomechanics. The foundation produces deterministic packages and QA-bound immutable approval evidence; it does not generate images or authenticate human reviewers. Revised assets require a new draft/revision and full QA.

Related: `EXERCISE_BIOMECHANICS.md`, `EXERCISE_ASSETS.md`, `lib/exercise-assets/specifications.ts`

## 2026-10-03 — Lat Pulldown Biomechanics Specification v1

Status: Approved — pending Git sync

Decision: `EXERCISE_BIOMECHANICS.md` specifies the three exact Lat Pulldown variants as the biomechanics source of truth for future START/FINISH assets and QA. The legacy `lat-pulldown` remains unspecified. This documentation task does not generate or approve production images or change catalog muscle metadata.

Related: `EXERCISE_BIOMECHANICS.md`, `EXERCISE_LIBRARY.md`, `EXERCISE_ASSETS.md`

## 2026-10-03 — First exact Lat Pulldown variant pack

Status: Approved — pending Git sync

Decision: Add three separately identified Lat Pulldown configurations (wide pronated bar, close neutral V-handle, reverse/supinated grip) to the flat library and existing family adapter. Keep the original `lat-pulldown` unspecified and its legacy alias unchanged. Encode only justified grip, width, and attachment details; preserve separate Progress identities, schema v1, and historical snapshots. Exact biomechanics and production assets remain later stages.

Related: `EXERCISE_LIBRARY.md`, `EXERCISE_ASSETS.md`

## 2026-10-02 — Exercise Family / Variant architecture

Status: Approved

Decision: Evolve the existing 58-record flat catalog toward stable exercise families and mechanically meaningful variants. Preserve existing IDs and schema-v1 snapshots; generic old IDs retain unspecified meaning, while new exact variants get new IDs. Do not silently merge different variants in Progress. Implementation is future work.

Related: `PRODUCT.md`, `EXERCISE_LIBRARY.md`, `ROADMAP.md`

## 2026-10-02 — Exercise Asset production and naming

Status: Approved

Decision:

- Use separate START/FINISH and Male/Female assets with a naming direction based on family, variant, phase, and model, without muscle-group names or historical ID renames. Preserve pair and master-reference consistency; keep production status separate from catalog metadata.
- Preserve the future chain Exercise Library → Exercise Variant → Biomechanics Specification → Visual Specification → Prompt Builder → Image Generation → Biomechanics/Visual QA → Asset Tracker → Approved Production Asset. This sync defines no implementation schema, generator, Prompt Builder, Visual Specification, tracker, or production asset.

Related: `EXERCISE_ASSETS.md`, `EXERCISE_LIBRARY.md`, `DESIGN_SYSTEM.md`

## 2026-10-02 — Anatomy / Muscle View semantics

Status: Approved

Decision: Use gray neutral anatomy and one red family with stronger Primary and lighter Secondary intensity, mapped to the exact exercise variant. Male/Female share muscle and calculation semantics. Keep metadata, mapping, load calculation, and rendering separate; do not imply direct biological measurement. Rendering is future work.

Related: `DESIGN_SYSTEM.md`, `EXERCISE_LIBRARY.md`

## 2026-10-02 — Exercise Asset Biomechanics QA

Status: Approved

Decision: Technical correctness for the exact variant outranks visual beauty. An asset is approved only after the applicable biomechanics and START/FINISH consistency checks; generation alone is a draft. The dedicated asset document owns the acceptance gate and tracker lifecycle. QA integration is future work.

Related: `EXERCISE_ASSETS.md`, `AGENTS.md`

## 2026-10-02 — Modular, replaceable, feature-driven architecture

Status: Approved

Decision:

- Extend modular/replaceable boundaries beyond Home where they improve safety and independent evolution, while keeping domain logic separate from screen placement and avoiding a speculative rewrite.
- Reuse tokens/components. Feature Flags control experiments and rollout; capabilities/entitlements control availability and remain separate from billing sources.

Related: `PRODUCT.md`, `AGENTS.md`, `ROADMAP.md`

## 2026-10-02 — Motion supports meaning

Status: Approved

Decision:

- Make CRESUM feel alive, not animated: motion explains interaction, confirms action, or clarifies state change without slowing workout logging.
- A swipe-discovery hint is small, temporary, limited to the first suitable row, stops after discovery or a few visits, respects Reduce Motion, and can be controlled independently. Exact motion values remain experimental.

Related: `DESIGN_SYSTEM.md`

## 2026-10-02 — Muscle Load Concept Architecture v1

Status: Approved

Decision:

- Separate canonical taxonomy, exact variant mapping, factual completed sets, stimulus/contribution, raw and period aggregation, normalization, and rendering. The renderer does not calculate training meaning, and normalized UI values are never summed as raw load.
- Keep MuscleGroup separate from VisualRegion; Male/Female share analytical IDs and math. Identify mapping/model versions without approving final taxonomy, coefficients, formulas, thresholds, or migrations.

Related: `PROGRESS_ANALYTICS.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`

## 2026-10-02 — Entitlements, referrals, and recognition systems

Status: Approved

Decision:

- Keep plans/billing separate from capabilities/entitlements; paid and granted access remain distinguishable, and Feature Flags are not entitlements. Core logging, existing History, and own-data export are not subscription hostages.
- Referral value follows confirmed paid conversion and accounts for refunds; exact economics remain deferred.
- Keep Achievements/Badges/Challenges separate from commercial Rewards. Gamification supports genuine consistency without attention-heavy pressure; exact catalogs, XP, thresholds, plans, prices, and limits remain deferred.

Related: `PRODUCT.md`, `ROADMAP.md`, `AGENTS.md`

## 2026-09-29 — Account & Cloud Sync v1 architecture

Status: Approved

Decision:

- Keep CRESUM account-optional and offline-first. A local workout save succeeds independently of cloud sync; first sign-in merges valid local and cloud data rather than replacing either or asking users to choose a source.
- Target Supabase/Postgres with normalized user-owned entities, RLS, versioned migrations, stable offline IDs, explicit revisions, deletion tombstones, a durable entity-intent queue, pull/merge-before-push sync, idempotent retry, and entity-specific conflicts. Keep Core/local schema v1 behind a Sync Adapter/Mapper; active workouts remain device-local in Sync v1.
- Separate auth status from sync status and Sign Out from Reset local data and future Delete Account. Profile communicates simple sync state; temporary failures do not block local History/Progress or sign users out.
- Deliver Account/Auth Foundation, Cloud Schema + Sync Foundation, then History Backup + First Sync as separate PRs. Defer custom-workout/profile sync, conflict UX, account deletion, and any active-workout backup.
- Canonical Exercise Library metadata is product data, not per-user sync data; historical snapshots retain their meaning. Deferred, unmerged Calibration PR #17 is not a dependency or completed checkpoint.

Implementation: Documentation-only architecture sync; no Supabase code or Core readiness change.

Related: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`, `INFRASTRUCTURE.md`

## 2026-09-25 — Guided Workout Builder

Status: Approved

Decision:

- Create a custom Workout through focused steps: Workout Name → one Exercise Library selection → planned sets/optional starting weight → composition → Save Workout.
- Back preserves the local draft; only Save persists. Reuse the flow for custom workout editing where safe, retain built-in protection and explicit delete confirmation.
- Keep legacy templates valid through optional planned configuration in schema v1. Planned values may prefill a new workout but never count as completed work or rewrite history.

Implementation: Guided Workout Builder

Related: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `WORKOUT_TEMPLATES.md`

## 2026-09-25 — Future first-workout calibration and adaptive progression

Status: Approved

Decision:

- Future onboarding may lead into a conservative calibration/first workout, collect actual exercise-specific performance and simple perceived difficulty, establish a baseline, and adapt later proposed sets/load from actual history.
- Height, body weight, and sex alone do not justify a precise working weight. Recommendations must be explainable, avoid false precision, and always allow manual override; actual performed values remain historical truth. Muscle Map may be one signal, never ground truth.
- Calibration, difficulty feedback, and recommendations are not part of Guided Workout Builder and must not delay Core unnecessarily.

Implementation: Future, not this PR

Related: `PRODUCT.md`, `ROADMAP.md`

## 2026-09-25 — Modular dashboard / widget architecture

Status: Approved

Decision:

- Compose dashboard content from independent, stable-identity modules in a
  constrained grid with explicit supported sizes. Placement never owns domain
  logic; screen structure such as the header and navigation stays structural.
- Use the polished Home as the first consumer without changing its workout
  behavior or factual content. Inspired by iOS widget organization, not its
  visual design or system widgets.
- Defer reorder/show-hide, size controls, drag/drop, layout persistence/sync,
  and any schema change to separately approved work.

Implementation: Modular Dashboard Foundation

Related: `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`

## 2026-09-24 — Exercise-specific Estimated 1RM series

Status: Approved

Decision:

- For a selected exercise, show one explicitly estimated Epley 1RM point per completed workout: the highest valid completed-set estimate for that exercise in that workout.
- Date the point by workout `finishedAt` and retain the source weight × reps. For equal estimates, prefer later `completedAt`, then stable ID/order. Zero is valid; one point is not a trend.
- Reuse the selected Progress period and stable exercise identity. Do not claim measured strength, percentage growth, or a new PR definition.

Implementation: Exercise-Specific Estimated 1RM Time-Series

Related: `PROGRESS_ANALYTICS.md`

## 2026-09-23 — Training volume visualization

Status: Approved

Decision:

- Keep at most seven recent, separately dated workout-volume bars in the selected Progress period, with a way to inspect every qualifying workout in that period.
- Identify full-period entries by saved completion date/time, workout name, and volume in kilograms; do not merge same-day workouts.
- Represent zero volume as zero height, not a fabricated positive bar. Keep History independent.

Rationale:

- Make the existing volume visualization truthful without defining another analytics metric.

Implementation: Training Volume Visualization

Related: `PROGRESS_ANALYTICS.md`

## 2026-09-23 — Exercise-specific logged performance

Status: Approved

Decision:

- The first exercise-specific Progress view shows factual saved performance over time: workout date, completed valid sets, weight and repetitions.
- Do not infer strength growth from weight alone or add a Strength Score, percentage improvement, or an unapproved "best set" metric.
- Keep Estimated 1RM explicitly estimated; a new Estimated 1RM trend is outside this task.

Rationale:

- Let users inspect what they actually logged without imposing an unsupported interpretation.

Implementation: Exercise-Specific Logged Performance Foundation

Related: `PROGRESS_ANALYTICS.md`

## 2026-09-23 — CRESUM product brand

Status: Approved

Decision:

- Change the user-facing product name from FitFlow to CRESUM.
- Defer technical identifiers and persistence naming to a separate focused migration task.

Rationale:

- Establish the approved product identity without risking existing storage or platform configuration.

Implementation: Product documentation now; technical rename later

Related:

- `PRODUCT.md`
- `DESIGN_SYSTEM.md`

## 2026-09-23 — Progress periods

Status: Approved

Decision:

- Use `1W · 1M · 3M · 6M · 1Y · ALL`, defaulting to `1M`.
- Finite periods roll back from explicit `now` by the corresponding local-calendar week, month(s), or year, with end-of-month and leap-year clamping.
- Include both ends of `[start, now]`; `ALL` includes all valid completed workouts through `now`; future workouts are excluded.
- Select periods by completed workout `finishedAt`. The selection scopes Progress analytics while History remains the complete archive.

Rationale:

- Keep period metrics truthful across timezone and calendar transitions without altering saved workouts.

Implementation: Progress Period Foundation

Related:

- `DESIGN_SYSTEM.md`
- `PROGRESS_ANALYTICS.md`

## 2026-09-21 — Adaptive Weight Input

Status: Approved

Decision:

- Support Recommended, Keypad, and Wheel Picker modes while retaining exact manual entry.
- Allow equipment-aware quick increments without defining a universal or complete increment table yet.
- Base future recommended weights primarily on exercise-specific history, expose customization, and prefer an insufficient-history state over a fabricated confident load.

Rationale:

- Preserve fast premium interactions without taking precise control or honest uncertainty away from the user.

Implementation: Later

Related:

- `PRODUCT.md`
- `DESIGN_SYSTEM.md`
- `ROADMAP.md`

## 2026-09-21 — Muscle Heat Map semantics

Status: Approved

Decision:

- Use a standard red intensity convention for estimated training load or stimulus.
- Do not present the visualization as literal growth, injury, medical recovery, or biological measurement.
- Keep canonical muscle metadata, load calculation, and rendering separate.

Rationale:

- Make intensity legible while avoiding unsupported physiological claims.

Implementation: Later

Related:

- `DESIGN_SYSTEM.md`
- `ROADMAP.md`

## 2026-09-21 — Explainable Training Insights

Status: Approved

Decision:

- Present Training Insights as Result → Analysis → Suggestion.
- Support a “Why?” explanation of the principal signals without fake precision or invented scientific certainty.

Rationale:

- Keep future guidance understandable, cautious, and actionable.

Implementation: Later

Related:

- `PRODUCT.md`
- `DESIGN_SYSTEM.md`
- `ROADMAP.md`

## 2026-09-21 — Suggested Next Workout timing and inputs

Status: Approved

Decision:

- Treat Suggested Next Workout and the Recommendation Engine as future capabilities that must not delay CRESUM Core.
- Allow recent history, estimated muscle load, goals, equipment, and legitimate recovery information as signals.
- Never treat the Muscle Heat Map as ground truth or simply select the least-loaded muscle.
- Preserve Customize before Start Workout and adaptation after subsequent workouts.

Rationale:

- Keep current Core delivery focused while retaining a safe path to personalized guidance.

Implementation: Future

Related:

- `PRODUCT.md`
- `ROADMAP.md`

## 2026-09-21 — Approved decision Git sync workflow

Status: Approved

Decision:

- Use Approved → Approved — pending Git sync → Codex documentation sync → implementation/checks → commit/PR → GitHub canonical after integration.
- Store durable rules in their owning repository documents and use this file only as the chronological record.

Rationale:

- Prevent approved decisions from existing only in transient conversation history.

Implementation: Now

Related:

- `AGENTS.md`

## 2026-09-25 — Onboarding Foundation and persistence boundary

Status: Approved

Decision:

- Welcome offers Personalize my training and Set up workouts myself as distinct paths; self-setup reuses the Guided Workout Builder and completes only after successful custom-workout creation.
- Personalization collects goal, experience, environment, and optional body details in resumable steps; Skip is not a permanent opt-out and Profile can reopen it.
- Persist only onboarding version, status, step, and partial answers under a separate local key. Keep `fitflow_state_v1` and `schemaVersion: 1` unchanged.
- Active workouts, history, or custom workouts bypass first-run onboarding; built-in templates alone do not. Damaged onboarding storage must not corrupt or block workout/history storage.
- Do not infer exact working weights from demographics. Calibration and Recommendation Engine remain future work.

Rationale:

- Give new users a low-friction, truthful start while preserving existing users' data and Workout Engine invariants.

Implementation: PR #16 Onboarding Foundation

Related:

- `PRODUCT.md`
- `DESIGN_SYSTEM.md`
- `ROADMAP.md`

## 2026-09-25 — Complete local data reset

Status: Approved

Decision:

- Profile → Data exposes **Reset local data** with destructive styling and explicit confirmation. It is not **Delete Account**; the two actions remain separate when Account + Cloud Sync arrives.
- After pending writes settle, temporarily back up the raw values of `fitflow_state_v1`, `cresum_onboarding_v1`, `fitflow_history`, `fitflow_active`, and `fitflow_templates`; delete and verify them. The separately approved hidden-built-in preference is also included in the complete device reset. Only then clear in-memory state and return to the true first-run Welcome screen.
- On failure, attempt to restore the backed-up values, retain the current in-memory state, and show an error. Cancel is a no-op. Keep workout persistence at schema version 1.

Rationale:

- Ensure a real device-local reset without accidental loss or re-import of legacy data, while avoiding a misleading cloud-account deletion claim.

Implementation: PR #16 Onboarding Foundation

Related:

- `PRODUCT.md`
- `DESIGN_SYSTEM.md`

## 2026-09-25 — Workout list contextual interactions

Status: Approved

Decision:

- A manageable workout row uses tap for Start/Resume, swipe left for concise quick actions, and long press for all available actions; provide an accessible non-gesture menu and leave swipe right unassigned.
- Custom workouts support Edit (including rename), Duplicate, and confirmed Delete. Built-in definitions remain immutable; Duplicate/Customize creates an independent custom workout, while Hide removes the built-in from the visible list without deleting its canonical definition.
- Persist hidden built-in IDs separately from workout schema v1, restore them from Profile, and clear that preference during Reset local data. Hide/delete never rewrites active or historical workout snapshots.

Rationale:

- Make workout management compact and native-feeling while preserving canonical built-ins, historical truth, and the existing persistence boundary.

Implementation: PR #16 Onboarding Foundation (focused UX correction)

Related:

- `PRODUCT.md`
- `DESIGN_SYSTEM.md`
- `WORKOUT_TEMPLATES.md`

## 2026-10-09 — Align the existing native app with the Core demo

Status: Approved — pending Git integration

Decision:

- Adopt the latest source-aligned Core demo as the presentation reference for the existing React Native/Expo application. Keep the working app in the existing repository and architecture.
- Use wrapping exercise/period selectors and recent-volume columns, bounded centered screen content, full Home template previews, and fractional Home volume summaries. Reuse the current theme and native components.
- Preserve existing features absent from the demo for later integration. Keep actual workout/history data, offline persistence, active-workout recovery, onboarding, library and workout management, and detailed analytics intact. No separate web client or storage migration is part of this change.

Rationale:

- Make the approved demo presentation part of the working app without removing capabilities or replacing real data with simulated state.

Related:

- `DESIGN_SYSTEM.md`

## 2026-10-10 — Compact History and independent filter

Approved by the user's implementation request: History defaults to three newest
saved workouts, with a filter below the results. A separate window offers a
recent-workout count wheel (All instead of zero, then 1…saved count) or an
inclusive From/To date range defaulting to seven calendar dates including today.
Circular green-check selectors choose one criterion. Show applies and returns;
cancelling leaves applied results unchanged. Picker Back discards unfinished
picker changes. Workout details retain the filter on return. Progress periods,
stored snapshots and schema v1 are unaffected; All exposes the full archive.
Status: approved — pending Git integration and native wheel/sheet/phone QA.

## 2026-10-11 — Compact exercise graph and section navigation

The user approved moving the History filter directly below its heading, before results; this supersedes the 2026-10-10 bottom placement. Logged exercise performance now presents the existing estimated 1RM series as weekly bars and selected-period curves from 1M onward, with all estimates and actual completed sets in separate detail sheets. The up-arrow appears after scrolling, first returns to the current section start, then to the page top; manual scrolling resets this sequence. Saved data, exercise identity, formulas and workout flow remain unchanged.

## 2026-10-11 — App-wide smooth return control

The user extended the approved up-arrow to all application pages and requested smooth upward scrolling similar in feel to ChatGPT. Use shared vertical scroll/list wrappers across screens and detail sheets, preserving the native ref and scroll/layout callbacks required by active-workout reordering. Native animated scroll supplies easing; Reduce Motion disables animation. Existing section/page two-step navigation remains; single-section lists return to their start. Horizontal filters, number wheels and their compact header scroller remain independent controls. Exact ChatGPT velocity is not measurable here; perceived pace requires device acceptance. No workout/domain/storage changes.

## 2026-10-11 — Starter-program implementation checkpoint

Following approval of PR #35, the nine Gym variants are implemented as a
versioned catalog. Four required exercise variants retain new stable identities;
unloaded Step-up is explicitly a CRESUM adaptation of the source movement.
Targets are separate snapshots from actual values. Paired left/right results
require both actual counts, include their sum in volume and exclude combined
Epley estimates. Existing saved unilateral accounting remains unchanged.

START! accepts the reviewed plan through a recoverable roll-forward journal,
installs its complete routine batch, saves personalization and opens Home with
no active session. A canonical installation marker prevents deleted or edited
routines from being overwritten during retry. The planned week is independent
of actual completion statistics and supports explicit slot-linked workouts.
Phone/accessibility review and GitHub integration are still outstanding.

## 2026-10-11 — Profile identity and body-weight follow-up

User requested the compact WORKOUTS wordmark entry and separate saved-routines page, consistent dark primary text, stored-name Home greeting and new first-run order: Welcome/name → optional DOB/height/weight → Goal → Experience → START!. DOB replaces age input with compatible legacy reads; birthday greetings remain deferred. Starting body mass seeds its own factual journal once; current measurements drive a neutral Progress curve independently of training volume. Existing management, manual setup, History and shared smooth return control remain. Status: implemented on feature branch, pending PR integration and physical-phone QA.

## 2026-10-11 — Shared Apple wheels, Profile library and monthly Home calendar

Approved for implementation by the user's explicit request. Replace date keyboard entry with shared day/month/year wheels and confirmed drafts. Use local native UIPickerView on iOS, discrete selection feedback and the system-managed wheel click, without undocumented sound IDs; shared snapping fallback elsewhere. Require physical-device/native-build validation. Profile opens the complete existing catalog through EXERCISE LIBRARY directly after WORKOUTS. Home displays its factual week above the primary workout and offers a full-month completion calendar. Preserve exercise identities, saved workouts and History semantics; no new planning subsystem.

## 2026-10-12 — Exercise Technique mockup approved; weight entry deferred

User approved Library right-hand square thumbnail + Technique label, page-sheet instructions and enlarged START/FINISH viewer. Requested source-grounded execution and common mistakes for all exercises; images remain placeholders until available. Implement a separate offline technique catalog with per-entry references/adaptation notes, preserve generic identities and Add/selection semantics, and reuse the guide from active Workout. No logging/storage rewrite or unreviewed image production. Native viewer image gestures/transitions await reviewed assets; current guide uses native slide and phase buttons. Weight-entry mockup is retained as a deferred draft. Pending focused PR integration and phone/editorial QA.

## 2026-10-13 — CRESUM technical branding with installation compatibility

Status: Approved — pending Git sync and repository administration

Decision:

- Extend the approved product rebrand to the app display name, npm package,
  Expo slug, current product documentation, and primary URL scheme.
- Keep existing storage keys, schema version 1, installed iOS/Android IDs,
  and the legacy URL scheme so rebranding cannot hide workouts or split the
  installed application. These are compatibility identifiers, not product copy.
- Rename the GitHub repository to `FazuzuDE/CRESUM` through an authorized
  administration surface, then update verified source URLs and local remotes.
  The content PR alone does not perform this administrative operation.

Related: `REBRANDING.md`

## 2026-10-15 — Audit follow-up: consistent estimated records

Continue the approved reliability audit after merged clock safety (#47) and active-workout discard (#48). Preserve Epley and periods, but apply positive external-load/non-paired estimate eligibility to Progress, logged performance and Library alike. Keep zero and paired logs/volume intact. Resolve equal estimates by later completion, encoded workout/exercise/set IDs and saved indices through a shared comparator. TOP PR remains the largest eligible estimate in the selected period, not a new measured/lifetime record. No historical rewrites, migrations or dependencies. Implementation on focused branch; native phone acceptance remains pending.

## 2026-10-15 — Offline file backup approved and implemented

User approved local export and confirmed safe restore before cloud backup. Versioned JSON includes the five local document families and active session; exclude auth/unrelated keys. Validate before preview, replace rather than merge, reject current active-session overwrite and unsaved changes, preserve memory on export/preflight failure. Persist/verify the exact old snapshot as a rollback journal before any replacement; recover before app loads and block writes if rollback is incomplete. Shared file adapters use SDK-matched native Files/share modules with a web fallback. Restore completion or an ambiguous committed-write error reloads coherent storage only after a saved-state preflight; newest sidecar errors are read live after draining. Physical native picker/share/crash acceptance remains pending.

## 2026-10-15 — Profile backup mockups approved for the next PR

After merging #50, the user requested Profile implementation matching the generated mockups in #51. Approved scope: one Backup & restore menu row, a dedicated backup page, every-workout/weekly/monthly automatic-backup options, additive file-based History import with preview and skipped duplicate workout IDs, and a separate full-replacement Restore all data action. Preserve existing History and all #50 recovery safeguards. Actual scheduling, copy destination and last-success status must be implemented truthfully; the UI must not imply unsupported background or cloud behavior. Status: implemented in #51 — pending Git integration. Actual copies alternate two verified native app-document files, ordered by sequence independently of wall-clock changes. Scheduling runs while open/next opened, defaults off and rechecks live policy after draining writes. Import reuses the rollback journal and preserves existing workout IDs. Reset disables policy while explicitly retaining saved files. Native phone acceptance remains pending.

## 2026-10-15 — Resume Account/Auth after merged Profile backup

User confirmed #51 merged and approved continuation toward staged cloud backup. Merge verified at `3e6a78895b5c11c01ffc5b097eabcc9afc71817f`. Reuse frozen auth checkpoint `618c7e202ec5e673a404c382c5438b3730682adf` through a new branch on current develop, preserving the original checkpoint. First focused PR integrates optional six-digit in-app Email OTP and a compact Profile Account page; keep one auth owner above LocalDataGate and exclude auth storage from Core backup/reset. Sign Out preserves workouts, Apple/Google stay disabled, and account connection makes no cloud-backup claim. Real custom-SMTP OTP and native session acceptance remain unverified. Cloud schema/RLS/queue and History first sync follow separately. Status: implemented and automated checks passed on integration branch — pending Git integration and external acceptance.

## 2026-10-15 — Development Email OTP settings confirmed

User authorized setup, connected Supabase and explicitly confirmed changing the existing development project's OTP from 8 digits / 3600 seconds to 6 digits / 600 seconds. The existing paused `cresum-dev` project was restored; healthy status, database connectivity and saved OTP parameters after Dashboard reload were verified. Public client config stays in the ignored local environment file. Email confirmation remains enabled. The user has no domain yet; custom SMTP is disabled and the current sign-in template sends a link, so domain/Resend setup, OTP templates, real delivery and native acceptance remain pending. No paid plan/domain purchase, real OTP email, schema/RLS migration or cloud sync was performed. Status: external settings applied — documentation pending Git integration.

## 2026-10-15 — Continue cloud foundation; defer domain/mail

User confirmed #52 merged (verified `8f2029430b7d19201d78e2a39f150e530da1a4c6`),
deferred domain purchase/SMTP and requested continued development. Continue the
approved Cloud Schema + Sync Foundation stage with normalized completed-history
tables, explicit owner RLS/grants, immutable identities, revisions/tombstones and
durable per-account local intent metadata. Preserve repeated nested historical
IDs by position. Guard late acknowledgements with account generation, entity ID
and local sequence. Reset clears metadata through the existing rollback flow;
auth/device identity and Core backup journal stay compatible. No transport is
activated and no migration is applied remotely before Git review/integration.
History publication/merge and recovery activation follow separately. Status:
implementation prepared on focused branch — pending Git integration and external acceptance.

## 2026-10-15 — GitHub rename verified

The owner renamed the repository to `FazuzuDE/CRESUM`. The new PR #52 URL and
`develop` merge commit were verified. Update current source links, the local
Git remote and picker podspec to the new address, preserving installed app IDs,
legacy storage keys and `fitflow://` compatibility. External repository-bound
integrations require their own verification. Status: links updated — pending
Git integration.

## 2026-10-15 — History protocol after merged #53; disaster recovery at release

User confirmed #53 merged and requested continued development. Merge verified
at `c1f757280e3ec247d5ca353a4c373af4ad6a0bca`. Split History first-sync at
the atomic server protocol boundary: lossless Core mapping, owner-scoped
revision checks, idempotent mutation receipts, complete aggregate publication
and ordered pulls precede app activation/recovery/account-provenance wiring.
Public wrappers are invokers; narrowly privileged implementations stay private
and direct client writes are revoked by the new migration. No active-session
sync or additional account client is introduced.

The user explicitly deferred independent backup infrastructure until release;
record off-platform database copies and a verified restore drill as a release
gate, retaining offline Core and file export. Status: protocol prepared —
pending Git integration; app sync and real email remain inactive/unaccepted.

## 2026-10-15 — Activate completed-history sync after merged54

User confirmed54 merged; verified `84e7fe59bb03337084e38c8380c058f317c0af32`.
Continue the approved History integration in Profile Account & Sync. Explicit
Enable assigns unowned history to the selected account; durable account claims
keep known other-account history separate. Pull first, preserve local divergence,
use stable request fingerprints/tokens, then verify Core writes before advancing
cursors. Bind every SDK request to the captured user's token, with a15s deadline.
Use lazy SDK-matched expo-crypto SHA-256/UUID, preserving offline Core.

Import/restore/reset persist a cloud pause and drain writes without waiting on
network replies. Resume does a full reconciliation. Reset retains metadata-only
account links and pause/auth/device identity; file export excludes them. Temporary
archive/export operations only suspend. The existing protocol is deployed to dev,
with its generated timestamp reconciled by exact SQL hash to the committed
version. No fixture users or real email was created/sent. Status: implementation
on focused branch, pending final checks/review/Git integration and external QA.

### 2026-10-16 — Secure IDs for new workouts approved

The user approved UUID v4 for new workouts after reviewing the existing
timestamp/Math.random generator and owner-scoped cloud identity. Inject lazy
expo-crypto randomUUID through WorkoutStore's existing engine ID-factory seam.
Preserve every existing ID through load/resume/Finish/export/import; do not
migrate historical data or add dependencies/schema changes. Secure-generation
failure leaves Core unchanged rather than silently using the weak generator.
Native crypto is now also used on new offline workout starts; new device builds
must include the already-declared module. Conflict-resolution design remains a
separate proposal, not an approved implementation in this change.

### 2026-10-16 — Simplified conflict-resolution UX approved

The user approved automatic ordinary merges and an explicit comparison only for
genuine divergence, with per-version choice and Decide later. Keep both moves
under More options with a duplicate-statistics warning. Time remains context,
not automatic overwrite authority. Confirm replacement, refresh stale choices,
and preserve account/active/recovery boundaries. This supersedes the earlier
proposal to emphasize Keep both as the main action. Implementation proceeds
through the focused design/plan and PR workflow, with native/device QA separate.

Implementation uses one atomic owner-scoped server resolution with exact private
replay snapshots, replacing the proposed multi-publication client saga. Stable
metadata-only device intents recover timeout/ambiguous Core writes before normal
sync. A new UUID is created once for Keep both; only the root identity changes.
Receipt storage/retention and native acceptance remain release gates. No live
database changes are included in branch implementation.

### 2026-10-16 — Merged conflict protocol deployed to cresum-dev

After the user merged PR #57 and resumed development, apply its exact SQL to the
existing cresum-dev project. Verify predecessor/source hashes, owner/session and
revision guards, authenticated-only execution and unchanged direct-write grants.
Align only the connector-generated migration record with the committed canonical
version after an exact name/hash match; do not rerun the migration. Probe with
transactions that roll back and do not create fixture accounts/workouts or send
email. Security-advisor findings match the prior baseline. Native/two-device/mail
and disaster-recovery release gates remain unchanged; the source preview is not
evidence that those gates passed.

### 2026-10-16 — Complete the approved comparison summaries

After deployment verification, the user resumed development of the remaining
comparison-card summary item. Show completed-set count and recorded volume on
both version cards using the existing engine/metrics helpers. Exclude unfinished
sets, preserve valid zero-weight volume, and distinguish unavailable volume from
partial coverage. This completes the already approved comparison design rather
than changing resolution choices or saved data. Keep the implementation focused
on presentation and tests; no new dependency, schema or protocol is needed.

## 2026-10-16 — Account deletion server foundation after #59

- User confirmed #59 merged and requested continued development after the account-management roadmap discussion.
- Deliver server deletion and client confirmation as separate focused PRs. The server target comes from verified Auth, with a matching expected-account confirmation guard and hard-delete API.
- Preserve all local Core data/files/provenance. Verify owner cascades and another account's exact snapshots in disposable PostgreSQL.
- This branch does not deploy the endpoint, delete live accounts, expose a Profile button or claim device acceptance. Client lifecycle/confirmation remains the next delivery.

## 2026-10-16 — Profile account deletion after merged #60

- User confirmed #60 merged and approved continuing with Profile confirmation, sync stopping and local-data preservation.
- Add typed DELETE tied to the named account. Keep the build-time rollout disabled until reviewed server deployment/gateway verification; do not deploy or delete live users in this client task.
- Persist metadata-only pending/confirmed state outside Core backup/reset, fence owner sync across restart, and require a matching server acknowledgement before owner-specific session cleanup.
- Preserve local workouts/files/provenance and account B on late account-A completion. Recover confirmed cleanup locally without repeating deletion; unconfirmed network outcomes remain truthful and require explicit user retry.
- Reuse existing tokens/coordinator, add no dependency/schema migration, and close #60's additional SDK error-translation regression coverage.

## 2026-10-16 — Deployment checkpoint after merged #61

- User approved the next account-deletion rollout stage. Reviewed function source
  deployed to cresum-dev, active version 1, verify_jwt enabled; exact source
  readback, preflight and unauthenticated rejection verified.
- Keep client rollout off pending a real disposable test-user session and
  successful owner-bound deletion, then device acceptance. No existing user was
  deleted; no test user or email was created. See ACCOUNT_AUTH for evidence.

## 2026-10-17 — Autonomous Home customization follow-up

- User postponed Dashboard/test-account deletion acceptance and requested another
  task deliverable without their participation. Deletion remains off.
- Selected the roadmap Home customization follow-up: transactional Save/Cancel,
  accessible move buttons, optional block visibility, protected primary action,
  and local persistence. Default restoration includes all blocks.
- Implementation choices: retain medium sizes and the existing grid; keep active
  program details next to Resume. Preferences survive workout reset/restore and
  stay outside backup v1/cloud. No new dependencies. Errors preserve workouts
  and saved preferences, with explicit retry/reset. Native acceptance is separate.

## 2026-10-17 — Home hold-and-drag editing approved

- After merging #63, user approved the proposed long-hold → wobble/haptic →
  drag → Done/Cancel interaction. Keep arrows as accessible alternative and
  honor Reduce Motion.
- Extend the existing local layout without changing workout state or schema.
  Inline editing guards child actions and keeps Resume/program as one block.
  The fixed edit bar preserves card position on activation; use measured heights
  and existing edge-scroll controls. Save is explicit and retryable.
- Existing sheet edits the same draft; device gesture/VoiceOver/haptic validation
  remains separate from automated source-level/native JS export checks.

# 2026-10-17 — Factual Muscle Map implementation approved

- User approved the mockup and instructed implementation. Reuse existing 17
  muscle IDs and primary/secondary catalog mappings without reclassifying them.
- Extend Progress with local read-only participation, three periods, schematic
  front/back regions and traceable completed-set details. No stored derived data.
- Count each completed journal row once, regardless of load or bilateral reps;
  retain separate per-muscle roles, aliases and exact exercise identities.
- SVG geometry is original schematic artwork, not copied third-party anatomy.
  Use Expo-compatible react-native-svg for native rendering. A realistic 3D
  anatomical asset, medical validation and native acceptance are not claimed.
- Stimulus formulas, fatigue/recovery and recommendations remain deferred.

## 2026-10-17 — Muscle Map visual revision approved

- User found the first map visually weak while its interaction appeared to work,
  and approved continuing with a curved anatomical-style SVG refinement.
- Revise original silhouette/group geometry and fixed shading in the open #65;
  retain existing counts, source-set details, periods and catalog semantics.
- Keep all 17 groups selectable through text alternatives, use unique gradient
  IDs for simultaneous overview/detail maps, and restrict calf highlights to the
  posterior calf rather than mislabeling the anterior shin.
- Rebuild the in-conversation preview for acceptance; no automatic merge.

## 2026-10-17 — Anatomical source selected; per-group layers requested

- After merged #65, the user selected the detailed grayscale anatomical
  front/back character and approved the small smooth central modesty insert.
- Requested independent muscle layers for future load-map changes. Keep the
  existing 17 group IDs, a shared canvas, source integrity and separate view/side
  parts. Deliver editable draft masks and a review tool before app integration.
- Appearance selection does not approve anatomical correctness or draft masks.
  No stimulus/recovery calculation, exercise mapping or runtime renderer changes.

## 2026-10-17 — Individually separated anatomical 3D source approved

- User approved evaluating an anatomical 3D model with separate muscles as the
  source for precise aligned front/back images, visible masks and shading.
- Preserve selected character appearance, modesty insert and existing 17 group
  semantics; individual anatomical objects may aggregate into one app group.
- Current manual masks are an experiment, not anatomical ground truth. #66 is
  retained as an unmerged draft checkpoint; this approval does not authorize its
  merge or production use of its contours.
- Validate source anatomy, separation, rights and export with a small sample
  before full adaptation. App may retain 2D presentation; live 3D/deep anatomy
  and training-stimulus algorithms are not part of this approval.

## 2026-10-17 — 3D unavailable; continue 2D

- User explicitly directed continuing with 2D while no 3D model is available.
  Defer 3D production/registration and retain it as a future option.
- Refine chest/lats/quadriceps on the selected unchanged source with anatomy
  reference notes, explicit anatomical sides and visible component masks.
- Keep #66 as Draft. Manual fitting and reference reading do not constitute
  exact anatomical segmentation or expert approval; catalog and app stay stable.

## 2026-10-17 — Raster-first chest/shoulder boundary study approved

- User rejected the coarse contour quality and approved refining one small
  region before expanding: manually annotated raster masks, derived SVG,
  shading-preserving tint and enlarged/phone-scale review on the same source.
- Keep the visible pectoral surface whole where a head separator is uncertain.
- Whole-shoulder study masks stay unassigned while anterior/lateral separation
  is unresolved. Preserve the existing 17 groups and production renderer.
- Conversion tolerance is not an anatomical accuracy measurement. No automatic
  semantic segmentation, image repair or expert acceptance is claimed.

## 2026-10-18 — Primary male anatomical character approved

- User explicitly approved the attached front/back character as the primary
  male anatomical reference. Lock the selected identity and appearance recorded
  in DESIGN_SYSTEM.md, including the grayscale surface and pelvic insert.
- The existing paired source image is retained; no rescaling or replacement is
  needed for its coordinate-aligned masks.
- User assessed the latest chest/shoulder study as improved and approximately
  80% toward acceptance; that is feedback, not an anatomical accuracy metric.
  Boundary acceptance remains pending, with user annotations offered as input.
- This approval does not merge #66, approve its masks, or replace existing
  blue-shirt Technique artwork.

## 2026-10-18 — Try contours extracted from the annotated reference

- User explicitly requested working from the provided teal-outline image.
  Extract four real raster interiors and derive SVG; do not pretend its image
  generator originally supplied vector paths.
- Align only the grayscale thorax to the fixed approved source, recording the
  transformation. Keep this result alongside the prior study for review.
- Exclude speculative dashed shoulder divisions and retain unassigned whole
  shoulder surfaces. No production integration or anatomical acceptance follows
  from this trial.

## 2026-10-18 — Soft-edge highlight trial requested

- User assessed the reference-contour result as approximately 98% toward visual
  acceptance and requested slight edge blur and reference-like textured tint.
  This is subjective review feedback, not an accuracy score or final acceptance.
- Prepare an inward-feathered red presentation trial, preserving original
  geometry/source and providing comparison. Avoid spill onto neighboring areas.
- Decorative internal gradients do not add within-muscle load calculations;
  the reference's red/orange/yellow legend is not an approved scoring change.

## 2026-10-18 — Soft red highlight approved

- User explicitly selected **Soft red**: uniform red tint, 2-source-pixel inward
  feather, retained original texture/shading and no visible outline.
- The separate radial-gradient alternative was not selected. The review's 0.65
  opacity is a presentation setting, not a new training-load calibration.
- Record this as an approved presentation choice. Boundary review, unresolved
  shoulder assignment and the Draft status of #66 remain in place.

## 2026-10-18 — Prefer the previous clear edge after blur comparison

- User stated that **Previous edge** is better and supplied a screenshot with
  that exact option selected. It is the smooth SVG fill with ordinary
  antialiasing and no added feather, outward blur, stroke or radial gradient.
- This supersedes the earlier Soft red selection. The checked outer-blur box
  in the review had no effect in Previous edge mode; do not interpret it as
  approval of an outer halo.
- Preserve source texture and adjustable opacity. The screenshot's 100%
  saturation does not establish a new default or load-calibration rule.
- Soft alpha assets stay available as experiments. Contour/anatomical review
  and Draft #66 remain unchanged.

## 2026-10-18 — Next muscle: trapezius boundary study

- User requested continuing with the next muscle after locking the clear-edge
  presentation. Begin the posterior block with bilateral visible trapezius.
- Trace both sides independently on the unchanged source; preserve the existing
  `traps` group ID and show an enlarged/phone-scale comparison with the first
  draft. No production renderer or training calculation changes.
- New contours remain review candidates; the selected style does not approve
  anatomical boundaries or the rest of the atlas.

## 2026-10-18 — Trapezius visually accepted; continue with lats

- User responded positively to the trapezius review and requested continuing.
  Record visual acceptance of its current bilateral contours and red treatment.
- Expert anatomical review and production integration remain separate. Keep
  #66 in Draft and leave the application's existing renderer unchanged.
- Continue the existing source-boundary workflow with independent left/right
  visible latissimus dorsi masks; keep the pale lumbar area neutral. Preserve
  source identity, existing muscle IDs and the clear-edge texture-preserving
  red treatment. New lats contours remain pending visual review.

## 2026-10-18 — User-directed Gemini contour handoff

- User explicitly set the next-muscle workflow: assistant supplies the source
  image and Gemini outline prompt; user returns the outlined image; assistant
  repairs the mask against that reference and presents it for review.
- Start this handoff with the current lats review. Preserve the original image
  and prior candidates, verify alignment of returned annotations, and retain
  clear-edge red tint after mask repair. Do not regenerate the character or
  assume that a raster annotation contains exportable vector paths.

## 2026-10-18 — Separate the returned lats reference's four regions

- User requested proceeding with separate masks after reviewing the Gemini
  result. Use only the two large regions for the lats candidates; preserve the
  two smaller lower regions independently, without muscle assignment or tint.
- Extract real raster interiors and derive SVG on the unchanged source canvas.
  Record the reference hash, changed dimensions, local registration and its
  approximate quality. Do not imply an exact or expert-validated segmentation.
- Present the registered bilateral lats with the accepted clear-edge red tint
  and previous manual contours for comparison. Visual acceptance is pending;
  no production renderer, group taxonomy or calculation changes are authorized.

## 2026-10-18 — Lats visually accepted; next posterior deltoids

- User accepted the transferred bilateral lats preview ("Годится") and requested
  the next muscle. Preserve its two large reference-derived masks and current
  red presentation; the smaller inferior regions remain unassigned and untinted.
- Supply the unchanged source and an English Gemini prompt for posterior
  deltoids. Wait for the returned annotated reference before mask repair.
- Expert anatomy review, production integration and remote Git synchronization
  remain separate; #66 stays Draft.

## 2026-10-18 — Returned posterior-shoulder contours prepared for review

- User returned IMG_8200.jpeg after requesting posterior-deltoid outlines.
  Extract its two actual cyan interiors and register them to the unchanged
  approved source; preserve the returned JPEG and transfer provenance.
- Keep both surfaces separate and unassigned: the visible posterior shoulder
  cap is a candidate, not proof of a rear/lateral-deltoid anatomical division.
  Record `rear-delts` as the intended target, without replacing either group.
- Show retained texture under the existing clear-edge red tint, individual
  sides, source/outline modes and the initial atlas comparison. No acceptance
  of these new masks or production integration is implied by image submission.

## 2026-10-18 — Include the colored outline in the mask area

- User identified the inset border and explicitly directed counting the green
  outline as part of the muscle. The earlier centerline transfer lost visible
  stroke width, leaving a gray rim.
- Rebuild the current shoulder candidates to the full visible outer stroke,
  clipped to the original posterior silhouette where the annotation crosses
  the background. Preserve independent sides, source pixels and the earlier
  fill for comparison. Historical accepted masks remain untouched.
- Add a pixel-coverage regression check: it fails on the inset masks and checks
  visible-line inclusion over tissue plus containment within the body. Keep
  anatomical assignment and production integration separate from this fix.

## 2026-10-18 — Full shoulder outline fill rejected as too wide

- User reported that the full-stroke correction paints too much. Do not mark
  the full outer-stroke geometry as visually accepted or automatically final.
- Prepare a separate narrower candidate and local edge-width control against
  the unchanged source. Start at a 3-source-pixel inset, retaining the full fill
  and earlier narrow version for comparison. Final width remains unapproved.
- Keep the selected red tone, opacity, independent sides and source registration
  stable during width review. Anatomical group assignment remains unresolved.

## 2026-10-18 — Shoulder edge inset approved at 3.5 px

- User explicitly approved “3.5 px” for both current posterior-shoulder masks.
- Save the 3.5-source-pixel inset as the visually approved variant and preview
  default, replacing the initial 3-pixel candidate. Preserve red tone, opacity,
  independent sides and original source registration.
- This approval does not resolve rear/lateral deltoid assignment or authorize
  production integration. Other accepted muscle masks remain unchanged.

## 2026-10-18 — Biceps guide selected; independent edge editing requested

- Use the assistant-generated cyan biceps contours directly for the next study.
- Add independent anatomical left/right pixel insets and optional linked editing;
  preserve the original image as the red-overlay base.
- Start at 0 px per side and review the red masks before recording final widths.
  Shoulder approval at 3.5 px remains specific to those shoulder masks.

## 2026-10-18 — Left biceps approved; right position correction

- User approved the anatomical left biceps at 1.5 px inset.
- Move the anatomical right mask toward the torso and provide independent
  position adjustment. Start the review at +3 source pixels horizontally;
  the exact right offset and its final contour remain pending approval.

## 2026-10-18 — Both biceps approved at 1.5 px

- User explicitly approved right 1.5 px and left 1.5 px.
- Save both inset values and retain the displayed +3 source-pixel right-side
  translation toward the torso. Record both study regions as visually approved.
- This is visual acceptance of the masks; production integration remains separate.

## 2026-10-18 — Trial full-body guide on triceps

- User authorized transferring the full-body annotation's triceps and comparing
  it with the assistant's cyan guide on the original character.
- Store manually interpreted red outer envelopes, extracted cyan counterparts,
  per-side registration and independent half-pixel edge/position review.
- Keep both variants unapproved; flag the full guide's weaker right-arm fit.
  Existing approved mask selections remain unchanged.

## 2026-10-18 — Cyan triceps parameters approved

- User approved the screenshot's “Моя бирюзовая обводка” variant.
- Left/right inset: 1 px each. Inward offset: left 1 px, right 0 px.
- Save the cyan-derived bilateral masks as visually approved; retain the full
  guide as an unapproved comparison. Approval does not integrate the atlas.

## 2026-10-18 — Opacity is dynamic, not an approved mask parameter

- User clarified that saturation must vary with each muscle's training load.
- The screenshot's 65% is only a review setting. Remove fixed opacity from
  approved geometry metadata; preserve per-muscle runtime intensity control.
- Geometry approvals stay valid. Load normalization and the intensity mapping
  remain separate work; no new scoring formula is approved by this clarification.

## 2026-10-18 — Quadriceps visual substructures approved

- User approved separate visible rectus femoris, vastus lateralis and vastus
  medialis masks on each side: six independently editable regions.
- Keep one quadriceps training group and existing exercise mappings. Do not
  introduce per-head scores or a surface mask for deep vastus intermedius.
- Refine the existing draft contours and provide per-region pixel review;
  preparation approval does not constitute final boundary acceptance.

## 2026-10-18 — First split-quadriceps contours rejected

- User rejected the first six-region study as inaccurate and requested closer
  tracing of visible source muscles.
- Retain the rejected geometry for comparison. Retrace each source thigh at
  enlarged scale, correcting internal gaps, distal rectus/tendon separation
  and the proximal outer-hip boundary. Revision 2 remains unapproved.

## 2026-10-18 — Quadriceps settings received from screenshots

- Record the user's six settings on revision 2. Values are source pixels, in
  anatomical left/right order; shift is signed toward the body center.
- Rectus femoris: insets 0 / −1.5; shifts −3 / +1.5.
- Vastus lateralis: insets −2 / −2; shifts −1 / +2.
- Vastus medialis: insets −1.5 / −0.5; shifts −2.5 / −2.
- Store reusable selections and show the combined result. Do not record preview
  saturation as a mask setting. Composite the group once to avoid darker overlaps.

## 2026-10-18 — Adjusted quadriceps appearance accepted

- User accepted the combined six-mask result with all screenshot-derived
  parameters retained in `quadriceps-surface-study/selection.json`.
- Mark selected geometry visually approved; keep runtime intensity flexible
  and the single quadriceps load group. Production integration stays separate.
- Next surface-review target: bilateral posterior thighs (hamstrings).

## 2026-10-18 — Maximize appropriate visual muscle granularity

- User requested that future muscles be separated as far as anatomically useful
  for a more flexible map, with independently editable left/right regions.
- Keep individual structures and meaningful visible heads under stable parent
  groups. No automatic per-head load scores or invented hidden-surface contours.
- Current broad hamstring outline is only a guide; subsequent mask work must
  distinguish visible biceps femoris, semitendinosus and identifiable exposed
  semimembranosus rather than using one final region per thigh.

## 2026-10-18 — Split posterior-thigh surface study prepared

- Prepare independent biceps femoris and semitendinosus surface proposals per
  side, keeping four draft masks under the existing `hamstrings` group.
- Preserve two ambiguous medial strips independently, without a load-group
  assignment. An intended semimembranosus target does not confirm their anatomy;
  exclude them from group tint and expose a clearly marked isolated review.
- Keep all six contours unapproved, with per-side pixel adjustment and separate
  runtime intensity. Previously accepted masks and production mappings stay intact.

## 2026-10-18 — Posterior-thigh contours require a more accurate retry

- User rejected the first contour fit and requested closer source tracing.
- Preserve the first proposal, retrace independent sides at 5× scale and
  correct gluteal-crease alignment, side grooves and distal taper instead of
  applying a global size adjustment. Revision 2 remains unapproved.
- Keep ambiguous medial strips separate and excluded from the main group.

## 2026-10-18 — Inner posterior-thigh areas deferred; four settings saved

- User explicitly deferred the inner areas. Remove their active review option
  and retain archived unassigned candidates outside the selected mask set.
- Save IMG_8212/IMG_8213 settings, anatomical left/right order: biceps insets
  −1.5 / −2 px and inward shifts +1.5 / +1 px; semitendinosus insets −3 / −3 px
  and inward shifts −0.5 / −3 px.
- Show the combined four-mask selection, with intensity applied once per group
  and no fixed saturation value. Final combined appearance remains for review.

## 2026-10-18 — Four-head calf reference study requested

- User requested conversion of the cyan gastrocnemius guide into independent
  medial/lateral head masks on each leg, under the existing `calves` group.
- Extract four interiors, partition touching stroke pixels without merging
  heads and register both heads of each leg together against the fixed source.
- Provide per-head/side pixel controls. Keep boundaries unapproved and leave
  soleus and uncertain/deep structures for a separate visible-surface review.

## 2026-10-18 — Calf-head settings received from screenshots

- Save four independent parameters from IMG_8214/IMG_8215, anatomical left/right
  order: medial insets 2 / 2 px, inward shifts +1.5 / −0.5 px; lateral insets
  2 / 3 px, inward shifts +0.5 / −1.5 px.
- Preserve the shared `calves` group, per-head geometry and runtime intensity.
  Preview saturation is not a stored mask parameter. Show the combined result
  without assuming final visual/anatomical approval from the screenshots alone.

## 2026-10-18 — Four-head calf appearance accepted

- User accepted the combined result. Mark the four selected gastrocnemius
  regions visually approved, retaining all screenshot-derived parameters.
- Keep opacity variable, the `calves` parent group unchanged and soleus separate.
  This acceptance does not integrate the incomplete atlas into production.

## 2026-10-18 — Gluteal masks prepared for review

Prepared four independently editable masks from the cyan/orange outline guide:
left/right gluteus maximus and left/right candidate visible gluteus medius.
Maximus uses the existing glutes parent; medius remains unassigned and excluded
from the combined mask pending boundary and structure review. Inset and inward
shift start at zero with separate 0.5 px controls per side. User authorization
covered preparation, not final acceptance. Runtime load controls opacity.

## 2026-10-18 — Gluteus maximus selected masks visually approved

Status: Approved — saved locally, pending Git synchronization.

Accept only bilateral gluteus maximus using the screenshot values: left inset
2 source px / inward shift 0 px; right inset 2.5 px / inward shift −1 px.
Retain separate selected geometry and exports; preserve the baseline draft.
Gluteus medius boundaries are unclear and not accepted, including the screenshot
settings of 0.5 px inset and 4.5 px inward shift. Keep those candidates unassigned
and outside the combined selected mask pending refinement. Opacity remains a
runtime load variable. This visual approval does not integrate the atlas into
production or modify exercise mappings.

## 2026-10-20 — Serratus lower-patch settings selected; combined approval pending

Save the three new serratus screenshots as parameter selection, retaining
upper/middle values and changing both lower patches to inset 1.5, inward −3.5
and Y −1 source px. Regenerate only changed selected masks and their union;
preserve the baseline, upper/middle selected exports and all earlier approvals.
Restore all 18 values for combined review. The screenshots do not establish
combined visual approval or anatomical identity. Keep `user-selected-parameters`,
null load groups, runtime-variable opacity and four blocks / 16 regions pending.
The 65% screenshot opacity is preview-only. No exercise mapping, score or
production-renderer changes.

## 2026-10-20 — Serratus accepted; three blocks remain

Accept the combined selected appearance of all six serratus visible patches.
Retain all 18 screenshot-derived parameters: upper L/R inset −1/−1, inward
+2.5/+3.5, Y 0/0; middle inset 0/0, inward +1.5/+2.5, Y −1.5/−0.5; lower inset
1.5/1.5, inward −3.5/−3.5, Y −1/−1 source px. Mark selection/selected geometry
visually approved while preserving every baseline/selected PNG/SVG byte-for-byte.
Keep the 6 mutual overlap pixels and zero background clipping recorded for
combined boundary review. Exact identity remains provisional, load-group IDs null
and opacity runtime-variable; do not add covered attachments or guessed mapping.

Continue with the four existing anterior/lateral deltoid selections. Preserve
all twelve values, baseline/selected masks and selected-but-unapproved status.
Restore independent controls with ±10 px X/Y ranges and 0.5 px steps. Intended
front-delts / side-delts parents and unresolved posterior-shoulder assignment
stay unchanged. Three blocks / 10 regions remain, followed by combined front/back
boundary review and separate production assembly. No exercise, score or runtime
renderer changes.

## 2026-10-20 — Anterior/lateral deltoids accepted; two blocks remain

Accept the four selected anterior/lateral deltoid appearances using the latest
screenshots. Anatomical L/R inset / inward / Y, source px: anterior +0.5/0/−0.5
and −2/0/+1 from image(20261020-133912).png; lateral −1.5/−0.5/−4 and −1/+1/−3
from image(20261020-133923).png. Retain anterior selected masks and every baseline
export byte-for-byte; regenerate lateral selections and union with visual approval.
Record 315 raw-float / 326 quantized PNG overlap pixels and 23 background pixels
clipped for combined boundary review. Preserve intended front-delts / side-delts
parents and runtime opacity; screenshot 75% is preview-only. Exact head assignment
and unresolved posterior-shoulder identity remain separate from visual approval.

Continue with four existing biceps-femoris/semitendinosus selections under the
hamstrings parent. Restore eight saved inset/X values; Y defaults to zero because
no prior Y values were supplied. Keep every mask and pending appearance status,
record zero Y explicitly in selected geometry and support independent ±10 px
X/Y controls at 0.5 px steps. Exclude deferred inner strips from active review.
Existing contact remains 670 raw-float / 772 quantized PNG pixels, with zero
background clipping, for combined review. Two blocks / 6 regions remain, then
combined front/back boundaries and separate production assembly. No exercise,
score or production-renderer changes.

## 2026-10-20 — Posterior thighs accepted; final two-region block remains

Accept four selected posterior-thigh appearances from the latest screenshots.
Anatomical L/R inset / inward / Y, source px: biceps femoris −2/+1.5/+4 and
−2.5/+1/0 from image(20261020-134749).png; semitendinosus −3/−0.5/+2 and
−3/−3/+1 from image(20261020-134825).png. Save all twelve values and visual
approval; regenerate selected masks, geometry and union while preserving baseline
contours, previous revision and deferred inner strips byte-for-byte. Keep the
hamstrings parent. Record 773 raw-float / 875 quantized PNG overlap pixels and
zero background clipping for combined review. Exact anatomical validation remains
separate; 65% screenshot opacity is preview-only and runtime-variable.

Continue with the existing tibialis-anterior selection: anatomical L/R inset
1.5/1.5, inward −0.5/+1.5 source px, Y default zero because none was supplied.
Retain all masks, revision-1 archive, null group IDs and
`user-selected-boundary-review` status. Add explicit zero Y metadata and
independent ±10 px X/Y controls at 0.5 px steps. Do not assign anterior shin
to calves or infer exercise coefficients. This final block has two regions;
combined front/back boundaries and separate production assembly follow. No
exercise, score or production-renderer changes.

## 2026-10-20 — Individual queue closed; combined composition prepared

Accept the selected bilateral tibialis-anterior appearance with L/R inset
1.5/1.5, inward −0.5/+1.5 and Y 0/0 source px. Update only selected approval
metadata; preserve all raster/vector masks, baseline and revision-1 archive.
Both load-group IDs remain null and runtime opacity stays variable. Mutual
overlap/background clipping remain zero; exact anatomy and taxonomy stay open.

Close the individual queue and prepare combined front/back boundary review.
An explicit manifest imports 90 selected regions (52 front / 38 back) from 33
geometry inputs, preserving exact paths, transforms and three export clips.
It retains 36 unassigned regions and excludes deferred/superseded masks and
old broad atlas layers. The two chest reference contours preserve their existing
boundary-review-pending status; previous clear-edge presentation approval does
not imply a new contour approval. Posterior shoulder uses the approved 3.5 px
variant while retaining unresolved identity.

A delivered-PNG >127 diagnostic records 3864 unique overlap pixels and 53
contacting pairs (41 across studies), including contacts within one load group.
Counts do not imply every contact is an error, vector/raster identity or complete
coverage. Show original/fill/boundaries/intersections with front/back and body
crops, preserving variable preview opacity. Do not retrace or silently subtract
accepted contours. Combined acceptance, exact anatomy, load assignment and native
production assembly remain separate. No exercise, score or runtime changes.

## 2026-10-20 — Lower-back coverage gap prioritized before integration

The user identified missing lumbar muscles and approved preparing a separate
bilateral lower-back projection. This supersedes blanket deferral of lumbar
load representation, without asserting visible boundaries beneath fascia.
Preserve the source and all accepted masks; keep the central spinal strip and
lower sacral area neutral. Use the existing lower-back parent, independent
half-pixel inset/X/Y controls and ±10 px shifts. Show eight exact accepted
neighbor masks as optional context. The two initial zero-setting masks are
unapproved schematic projections, excluded from the existing 90-region assembly.
No individual hidden-muscle segmentation, new exercise coefficients, load
calculation or native integration is approved by this preparation step.

## 2026-10-20 — Lumbar projection selected appearance accepted

Accept the bilateral selected schematic lumbar projection using
image(20261020-210352).png: L/R inset −2.5/−2.5, inward 0/−1.5, Y 0/−3.5
source px. Save all six defaults and separate selected raster/vector/geometry
exports; preserve the zero-adjustment baseline and all earlier masks byte-for-byte.
Retain lower-back parent, explicit projection-beneath-fascia semantics and
runtime-variable opacity. Screenshot 65% is preview-only; covered individual
muscle boundaries remain unvalidated.

Selected mutual overlap/background clipping are zero; central x=937…943 and
the lower sacral region y>=510 stay neutral. Keep 105 quantized PNG pixels of
right-lats contact recorded for cross-layer review without trimming the accepted
settings. Add only these two selected projection regions to the unchanged 90
imported records, yielding 92 regions (52 front / 40 back), 36 unassigned and
three exact clip definitions. Label the projection with a visibility toggle;
its hidden state restores the exact former overlap diagnostic (3864 pixels),
while the included state records 3969 pixels / 54 pairs (42 across studies).
The individual lumbar block is closed; combined approval, two chest contours,
identity/load assignment and production integration remain separate.

## 2026-10-20 — Regional exercise emphasis required before final binding

The user requested research-backed differences between parts of muscles for
different exercises and machines, using upper/lower chest as the example, and
gave positive appearance feedback on the displayed upper-front composition.
Preserve its exteriors; unseen internal subdivisions are not approved.

Record the requirement in PRODUCT, DESIGN_SYSTEM, ROADMAP and EXERCISE_LIBRARY.
MUSCLE_REGIONAL_MAPPING.md contains the initial evidence review and nine-ID chest
audit. Distinguish regions, exact configurations, indirect transfers and unknown
setups. Extend research across muscle families before binding. This replaces
aggregate-only as the final regional-display target, without changing current
17-group counts, IDs, history, coefficients or 92-region geometry. Next prepare a
regional chest pilot; scoring-model review precedes native integration. No merge.

## 2026-10-20 — Regional chest pilot preparation approved

The user approved the proposed next step: prepare separate clavicular and
sternocostal display regions inside the existing chest exteriors. Implement a
separate four-region draft with exact parent SVG paths, complementary clips and
PNG partitions, independent region preview opacity and bilateral divider-height
controls. New boundaries remain draft-regional-boundary-review. The generated
source cannot establish exact head boundaries; inferior fibers remain aggregated.
Keep original source, reference masks, 92-region composition, 17 groups and
exercise mappings unchanged. No coefficients or merge. Next review the displayed
internal division, then exact-variant evidence/assignment.

## 2026-10-21 — Selected regional chest division accepted

Explicit yes confirms image(20261021-110734).png and anatomical L/R divider
shifts −5/−4 source px. Save selection metadata, four selected SVG/PNG regions,
selected geometry/report and restored review defaults. Preserve baseline draft
exports, whole-pectoral parent paths, source and 92-region combined assembly.
Selected raster partitions exactly sum to each parent with zero mutual ownership.
The representation remains schematic and anatomy unvalidated; 65% preview opacity
is not a coefficient. Exercise mapping remains null. Next complete the nine-ID
configuration/evidence mapping; no scoring, native integration or merge.

## 2026-10-23 — Workout plan Start and Share actions approved

The user explicitly approved the revised four-screen sharing mockup. On the
first saved-plan screen, replace the full-width Share plan action with a wide
Start workout button plus a separate square share-icon button on its right.
Share opens the QR/link screen; keep the subsequent recipient-preview and
plan-library visual direction. Record the interaction in PRODUCT and its layout
in DESIGN_SYSTEM. This decision does not settle recipient authorization or
constitute implementation approval for an unspecified backend. Documentation
recorded locally; GitHub synchronization and integration remain pending.

## 2026-10-23 — Initial sharing has no student account binding

The user confirmed twice that the initial version must work without recipient
account binding. Anyone possessing the QR/link can access the shared plan,
including by forwarding it. Record this approved scope in PRODUCT and ROADMAP.
The full sharing design is prepared separately; its unapproved proposals are
explicitly distinguished from these approved inputs.

## 2026-10-23 — Complete workout-sharing specification approved

The user approved the complete sharing design, including signed-in author
publication/revocation, unsigned recipient preview/import, independent local copies
and the curated-library architecture. Prepare the implementation plan before
product code. Implementation, deployment and real-device acceptance are pending.

## 2026-10-23 — Workout-sharing implementation plan approved

The user approved the implementation plan and native inline execution with final
independent whole-branch review. Preserve the current20-set planned limit and
three-set engine default. Use authenticated owner publication and token-only
recipient access, independent durable copies and the common library importer.
Network rollout is default off until real domain/mail/server/device acceptance.
The public endpoint uses a conservative global rate ceiling until trusted
gateway source limiting is configured; see WORKOUT_SHARING.md for the tradeoff.

- 2026-10-23: Approved direct Profile WORKOUTS → Workout plans navigation, existing
  editor via Create Workout, preserved library and plan-detail Start/Share actions.
  Existing management remains secondary; active Workout tab is unchanged.

### 2026-10-24 — Localized workout recovery smoke

Continue approved multilingual Task8 with real-export workout recording,
cancelled drafts/confirmations, rest deadline recovery and exact History identity
at four locales, two widths and expanded text. Bound long technique/mode labels
to their controls. Keep locale release flags off; this does not complete native
or full web acceptance and introduces no storage/schema change.

### 2026-10-25 — Acceptance order before release

User approved completing the planned-workout cycle acceptance first, then an
installable test build and physical iPhone/Android checks, correction of findings
and language acceptance. Domain/mail, multi-device sync acceptance, independent
backup and store preparation remain release work. Do not expand unrelated
features or equate browser/export success with physical-device acceptance.

### 2026-10-25 — First internal build preparation

Following merged #84, prepare the existing Expo app for an internal bundled
preview with offline Core and the local native picker. Preserve compatibility
identifiers and locale/service gates. Provider account/project binding, signing,
cloud compilation and installation remain explicit external prerequisites.
Physical iPhone acceptance precedes Android; no store release is introduced.

### 2026-10-26 — Equipment picker implementation and activation boundary

Implement the approved summary-row bottom sheet and exact attachment blocks in
one station. Preserve existing generic/V-handle identities; add the ergonomic
handle under a new exact ID. Repeated additions append within one exact block;
there is no implicit A–B–A/superset interpretation. Existing outside occurrences
are rejected instead of moved. Keep unspecified row values empty.

Group-bearing transfers and backups use version 2; legacy-only exports retain
version 1. Old readers must require an update instead of flattening new metadata.
Require explicit server capability for grouped cloud writes/publication and
continue other workout uploads when a group is unsupported. Prepared migration
and Edge changes remain undeployed. See EQUIPMENT_GROUPS.md for evidence and
activation/device gates. No merge or language release activation is implied.

### 2026-11-08 — Checkbox-based branding administration

Approved an editable logo layer with catalog, group and item selection, explicit
exclusions, optional enrollment of future group members, preview and versioned
publication with disable and rollback. Pilot the workflow on the kettlebell
thumbnail before expanding to reviewed START/FINISH placements.
See [branding administration](superpowers/specs/2026-11-08-branding-admin-design.md).

### 2026-11-16 — Full-page exercise character selection

Approved the welcome mockup with the male character on the left and the female
character on the right, posed back to back with folded arms. Use dedicated
onboarding artwork, a top-left back control and an explicit choice before Continue.

### 2026-11-16 — Six-screen first-run onboarding

Approved the white CRESUM onboarding set, with the paired character image on
white, optional body details, and distinct self-directed and guided routes.
Keep Build muscle and Get stronger separate, include Lose weight, and load
the program review directly after goal selection. Begin accepts the plan.

## 2026-11-17 — Approved language wheel

Replace the language button list with the shared wheel. Open at the first
alphabetical language, keep System above it, and confirm drafts with Done.
Use the shared glass dialog at 30% transparency for this window. Physical Expo Go
and accessibility acceptance remain pending until device review.

## 2026-11-17 — Language wheel follows the current preference

User correction: when System language is selected, center the wheel on the
resolved device language. Manual preferences open on their saved language.
Keep alphabetical ordering, glass at 30%, and draft confirmation/cancellation.
This supersedes the first-alphabetical opening rule from PR #286.

## Bengali localization — approved 2026-11-17

Add বাংলা (`bn`) with complete bundled messages, catalog and technique content,
plus Bengali exercise/equipment/attachment/muscle aliases and Roman Bangla gym
names. Follow the current shared language-wheel behavior from #289. Preserve
search identities, filters, offline availability and historical snapshots.
Native shaping, accessibility and independent linguistic acceptance remain open;
automated coverage is not physical-device approval. See LOCALIZATION.md.

## Arabic localization and RTL — approved 2026-11-18

Add Arabic after merged Bengali #290: complete messages, exercise technique and
search alternatives, with live RTL presentation, Arabic-Indic number display and
exact Arabic keyboard entry. Keep images/anatomy, identities, active workouts and
drafts intact. No global reload or automatic merge. Physical and native-speaker
acceptance remain open; owning details are in LOCALIZATION and DESIGN_SYSTEM.

## Japanese localization — approved 2026-11-18

Add Japanese after merged Arabic #291: complete messages, exercise guides and
search alternatives. Match hiragana/katakana and width variants in search only;
retain voiced distinctions and stable catalog identities. Support fullwidth numeric
keyboard entry without rounding drafts. Preserve the current language wheel,
device-language resolution, LTR/RTL switching and offline workout data. Native
and independent language acceptance remain open. See LOCALIZATION.md.

## Vietnamese localization — approved 2026-11-18

Add Vietnamese after merged Japanese #292: all bundled messages, exercise guides,
catalog labels and search alternatives. Use the approved shared language wheel,
device-language resolution and exact number-entry contract. Search folds accents
and đ for discovery without altering saved names or historical identities. Keep
native typography/accessibility and independent linguistic acceptance pending
until actually reviewed. See LOCALIZATION.md for the scope and limitations.

## Cyclic language wheel and 10% transparency — approved 2026-11-18

Loop the language list before the first/after the last item in both directions,
including accessible adjustment. Keep alphabetical order, current/device opening,
System outside the wheel and Done/Cancel draft behavior. Use 10% transparency
(90% opacity) for this dialog, superseding the language-only 30% setting. Respect
Reduce Transparency. Other wheels retain their bounded ranges and current dialog
settings. See DESIGN_SYSTEM.md and PRODUCT.md; native acceptance stays pending.

## Language-wheel lag and inertia follow-up — approved 2026-11-18

User reported uneven/laggy scrolling after #294 and requested longer inertia on
sharp swipes plus automatic language entries. Use native-driven wheel visuals,
normal cyclic deceleration and one settled draft update instead of per-row React
updates. The idle fallback follows actual coast events. Consolidate language
flags/names in the locale registry; cache menu options and derive every entry
from enabled locales. Preserve 10% transparency and draft confirmation. Automated
checks do not certify physical-device scroll performance. See DESIGN_SYSTEM.md.

## iOS-style language-wheel clicks — approved 2026-11-18

During the momentum follow-up, user additionally requested clicks while scrolling.
Enable quiet foreground feedback on the language wheel using the existing bundled
tick and public expo-audio API. Respect silent mode and mix with music; throttle
and drop stale/busy requests. No sound on mount, silent synchronization/recentering
or after dismissal. This supersedes the earlier language-only no-synthetic-click
rule. Do not present the bundled effect as UIKit's actual system sound. Physical
sound/mute/routing acceptance remains pending.

## Marathi localization — approved 2026-11-18

User approved Marathi as the next complete locale. Include all bundled messages,
exercise guides, catalog labels and search alternatives. Preserve meaningful Indic
marks in search and normalize Devanagari keyboard digits for exact manual entry.
Use existing locale resolution, registry-driven wheel and publication fallback.
No unrelated wheel changes, automatic merge or acceptance claims. Physical and
independent linguistic review remain open. See LOCALIZATION.md.

## Indonesian and subsequent locale order — approved 2026-11-18

Owner approved the proposed list and instructed starting with Indonesian. Order:
Indonesian → Korean → Dutch → Swedish → Thai → Urdu → Telugu → Tamil.
Implement complete bundled messages, catalogs, exercise guides and search aliases
for each locale. Indonesian uses the existing registry-driven wheel, decimal
comma formatting and other plurals. Preserve offline data, exact variants and
unfinished editors. See LOCALIZATION.md and ROADMAP.md; no automatic merge or
physical/native-speaker acceptance is implied.

## Korean localization — approved 2026-11-18

After merging Indonesian #297, the owner requested the next approved language:
Korean. Include all current messages, catalog content, exercise guides and search
aliases. Use native 한국어 naming, existing Hangul normalization and the shared
wheel/number-entry contracts without changing stored identities or history.
Keep independent language/device acceptance pending and merge with the owner.
Next after Korean: Dutch. See LOCALIZATION.md and ROADMAP.md.

## 2026-11-22 — Muscle Map discovery and nested return

**Approved.** Keep the accepted atlas and masks. Use the full-size atlas and
current red palette in the grouped muscle picker. Match exercises by selected
muscles and existing catalog roles and equipment. Place Back at the leading
edge of the centered wordmark on nested branded pages.

## 2026-11-22 — Full-width swipe back

The owner requested left-to-right swipe back from anywhere on a page. Use
the visible screen or sheet's enabled Back action and preserve existing
scrolling and control gestures.

### Swipe direction and nested return

The owner approved swiping right in left-to-right layouts and left in
right-to-left layouts. Use the visible Back, Close or Cancel action and
return one level at a time. Keep scrolling and control gestures available.
Physical iPhone and Android verification is pending.

## 2026-11-22 — Inline Muscle Map and character preview

The owner requested a continuous front/back atlas, inline guide and set history,
immediate muscle selection and an updating Male/Female portrait in Profile.
Reuse the current atlas, grouping and character illustration.

## 2026-11-22 — Progress navigation continuity

Approved preparing the atlas on Overview, retaining the map during navigation,
and making Back gestures interactive. Keep counters, masks and return actions
bound to their current data and screens.

## 2026-11-22 — Inline muscle atlas size and selected fill

Align the inline atlas with the function heading and mirror the inset on the
opposite side. Fill selected muscle regions in red, including at zero sets.
Use the shared atlas and this presentation for current and future muscle details.

## 2026-11-23 — Five starter programs and recurring calendar

The owner requested the Universal plan first and adopted three sessions per
week. Show all sessions as soon as a goal is selected, with a single
schedule action. Choose weekdays with circles, preview the matching dates in
two side-by-side months, and accept the assignment via the green checkmark.

## 2026-11-23 — Optional schedule and welcome

The owner approved round day controls, an empty initial selection, and an
optional schedule. Confirm three days or skip the schedule while keeping the
program. Both paths return to Home with a dismissible welcome.

## 2026-11-28 — Directional tab transitions

The owner requested smoother main-tab transitions. Slide the incoming content
from the selected tab's side in the visible dock order. Keep the fixed header and
glass dock in place and honor Reduce Motion. See [Design System](DESIGN_SYSTEM.md).

## 2026-11-28 — Individual rest preferences

The owner approved saving rest per exercise and per local plan exercise.
Apply saved seconds to future set completions. Zero skips rest and a blank
value restores inheritance. Preserve running deadlines and scope new temporary
range choices to the exact active exercise. See [Competitive development](COMPETITIVE_ROADMAP.md#p0--individual-rest-preferences).

## 2026-11-29 — Seated machine hip abduction anatomy

Use an exact exercise profile for `machine-hip-abduction`. Gluteus medius and
minimus are Primary. Tensor fasciae latae and the upper fibers of gluteus
maximus are Secondary. Reuse the bilateral visible medius and TFL masks.
Explain deep minimus and the lack of a separate upper-maximus contour in
Details. Progress keeps one factual Primary Glutes count per completed set.
See [regional mapping and sources](MUSCLE_REGIONAL_MAPPING.md#seated-machine-hip-abduction--2026-11-29).

## 2026-11-29 — Fast sets, personalization and horizontal selection

Approved repeat and confirmed bulk entry, a single Profile personalization
screen and kg/lb selection by region or manual preference. Use the existing
glass dock with a sliding highlight that enlarges on hold and follows a drag.
Reuse the interaction for comparable horizontal segments. Tapping Profile again
while editing personalization returns to the Profile overview. See
[Product](PRODUCT.md#fast-set-entry-and-profile-personalization--approved-2026-11-29)
and [Design System](DESIGN_SYSTEM.md#sliding-selection--approved-2026-11-29).

## 2026-11-29 — Tab reselection and full-row personalization

Apply reselection to all four dock tabs, including a second tap before a queued
tab appears. Return to that tab’s main screen and reset its scroll position.
Keep the active workout and its timer in the workout store. Focus or expand an
editable personalization row from any point on the row. The birthday wheel
stays inline with bounded non-virtualized columns in the fallback.

## 2026-11-29 — Directional scroll arrow and equipment sheets

Show the down arrow at the start of scrollable vertical content and the up
arrow after scrolling. Tapping down advances up to one viewport. Give the
equipment catalog and equipment chooser a bounded sheet height so their
scrollable rows have space on iOS and Android.

## 2026-11-29 — Default keyboard dismiss control

Use the existing glass crossed-out keyboard button throughout the app. Show
it above the open native keyboard on the active page or frontmost modal.
Tapping it dismisses the keyboard and preserves the current draft.

## 2026-11-29 — Down arrow reaches the end

The shared down arrow moves to the end of the current vertical page in one tap,
regardless of length. Virtualized lists follow newly measured rows during the
jump. Manual scrolling cancels that jump. Up-arrow behavior is unchanged.

## 2026-11-30 — Temporary exercise alternatives in active program workouts

The approved temporary-alternative direction uses an explicit Library choice
in the active workout. Exact movement, primary role and repetition format
drive the shortlist. The saved template stays independent. V7 save and discard
choices protect entered sets, and a local backup preserves the original
prescription for a return to the planned exercise. History and progress use
the performed exercise ID. Hosted cloud history retains the performed ID and
sets under the existing protocol.

## 2026-11-30 — Swipe down from the Progress muscle map

A downward swipe from the top of the map returns to Progress Overview via
the same transition as header Back. A scroll that starts below the top stays
on the map. The gesture is scoped to the map, not its nested screens.

## 2026-11-30 — Measurement system and adaptive units

Use kilograms below 1,000 kg and metric tonnes with three fractional digits
at and above it. Use the same threshold for metres and kilometres. The
existing region/manual preference controls both formatting families;
imperial uses pounds, feet and miles. Keep source values and entry rules
independent from presentation, and sum before formatting. See
[Product](PRODUCT.md#progress).

## Profile feedback attachments — 2026-12-02

Approved for implementation. Allow attaching existing photos, screenshots and
videos from the system picker in mobile Profile feedback. The user can remove
each file and chooses the destination through the system share sheet. A ZIP
keeps the message and files together. A direct support inbox still requires a
designated destination.

## Original workout time zone — 2026-12-02

Approved for P0 implementation. Save the original device offset and IANA zone
when available at workout start and at completion. Use the original completion
day in History and Home calendars. Preserve absolute instants, leave older
workouts' context unknown and preserve the device-local fallback for them.
Backup retains the optional context in the existing format. History sync v4
guards the stored context from older history clients.

## 2026-12-16 — Equipment thumbnails №29–38 approved

Add the approved 512 × 512 transparent thumbnails in one equipment-only PR.
Reuse the existing ab-wheel and kettlebell IDs. The kettlebell uses the existing
CRESUM image without its background and the approved centered vector wordmark.
Keep the reviewed CRESUM markings on the sissy squat and kneeling leg curl as
separate layers. Do not insert manufacturer marks or change exercise frames.

Searchable equipment compatibility is separate from defaults and default art.
The strap reverse hyper is a catalog option, not the existing roller exercise.
The plate-loaded donkey calf machine is optional and does not replace the
selectorized example. The Roman chair is an option for the generic back extension,
not the seated back-extension machine; its adjustment angles are not asserted.
The floor Landmine is an attachment and does not replace the shared barbell ID.

## 2026-12-24 — Galician and Welsh localization priority

The owner paused Dzongkha and Greenlandic and requested Galician and Welsh
instead. Preserve their existing work without progressing or publishing it.
Agent A owns Galician; Agent B owns Welsh. One active versioned PR at a time,
with all mandatory checks and exact develop post-merge CI required before the
next publication. Count distinct languages separately from regional picker
variants and visibly labeled previews; independent linguistic and device
acceptance stays separate from integration. The target after both is 70
non-preview languages, not a store release claim.

## 2026-12-29 — Home gestures and workout planning

Owner approved the sequence in the [roadmap](ROADMAP.md). See the
[interaction rules](DESIGN_SYSTEM.md) and [data boundaries](PRODUCT.md).
Local patch only. Native verification, CI and mockup review remain open.

## 2026-12-29 — Owner approval triggers delivery by block

Project-wide decision. Publish each completed approved block immediately.
The implementer owns the PR, verification, corrections, merge and post-merge
checks without another routine approval prompt. Preserve waiting work on a
remote branch. See [delivery protocol](MULTI_AGENT_PROTOCOL.md) and AGENTS.md.
