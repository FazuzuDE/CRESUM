# CRESUM competitive follow-up — approved 2026-12-22

Scope: the seven Roadmap proposals explicitly listed in each CRESUM competitor
report (2026-12-20 and 2026-12-22), approved by the owner on 2026-12-22.
Competitor plans and other ideas mentioned in the reports are not independent
implementation commitments. Approval is not evidence that a feature shipped.

| ID     | Priority | Requirement and acceptance boundary                                                                                                                                                                                                                                                          |
| ------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C20-01 | P0       | Rest alerts must not stop music or leave it quieter after the alert. Verify Spotify/Apple Music, Bluetooth and a locked/backgrounded phone; keep expiry and delivery correct.                                                                                                                |
| C20-02 | P0       | Add regression cases to existing suites: library freeze, chart correctness and input controls, Live Activity cleanup, widget migration, and expired auth not blocking local workout/history. Use device checks where mocks cannot establish behavior.                                        |
| C20-03 | P1       | Reuse the same weight/reps parsing, drafts, controls and validation across active Workout, Focus Mode, Program editor and adding from Library. Retain the approved Raw V11 sequence and controls; compare entry time and navigation on device.                                               |
| C20-04 | P1       | Show prescribed rep range, previous result and actual reps as distinct values. Explain when to raise the weight without overwriting logged sets; test an 8–12 target with 10 actual reps.                                                                                                    |
| C20-05 | P2       | HealthKit/Health Connect must show last status, data origin and actionable errors. Retry without duplicates; handle permission revocation and allow local logging while disconnected.                                                                                                        |
| C20-06 | P2       | Use Health Connect for local Android integration; do not add legacy Google Fit API. Assess cloud Google Health separately, including data, permissions, policy and actual use cases.                                                                                                         |
| C20-07 | P2       | Prepare public beta gates for TestFlight and Play testing: separate test data, backup/restore and migration checks, stable fallback tested with realistic history. Publishing or enrolling remains separately controlled.                                                                    |
| C22-01 | P0       | Verify actual effects of saved timer, notification, sound and haptic choices after relaunch, update and theme changes, including permissions and denied settings. Do not equate switch state with device behavior.                                                                           |
| C22-02 | P1       | After a modified workout, offer update entire program, update only load and reps, or keep program unchanged. Commit the actual workout in all three cases. Load/reps-only preserves exercises, ordering and set counts, including omitted work. Match by stable identity, not display index. |
| C22-03 | P1       | Audit paired dumbbells end-to-end: identify per-dumbbell/per-side/total semantics and verify volume, records, CSV import/export and history. Do not silently reinterpret old entries.                                                                                                        |
| C22-04 | P1       | Explain progression and cap it to available equipment steps; account for failed sets, RIR and intra-session fatigue. Allow decline, never silently change prior results or claim unsupported precision.                                                                                      |
| C22-05 | P1       | Extend formatted exercise notes with safe clickable video/other links. A link is explicit and optional; no automatic playback, embedding or remote fetch. Test invalid URLs, persistence and existing note compatibility.                                                                    |
| C22-06 | P2       | Extend the private photo diary to a group per measurement/day, with named views, same-view comparison, and independent deletion. Preserve single-photo compatibility and private defaults.                                                                                                   |
| C22-07 | P3       | Research Garmin pairing/APIs, constraints, and realistic strength-workout exchange. Output a feasibility decision; do not start a dedicated watch client on this approval.                                                                                                                   |

## Sequence and evidence

1. Strengthen current Core quality and the settings/notification regression
   matrix. Add cases to existing suites rather than adding a second QA system.
2. Finish the approved Raw V11 input sequence, then implement the program
   update choices and prescribed-vs-actual display. Audit load semantics
   before relying on them for progression; keep notes independent.
3. Extend health, photo-diary and beta workstreams using their existing
   privacy, backup and migration contracts. Garmin remains discovery.
4. Link this checklist from Roadmap and Decision Log. Update it only with
   verified evidence (tests, actual device acceptance, merged PRs or releases).

### Physical-device P0 gate

Run on iOS and Android (including supported builds with native rest display).
Use the same rest set with silence, active audio, Bluetooth and locked screen;
then disable sound/notifications, relaunch, switch theme, and repeat. Check
that unrelated playback volume and route recover, that only the allowed
alerts occur, and that extending/skipping/finishing removes stale timer UI.
Verify a safe theme switch, update with retained preferences and widget
layout, expired auth with readable local history, and actual notifications
when OS permission changes. Record OS, build, audio app, route and result;
a mocked test does not close this gate.

### C20-01 and C22-01 — foreground rest feedback across navigation

