# CRESUM competitive follow-up — approved 2026-12-28

The owner approved these eight criteria on December 28 in [#676](https://github.com/FazuzuDE/CRESUM/issues/676). They refine existing workstreams, not eight separate systems or a change to the Raw V11 sequence. Approval is not evidence of implementation, CI, device acceptance or release.

## P0 — Quality and durability

### C28-01 — Regression checks for application upgrades

Extend [Upgrade durability](COMPETITIVE_ROADMAP.md#p0--upgrade-durability), C18-01, C20-02 and C22-01. Retain frozen representative supported-version fixtures for active workout, completed sets, pending rest deadline, settings and local history/data. Verify stable workout, exercise and set IDs, exact weights/reps, order, timestamps, deadlines, preferences and acknowledged writes before and after migration. Include interrupted migration, rejected writes and retry; no silent reset, duplicate completion or loss of the prior verified data. Test offline resume, finish and relaunch. Record actual installed-build upgrades on iOS/Android separately from synthetic fixtures, including OS, both builds and observations. Do not equate PR version numbering with schema changes.

## P1 — Planning, library and workout logging

### C28-02 — Exercise alternatives in the Library

Extend [temporary exercise alternatives](PRODUCT.md#temporary-exercise-alternatives), C24-03 and C26-04. Add discoverable related exercises grouped by movement pattern, muscle roles and available equipment using existing canonical metadata and localized search. Distinguish Library discovery from explicitly replacing a planned or active exercise; preserve stable IDs and historical snapshots. Explain unavailable options, honor exclusions and equipment constraints, and do not claim physiological equivalence merely because a muscle is shared. Test narrow equipment availability, no matches, missing metadata, exact variants, bilateral/per-side differences and navigation without mutating a workout.

### C28-03 — Opt-in progression for user-authored plans

Extend [RIR/RPE and double progression](COMPETITIVE_ROADMAP.md#p11-rirrpe-and-double-progression) and C22-04. Allow the user to enable progression guidance for their own program independently of the generator. Base recommendations on comparable completed working sets, actual available history and explicit RIR or effort where recorded, exact equipment increments and configured unit/side semantics. Unknown input stays unknown; explain, override or dismiss a suggestion. Never rewrite completed results or silently change saved prescriptions. Test manual plans, no history, fatigue or failed sets, incompatible equipment, paired loads, opt-out and backup/recovery. Review thresholds and UI separately.

The December 30 refinement requires explicit independent left/right
evidence for unilateral progression: compare actual completed working
sets per side with the matching side, load basis and equipment steps.
Test asymmetric reps/loads, side-specific failure, missing or unpaired
legacy evidence and unequal increments. Missing is unknown, not zero
or a mirrored result. Never multiply repetitions or load by two for a
unilateral recommendation or treat one side as evidence for the other;
log actual results separately and retain the existing confirmation,
dismissal and undo gates. No new progression engine is authorized.

### C28-04 — Resolve a planned exercise slot during the workout

Extend current program planning and temporary equipment adaptation (C24-03, C26-03). Permit a deliberately unresolved planned slot expressing a movement or muscle group, not a fictional performed exercise. During the workout, explicitly select a concrete stable Library ID after checking equipment availability and exclusions; preserve the planned intent and separately record the actual selection and completed sets. An unresolved slot never contributes completion, volume or history. Test cancel/reopen, offline recovery, duplicate or grouped slots, no suitable option and explicit finish review. Do not silently substitute or rewrite a prior workout.

### C28-05 — Relative strength analytics

Extend [Progress analytics](PROGRESS_ANALYTICS.md), C22-03 and C18-05 as a research and specification slice. Assess comparable relative measures for supported exercises, including dumbbells, with an explicit load basis (per hand, total, additional or assistance) and provenance of recorded values. Label estimates, chosen calculation and supported comparisons; missing data remains unknown. Do not invent norms, demographic strength ratings or equivalence across exercises. Validate unit conversion, bodyweight/assistance, unilateral loads and imported records; review the metric and visual design before implementing it.

### C28-06 — Finish review for incomplete sets

Extend the existing Core Finish flow. When incomplete prescribed sets remain, present their actual status before finishing, distinguishing recorded, skipped and incomplete. Offer Continue or explicitly save the valid actual completed results under existing validation rules. Never manufacture completion, write a duplicate History entry or discard an active draft through cancellation/retry. Test empty and partially completed workouts, skipped sets, offline recovery, rapid double action and failed save; keep specialized and grouped flows governed by their own constraints. Exact UI requires applicable visual approval.

## P2 — Cardio and calendar settings

### C28-07 — Fixed-distance cardio records

Extend [Cardio and endurance](COMPETITIVE_ROADMAP.md#p16-cardio-and-endurance). Report the best measured time and comparable pace at a selected fixed distance, with optional subjective effort where recorded. Only use verified comparable distance and time with disclosed manual/imported provenance; clarify active versus elapsed time. Missing values are unknown, not estimated by default. Keep strength volume separate. Test equivalent units, ties, different equipment or distances, missing data and duplicate-import/recalculation behavior. GPS, sensor integration and a new activity provider are not approved by this slice.

### C28-08 — First day of calendar week

Extend existing Calendar, reports and widgets with a reversible optional first-day-of-week preference, defaulting to the current locale convention until explicitly changed. Apply the same grouping and boundaries throughout affected views, including timezone and daylight-saving transitions, while retaining historical timestamps and workout identities. Persist and restore the preference via existing settings contracts. Test locale changes, switch and reversal, week/year rollover, daylight-saving boundaries, offline relaunch, history and widget/report alignment. No rewrite of stored workouts.

Approved 2027-01-01: extend the existing Calendar and schedule projections with
selected-month and selected-year workout counts. Distinguish completed History
from planned schedule slots and never count the same completed session again as
a pending plan. Reuse stable IDs and original date semantics; do not require
manual counting. Test multiple workouts on one day, empty periods, year/month
rollover, corrected/imported History and planned, missed and completed sessions.

## Delivery gate

Keep the single numbered PR queue, exact mandatory parallel CI and all existing Core, device, visual and localization gates. Reuse existing workstreams; the eight checklist IDs are approved requirements, not completed features. No new paid service, store release or external deployment follows from this approval.
