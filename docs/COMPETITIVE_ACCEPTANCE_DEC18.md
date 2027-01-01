# CRESUM competitive follow-up — approved 2026-12-18

The owner approved all eight additions from the 2026-12-18 competitor
review. These are approved requirements, not claims that they shipped.
Extend existing workstreams and keep the Raw Performance V2 delivery
sequence and mandatory acceptance gates.

## P0 — Quality

### C18-01 — History, notes, search and CSV workload coverage

Extend the existing [multi-year history performance](COMPETITIVE_ROADMAP.md#p0--multi-year-history-performance)
and [CSV history import](COMPETITIVE_ROADMAP.md#p0--csv-history-import)
tests. Use synthetic histories of 1,000, 5,000 and 10,000 workouts with
notes, varied exercise names and locales, and representative CSV data.
Exercise history browsing, editing notes, search/filter, import preview,
confirmation, duplicate handling, export and supported roundtrips.
Check correct results, failures, recovery, responsiveness and memory.
Record comparable device measurements before setting numerical budgets;
do not infer physical performance from a mocked test.

#### Workload checkpoint — 2026-12-27

The existing mounted History suite already covers 1,000 / 5,000 / 10,000
sessions, browsing, logged-exercise search, charts and cold/warm reload.
`lib/__tests__/portability-load.test.ts` adds actual CSV export, preview,
review, confirmation, duplicate reimport, reload, formatted note isolation
and backup restore on synthetic storage. Each supported roundtrip compares
the complete saved History digest and all personal notes with the reopened
restored result. No production history or private notes are used. The four
cases run in the ordinary Jest partitions; the opt-in report only logs
measurements and does not change the cases.

| Fixture                          | CSV bytes | Backup bytes | Expected result                              |
| -------------------------------- | --------: | -----------: | -------------------------------------------- |
| 1,000, one set/session           |   220,583 |      837,135 | CSV and full backup/restore                  |
| 5,000, one set/session           | 1,118,983 |    3,559,535 | CSV and full backup/restore                  |
| 10,000, one set/session          | 2,241,983 |    6,962,535 | CSV and full backup/restore                  |
| 10,000, two exercises × two sets | 9,146,663 |   13,777,792 | CSV/notes/reload; full backup safely refuses |

The final row is a constructed candidate archive length, not an exported
file. The existing parser rejects over 10,000,000 UTF-16 code units even
when below the independent 20 MiB file limit. Verify no local-history or
notes mutation and no overwrite of the preceding verified automatic copy.
This capacity gap is unresolved, not a successful full backup. A change to
the safety bounds or portable format needs a separate reviewed capacity and
native memory/restore decision; do not silently raise the guard or present
an invalid-input diagnostic as an actual corruption finding.

Two Linux mocked-store runs passed all four cases; final run about 26
seconds total process time and peak RSS about 951,888 KiB (includes
Jest/Expo). The preceding cold run was about 30 seconds, 857,424 KiB.
Timings are diagnostic, not numerical budgets for a phone. Native memory/responsiveness, picker/share and recovery are still
open. See [delivery index](COMPETITIVE_DELIVERY_STATUS.md) and
[#643](https://github.com/FazuzuDE/CRESUM/issues/643) for the actual status.

#### Processing-limit presentation (#655)

The established synthetic heavy workload reproduces a misleading invalid-backup
message for a generated archive exceeding the processing guard while below the
separate byte limit. A dedicated `backup_processing_limit` code now distinguishes
this refusal before JSON parsing from invalid data and the 20 MiB file limit.
The existing localized error presenter supplies the accurate message in all 75
locale variants. No capacity, schema, layout, data-writing or archive-policy
change. Both guards remain; the previous copy and local history are preserved.
The heavy workload, boundary and locale presentation tests cover the distinction.
The mounted Profile backup screen additionally verifies a valid JSON replacement
with whitespace above the processing ceiling (below the byte ceiling), clears
stale import controls, distinguishes malformed input, and permits a later valid
selection without an unintended import or restore. A synthetic Expo Web
replacement at 320×640 in Russian reproduced the error above the viewport
when preview scroll offset was reused. Separate scroll keys and a one-time
reveal of the existing overview card on failure keep the same layout and
message visible. At the proof build, the error moved from y=-11 to y=394–430;
English at 320, 374 and 398 widths and Russian at 320 had no page errors,
unchanged stored history, no stale import control, and successful valid retry.
No new mockup or design changes. Repeat exact candidate visual evidence after
rebase and version stamp. Physical memory and native device capacity remain separate. The new copy is
reviewed against existing terminology, not native-speaker certified.

### C18-02 — Measurable usability before and after redesign

Use the existing Raw V2 follow-up sequence and
[visual regression workflow](VISUAL_REGRESSION.md). Compare equivalent
tasks on the same fixtures, device, theme, locale and viewport before
and after redesign; record source revisions, time to open/complete,
action counts, dropped frames at supported refresh rates and accessibility.
Preserve existing Add controls and core operations. Material regressions
must be corrected or explicitly accepted by the owner. Automated and
physical-device evidence are distinct; a mockup or screenshot alone
does not establish performance or usability.

The owner-approved December 30 refinement (approved December 31) makes
four Core actions mandatory in the comparison: record a working set,
change its weight, start rest, and switch the current exercise. Measure
elapsed time and intentional user actions from the same ready state to
the same successful outcome (saved set, applied weight, running rest,
or selected exercise). Keep the fixture, device/OS, theme, locale,
viewport, refresh rate, input mode and timer state comparable; record
both revisions, repetitions of the measurement, results and any
failures. Include applicable automatic rest separately from manual
start. Verify the resulting state and count all required taps, gestures
and inputs; do not hide extra steps by changing the starting state.
Report regressions in both elapsed time and action count, correct
material regressions or obtain explicit acceptance; no numerical
budget or physical performance claim without comparable evidence.

The first measurement-tooling slice (#719) uses the existing visual QA
check, not a new CI job. See [the capture protocol](CORE_ACTION_REGRESSION.md)
for equivalent test states, repeated attempts, action receipts and
comparison. Synthetic comparator tests do not supply timing evidence.
The 30-pair Web investigation records 300/300 verified attempts and no
repeatable slowdown; three conservative timing flags and native acceptance
remain open.

## P1 — Programs, library and consistency

### C18-03 — Program pause, vacation and return

Extend the existing program schedule and
[program archive](COMPETITIVE_ROADMAP.md#p1--program-archive), without
conflating a planned pause with archiving or an active workout timer.
Allow a reversible pause and return while preserving the original
program, historical completions, recorded sets and planned identity.
Show how the future schedule changes before committing; keep missed
sessions distinct from completed work. Test pause/resume, date changes,
restart, cancellation and repeated transitions without duplicate sessions.
The precise return/scheduling UX remains subject to design acceptance.

### C18-04 — Mobility & Stretching

Extend the existing [exercise library](EXERCISE_LIBRARY.md) with a
Mobility & Stretching category. Each exact reviewed exercise has its
own stable ID, appropriate measurement semantics, source-backed
technique, reviewed imagery, full locale coverage and natural aliases.
Do not infer strength records or load metrics for unsupported
movements. Validate discovery, filtering, planning, logging and
history through the existing library and workout flow. No arbitrary
exercise count or unreviewed content is authorized.

### C18-05 — Training balance analysis

Extend the existing Progress, goal-based programs and factual muscle/
movement/activity analytics. Explain coverage and imbalances using
comparable recorded evidence, including upper/lower and push/pull where
the taxonomy supports them. Distinguish planned targets from completed
work and disclose missing or incompatible data. Respect the user's
selected goals, equipment constraints and intentional training choices.
Use one shared analysis workstream with the December 26 diversity and
goal-alignment requirement; do not infer clinical assessment or
automatically rewrite plans. Test sparse, mixed, repeated and uneven
histories against the factual source.

### C18-06 — Optional consistency support in the first 28 days

Extend onboarding, goals and existing factual session completion indicators.
Offer optional first-28-days support that users can dismiss or disable.
Use actual training and user-selected goals, not fabricated milestones
or punitive streaks; retain local logging during offline use. Test opt-in,
opt-out, interruption, return, time-zone boundaries and a profile with
no recorded workouts. Keep notification and access choices under user
control. This is not a new obligatory onboarding flow.

## P2 — Private progress photo widget

### C18-07 — Photo widget after private diary acceptance

Extend existing modular widgets only after the
[private photo diary](PRIVATE_PROGRESS_PHOTOS.md) has been implemented
and its privacy/storage/device gates accepted. A user may deliberately
select a private local photo for a widget; hiding or removing a widget
must not inadvertently delete the photo. Respect access protection,
backup exclusions, deletion/reset and missing-image behavior. No public
sharing, remote upload or new photo store is approved. The visual
design and exact display options need separate owner acceptance.

## P3 — Research

### C18-08 — MCP for ChatGPT and Claude

Extend [external assistant discovery](COMPETITIVE_ROADMAP.md#p3--external-ai-assistants).
Assess MCP feasibility for ChatGPT and Claude, supported read-only
use cases, explicit consent, minimal scopes, revocation, privacy,
local/offline limits, security and provider requirements. Coordinate
with the December 26 open API/ecosystem research; produce a feasibility
decision with risks and staged options. No public MCP server, paid
provider, unrestricted access or write integration is authorized.

The December 30 refinement extends this same feasibility study, not
its permission scope. Research a read-only proposal for a future
program or plan change, showing the exact before/after diff, affected
scope and consequences before explicit user confirmation. Evaluate
cancel, undo, stale proposals, conflict/recovery and immutable completed
history. Use synthetic drafts or a non-persisting simulation to study
confirmation and undo; no confirmation may trigger a write to an actual
program, active session or history during this research. No automatic
write, write credentials, deployed endpoint or production integration
is authorized; any future write capability requires separate approval.

## Delivery gate

Use existing engineering and device acceptance gates, and link verified
implementation evidence as it becomes available. Do not duplicate the
December 20/22 acceptance checklist or the December 26 scope; approvals
for this package do not supersede existing requirements.