On the exact 0.6.47 develop source, a mounted app test reproduced an active
rest expiring while the user was on Home after leaving Workout. The existing
foreground haptic was owned by the unmounted screen, and the OS notification
handler suppresses the rest notification in the foreground. The old
implementation therefore emitted no completion cue on that path.

Keep the existing success haptic and the existing OS/background notification
policy. The application-level committed workout observer owns one foreground
cue per active session/deadline. An extended, skipped, finished, switched or
cleared deadline invalidates the previous cue; re-observing the same committed
deadline cannot replay it. Resume may arm an unexpired deadline, but must
never replay an elapsed suspended/reopened deadline. The Workout screen only
updates its visible timestamp-based countdown. No new audio, setting,
permissions, visual design, storage or locale change.

[Issue #648](https://github.com/FazuzuDE/CRESUM/issues/648) records the mounted
red-to-green regression and subsequent exact CI evidence. Native playback,
silent mode, Bluetooth, iOS/Android background and actual physical haptic
acceptance still require the physical-device matrix above.

### C22-03 — existing load semantics audit

The existing set schema records one weight and repetitions, with an optional
explicit second-side repetition count. The equipment taxonomy does not specify
whether a dumbbell load is per hand or the combined load. A legacy record of
20 kg × 10 therefore remains 200 kg; do not silently double, divide, or infer
missing repetitions. A record with 20 kg and explicit sides 8/6 contributes
280 kg, and 8/10 contributes 360 kg. Paired sets do not yield a single 1RM
estimate. Check both sides in drop segments and CRESUM CSV/backup/cloud codecs.
External Strong/Hevy scalar imports remain scalar even for a dumbbell exercise.

The reps widget currently projects only the first side; this is a known gap,
not evidence of completed bilateral progress reporting. Explicit load basis,
compatible comparisons, and how both sides are presented in compact widgets
remain separate implementation and acceptance work. Do not silently reinterpret
existing load or compare incompatible bases.

December 30 refinement (approved December 31): extend the existing
C22-03/C28-05 load-basis contract, including the later #696/#703/#705
evidence, rather than recalculate historical records. Check single
dumbbell, confirmed matched pair (per dumbbell versus combined),
independent sides, and unknown legacy/imported scalar in the active
workout, History, CSV import/export, tonnage, charts and personal
records. A display preference or unit conversion must not change
recorded mass, actual repetition count, volume, comparison eligibility
or records. For a confirmed simultaneous equal pair at 24 kg each and
8 reps, the total is 48 kg and volume 384 kg, not doubled again; a
single dumbbell at 24 kg and 8 reps is 192 kg. Keep separately recorded
left/right loads and reps independent; no inferred second side.
Check explicit source basis, CSV roundtrip, ambiguous import and
unchanged legacy values; incompatible or unknown evidence must not
be promoted to a comparable record. Reuse existing load conversion
and aggregation contracts, without a second weight system.

### C22-05 — personal note isolation and safe links

The existing note editor supports explicit HTTP(S) links in formatted notes,
without embedding or fetching video. Keep the editor identity aligned with
the stored scope and ID, including when a parent switches context without
unmounting. A previous unsaved draft must not overwrite a different note.
Exercise and program notes with the same ID remain independent. Verify that
an invalid URL leaves the draft unchanged, cancellation preserves the draft,
and a saved explicit video URL opens only on a press after reopening the
note. A failed native open shows an error without modifying saved text.

### C20-04 — previous recorded result

A finished workout can contain a skipped planned exercise. Select the latest
finished workout that has a recorded result for the matching exercise rather
than hiding a real earlier result behind an unused planned row. A completed
cardio timer with recorded elapsed time remains eligible. Preserve the set
ordinal and leave missing results empty, without borrowing from older
workouts. Validate skipped and repeated exercises, cardio, ties, and cutoff.
This does not implement progression or modify saved history.

### C20-05, C20-06, C20-07 and C22-07 — integration readiness

See [integration and beta readiness](COMPETITIVE_INTEGRATION_READINESS.md)
for the local health-export boundary, Garmin feasibility and the beta gate.
The large-history fixture covers 240 synthetic sessions, including explicit
bilateral repetitions, skipped exercises, history volume, verified restore
and repeat import without duplicates. The candidate requires exact CI;
no health or Garmin adapter, real-device acceptance or store release is
established by these changes.

### C20-07 — portable equipment settings

The full-backup archive previously omitted saved plate chains and exercise
favorites even though restore removed their local keys. Extend the portable
format to version six, validate both documents and preserve existing local
values when restoring older archives that never captured these settings.
The current snapshot replaces both documents, with explicit null clearing an
absent library. Retain the prior data rollback and history-only import scope.

### C20-03 and C22-01 — plate-chain sheet drag

The plate-chain sheet previously waited for release before closing, without
following the finger. Use a vertical header gesture with UI-thread
translation, restoring the sheet on a short, cancelled or interrupted drag.
A deliberate downward swipe retains the existing back action: close a
nested editor without saving, or dismiss the root modal. Preserve normal
scrolling, the close button, saving/held-input protection and reduced motion.
Verify actual motion on iOS and Android; renderer regressions alone do not
close physical-device acceptance.

### C20-03 and C22-01 — increment button and native verification

In increments mode the first absolute entry is "Add weight"; once a first
weight exists, the action is "Add increment" (also accessible by that name).
Absolute plate-weight mode continues to say "Add weight". Undo and Clear
restore the appropriate first-entry caption. Preserve existing increments,
storage, and the 75 locale variants; this is one new translated label, not a
new language.

Verify the exact served Expo Preview revision before a native acceptance
session. On the same build, drag and hold the V11 sheet header, release a short
drag back to rest, and dismiss the root once without a visual flash. Cancel an
unsaved nested range without applying it; confirm normal body scrolling,
explicit close and Android Back, interrupted/second-finger gesture, and cold
launch with Reduce Motion enabled. Check Progress → Muscles separately:
downward dismissal must begin at the top; reaching the top while scrolling
mid-content must not dismiss it (PR #389). Record device, OS, source SHA and
observed result for both platforms. No physical pass is implied by renderer
tests or successful Expo exports.

### C20-07 — fallback archive drill

The new writer always creates version-six archives; the preceding reader
accepts versions one through five only. Before a native fallback drill, retain
a separate pre-update archive and do not replace it with a new archive. Use a
disposable test profile: old archive on new preserves existing scales and
favorites, new on old rejects before writes, and new on new restores both.
Do not test an incompatible downgrade on personal data.

### C22-03 — one bilateral repetition widget (approved 2026-12-25)

The owner selected **option 1**, one card, from the two
[visual references](handoff/VISUAL_GALLERY.md#повторения-по-сторонам-одна-карточка).
Retain its saved metric ID, size, order, and offsets. Keep compact left/right
values, independent changes, and a common detail chart. At very small sizes
prioritize the two labeled values and date; details retain all trends.

For each finished matching exercise session, take the maximum valid explicitly
recorded repetitions for each side independently. These maxima may come from
different sets. Compare first and last paired sessions, never sum the sides.
Legacy scalar-only sessions remain scalar if no paired records exist; in a
paired chart they remain gaps, not zero or inferred sides. Mixed sessions
include only explicit paired values. Date the last paired result if a newer
unpaired session exists. Preserve one shared y-scale, chronological session
axis, missing-data breaks, visible labels, distinct solid/dashed lines and
markers. Do not change stored training records, load basis, 1RM, or layout
schema. Full GitHub CI and physical narrow-screen, large-type, RTL, Light,
Dark, Lime Tempo, and Raw acceptance remain required.

### C20-02 — Same-minute Progress freshness

The retained Progress pane used minute-bucket equality even on reentry.
A newly completed workout could therefore be excluded by its prior clock
until the next minute, hiding its per-side progress and volume. Refresh
against the actual clock on pane entry, immutable history changes and
foregrounding; retain the minute guard only for periodic ticks.

Two existing mounted suites now cover reentry with synthetic future-dated
history and the actual Finish workout confirmation and save path. Both
regressions fail on the preceding implementation. The saved 20 kg ×
8-left/10-right set appears immediately after the prior 8-left/6-right set,
with right +4, left unchanged and combined volume 640 kg; a genuinely
future-dated record remains excluded. Verify persisted history identity,
no extra workout, unchanged existing filters and no UI design or schema
changes. Local mounted tests establish the app logic, not physical-device
acceptance.

### C20-02 — Verified Home and Progress layout preferences

On exact 0.6.49 develop, a mounted Home edit exposed a false success: storage
resolved the write but silently truncated the document, and the editor closed
as though Done had saved. A second repository probe wrote the exact valid
target and then threw; the previous implementation incorrectly rejected it.

[Issue #651](https://github.com/FazuzuDE/CRESUM/issues/651) keeps the existing
Home/Progress preference keys, version-two migration, order, independent
widgets, theme behavior and existing draft/error/retry design. Serialize
repository writes, take the exact prior bytes before the write, and accept
only exact target readback, including when a write reports a late error.
When a candidate cannot be verified, try to recover the exact prior bytes
(or absence), verify the recovery and surface the existing failure without
closing the editor. If storage remains unavailable, do not claim the previous
copy was restored. Reads after an in-progress write wait for its recovery.
No workout/restore data, schema, localization or UI layout changes. Five
focused suites passed 72/72, including mounted Home and Raw Progress
silent-truncation recovery, direct late-write and absent/legacy/corrupt
prior-byte probes, failed readback/rollback and queued read/write. Physical
device/storage interruption, theme and accessibility acceptance remain
separate.
