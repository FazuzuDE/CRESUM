# CRESUM — Development Roadmap

## 2027-01-02 — P0 guided transfer (#740)

Preserve explicit kg/lb aliases in Hevy and Strong headers. Report conflicting
values and unsupported mass units such as oz by file line. Keep empty weights
empty and preserve manual unit choice for plain Strong Weight. Check the same
synthetic inputs with both native pickers before closing C24-01.

## 2027-01-02 — Saved workouts 04.1 (#738)

Check [04.1](https://github.com/FazuzuDE/CRESUM/issues/738) on device
including local photos, cancellation, restore and changing the active gym.
Continue with 04.2 on explaining progression eligibility and 04.3 on gyms.
This adds access to existing capabilities. Delivery register counts are unchanged.

## 2027-01-02 — P0 guided transfer (#735)

Verify mixed kg/lb files from preview through history conversion in both
external adapters. Keep [C24-01](COMPETITIVE_DELIVERY_STATUS.md) partial
pending broader guided transfer and native acceptance.

## 2027-01-01 — Raw V11 Start 03 (#732)

[Audit](handoff/RAW_FEATURE_AUDIT_RU.md) 08–10 and 71–72 cover the Gym entry,
one-off start, repeat matching, preview and week. The candidate uses the
existing program catalog, assignment transaction and workout store. Compare
[all nine states](handoff/VISUAL_GALLERY.md#start-03) before merge. Native
interaction and timing checks remain open. No new or completed competitive
checklist ID is claimed for this Raw V11 work.

## 2027-01-01 — Raw V11 set actions (#730)

Recheck audit rows 27–29, 35–36 and 59 with the real-device replay
in the [gallery](handoff/VISUAL_GALLERY.md#sets-730). Keep the C18-02
measurement and device gates open. See [#730](https://github.com/FazuzuDE/CRESUM/issues/730).

## 2027-01-01 — Approved analytics and gym refinements

Extend existing workstreams, without new checklist IDs or a change to the
approved delivery order:

- P1: [Progress analytics](COMPETITIVE_ROADMAP.md#p1--understandable-interactive-charts) — calendar-month overview, month selection, previous-period comparison, workout count, duration and tonnage.
- P1: [Calendar (C28-08)](COMPETITIVE_ACCEPTANCE_DEC28.md#c28-08--first-day-of-calendar-week) — automatic monthly and yearly counts, with completed and planned sessions distinguished.
- P1: [Muscle statistics](COMPETITIVE_ROADMAP.md#p1--muscle-statistics-granularity) — factual set counts and an explanation of the highlight intensity basis, not measured physiological load.
- P1: [Gym compatibility](COMPETITIVE_ROADMAP.md#p1--program-compatibility-with-gym-equipment) — opt-in compatible-only template filtering; distinguish unknown equipment availability.
- P2: [Wrapped](COMPETITIVE_ROADMAP.md#p2--cresum-wrapped-refinement) — preliminary current-year and final closed-year reports, explicit as-of date and calculation rules.

These refinements are approved requirements, not implemented or device-accepted
features. Retain the single versioned PR queue and all 13 mandatory parallel
checks.

## 2027-01-01 — P0 · Core action measurement (#719)

[Matched Web evidence](CORE_ACTION_REGRESSION.md#observed-paired-results)
records 300/300 verified attempts across 0.7.17 and 0.7.20, with 30 pairs
per action (four mandatory plus automatic rest). No repeatable slowdown
was established; three conservative timing flags remain. Native device
measurement and visual acceptance stay open.

## 2027-01-01 — Supersets (#718)

Verify the [multi-exercise flow](handoff/VISUAL_GALLERY.md#supersets-718)
on iPhone and Android, including gesture arbitration, numeric entry, modal
return and active recovery. [History of rounds #734](https://github.com/FazuzuDE/CRESUM/issues/734)
covers saved membership, round review, backup and the v7 contract.
Check the [replay](handoff/VISUAL_GALLERY.md#history-734) on iOS and Android
and complete deployed sync acceptance separately.

## 2026-12-30 — Approved refinements (approved 2026-12-31)

Extend existing criteria, without adding checklist IDs or changing the
delivery sequence:

- P0: [C18-02](COMPETITIVE_ACCEPTANCE_DEC18.md#c18-02--measurable-usability-before-and-after-redesign) — compare time and action counts for recording a set, changing weight, starting rest and switching exercise before/after interface changes.
- P1: [C28-03](COMPETITIVE_ACCEPTANCE_DEC28.md#c28-03--opt-in-progression-for-user-authored-plans) / C22-04 — validate independent unilateral progression without inferred doubling.
- P1: C22-03 / C28-05 — [end-to-end dumbbell load semantics](COMPETITIVE_ACCEPTANCE_DEC22.md#c22-03--existing-load-semantics-audit), including History, CSV, tonnage, charts and records.
- P3: [C18-08](COMPETITIVE_ACCEPTANCE_DEC18.md#c18-08--mcp-for-chatgpt-and-claude) / C26-07 — research proposal preview, explicit confirmation, cancel/undo and History protection; no write access or automatic changes.

These are approved acceptance refinements, not implementation or native
acceptance claims. Retain the single PR queue and all 13 mandatory checks.

## 2026-12-30 — Gym return and plan controls (#714)

Check the [Gym return path](handoff/VISUAL_GALLERY.md#gym-return-714)
on iPhone and Android, including hardware back, cancel and repeat saves.
Compare the rendered Gym header and plan actions at small widths.

## 2026-12-30 — P0 · Gym V12 (#712)

Confirm the [Gym V12 paths](handoff/VISUAL_GALLERY.md#gym-v12-712) on iOS
and Android. Include device photo permissions, gestures, keyboard entry,
the weight ruler, and reopening a workout with a different default gym.

## 2026-12-30 — P0 · Gym selection and composition (#710)

Code and automated coverage extend #700, #704 and #707 to Gym. Keep
native acceptance open. Repeat the [Gym walkthrough](handoff/VISUAL_GALLERY.md#gym-builder-710)
on iPhone and Android, including hardware or swipe back, keyboard,
long drag, safe areas and accessibility announcements. Confirm no native
text warning on repeated library entry.

## 2026-12-30 — Raw V11 · Workout composition (#707)

P1. Verify the complete builder on iOS and Android devices, from
details and exercise selection to reordering and reopening the saved
workout. Check edge scrolling, haptics, screen readers and nested sheets.

## 2026-12-29 — C28-05 · Relative strength (#705)

P1. Progress compares confirmed equal pairs and compatible bar loads.
Check [History v6 deployment](CLOUD_SYNC.md) and two-device recovery
before release. Verify chart selection, gestures and point details on iOS
and Android. Keep the existing parallel checks.

## 2026-12-29 — Raw V11 · Exercise library and set planner (#704)

P1. Verify the library and strength set planner on physical iOS and Android
devices, including the keyboard, native modal back gestures and restoring
the selected gym. Next review the composition screen and reordering.

## 2026-12-29 — Hevy and Strong load confirmation (#702)

P1. Confirm the basis of new Hevy and Strong loads before import.
Verify on physical devices. See #705 for transport and comparison rules.

## 2026-12-29 — Raw V11 · Workout details (#700)

First approved builder block covers details editing and return to the
caller. Verify photo selection and navigation on iOS and Android. Follow
with the remaining catalog and reusable strength set plan work.

## 2026-12-29 — C22-03 · Equipment and weight (#696)

Gym V11 and profile now cover single, matched and independent dumbbells
and configurable bars. Verify on physical devices. Follow with explicit
CSV basis confirmation and compatible relative strength comparisons
(C28-05). Keep legacy scalar records unchanged.

## 2026-12-29 — C28-05 · Paired weight approved

P1. The metric and eight views are approved following #695. First preserve
[C22-03 load evidence](PROGRESS_ANALYTICS.md#confirmed-equal-pairs) through
entry, storage and import. Then connect Gym V11, profile display, CSV
confirmation and Progress. Verify unchanged legacy results, recovery,
unit conversion and visual parity before release. See #696 above for the first implementation.

## 2026-12-29 — Gym branch picker

Local patch prepared for the approved gym notes flow. Verify the wheel,
keyboard, group editing, confirmed removal, template selection and stored
weight isolation on mobile before release. See [handoff](handoff/GYM-BRANCH-NOTES.md).

## 2026-12-29 — C28-05 · Relative strength research (#694)

[Choose at the gym](https://github.com/FazuzuDE/CRESUM/pull/693) reached
develop. Review the [candidate metric and examples](PROGRESS_ANALYTICS.md#relative-strength-research-c28-05)
and its presentation before implementation. Resolve C22-03 load provenance
before enabling comparisons. Incomplete-set review remains C28-06.

## 2026-12-29 — C28-04 · Choose at the gym (#692)

[Smart progression](https://github.com/FazuzuDE/CRESUM/pull/691) reached develop.
[Choose at the gym](https://github.com/FazuzuDE/CRESUM/issues/692) connects
the template editor to explicit Library selection during training. Check
[Gym V11](handoff/VISUAL_GALLERY.md#gym-v11-planned-choice) on iOS and Android,
including recovery, small screens and accessible text. C28-05 remains research.

## 2026-12-29 — C28-03 Gym V11 progression (#690)

The [evidence selector](https://github.com/FazuzuDE/CRESUM/pull/689) now
has a candidate consumer in Raw V11. Check one-set confirmation, undo and
profile opt-in on native devices. Keep calibration #17, per-side UI and
generated programs separate. [Delivery index](COMPETITIVE_DELIVERY_STATUS.md).

## 2026-12-28 — C28-02 Library discovery (#684)

Review [Related](PRODUCT.md#exercise-library) against the approved references.
Native sheet dismissal, hardware Back, large text and assistive technology
remain device acceptance work.

## 2026-12-28 — Raw Gym V11 live set gestures and review (#678)

Follow-up to #675. Verify confirmed reopening in the Raw live list, including
cancellation, exact values, rest ownership, persistence and stale actions.
Retain the accepted layout and independent specialist exercise flows.
Physical iOS and Android interaction checks remain open.

Check live copy, slide-to-delete, long-press reorder, Done and single-step
undo against the plan editor. Verify that gestures cannot open a completed
row accidentally or move a draft past it.

## 2026-12-28 — Approved competitive follow-up (#676)

The owner approved eight more acceptance criteria, extending existing workstreams:

- P0: representative installed-version and fixture upgrade durability.
- P1: Library alternatives; opt-in progression for user-authored plans; resolve a planned exercise slot during the workout; research relative strength including dumbbells; finish review for incomplete sets.
- P2: comparable fixed-distance cardio records; optional first day of week.

See the [acceptance checklist](COMPETITIVE_ACCEPTANCE_DEC28.md) and [51-ID delivery index](COMPETITIVE_DELIVERY_STATUS.md). Preserve Raw V11, Core, existing priorities and the single sequential numbered PR queue. These are approved requirements, not implementations.

The accepted Raw Gym V11 scope #673 is integrated as [#675](https://github.com/FazuzuDE/CRESUM/pull/675), version 0.6.75 at `4a6dbdfca4cd42ef941ce7d6028695a88381821e`; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52252664124) passed 13/13. The exact Web layout and 50 g step were verified across three widths. Physical iOS/Android acceptance is separate.

## 2026-12-27 — Profile gyms and input safety (#665)

[Issue #665](https://github.com/FazuzuDE/CRESUM/issues/665) follows #662.
Reuse the native gym guard from #671. Check both gym lists, the four-column
Profile editor, groups, identity, keyboard dismissal and slide confirmation.
Owner approved the revised direction. [Rendered and device checks](handoff/GYM-665.md)
are tracked separately for [#672](https://github.com/FazuzuDE/CRESUM/pull/672).

## 2026-12-27 — C24 guided transfer source chooser (#667)

Owner-approved first stage: Auto, Hevy, Strong and CRESUM source guidance,
actual parser remains authoritative, explicit mismatch acknowledgement before
mapping, existing review/confirmation/undo preserved. See [source chooser scope](C24_GUIDED_TRANSFER.md).
Wider transfer and physical device acceptance remain separate.

## 2026-12-27 — Raw live gym and set comparison (#673)

Approved live Raw set controls and Profile comparison preference are staged
on work/issue-673; #669 was integrated as #674 (0.6.74). Agent A reapplies
only the #673 delta and preserves the exact physical 50 g step. Owner accepted the
[Raw Gym web screen](handoff/VISUAL_GALLERY.md) on 2026-12-28. Pending gates
include release order, stamped candidate comparison, full CI and device review.
Keep specialized, timed, bilateral and grouped flows on their dedicated UI.

## 2026-12-27 — C26-01 buffered image feedback correction (#664)

A reproduced report target error can label a buffered START frame as requested FINISH. Correct the initial loaded inline phase and retain explicit report selection with its draft. No redesign or external delivery. [#666](https://github.com/FazuzuDE/CRESUM/pull/666) merged at `f1946478ad856f1582b47eac24f12d4c7557da03` after exact PR CI 13/13; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52105241555) passed 13/13. Device acceptance remains separate.

## 2026-12-27 — C24 CSV identity review (#646)

Owner approved the comparison and explicit skip/separate flow. [#663](https://github.com/FazuzuDE/CRESUM/pull/663) merged at `2b2501bfe86612c252306ef1b640627976504bab`; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52101606607) passed 13/13. Actual Web verified 12/12 flows, 48/48 capture matches. Preserves existing history, refuses unsafe changed-group additions, resets stale decisions and requires final confirmation. Native acceptance remains separate. This does not close general History merge or the wider transfer wizard.

## 2026-12-27 — C26-01 exercise actions

[Issue #641](https://github.com/FazuzuDE/CRESUM/issues/641) covers approved
header option 1, exercise feedback and per-gym equipment presets. [#662](https://github.com/FazuzuDE/CRESUM/pull/662) merged at `e30ad75f74bc48745d09d3ac158e45d6d4757e7c`; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52097428082) passed 13/13. Owner accepted the rendered interface. Native review remains separate.
C22-02 still awaits separate design approval.

## Competitive delivery checkpoint — 2026-12-27

See the [delivery index](COMPETITIVE_DELIVERY_STATUS.md) for the December checklist IDs (43 as of this historical checkpoint), shared workstreams, evidence, remaining gates and
sequence. The index distinguishes partial implementation from accepted
device behavior and release; it does not duplicate or replace requirements.

## 2026-12-26 — C14-01 history sync status

P0 [C14-01](COMPETITIVE_ACCEPTANCE_DEC14_DEC24.md#c14-01--transparent-synchronization-status)
has an approved design and integrated correction [#642](https://github.com/FazuzuDE/CRESUM/pull/642), with [exact develop CI 13/13](https://github.com/FazuzuDE/CRESUM/actions/runs/52030755993). The native and live-service acceptance gates remain open. Lead takes the independent portability regression #643 and transfer safety #644; Agent B owns C26-01 #641. Keep the single numbered PR queue. C22-02 program update choices and new UI require applicable design acceptance.

## 2026-12-26 — Competitive follow-up

The owner approved seven additions to existing workstreams:

- P0: exercise technique and artwork feedback; integrity and completeness of created archives.
- P1: reusable training blocks; temporary and permanent exercise exclusions; exercise diversity and goal alignment.
- P2: non-intrusive subscription principles.
- P3: open API and CRESUM ecosystem research, not deployment.

See the [acceptance checklist](COMPETITIVE_ACCEPTANCE_DEC26.md). Extend existing
requirements, including the approved December 18 balance and MCP research
directions, without duplicating implementations. Preserve the existing
Raw V11 sequence and acceptance gates. Approved is not shipped.

## 2026-12-22 — Competitive follow-up

The owner approved all 14 Roadmap proposals from the December 20 and 22
competitor reports. Keep Raw V11 sequencing and implement the additional
acceptance criteria in their existing workstreams. See the [priority and
acceptance checklist](COMPETITIVE_ACCEPTANCE_DEC22.md). Approved is not shipped.

## Competitive follow-up — reports 14 and 24 December, approved 2026-12-26

The owner approved all fourteen remaining proposals:

- P0: guided data transfer; transparent sync status.
- P1: reversible History duplicate merge; temporary environment adaptation; per-equipment kg/lb; equipment load precision; exercise/equipment requests; compact training matrix; batch editing; expanded widget personalization.
- P2: exchange-field completeness; HYROX training support; autonomous Apple Watch and Wear OS.
- P3: photo-based workout import feasibility.

See the [acceptance checklist](COMPETITIVE_ACCEPTANCE_DEC14_DEC24.md).
Extend existing portability, planning, equipment, widget, integration and
feedback workstreams, including the Dec 18, Dec 20/22 and Dec 26
requirements. Approval is not evidence of implementation or release.

## 2026-12-21 — Raw V11 precision steps and plate views

Continue #583 with the precise fixed step, illustrated examples, both
plate views and per-stage cycle deviations. Verify fractional steps,
keyboard transitions, RTL, VoiceOver and TalkBack on real devices.

Remaining V11 work includes the compact set entry and rest editors,
input feedback preferences, consistent list gestures and downward
dismissal across the remaining sheets. Check gesture arbitration,
large text and visual fidelity on iOS and Android before sign-off.

## 2026-12-21 — Raw V11 plate templates and pre-workout planning

Step 5.2 follows #582 with multiple device-local plate templates and
the standalone Raw strength planner. Verify the small-screen keyboard,
library transitions, drag gestures, discard confirmation and launch
on iOS and Android. Check both mass units and right-to-left layouts.

## 2026-12-21 — Raw V11 set plan and equipment picker

Step 5.2 follows #580 with the active Raw set plan, equipment selection,
illustrated gesture guide, swipe actions, undo and hold-to-reorder.
Verify touch arbitration, small-screen layout, RTL, haptics and nested
modal transitions on iOS and Android.

## 2026-12-21 — Raw plate ranges and extra load

Step 5.2 follows the manual editor merged in #578 with independently
repeating ranges, single-plate corrections, a shared stack preview and
additional load. Check the stage boundary, extra load, nested scrolling
and swipe cancellation on small phones and in RTL.

## 2026-12-21 — Raw Performance V2 plate chains (V11)

Approved V11 reference for step 5.2. Native scope here is the manual plate
chain and its use in active Raw workouts. Check the lowest and highest
settings, repeated deltas, exact entry, RTL, narrow phones, haptics, and
swipe dismissal on iOS and Android. The follow-up slices through #583
cover the standalone editor, equipment list gestures, cyclic ranges,
extra load and multiple templates.

## 2026-12-18 — Competitive follow-up

The owner approved eight additions to existing workstreams:

- P0: workload coverage for history, notes, search and CSV; comparable usability and speed checks before and after redesign.
- P1: program pause, vacation and return; Mobility & Stretching library; training balance analysis; optional support for consistency in the first 28 days.
- P2: private photo widget after private photo diary implementation and acceptance.
- P3: MCP research for ChatGPT and Claude, not deployment.

See the [acceptance checklist](COMPETITIVE_ACCEPTANCE_DEC18.md).
Extend existing workstreams and preserve the Raw V2 sequence. Approval
does not imply implementation or physical-device acceptance.

## 2026-12-18 — Raw Performance V2 follow-up sequence

1. P0, integrated in #562. Stabilize tab switches, saved dashboard order and covers.
   Compare cold and warm Home → History → Progress → Home, rapid reversals,
   reselection, slow storage and offline images on iOS and Android. Profile
   dropped frames at supported 60/120 Hz with and without Reduce Motion.
2. P0, integrated in #563. Show total hours for long workouts, separate the scroll
   control from workout actions and localize both load chart periods.
   Check one-hour and multi-day sessions, narrow layouts, large text, RTL,
   keyboard dismissal and the final set above the dock on iOS and Android.
3. P0, integrated in #568. Align active set entry with the approved Workout mockup
   and offer optional focus mode. Check live rest, previous values, changes
   of units, a long exercise name, large text, RTL and the return to normal
   logging on devices before visual acceptance.
4. P0. Direct widget editing with live previews and fixed grid sizes.
   - 4.1, integrated in #569. Raw Home context menu, drag, resize and draft controls.
   - 4.2, integrated in #571. Progress widgets, chooser and configuration preview.
5. P1. Improve library rows and discovery. Keep the existing Add button design
   and interaction unchanged, including immediate selection and removal.
   - 5.1, this slice. Raw library, search, combined filters, recent and favorite
     exercise variants, and existing workout picker. Verify all three states
     with matching data and screen sizes on iOS and Android.
   - 5.2, approved next. Standalone destination, creation and covers, set
     configuration, quick warm-ups, personalization and end-to-end warm-up
     handling through logging, history and analytics.
6. P1. Home hierarchy and automatic workout covers with manual overrides.
7. P1. Progress periods, sparse data and interactive charts.
8. P1. History discovery, quick periods and workout comparison.
9. P2. Appearance presets, individual colors and live preview.
10. P0. Cross-theme visual review against approved mockups. Also apply the
    visual acceptance rule to each relevant PR before sign-off.

Step 5.2 and items 6–10 are follow-ups. Physical performance and visual sign-off are pending.

## 2026-12-17 — Raw Performance V2 and Home widget editing

First slice covers Home, Workout and Home widget editing. Verify on physical
iOS and Android devices: switch styles mid-session and after restart, compare
rest deadlines, check kg/lb and long translations, test RTL and large text,
then hold, drag, resize, hide, restore and cancel in both Home layouts.
Check offline image/font fallback and screen reader access. Other V2 mockups
and adaptive duration remain separate work.

## Competitive follow-up — approved 2026-12-16

| Priority | Direction                                                     | Existing workstream extended                |
| -------- | ------------------------------------------------------------- | ------------------------------------------- |
| P0       | Universal data portability and Roadmap alignment              | CSV import, export, backup/restore          |
| P1       | Additional-load availability across exercise types            | Exact equipment loads and exercise metadata |
| P1       | Adaptive session duration and exercise count                  | Program builder and remaining-time estimate |
| P1       | Select source of previous results                             | Previous performance and program baseline   |
| P1       | Exclude atypical sets from analytics without deleting history | Shared analytics and record eligibility     |
| P2       | Recovery widgets after HealthKit and Health Connect           | Integrations and modular widget board       |
| P2       | Richer Wrapped animations, haptics and achievements           | Existing annual report and record feedback  |

See [scope and acceptance criteria](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-16).
Extend existing implementations in focused PRs; these are approved
requirements, not implementation or device acceptance claims.

## 2026-12-15 — Fixed widget sizes and touch editing

Home and Progress now support a fixed widget grid and quick editing. Device QA remains open. Check drag, corner snapping, dismissal, scrolling, RTL, reduced motion and artwork fallback across light, dark and Lime Tempo on iOS and Android.

## 2026-12-15 — Plan artwork and equipment picker

Check the profile arrow after tab switches, plan inertia and art sizing, equipment search and draft dismissal on physical iOS and Android devices in Light, Dark and Lime Tempo.

## 2026-12-14 — V4 metric widgets

V4 adds a searchable metric gallery, independently configured instances and expanded charts on Home and Progress. Verify three-across compact cards, long localized values, drag resizing and real equipment images on physical iOS and Android devices. Equipment without transparent art uses a symbol.

## 2026-12-14 — Modular Home and Progress widgets

First implementation covers Home and Progress with independent layouts, optional gaps, a hidden widget gallery and responsive chart sizes. Device QA remains for gesture conflicts, large text, RTL, screen readers and theme changes during active workouts. Other screens remain unchanged.

## P0 — Universal workout data portability

- Preview Hevy and Strong workout files, rejected rows and possible duplicates.
- Match exercises, review skipped rows and duplicates, and confirm the
  append-only import. Verify History, Progress, records and muscle-map totals.
- Confirm and undo the last imported batch, including removal of unchanged
  cloud copies. Complete file-picker, import and undo acceptance on physical
  iOS and Android devices.

See [CSV history import](COMPETITIVE_ROADMAP.md#p0--csv-history-import).
CRESUM CSV export and re-import are now part of the same P0 workstream
([existing export contract](COMPETITIVE_ROADMAP.md#p14-csv-export)).
Extend the common pipeline for future adapters; verify supported-field
roundtrips, format limitations and device acceptance. Full JSON backup/restore
remains separate. No duplicate P1 export task.

## Competitive follow-up — approved 2026-12-12

- P0: all-theme regression coverage, extending shared theme and Core tests.
- P1: exact equipment loads and explainable progression, refining P1.1/P1.2.
- P1: gym equipment compatibility for ready-made programs.
- P1: understandable interactive charts using existing analytics.
- P2: annual personal records alongside lifetime records.
- P2: optional personal challenges after CRESUM Wrapped.
- P3: web dashboard architecture and privacy discovery only, no paid services.

See [scope and acceptance criteria](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-12).
Preserve existing delivery gates and avoid parallel implementations.

## Competitive follow-up — approved 2026-12-10

| Priority | Direction                              | Existing scope extended            |
| -------- | -------------------------------------- | ---------------------------------- |
| P0       | Adaptive 60/120 Hz interaction         | P0.2 performance                   |
| P0       | Workout change integrity and undo      | Durable recovery and progression   |
| P1       | Current or future exercise order       | Workout and program ordering       |
| P1       | Program archive and restore            | Program management                 |
| P1       | In-workout program baseline comparison | Multi-phase programs and analytics |
| P1       | Formatted exercise and program notes   | Existing notes                     |
| P2       | Dynamic annual Wrapped and card export | Wrapped approved 2026-12-06        |
| P2       | Unified integrations center            | Health and wearable integrations   |

Preserve existing delivery gates and avoid parallel implementations.
See [scope and acceptance criteria](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-10).
Implementation and physical-device acceptance remain separate.

## Competitive follow-up — approved 2026-12-06

These are approved requirements, not shipped features. Extend the existing
workstreams instead of introducing parallel systems.

| Priority | Deliverable                                          | Existing workstream to extend              |
| -------- | ---------------------------------------------------- | ------------------------------------------ |
| P0       | Exercise history at 1,000, 5,000 and 10,000 workouts | P0.2 performance and P0.1 durable recovery |
| P1       | Multi-phase training programs                        | Programs and manual deload                 |
| P1       | Fast text entry for sets, with editable review       | Existing workout set entry                 |
| P1       | Completed-program report                             | Progress analytics and program completion  |
| P1       | Program equipment checklist                          | Programs and the equipment catalog         |
| P2       | CRESUM Wrapped annual report                         | Local History and Progress analytics       |

Start with the P0 history baseline before expanding analytics. P1 work does not
replace existing release acceptance gates. See the
[scope and acceptance criteria](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-06).

## P1 workout display — approved 2026-12-03

After the barbell plate calculator, extend the native rest preview to cover the
active workout. Promote the work from P2 to P1. Use the same workout and rest
clocks for Dynamic Island, the iPhone Lock Screen and Android's ongoing
notification. [Scope and device acceptance](COMPETITIVE_ROADMAP.md#p1--workout-live-activity-and-android-ongoing-display).

## Competitive follow-up — approved 2026-12-02

P0: original workout time zone and diagnostics/feedback.
P1: additional set types, remaining-duration estimates, existing Home
customization expansion/compact mode and immediate record feedback.
P2: Strava interoperability feasibility. P3: external AI assistant discovery.
Extend existing workstreams rather than duplicate implemented functionality.
See [detailed specification](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-12-02).

## Competitive follow-up — approved 2026-11-30

P0: interaction continuity and upgrade durability extend P0.2/P0.1.
P1: temporary exercise alternatives, gym profiles, deload, session effort,
actual rest, HIIT and separate activity analytics extend existing workstreams.
P2: native ongoing timer display and private progress photos.
P3: voice set entry discovery. Preserve existing gates and approved queues.
See [detailed specification](COMPETITIVE_ROADMAP.md#follow-up--approved-2026-11-30).
The [deload week specification](COMPETITIVE_ROADMAP.md#p1--deload) defines a
manual flow in the assigned program schedule. Physical iOS and Android
acceptance is pending.
The [private photo diary specification](PRIVATE_PROGRESS_PHOTOS.md) prepares
native storage, backup exclusion, and reset verification before implementation.

## P0.3 fast set entry — approved 2026-11-29

Repeat and complete the focused set in two taps. The editor copies the previous
set and previews changes to incomplete sets. Profile Personalization includes
device-region and manual weight units. See
[competitive development](COMPETITIVE_ROADMAP.md#p03-fast-set-entry) for
verification and device acceptance.

## bca Home design — approved 2026-11-28

Ship as an optional, reversible Home design while Original remains the default. Physical acceptance covers cold reopen, preserved Original widget order, and available actions at 320–390 px, in RTL, and with larger text. No other tab redesign is included in this step.

## Competitive follow-up — approved 2026-11-28

P0: extend recovery/notification verification and persistent rest preferences.
P1: set-type timers/supersets, muscle aggregation, missing exercise suggestions,
return-after-break progression and library frequency/recency sorting.
P2: direct BLE heart-rate integration and coach PDF reporting. These refine
existing P0–P3 gates without changing other approved queues. See
[competitive specification](COMPETITIVE_ROADMAP.md).

## Competitive development priorities — approved 2026-11-26

Follow [the P0–P3 specification](COMPETITIVE_ROADMAP.md): P0 recovery, smoothness, fast entry and locked-phone timers; P1 RIR/RPE and double progression, historical notes/settings, records/comparison, plate/warm-up calculators and cardio; P2 HealthKit/Health Connect and watches; CSV portability is P0 as of 2026-12-16; P3 GPS, AI and nutrition discovery. Keep existing localization and artwork PRs separate. Review existing implementations before each focused PR; P0 acceptance gates precede affected P1 work. This is not a release claim.

## Multilingual search and contribution rule — approved 2026-11-17

Deliver all-language offline exercise search and complete synonym coverage for the
current catalog. Add checks derived from the live locale registry and catalog so
future additions require all-language text and natural search alternatives in the
same PR. The scope includes saved-performance exercise selection; physical-device
and linguistic review remain separate acceptance work. Integration pending.

## Growth Foundation — approved 2026-11-09 (parallel, planning only)

The user approved a separate CRESUM marketing workstream: brand/landing page,
beta recruitment, localized ASO, short-form educational content, creator pilots,
privacy-safe measurement and, later, opt-in sharing/referral proposals.
The full phased plan, criteria, exploratory budget and non-guaranteed targets
are documented in [Growth Foundation](GROWTH.md). Initial release remains free
without ads/subscriptions. Growth planning must not interrupt current Exercise
Library/equipment asset PRs or any P0, offline/device or store-release gate.
Paid campaigns, tracking SDKs, product features and third-party services
require separate review/approval; nothing here claims they have shipped.

## Female artwork rollout — approved 2026-11-03

Female pairs through Pull-Up merged via #242.
Female Resistance Band Pull-Apart selected, completing 68 of 68 pairs.
Device QA and source archive upload remain pending.
No Oracle dependency or new cloud work is required for this rollout.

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

## Male palette audit follow-up — 2026-11-03

The 68-pair palette/integrity review found three remaining dark structural frames:
one-arm dumbbell row bench, chest-supported dumbbell row bench and pull-up rack.
Continue the approved silver-style work in that order before Female Master/pilots.
See `qa/2026-11-03-male-artwork-style-audit.md` and its pinned hash inventory.
This is triage, not final biomechanics or device acceptance; no new image is
approved merely by inclusion in the queue. Existing dark pads/plates/shrouds stay.

## Visual consistency block — approved 2026-11-03

Audit the existing Male illustrations and replace early dark frames with the
approved silver equipment style, beginning with ergonomic pulldown, then V-handle,
wide and reverse pulldowns and close-neutral seated row. Preserve exact variants
and review each pair before integration. Follow with Female Master review, 3–5
pilot exercises and the full Female set. Prepare the cumulative source archive at
the visual-block checkpoint; Oracle remains deferred. This is the approved work
sequence, not a claim that the full audit or Female production is complete.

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

### Remaining map coverage — 2026-10-30

Connect approved rear-shoulder selections to rear-delts; then audit existing adductor selections before any new tracing or repeated approval. Do not restart completed mask work.

### Missing map groups — upper-back selected 2026-10-29

Integrate the approved r3 bilateral upper-back schematic projection and exact
screenshot settings into the shared exercise/Progress map, with overlap handling
and visible projection semantics. Next review Rear Delts, then Adductors; their
existing unresolved masks are not approved by this upper-back selection.
Physical-device SVG, selection, Dynamic Type and VoiceOver/TalkBack acceptance
remains a release step.

### Exercise muscle summary — approved priority 2026-10-29

Implement selected compact card option3 in exercise Technique details before
resuming the illustration queue. Reuse current catalog roles and approved
anatomical atlas; do not expand uncertain masks as part of this feature.
Keep missing-group text and relevant coverage disclosures. Physical-device
small-phone, Dynamic Type and VoiceOver/TalkBack acceptance follows implementation.

## Visual archive checkpoint update — 2026-10-27

Oracle uploads/backfill are deferred by the user. Continue exercise artwork;
after major visual blocks or at the end, prepare the available originals,
references, candidates, 3D files and exact prompts as a checksummed ZIP for PC
download. Do not require Oracle completion before app integration. See
VISUAL_STORAGE.md; a prepared ZIP is not a confirmed PC backup.

### Close neutral seated row images — selected 2026-10-27

Connect the user-selected, central-post-corrected Male START/FINISH to one
additive exact row configuration, preserving generic row and historical data.
Include the required V-handle image, specific technique and four-language copy.
Keep independent hand-contact/internal-stack and physical-phone review open;
user selection does not certify those checks. Oracle remains deferred.

### Visual-source archive — approved 2026-10-27, provisioning deferred

The user deferred Oracle provisioning/backfill and resumed application work.
The approved storage design is retained; activation waits for workable access.

Deliver a private versioned Oracle Object Storage archive independently of the
app runtime. First verify OCI access and create/validate the bucket, then
round-trip one source with matching SHA-256, backfill available originals and
models, and record archive receipts in provenance. Finally connect the archive
step to future visual production. The current inventory is not an upload receipt.
Local app assets, workout sync and Oracle marketing infrastructure are unchanged.
See VISUAL_STORAGE.md.

### Exercise equipment picker and illustrations — approved 2026-10-25

User approved the contextual attachment row and bottom-sheet picker, conditional
no-accessory baseline, and attachment-grouped set configuration. Deliver focused
increments: (1) register the compact ergonomic attachment as a new exact variant
and review/export its existing image pair plus attachment thumbnail; (2) add
compatible configuration selection; (3) preserve ordered variant blocks and
per-set prescriptions across editing, sessions, History and supported transfer
paths; (4) complete localized phone-size and regression checks. Exact medium/wide
ergonomic configurations and their artwork remain pending, rather than inferred
from their length. Existing generic and V-handle identities remain unchanged.

The feature branch now includes the local image pair, compatible picker,
retained drafts, grouped logging/History and versioned backup/share support.
Backend migration and Edge changes are prepared but undeployed; group publication
and sync fail closed until reviewed capability activation. Complete regression
checks and real-export browser evidence are recorded in EQUIPMENT_GROUPS.md.
The existing physical-device build/release and language-activation gates remain
open. Next: merge the reviewed feature, then validate it in an installable build;
deploy backend support separately after migration/RLS/roundtrip acceptance.
See [design](superpowers/specs/2026-10-25-exercise-equipment-picker-design.md)
and proposed [implementation plan](superpowers/plans/2026-10-25-exercise-equipment-picker.md).

This is priority guidance, not a claim that items are unimplemented. Inspect the repository first.

## Objective

Stable Core:
Onboarding → Home → Workout → Sets → Rest → Finish → History → Progress.

## P0 — Core

### Reliability audit follow-up — approved 2026-10-14

Clock safety (#47), active-workout discard (#48) and consistent estimated records
(#49) are integrated. Local file export/restore (#50), Profile automatic local copies/additive History import (#51), and optional Account/Auth (#52) are integrated. The next focused delivery is Cloud Schema + Sync Foundation; domain/SMTP setup is deliberately deferred.
Cloud backup remains separate; physical native Files/share and interrupted-restore
acceptance is required before release.

Deliver the audit improvements in focused PRs, beginning with the reproduced
device-clock rollback failure: reject invalid Finish timestamps, preserve the
active workout, and verify persistence/restart/retry. Next address confirmed
discard of an accidentally started workout while keeping History and routines.
Continue through analytics consistency and backup/recovery as separate changes.
Native-build/device validation remains a distinct release requirement.

1. **Workout Engine** — reliable start/resume, logging, editing, rest timer, persistence, exactly one valid completion, tests.
2. **Exercise Library** — browse/search/select; stable references and consistent metadata.
3. **Workout Templates** — guided create/select/edit routines with planned sets/optional starting weight, without corrupting historical workouts.
4. **History** — accurate completed-session list and details.
5. **Progress** — real saved-data metrics: volume, PRs, progression, estimated 1RM, readable charts.
6. **Local persistence/offline** — core logging does not depend on network; recover data according to current architecture.
7. **Account + Sync** — optional Supabase/Postgres backup and multi-device sync, staged behind reliable local storage. Do not replace working local persistence or make workout logging network-dependent.

### Account + Cloud Sync v1 sequence

Implement in separate focused PRs, not one combined feature:

1. **Account/Auth Foundation:** Supabase client seam, auth session state, Account/Profile shell, Apple/Google/Email auth seams, signed-in/out behavior. No workout cloud sync yet.
2. **Cloud Schema + Sync Foundation:** versioned database migrations, user-owned Row Level Security, normalized entities, stable identity/revisions, device ID, and durable local sync metadata/queue. No broad feature expansion.
3. **History Backup + First Sync:** completed-workout upload/download, merge-first sign-in, idempotent retry, offline recovery, and physical multi-device validation where possible.

Later, separately approved work may sync custom workouts, preferences/profile, add conflict UX, account deletion and deeper recovery/diagnostics. Active-workout backup is not part of Sync v1 and needs separate approval. This documentation sync does not increase official Core readiness.

## P1 — Product polish

### Multilingual application — scope approved 2026-10-21

After character integration (#69), prepare offline English/Russian/German/French
support with persistent language selection and full existing-flow coverage.
The user deferred physical-phone map review and requested this work in the
meantime. The [localization specification](superpowers/specs/2026-10-21-multilingual-design.md)
and [implementation plan](superpowers/plans/2026-10-21-multilingual.md) are approved
for inline execution. Foundation/settings, catalog/library search, active
workout, Home/calendar, History/filters, onboarding/manual editing,
program/technique, Progress/statistics/muscle/body-weight and Profile/account/
backup/recovery presentation are connected; final coverage and device acceptance remain before
RU/DE/FR are enabled. Automated release guards now check message contracts and
exact source classifications; explicit web/native acceptance gates remain pending.
Track exact scope in [LOCALIZATION.md](LOCALIZATION.md).
Include translations for all enabled languages with future feature additions.
Later expand to 30 languages in reviewed batches; list/order is a separate market
decision. Physical-device language/accessibility acceptance remains outstanding.

### Immediate priority: selected anatomical character — approved 2026-10-21

The user approved connecting the selected character and preserved masks to the
working Muscle Map before continuing the proposed admin editor. Deliver this as
a focused rendering change with existing factual participation and source-set
details. Preserve source pixels and contours, expose unresolved coverage honestly,
and check zero-set, Primary/Secondary precedence, region selection, shared mask
alignment and native exports. Do not add load coefficients or reinterpret
History. Admin implementation and regional evidence/scoring remain separate.

### Branding and content administration — requested 2026-10-21

1. Adopt the presentation phone mockup's compact geometric CRESUM wordmark in
   the shared header, keeping this as a focused visual change.
2. Prepare the first content-administration design: compare a separate editor,
   repository-backed editorial workflow and database-dashboard-only management.
   Recommend a bounded first slice before selecting architecture or scaffolding.
   The [initial proposal](superpowers/specs/2026-10-21-content-admin-design.md)
   starts with exercise text editing and read-only asset/mapping context; it awaits
   review and does not enable publication.
3. After design approval, plan and implement separate content editing, reviewed
   publication and offline-compatible app consumption slices. Preserve historical
   identity and provide clear validation, draft/published state and recovery.

The first proposed scope is exercises, technique, illustration references and
reviewed muscle mappings. This entry records the user's direction; it does not
approve a technology stack, remote code changes, access policy or load formulas.

The approved branding pilot begins with the kettlebell thumbnail and validates
upload, catalog selection, preview, remote publication and rollback before adding
more placements. See the
[kettlebell branding plan](superpowers/plans/2026-11-08-branding-admin-kettlebell.md).

Continue the regional configuration/evidence work after this branding/admin
checkpoint; it remains a separate research/implementation track.

### Goal-based starter programs — implementation prepared 2026-10-11

The user approved the [nine-variant research/specification](superpowers/specs/2026-10-11-goal-training-programs-design.md)
as the initial basis, with later corrections allowed. Gym is default, the
Environment question is removed, missing exercises are retained, and completion
uses **START! → Home**. This is approved scope, not implemented readiness.

Delivery follows the [implementation plan](superpowers/plans/2026-10-11-goal-training-programs.md):

1. Next, extend the exercise library with the required verified movements;
   broader library coverage continues through focused variant packs. Preserve
   stable IDs and distinguish floor glute bridge from hip thrust.
2. Author the versioned nine-program catalog with source attribution and
   explicit unresolved mappings; do not publish shortened executable programs.
3. Add compatible target reps/rest/laterality support before connecting programs
   to the existing kg/reps logger. Keep duration-based cardio guidance separate.
4. Implement durable, idempotent assignment and schedule recovery, including
   local-reset handling, without replacing existing routines or history.
5. Connect the streamlined onboarding, START! acceptance and a separate planned
   Home module; verify offline/restart/error and phone accessibility behavior.

Free-form AI generation, calibration PR #17, adaptive working-weight selection,
cloud sync and production exercise images are outside this delivery. Alternate
frequency prescriptions need refinement before enabling a frequency selector;
schedule-day changes must retain recovery and weekly-volume meaning.

### Other Core polish

- Approved 2026-10-14: Library exercise Statistics with existing periods,
  estimated 1RM / volume / top weight and point-to-workout logged-set drilldown;
  shared centered CRESUM branding. Preserve variant IDs and factual offline
  History. Physical-device chart/sheet/large-text acceptance follows.

- Shared day/month/year wheels replace date keyboards; all future value wheels use
  AppPicker. Local UIKit module uses native Apple wheel appearance/audio and
  selection feedback; verify with a native build on a physical iPhone. Browser,
  Android and Expo Go retain a snapping accessible fallback. Profile gets a separate
  browse-only EXERCISE LIBRARY entry after WORKOUTS. Home calendar moves above the
  workout and opens a factual full-month calendar. No scheduling or storage migration.

- Profile identity/body-weight follow-up: compact WORKOUTS wordmark entry opens
  a dedicated routines page; named Welcome → optional DOB/height/weight → Goal
  → Experience → START!; Home uses the stored name. Progress keeps a separate
  persistent body-weight curve and measurement sheet. Retain conditional restoration,
  personalization row, quiet destructive local reset, and static real-version
  About. Preserve management gestures, confirmations and the shared up-arrow.
  Physical-phone layout, gestures, safe area and Dynamic Type review remains
  required; no Account/Auth or Sync implementation is part of this UI task.

- Approved app-wide up-arrow on vertical pages/detail sheets, smooth native return with Reduce Motion support and retained workout reorder scrolling. Physical-phone animation pace/keyboard/safe-area review remains required.
- Approved compact exercise performance graph, separate logged-set details, and two-step section/page up navigation; native scrolling and large-text acceptance remain phone-review tasks.
- Approved History compact list and independent filter below the heading: latest three by default,
  count wheel with All / 1…saved count, or inclusive From/To dates defaulting to
  seven local-calendar dates. Show applies; cancellation preserves results.
  Native wheel/sheet and Dynamic Type acceptance remains a phone-review task.

- Approved Progress detail pass: previous-window volume comparison, inline
  TOP PR, consistent day/month dates and distinct chart value/scale labels.
  Follow-up: 30-day 1M and full-period curves from 1M onward, stable missing-data
  comparison placement and readable Workout volumes sheet colors.

- Onboarding Foundation: resumable lightweight personalization or direct first-workout creation through the Guided Workout Builder, separate versioned local state, legacy-user bypass, and later Profile re-entry. Authored starter programs now follow the approved sequence above; calibration and adaptive recommendations remain separate future work.
- Home Dashboard using real app data and `docs/DESIGN_SYSTEM.md`.
- Selected Home reference alignment: greeting/hero, paired four-week stats,
  and factual Monday–Sunday completion view first. Active Workout follows in
  a separate focused PR: matching header/cards/rest surface and current-exercise
  focus with an expandable program. Progress and Profile remain separate later
  tasks; preserve existing Core behavior.
- Expanded Workout program reordering: hold, restrained jiggle/light haptic,
  vertical drag and accessible Move up/Move down, persisting only the active
  session order. Native gesture/scroll and Reduce Motion review is required;
  source-template editing remains a separate task.
- Modular dashboard foundation for existing Home content. The 2026-10-17 follow-up adds
  transactional reorder/show-hide and device-local persistence, with a protected
  primary action and retryable read/write failure states. Existing medium sizes
  remain. Size selection and synced layouts remain separate work; the approved hold-and-drag follow-up is described below.
- Essential Settings/Profile.
- Selected Progress reference alignment: volume-first overview, estimated
  records, trained-exercise performance and the existing workout-volume sheet
  in the Home/Workout style. Preserve calculations, shared periods and complete
  History; native sheet/Dynamic Type acceptance remains a phone-review task.
  Correct overview fidelity to the selected screenshot: segmented periods,
  pale selection, larger volume and a scaled chart with grid/dated values.
- UI consistency, interaction states, haptics, accessibility, phone-sized layouts.

## P2 — Release readiness

### Localized web smoke follow-up — 2026-10-24

Continue the approved multilingual Task8 with a repeatable real-export browser
matrix: EN/RU/DE/FR, 320/390 px and expanded text. The focused follow-up adds the
runner and fixes reproduced Profile action-label overflow. This does not close
full web/native acceptance or activate target-language release flags. The next focused follow-up adds workout/set/rest, cancelled destructive actions,
reload/resume and populated History identity checks. The storage follow-up verifies one-shot browser write failures/retries and
actual discard without losing earlier History. Technique follow-up adds a representative guide, disclosure and START/FINISH
viewer check with unchanged Core/search state, plus explicit web accessibility
state. The onboarding follow-up starts from empty storage and verifies a representative
program acceptance and persisted answers/templates across reload. The planned-start follow-up verifies actual first-slot reduction, exact targets
and reload identity, then standard authored sets on the next slot. Broader
web/recovery coverage and physical-device checks remain next.

### Completed program cycle → device builds — approved 2026-10-25

Finish the representative planned-workout cycle through recorded sets, full
completion, History, Progress and program completion markers. Then prioritize
an installable test build and real iPhone acceptance, followed by Android, before
unrelated feature expansion. Native acceptance and the remaining web/linguistic
checks remain prerequisites for locale release. Domain/mail and independent
disaster recovery remain deferred release tasks.

Internal-build preparation now supplies offline `preview` (physical iPhone/Android
APK) and `preview-simulator` profiles plus the [device-build handoff](DEVICE_BUILDS.md).
Expo account/project ownership, Apple membership/device provisioning and actual
cloud compilation/install remain pending; no binary or phone pass is claimed.

Device/development builds, error handling, store assets/metadata, privacy/permissions, subscriptions/paywall if required, RevenueCat if used, App Store/Google Play preparation.

## Later

- Exercise Library / Asset evolution, in separate focused PRs: approved documentation sync → family/variant model and types → non-destructive adapter for the existing 58-record catalog → a small set of verified high-value variants → reviewed Biomechanics Specification → separately designed Visual Specification → Prompt Builder → Image Generation → Biomechanics/Visual QA → Asset Tracker → Approved Production Asset → gradual catalog expansion. Preserve stable IDs, historical snapshots, and schema v1 throughout. This documentation sync creates only the architectural foundation; it does not implement any stage, data model, generator, prompt tooling, tracker, or production image.
- Adaptive Weight Input with Recommended, Keypad, and Wheel Picker modes, equipment-aware quick increments, and exact manual override. Timing and the complete increment table remain unscheduled.
- Approved Wheel / Keypad Set editor (2026-10-13): implement transactional Save/Cancel, shared native picker, exact values and bilateral preservation now. Physical phone acceptance follows. Recommended weights, saved input preferences and complete equipment increment configuration remain later work.
- Muscle Load and the red-intensity Muscle Heat Map, following the documented taxonomy → variant mapping → factual sets → stimulus/contribution → raw and period aggregation → normalization → renderer separation. Final taxonomy, coefficients, formulas, and thresholds require separate approval.
- App-wide modular/replaceable feature boundaries and a capability/entitlement foundation should be introduced through focused needs, not a broad rewrite. Keep Feature Flags separate from access rights before adding commercial gating.
- Future monetization, referrals, Achievements/Badges/Challenges, and commercial Rewards require separate product design. Establish entitlement semantics before plans/paywalls; keep recognition systems separate from commercial rewards.
- Training Insights using Result → Analysis → Suggestion and explainable “Why?” details.
- Apple Health/Health Connect, watches, AI Coach, social, nutrition, advanced gamification, and Oracle marketing/analytics/auxiliary services.

## Future

- First-workout calibration and adaptive progression: conservative initial work → actual exercise-specific performance and simple perceived difficulty → baseline → explainable, overrideable proposed sets/load informed by actual history. Body measurements alone are not enough for a precise working weight; actual logged values remain truth. This is not part of the Guided Workout Builder. PR #17 Calibration v1 is deferred for UX redesign, remains unmerged, and is not an Account & Sync dependency.
- Suggested Next Workout and its Recommendation Engine: Workout → Muscle Load → Muscle Map → Training Insight → Suggested Next Workout → Customize → Start Workout → Adapt.
- Recommendation Engine architecture may be anticipated, but implementation must not delay CRESUM Core. Muscle load is one input rather than ground truth.

## Working method

One focused feature/fix per task and PR:
inspect → smallest scope → implement → validate → phone review for UI → commit/PR → checkpoint.

If unfinished Codex changes exist, finish or safely checkpoint them before a new large feature.

After a clean checkpoint, sensible UI sequence:

1. establish/reuse theme tokens from `docs/DESIGN_SYSTEM.md`;
2. Home Dashboard only;
3. validate;
4. Active Workout and Progress as separate tasks.

Do not turn this into a broad rewrite.

### Exercise Technique follow-up — 2026-10-12

Approved Library/Technique/full-screen mockup is implemented as a focused offline guide layer for the 65 current exercises, with source mappings and explicit adaptations. Square thumbnails and START/FINISH positions remain placeholders pending reviewed assets. Preserve browse vs selection actions, stable identities and existing logging. Next: editorial review by a qualified coach for variant-specific guidance, physical-phone acceptance, then separately integrate approved exact-variant images and image gestures/transitions. Adaptive weight-entry mockup is deferred and retained; no cloud/auth or calibration work is added.

### Profile backup follow-up — merged #51 on 2026-10-15

PR #50 merged into develop at d747ac24da19d2f54f2ac816519e8213f88a958c, providing protected full restore. Its approved Profile, automatic-copy and additive History-import follow-up was delivered in #51.

PR #51 is merged at `3e6a78895b5c11c01ffc5b097eabcc9afc71817f`, with the dedicated Profile flow, validated additive History import and native two-slot verified local copies. Automatic copies default off and run only while open/next opened; weekly/monthly are not OS background jobs. Saved copies survive Core reset, which disables the policy. Automated durability, scheduling, import and UI regression checks accompany implementation. Physical-phone file-picker/share, app lifecycle, accessibility and storage acceptance remain next; cloud backup remains separate.

### Account/Auth integration — merged #52 on 2026-10-15

Resume the preserved Stage 1 checkpoint `618c7e202ec5e673a404c382c5438b3730682adf` through a new focused branch based on merged #51; do not rewrite the frozen branch or replace newer Core/UI files. Reuse its optional six-digit Email OTP, session store and Supabase seam. Add a compact Account page to the current Profile and keep its owner independent of local restore/remounts. Preserve Sign Out/reset separation, all local backup protections and offline Core. Implementation/checks are prepared in the follow-up PR; real custom-SMTP OTP and physical-device session acceptance remain pending.

After this foundation is accepted, deliver Cloud Schema + Sync Foundation and then History Backup + First Sync as separate PRs. No active-workout sync, Oracle deployment, custom-workout conflict UX, Calibration PR #17 or provider OAuth is added here. See `ACCOUNT_AUTH.md` and the integration plan.

External setup checkpoint: `cresum-dev` restored and healthy; user-approved Email OTP length 6 / expiry 600 seconds verified after Dashboard reload. The public config is local-only. No domain is owned yet, custom SMTP remains disabled and OTP mail templates/delivery remain pending; choose a domain and configure Resend before real email acceptance.

PR #52 merged at `8f2029430b7d19201d78e2a39f150e530da1a4c6`. The user explicitly
deferred domain purchase/mail configuration and requested continued development.

### Cloud Schema + Sync Foundation — merged #53 on 2026-10-15

Prepare normalized completed-history/device tables, owner RLS and revision/
tombstone contracts with executable PostgreSQL tests. Add dormant account-scoped
durable intent metadata, device identity and reset/backup boundaries. Keep the
app's transport inactive and migrations unapplied remotely until reviewed and
integrated. Next: History mapping, atomic aggregate writes/pulls, merge-first
sign-in, idempotent retry and recovery integration. Real mail, physical-device
and multi-device acceptance remain independent prerequisites for release. See
`CLOUD_SYNC.md` and `superpowers/plans/2026-10-15-cloud-sync-foundation.md`.

### History Backup + First Sync: atomic protocol — 2026-10-15

PR #53 merged at `c1f757280e3ec247d5ca353a4c373af4ad6a0bca`. Deliver
History mapping, atomic publication, per-owner ordered pulls and idempotent
receipts as the first focused protocol PR. Keep the app transport inactive.
Next integration must add account provenance, merge without replacement,
durable mutation IDs, recovery writer draining/cursor reconciliation and
Account & Sync status/manual action before enabling cloud traffic.

### Release gate: independent disaster recovery — deferred by user

Before release, configure encrypted off-platform database copies, access and
retention controls, and perform a documented restore drill. Supabase downtime
must leave offline Core usable. Device-local archive files do not protect
against loss of the device; preserve file export to a separate destination.
The user explicitly postponed this infrastructure work until release. No
independent database backup or restore drill is configured by the protocol PR.

### History Backup + First Sync — integration after merged54

PR54 merged at `84e7fe59bb03337084e38c8380c058f317c0af32`. Its exact
protocol migration is now applied to cresum-dev with canonical source version
`20261015181021`; public RPC grants and closed direct writes are verified.
No fixture users or workouts were sent. Implement Account & Sync enable/resume,
manual/foreground/history triggers, per-account provenance, durable requests,
verified Core merges and recovery pause/drain on the new focused branch.

Release gates remain real custom-SMTP OTP and physical-device/native-build,
multi-device/offline acceptance, conflict-resolution UX follow-up, private
receipt/feed capacity/retention and independent off-platform database recovery.
The user deferred domain/mail and independent backups. Do not treat automated
checks or a synced empty account as proof of production readiness.

### Workout UUID hardening — approved 2026-10-16

After merged #55, switch new app-started workout identities from timestamp/random
strings to device-generated UUID v4 using the existing crypto dependency. Preserve
all saved IDs, Core v1 and file-backup compatibility. Keep this as a focused PR
before the separately proposed conflict-resolution UI. Device/native-build QA
remains required; this step adds neither automatic timestamp-based resolution
nor sequential user-visible workout numbering.

### History conflict resolution after #56

PR #56 merged at `505a0692e0f444f400db8e383e3ab26246304ec2`. The proposed
conflict resolver now builds on secure new-workout UUIDs and retains all legacy
IDs. See `superpowers/specs/2026-10-16-history-conflict-resolution-design.md`.
The simplified two-choice comparison UX is approved, with Decide later and
secondary Keep both. Implementation follows the history-conflicts plan. Time is
contextual information, not automatic resolution authority, and unknown historical
edit times must remain unknown. Native/device acceptance remains a separate gate.

PR #57 merged at `c3dc820cdb1cc2da14f21219077a725f11df3448`. The exact
conflict-resolution migration is applied to cresum-dev under source version
`20261016111714`; owner/session/revision guards and client grants are verified.
No remote fixture records or emails were created. See CLOUD_SYNC for deployment
evidence. Native/two-device acceptance remains pending.

The focused comparison-summary follow-up closes the deferred completed-set count
and recorded-volume omission, reusing existing domain calculations and making
missing/partial coverage explicit. It preserves individual set details and all
choice/recovery behavior. No schema, sync-protocol or storage change is required.

### Account deletion — server foundation after merged #59

PR #59 merged at `584fcd8bfd803aca94fdd26ca5f28cd4d7bf298e`.
The next focused branch prepares the verified owner-bound Edge endpoint and
populated PostgreSQL cascade/isolation contracts. Existing Auth foreign keys
remove owner history/feed/receipts without a schema migration. No live account
is deleted, no endpoint is deployed and no client button is exposed in this stage.
Next: Profile confirmation, durable sync pause/drain, account-fenced local session
cleanup and truthful interrupted-deletion recovery; then deployment of reviewed
source and physical-device acceptance. See ACCOUNT_AUTH and the deletion spec.
Domain/mail and independent disaster recovery remain deferred release work.

### Account deletion — Profile integration after merged #60

The server foundation is merged at `6661552099f2b60ed61feca164a68d51582aa203`.
The next client branch connects account-named typed confirmation, durable owner
deletion state, sync pause/drain, matching-session cleanup and interrupted-request
recovery without changing local Core or ownership provenance. It also closes the
#60 SDK error-translation test gap. The default build keeps deletion unavailable.
After this PR is reviewed/merged, separately deploy the reviewed function, verify
gateway/Auth behavior with an explicitly authorized test account, then enable the
build-time rollout flag. Native/two-device/mail and retention checks remain open.

### Account deletion — deployed, acceptance pending after #61

PR #61 merged at `16e7f1d64af4a051bd6d2d71a7e1812a30b994a3`.
The reviewed function is deployed to cresum-dev as active version 1 with JWT
verification enabled. Source readback, OPTIONS and unauthenticated rejection are
verified; see ACCOUNT_AUTH for the checkpoint. No live test user was created or
deleted. Keep the rollout flag off until an authorized disposable user's real
session verifies owner guards and successful deletion, followed by native-device
acceptance. The connected tools cannot create/sign in an Auth test user.

### User-directed autonomous task — 2026-10-17

The user postponed the authenticated deletion acceptance/Dashboard task and
requested work that can be implemented and checked without their participation.
Keep deletion rollout disabled. Deliver Home layout customization in one focused
PR with automated persistence, Save/Cancel, recovery, primary-action and program
regressions. Physical-device layout/accessibility acceptance remains a release
check; neither native acceptance nor account-deletion acceptance is claimed.

### Home hold-and-drag — approved after merged #63

PR #63 merged at `b5bb65d1b2d75aea367b3e5846622bb0a78a3ad2`.
User approved long-hold editing, light feedback/wobble, vertical dragging and
Done/Cancel, retaining the accessible arrow alternative and Reduce Motion.
Implement within Home using the existing layout repository and gesture/viewport
scroll dependencies. Verify draft-only mutation, save/retry/cancel, interrupted
late drops, protected workout actions and native JS exports. Physical gesture,
haptic and accessibility acceptance remains a release check.

# Approved factual participation slice — 2026-10-17

After Home drag editing (#64), the user approved Muscle Map mockups and asked
for implementation. Deliver factual completed primary/secondary set counts in
Progress using existing taxonomy and mappings. This is separate from deferred
Muscle Load/stimulus/recovery/recommendation work and does not approve any
coefficients, new anatomical taxonomy or normalized red-intensity scale.
Native visual/accessibility acceptance remains open before release.

### Muscle Map source and mask preparation — 2026-10-17

Prepare the user-selected anatomical front/back source with modesty insert and
17 independently editable draft muscle-group layers. Preserve common image
coordinates and existing IDs; deliver source, masks, clipped texture references
and offline review. Review contours/anatomy and native compositing before
replacing the merged schematic map. The subsequent 3D-source direction below is
now approved. Live 3D, Female model and stimulus/recovery calculations remain
separate stages.

### Anatomical 3D source evaluation — approved 2026-10-17

Next, evaluate a source with individually identifiable muscles, anatomy review,
compatible asset rights and a reproducible render/mask export. Prove a small
sample (chest, lats and quadriceps) before adapting all 17 groups. Keep neutral
render, visible ID masks and shading aligned. Retain the current application
renderer while this source is evaluated. #66 remains a draft checkpoint of the
chosen appearance, manual mask experiment and review tooling; those contours
are not the final anatomical source. Evaluation is read-only until a candidate
is selected; importing a library does not automatically approve its anatomy or
license suitability. No automatic merge of the checkpoint is authorized.

### Current steering: continue with 2D — 2026-10-17

The user has no 3D file yet and requested working with 2D. Defer model production
and registration. Refine the selected image's chest, lats and quadriceps masks
first using anatomy references and visible landmarks, preserve source alignment,
and expose editable visible substructures. Keep the 17 catalog groups unchanged.
The generated image and manual fitting remain a draft, not exact segmentation.
The future 3D-source direction above is retained but is not a dependency for
this 2D review. Keep #66 in Draft until visual/anatomical acceptance.

Current refinement priority (2026-10-17): validate one chest/shoulder surface
study using manual raster annotations, derived SVG and enlarged/phone-scale
comparison before expanding the method. Do not claim automated segmentation.
Leave ambiguous shoulder-head assignment unresolved rather than changing
catalog mappings. The existing atlas remains a draft baseline.

### Muscle-map next priority — 2026-10-20

Before native integration or promoting draft PR #66, review a separate bilateral
lumbar projection to address the user-identified lower-back coverage gap. The
previous individual queue is closed, but the new projection is a pending block.
Preserve all accepted masks and the 90-region composition while its proposed
representation/boundaries are reviewed. Combined seams, chest contours and load
assignment remain subsequent work; this does not expand to every hidden muscle.

2026-10-20 update: the selected bilateral lumbar projection is visually accepted
and included in the 92-region review with an explicit visibility toggle. Next
review the combined boundaries and pending chest contours, then resolve load
assignment and native integration. Preserve prior accepted masks and defer
unsupported individual covered-muscle separation.

### Regional evidence before final mask binding — 2026-10-20

Research exercise-specific regional emphasis before final training-to-mask
assignment. Start with the nine chest-related catalog IDs and review
clavicular/sternocostal display subdivisions inside the preserved chest
exteriors. The current whole-pectoral masks cannot display separate regional
inputs. Extend the audit by muscle family; preserve stable IDs and factual
counts. Numerical stimulus coefficients and native integration follow separately.
See [regional evidence and audit](MUSCLE_REGIONAL_MAPPING.md).

Regional chest pilot preparation is approved. A separate four-region draft now
preserves whole-pectoral exteriors with complementary internal partitions and
independent opacity/divider review. Next review its internal boundaries, then
complete the nine-ID configuration/evidence mapping. The original 92-region
combined review remains unchanged; no native scoring/integration is introduced.

2026-10-21: selected internal chest division is visually accepted at anatomical
L/R −5/−4 source px. The regional-division review block is closed. Next complete
the nine-ID exact-configuration/evidence mapping with explicit unresolved entries;
review numerical scoring separately. Preserve the current 92-region combined
assembly until its regional replacement/compositing is explicitly prepared.

### Workout sharing and plan library — 2026-10-23

Requested next feature: coach-to-student link/QR handoff and adding a plan from
the in-app library. Saved-plan Start plus square Share layout and no recipient
account binding are approved. Draft the complete sharing design before product
implementation. Proposed delivery order: local transfer/import contract, publishing
and QR/link handoff, then curated library using the same importer. This does not
close pending localization/device acceptance or domain/mail rollout dependencies.

### Sharing implementation checkpoint — 2026-10-23

Local import and UI, publication service migrations/function, QR/link/scanner and
curated-library client are implemented with network rollout disabled by default.
Next: reviewed integration/CI, then domain/association hosting, mail acceptance,
controlled service deployment/content publication and real-device end-to-end QA.
These external prerequisites do not block offline Core and are not reported as done.

### Workout plans navigation polish — approved 2026-10-23

Unify Profile WORKOUTS with Workout plans, expose existing Create Workout there,
and preserve management actions. Verify actual web start and muscle-map navigation
before refreshing the preview. This does not activate public QR sharing.

## Language expansion order — approved 2026-11-18

After Marathi, continue complete locales in this order: Indonesian, Korean,
Dutch, Swedish, Thai, Urdu, Telugu, Tamil. The owner approved following this list;
Telugu was integrated in #333. Tamil is the final approved addition. Each locale
includes current content, technique guides and search alternatives, with physical
device and linguistic acceptance tracked separately. Initial release Core remains free. Do not skip coverage for speed.

### Muscle Map discovery — approved 2026-11-22

Implement the grouped muscle picker, catalog matches and shared leading Back
control in the current Core UI. Device review follows implementation, with
attention to atlas touch targets, larger text and the fixed header.

### Muscle Map guide and history refinement — approved 2026-11-22

Apply the shared return control on the slogan line, illustrated guide, grouped
set history and localized muscle functions across the exercise and equipment
catalog. Verify the updated progression and navigation in the device preview.

### Full-width swipe back — requested 2026-11-22

Verify navigation on iPhone and Android, including nested sheets, vertical
scrolling, horizontal controls and swipeable workout rows. Cover both LTR
and RTL layouts and confirm that each swipe returns one level.

### Inline Muscle Map and character preview — requested 2026-11-22

Verify the seamless shared atlas in both themes, inline map-to-row selection
and the character preview on iPhone and Android. Check heading alignment and
the selected fill in an inline muscle detail with zero sets.

### Progress navigation continuity — approved 2026-11-22

Verify a cold atlas load, return from exercise discovery and interactive Back
on the iPhone release build. Include canceled gestures, sliders, vertical
scrolling and retained tab position.

### Starter program review and recurring schedule — approved 2026-11-23

Ship the five repeatable three-workout programs with full illustrated review
and a recurring weekday calendar. Check both themes on a phone, including
month rollover, switching locales and returning to Home after saving.
Standalone treadmill and cycling catalog records and artwork remain separate
from program guidance.

## 2026-12-29 — Raw V11 follow-up

Verify Home scrolling, calendar, widget pickup and tab transitions on devices.
Then align shared editors, gym-specific machines and the template builder.
Check cardio eligibility, equipment coverage and START/FINISH in both models.
The new screens are proposals pending visual acceptance.
