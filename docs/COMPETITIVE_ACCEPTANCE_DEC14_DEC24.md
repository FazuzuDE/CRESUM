# CRESUM competitive follow-up — approved 2026-12-26

The owner explicitly approved all fourteen proposals from the 2026-12-14
and 2026-12-24 reports on 2026-12-26. These additions refine existing
workstreams. Implement and verify them in focused slices; approval does
not establish implementation, design acceptance, device acceptance or a
store release.

## P0 — Portability and reliability

### C24-01 — Guided data-transfer wizard

Extend [universal workout data portability](COMPETITIVE_ROADMAP.md#p0--universal-workout-data-portability)
and the existing CSV import/export and full-backup routes. Offer a
guided source/format choice, instructions, mapping, preview, confirmation
and factual result report with skipped/unsupported rows and actions.
Reuse existing Hevy, Strong and CRESUM adapters; do not promise an
unsupported format or silently replace existing history. Preserve
duplicate prevention and undo. Verify cancellation, mixed valid/invalid
input, large files, locale/unit interpretation, interrupted transfer and
successful/partial/failed outcomes.

#### Interrupted CSV verification — #725

If both verification reads fail after a CSV import or undo reaches storage,
a later edit to an active workout can overwrite the committed history with
the old snapshot. The regression tests reproduce both directions. Keep
writes blocked while the result is uncertain. Retry must read and validate
the existing workout document before editing resumes. An unavailable or
missing document during that retry must not trigger first-run initialization.
Preserve the active workout, unrelated history, the import receipt or undo
markers, and duplicate protection. If the recovery read already confirms
the intended bytes, accept the result without repeating the write. This
uses the existing localized load-retry flow and workout document format.
Device storage fault testing remains open.

#### Transfer safety follow-up — 2026-12-27

Mounted Profile → Backup/CSV regression probes reproduced a prior selection
remaining actionable after trying to replace it with an invalid file. Both
CSV and JSON import retained the earlier preview/commit action alongside
the new error. Explicit picker cancellation, in contrast, legitimately
keeps the previous verified preview. On invalid or unreadable replacement,
discard the old candidate and require selecting and validating a new file.
Keep the JSON replacement error beside the import action, not below the
backup settings where it can be off-screen. Prevent a stale confirm
callback while a picker is active. No write or
restore occurs without a newly verified explicit selection.

For CSV, preserve the confirmed attempt's skipped-row count and candidate
duplicates, plus distinct duplicate rejections from the actual commit.
Report actual additions rather than infer from a later live review. Clear
the prior result when another confirmed attempt starts so a failed attempt
cannot show a stale success. Use existing localized labels and components;
no new wizard layout, provider, import format or storage schema in this
slice. [Issue #644](https://github.com/FazuzuDE/CRESUM/issues/644) records the
mounted failure and corrective checkpoint; compare actual rendered states
before integration. Device file picker cancellation, permissions, native
share and the full source-selection wizard still need acceptance.

Actual exported Expo Web review also reproduced a runtime crash when the
CSV mapper first recognized a workout ID. The web-specific snapshot module
did not export the CSV identity recognizer supplied by the native module;
the regular native Jest/Expo build checks had not exercised this runtime
path. Both platform modules now re-export the same unchanged recognizer;
explicit platform-export parity and actual web mapping/commit are required.
No change to the ID format, secure UUID generation or persisted history.

Rebased against verified 0.6.45 (`290af6db3c01d98d63ed17f72fcec31c547682f9`,
[develop CI 13/13](https://github.com/FazuzuDE/CRESUM/actions/runs/52035296280)).
The exact #644 checkpoint passed six focused suites (34 tests) and its
fresh Expo Web comparison at 398 × 918, 374 × 700 and 320 × 640. Valid
CSV/JSON previews matched all six baseline captures pixel-for-pixel;
the corrected import persisted one synthetic workout, reported one skipped
row, displayed Undo above the dock after scrolling and cleared stale
actions after invalid file selection. The Web build had no page errors.
Repeat actual affected checks on the final stamped candidate. This is
not the full guided wizard or physical-device acceptance.
[#646](https://github.com/FazuzuDE/CRESUM/issues/646) separately addresses
external CSV identity ambiguity; its pure-model WIP and private design
proposal are not included in this correction.

### C14-01 — Transparent synchronization status

Extend existing [Account & Sync](PRODUCT.md#account--sync), history
conflict handling and the approved integration status workstream.
Distinguish local saved, pending, syncing, synced, offline, retryable
error and unresolved conflict where supported by actual evidence.
Expose the last successful synchronization and actionable recovery
without fabricating a cloud receipt; authentication status is distinct.
Never block offline logging or silently overwrite the saved workout.
Test permission/session expiry, reconnection, retry, conflict, failed
upload and account switching with no cross-account leakage.

## P1 — Planning, equipment and editing

### C24-02 — Reversible merge of duplicate History records

Extend [CSV duplicate detection](COMPETITIVE_ROADMAP.md#p0--csv-history-import)
and existing History reconciliation, not a second import pipeline.
Suggest candidate duplicates using stable identity and comparable details;
do not infer equivalence merely from dates or exercise names. Review both
records, differences and proposed retained data before explicit
confirmation. Preserve provenance and unaffected records; recalculate
analytics and records from resulting factual history. Offer safe undo
and handle already-synced/conflicting records without creating duplicates.
Test similar but distinct workouts, partial matches, cancellation, repeat
operation, undo and sync. Implementation requires a reviewed conflict
and restoration contract before rewriting stored history.

### C24-03 — Temporary environment adaptation

Extend [adaptive session duration](COMPETITIVE_ROADMAP.md#p1--adaptive-session-duration-and-exercise-count),
[gym compatibility](COMPETITIVE_ROADMAP.md#p1--program-compatibility-with-gym-equipment)
and existing exercise alternatives. Support a temporary environment
(e.g. home, hotel, another gym or no equipment), with a reviewable
proposal that respects available equipment, user exclusions and goals.
Keep the original program intact unless the user selects an explicit
existing update option. This is distinct from a program pause/vacation
and from changing permanent gym preferences. Test switching environments,
unknown equipment, no alternative, returning to the original and a
modified workout with recorded sets.

### C24-04 — Equipment-specific kg/lb choice

Extend [equipment settings](COMPETITIVE_ROADMAP.md#p12-equipment-settings-and-historical-notes)
and exact-load entry. Allow an optional kg or lb preference for a
specific gym/equipment configuration while retaining the existing
global unit preference as fallback. Preserve the actual entered unit
and load semantics; normalize only where supported for calculations.
Do not silently reinterpret historical scalar or bilateral loads.
Verify different gyms/machines, unit changes, precision and rounding,
manual overrides, records, CSV, backup and sync compatibility.

### C24-05 — Equipment load precision

Extend [exact available loads](COMPETITIVE_ROADMAP.md#p1--exact-available-equipment-loads)
and existing Raw V11 plate scales rather than building another editor.
Cover adjustable dumbbells and irregular manufacturer/physical markings
using explicit verified availability. Preserve manual off-grid logging
and per-side/total/additional/assisted semantics. Investigate transmission
ratios for machines only where verified and applicable; distinguish
marked load from derived values and unknowns. Do not invent coefficients,
recalculate historical load or silently substitute available weights.
Test fractional/irregular increments, mixed units, exact variants,
missing data and compatibility with existing V11 templates.

### C24-06 — Exercise and equipment requests

Extend [missing exercise suggestion](COMPETITIVE_ROADMAP.md#p1--missing-exercise-suggestion),
the current feedback path and the December 26 technique/artwork feedback
requirement. Distinguish genuine catalog gaps from filters or existing
variants. Review drafts with optional details before sending; do not
automatically attach personal workout data. Consider demand/frequency in
a moderated queue without exposing individual requests publicly.
Use stable catalog IDs and the existing addition/localization/artwork
workflow for accepted items. Test cancellation, offline behavior,
duplicate requests and existing matches. Delivery/moderation/retention
and provider choice still require a reviewed contract.

### C14-02 — Compact training matrix

Extend the existing program/workout plan and compact navigation views.
Prepare a compact overview of relevant planned training structure with
clear exercise/session identity and state, retaining access to full
details and the existing edit flow. Verify narrow screens, large text,
RTL, keyboard/screen-reader access and equivalent operations.
The exact layout, fields and interactions require an owner-approved
mockup; no replacement of the approved Raw V11 editor is authorized.

### C14-03 — Batch editing

Extend existing workout/program editing and
[workout change integrity](COMPETITIVE_ROADMAP.md#p0--workout-change-integrity).
Specify which entities and fields can be edited in batches before
implementation. Make scope and selection explicit, preview affected
values, support cancellation and safe undo, and never silently modify
completed sets or unrelated records. Preserve stable IDs, existing
permissions, program update choices and history semantics.
Test mixed eligibility, partial failure, cancellation, undo and
repeated operations. Exact editor design and supported fields require
separate review.

### C14-04 — Expanded widget personalization

Extend existing modular Home/Progress editors, V4 metric widgets and
approved appearance settings; do not introduce a parallel widget system
or redesign approved layouts. Review additional supported customization
options per widget, preserving fixed grid sizes, independent instances,
visibility, order, local drafts and existing settings. Keep Start/Resume
accessible. Respect all themes, accessibility and reduced motion.
Test save/cancel, migration, reset, theme switching and small screens;
the exact new options and visual design require separate acceptance.

## P2 — Integrations and activity

### C24-07 — Completeness of exchanged data

Extend the existing
[unified integrations center](COMPETITIVE_ROADMAP.md#p2--unified-integrations-center),
the Dec 20/22 health integration criteria and Dec 26 archive integrity
rather than inventing another interchange pipeline. For each supported
service document transferable fields (exercise, sets, reps, units,
load and time), fidelity, provenance and unsupported data. Show
transfer limitations before confirmation, report actual outcome and
prevent duplicate loops. Verify permission revocation, retries, unit
semantics, partial transfer and supported roundtrips. Do not fabricate
provider capabilities or automatically send additional personal data.

### C14-05 — HYROX training support

Extend existing cardio, endurance, HIIT and mixed-activity logging.
Define supported HYROX-style training sessions and station/interval
measurement semantics using reviewed exercise/equipment metadata.
Keep recorded time, distance, repetitions, load and completion
accurate; do not infer missing activity data or mix incompatible
strength/cardio totals. Verify interrupted sessions, mixed activities,
history and analytics. Specific activity templates and UI require
separate review; no official affiliation or new external service is
claimed.

### C14-06 — Autonomous Apple Watch and Wear OS

Extend [Apple Watch and Wear OS](COMPETITIVE_ROADMAP.md#p22-apple-watch-and-wear-os)
after Core and native platform gates. Investigate and implement
supported independent workout capture when the phone is unavailable,
with a locally durable queue, explicit ownership/conflict rules,
reconnection and duplicate-free synchronization. Preserve phone-only
logging and existing timers. Verify paired and disconnected or
reconnected devices, interruption, battery, permissions and native
signed builds. Platform feasibility and exact feature parity must be
verified, not assumed; no store release or paid service is authorized.

## P3 — Discovery

### C14-07 — Photo-based workout import feasibility

Investigate importing a workout plan or record from a user-selected
photo; extend the existing reviewed import/preview/mapping flow.
Evaluate local OCR and explicit consent/privacy boundaries for any
external processing, source ambiguity, locale/unit parsing and
editable confirmation. Do not infer missing sets, identify people,
upload images automatically or write to History without confirmation.
Use synthetic examples and disclose errors and unsupported fields.
Produce a feasibility recommendation; no implementation, vendor or
paid service is committed by this research approval.

## Delivery gate

Preserve existing Raw V11, Core, device and parallel CI gates. Reuse
the Dec 18 and Dec 20/22 acceptance directions and the Dec 26 package
where scopes overlap. No previously completed functionality is
reopened solely to create a duplicate task. New UX specifications,
native permissions and external-provider commitments remain subject
to their applicable acceptance and approval gates.
