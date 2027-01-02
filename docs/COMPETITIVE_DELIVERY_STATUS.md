# CRESUM competitive delivery index — 2027-01-01

This is the single maintained implementation/acceptance register for the 51 approved
checklist IDs from the December 14, 18, 20, 22, 24, 26 and 28 reports. Some IDs
describe the same feature or add acceptance criteria to an older Roadmap
item; they are not 51 independent features or PRs. The owning specifications
remain the source of truth. This index does not replace the rest of the
Roadmap, generate new approvals, or claim a store release.

Acceptance sources:
[14/24 December](COMPETITIVE_ACCEPTANCE_DEC14_DEC24.md),
[18 December](COMPETITIVE_ACCEPTANCE_DEC18.md),
[20/22 December](COMPETITIVE_ACCEPTANCE_DEC22.md),
[26 December](COMPETITIVE_ACCEPTANCE_DEC26.md),
[28 December](COMPETITIVE_ACCEPTANCE_DEC28.md).
The earlier approval packages were integrated in #628 and #630. The eight December 28 criteria are registered in #676; integration of requirements is not integration of their implementations.

## Status at verified baseline 0.7.27 — 2027-01-01

Baseline: [develop 5167af53](https://github.com/FazuzuDE/CRESUM/commit/5167af53ca2789615ffacd65b76d18b94efd063a),
[exact post-merge CI 13/13](https://github.com/FazuzuDE/CRESUM/actions/runs/53140784960).
This is a dated assessment, not live queue state.

- **Integrated:** main requested code or automated verification scope is in develop;
  remaining device, service and release gates are explicitly retained.
- **Partial:** a substantive part of the requested criterion is implemented or
  (for P3) investigated, but a specific functional or research gap remains.
- **Pending:** no verified delivery of the requested new capability, even if an
  adjacent foundation exists or the owner approved a design or specification.

| Priority | Integrated |  Partial |  Pending | Total |
| -------- | ---------: | -------: | -------: | ----: |
| P0       |    9 (90%) |        1 |        0 |    10 |
| P1       |    6 (23%) |        6 |       14 |    26 |
| P2       |     0 (0%) |        2 |        9 |    11 |
| P3       |     0 (0%) |        1 |        3 |     4 |
| Total    |   15 (29%) | 10 (20%) | 26 (51%) |    51 |

25/51 (49%, rounded) have integrated or partial evidence; this is an unweighted
count of the approved register, **not an estimate of all CRESUM development effort
or release readiness**. The P0 integrated count concerns the main code/test scope,
not a device sign-off. The January 1 and December 30 refinements extend existing
workstreams and are not extra IDs. The other approved Roadmap work, including
Raw V11, remains tracked in its owning specifications.

## Maintain after every relevant PR

The implementer updates affected rows, evidence and outstanding acceptance in
this same register, recalculates the summary, and records the next action in the
owning Issue/PR. If a PR affects no criterion, note that in its own handoff instead
of inventing progress. Keep all 51 IDs unless the owner explicitly approves a
registry change. Link exact candidate and merged evidence when observed; do not
predict a merge SHA or mark pending CI, device acceptance or deployment green.
Preserve existing dated handoff pairs as history; when changing accounts, refresh
the linked snapshot from a verified base. Do not open versioned no-op PRs simply
to restate a visible CI result. See [protocol](MULTI_AGENT_PROTOCOL.md).

## December 30 refinements (approved December 31)

[Roadmap #716](ROADMAP.md#2026-12-30--approved-refinements-approved-2026-12-31)
extends C18-02, C28-03/C22-04, C22-03/C28-05 and C18-08/C26-07.
No new checklist IDs: all four refinements remain acceptance work.
The Web portion of Core action measurement is evidenced by #721 below; physical
measurement remains open. Independent unilateral recommendations, the full
dumbbell semantic matrix and the research-only AI proposal workflow remain
separate acceptance work.

## P0 measurement checkpoint — 2027-01-01

C18-02 [#719](CORE_ACTION_REGRESSION.md) prepares the measurement
receipt protocol, comparator and 300/300 actual paired Web observations.
No statistically reproducible slowdown was established; native acceptance
and conservative timing review remain open. No additional acceptance ID.

## January 1 delivery checkpoint

- [#717](https://github.com/FazuzuDE/CRESUM/pull/717) and
  [#723](https://github.com/FazuzuDE/CRESUM/pull/723) record owner-approved
  refinements only; monthly analytics, calendar counts, factual muscle-map
  labels, compatible-only gym filtering and preliminary/final Wrapped are
  requirements, not newly delivered runtime features.
- [#720](https://github.com/FazuzuDE/CRESUM/pull/720) integrates Raw V11
  supersets/trisets/giant sets; [develop CI 13/13](https://github.com/FazuzuDE/CRESUM/actions/runs/53122071089).
  [Round history #734](https://github.com/FazuzuDE/CRESUM/issues/734)
  covers the saved group, review, backup and [v7](CLOUD_SYNC.md).
  Native interaction and deployed sync remain open. No change to checklist counts.
- [#721](https://github.com/FazuzuDE/CRESUM/pull/721) records the paired Web
  measurements; [develop CI 13/13](https://github.com/FazuzuDE/CRESUM/actions/runs/53130575481).
- [#726](https://github.com/FazuzuDE/CRESUM/pull/726) adds grouped workout and
  paired-load upgrade tests; [develop CI 13/13](https://github.com/FazuzuDE/CRESUM/actions/runs/53137654371).
- [#727](https://github.com/FazuzuDE/CRESUM/pull/727) protects committed CSV
  import/undo from stale writes after an interrupted verification read;
  [develop CI 13/13](https://github.com/FazuzuDE/CRESUM/actions/runs/53140784960).
  [Issue #725](https://github.com/FazuzuDE/CRESUM/issues/725) also reports paired
  synthetic workload observations; native and heavy-backup capacity remain open.

## Delivery sequence

C28-06 Grid merged in [#687](https://github.com/FazuzuDE/CRESUM/pull/687) at `883de5d1` (0.6.87). [Develop checks](https://github.com/FazuzuDE/CRESUM/actions/runs/52396132178) passed 13/13. Native acceptance remains open.

- C28-02 [#685](https://github.com/FazuzuDE/CRESUM/pull/685) merged at `bbfb846e5d950a554b5363e1a9d809871ac1e6af` (0.6.85), [develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52344512561) passed 13/13.

- Keep the single numbered PR queue; verify the exact previous merge SHA,
  existing mandatory CI, and all applicable visual/content/device gates.
- C14-01 correction [#642](https://github.com/FazuzuDE/CRESUM/pull/642) is integrated; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52030755993) passed 13/13.
- Portability workload regression and this index [#645](https://github.com/FazuzuDE/CRESUM/pull/645)
  are integrated; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52035296280)
  passed 13/13. Transfer correction [#647](https://github.com/FazuzuDE/CRESUM/pull/647)
  is integrated; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52039736915)
  passed 13/13, #644 closed. Foreground rest cue [#649](https://github.com/FazuzuDE/CRESUM/pull/649)
  merged with exact PR CI 13/13; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52043679383)
  passed 13/13, #648 closed. Visual-source verifier [#652](https://github.com/FazuzuDE/CRESUM/pull/652)
  merged with exact PR 13/13; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52047090719)
  passed 13/13, #650 closed. Verified widget persistence [#654](https://github.com/FazuzuDE/CRESUM/pull/654)
  merged with exact PR 13/13; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52052030834)
  passed 13/13, #651 closed. Native automatic-backup integrity [#657](https://github.com/FazuzuDE/CRESUM/pull/657)
  merged with exact PR 13/13; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52056103634)
  passed 13/13, #653 closed. Processing-limit correction [#658](https://github.com/FazuzuDE/CRESUM/pull/658)
  merged, [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52059985480)
  passed 13/13, #655 closed. CI search redistribution [#659](https://github.com/FazuzuDE/CRESUM/pull/659)
  merged with exact PR 13/13; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52063686956)
  passed 13/13, #656 closed. Decimal CSV fidelity [#661](https://github.com/FazuzuDE/CRESUM/pull/661)
  integrated with [13/13 checks](https://github.com/FazuzuDE/CRESUM/actions/runs/52067148272).
  [#662](https://github.com/FazuzuDE/CRESUM/pull/662) merged at `e30ad75f74bc48745d09d3ac158e45d6d4757e7c`; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52097428082) passed 13/13.
  [#663](https://github.com/FazuzuDE/CRESUM/pull/663) merged at `2b2501bfe86612c252306ef1b640627976504bab`; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52101606607) passed 13/13. The owner-approved CSV identity comparison preserves existing history; broader transfer wizard and device acceptance remain separate. [#666](https://github.com/FazuzuDE/CRESUM/pull/666) merged at `f1946478ad856f1582b47eac24f12d4c7557da03`, exact PR and [develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52105241555) 13/13. Lead owns #667, approved guided source/file chooser.
  [#675](https://github.com/FazuzuDE/CRESUM/pull/675) integrated the owner-approved Raw Gym V11 scope #673 at `4a6dbdfca4cd42ef941ce7d6028695a88381821e`; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52252664124) passed 13/13. Native acceptance remains separate.
  Recheck the live queue; no concurrent versioned work. A checkpoint is not integration.
- Then finish P0 portability/quality and the physical regression matrix.
  C24-01 guided source/file chooser design is now owner-approved on 27 December;
  the wider transfer wizard and C22-02 program update retain their applicable gates. P1 follow-ups use existing
  program, library, equipment and widget systems.
- P2 private photo and integrations, then supported native/wearable work;
  P3 feasibility only. Paid plans, external transfer/deployment and store
  release remain separately controlled. Keep other approved Roadmap work.

## P0 — Quality and portability

| ID     | Status     | Verified evidence / remaining acceptance                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C14-01 | Integrated | #640 and corrective #642 merged; exact PR and develop CI 13/13. Receipt isolation and stale completion are covered. Live account/native acceptance separate.                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| C18-01 | Integrated | Existing mounted History/calendar/Progress tests; #645 merged with CSV, notes and backup workload/guard evidence, exact PR/develop CI 13/13. #658 merged distinct processing ceiling versus invalid data; exact develop CI 13/13 and Web 16/16 repeat states. Native performance and heavy full backup capacity remain open. #727 and its owning Issue #725 cover interrupted CSV verification and report paired synthetic workload observations; the large archive still hits the safe processing ceiling; native memory and responsiveness remain open.                                                                                 |
| C18-02 | Integrated | #615 visual comparison tooling; #622/#632/#638 actual web captures. Comparable device action counts, time, frame rate and accessibility before/after remain open. #721 merged: 300/300 matched Web attempts, 30 pairs per action (four core actions plus automatic rest), unchanged action counts. No reproducible slowdown under the stated criterion; three timing review flags remain. Physical-device measurement, accessibility and frame pacing remain open. [#730](https://github.com/FazuzuDE/CRESUM/issues/730) adds set actions. Replay [Sets 01](handoff/VISUAL_GALLERY.md#sets-730) before repeating the device measurements. |
| C20-01 | Integrated | Rest/audio contracts; #649 merged foreground rest cue ownership across tabs. Real music, Bluetooth, locked/background iOS and Android audio route and volume acceptance remain open.                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| C20-02 | Integrated | #603/#604/#624 cover auth, offline history, chart freshness; #654 merged Home/Progress layout write/readback and recovery; exact integrated CI passed 13/13. Physical library, Live Activity and widget migration remain open.                                                                                                                                                                                                                                                                                                                                                                                                            |
| C22-01 | Integrated | #610/#611, V11 and #649 cover gesture/entry and foreground rest cue; actual saved sound, haptic and notification behavior across relaunch, permissions, theme and update still needs device acceptance.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| C24-01 | Partial    | #647 protected stale file actions and web CSV identity. #663 integrated explicit skip/separate and comparison (Web 48/48). [#667](C24_GUIDED_TRANSFER.md) covers source guidance, detection and mismatch. #727 protects interrupted import/undo verification (219 tests, PR/develop 13/13). [#735](https://github.com/FazuzuDE/CRESUM/issues/735) tests per-set kg/lb selection and invalid rows through Hevy and Strong import. Wider guided transfer and native acceptance remain open.                                                                                                                                                 |
| C26-01 | Integrated | [#662](handoff/C26-01.md) integrated inline actions, shared gyms, per-exercise/unit presets and exact exercise feedback via existing share flow. Owner visual acceptance and exact PR/develop 13/13 passed. #666 merged the buffered artwork target correction after exact PR CI 13/13; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52105241555) 13/13. Native gestures and share acceptance remain.                                                                                                                                                                                                               |
| C26-02 | Integrated | #635 verifies staged backup/CSV and feedback ZIP; #645 merged large-archive safe-refusal. #652 merged offline visual-source ZIP verifier; #657 merged bounded native automatic-archive UTF-8 verification, #658 distinct processing-limit presentation, exact integrated controls 13/13. Actual source completeness and physical native capacity remain separate.                                                                                                                                                                                                                                                                         |
| C28-01 | Integrated | Extend existing Upgrade durability and C18-01/C20-02/C22-01; frozen 0.3.75 fixture covers running/expired rest, rejected set/Finish writes, cold restart, exact committed values/preferences and single completion. Legacy failed migration retry remains covered. Installed signed-build iOS/Android acceptance pending; no earlier binary confirmed. #726 merged four additional frozen schema-v1 grouped-workout/paired-load recovery tests; 79/79 focused tests reported, exact PR/develop CI 13/13. Installed signed-build acceptance remains open.                                                                                  |

## P1 — Planning, precise logging and UI

| ID     | Status     | Verified evidence / remaining acceptance                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C18-03 | Pending    | Program archive exists (#497); pause/vacation/resume is distinct. Review future schedule, missed-session semantics, identity and return UX.                                                                                                                                                                                                                                                                                                                              |
| C18-04 | Pending    | Existing exercise catalog workflow; review Mobility & Stretching additions one by one, stable IDs, measurement semantics, techniques, imagery and all locales.                                                                                                                                                                                                                                                                                                           |
| C18-05 | Pending    | Existing Progress and muscle analytics support factual inputs; design and verify balance from comparable recorded coverage. Shared workstream with C26-05.                                                                                                                                                                                                                                                                                                               |
| C18-06 | Pending    | Existing onboarding and session completion indicators; optional first-28-day support remains a product/UX slice, never punitive or compulsory.                                                                                                                                                                                                                                                                                                                           |
| C20-03 | Integrated | #580/#582/#583/#622/#638 cover Raw V11 precision/editor mechanics. Compare shared parsing/drafts/validation across Workout, Focus, Program and Library; physical interaction tests remain. #715 and #720 add Gym route parity and grouped editor mechanics; native input, modal return, gestures and accessibility remain separate.                                                                                                                                      |
| C20-04 | Partial    | #607 selects previous actual result rather than skipped exercise. Explicit prescribed range vs actual and progression explanation remain; shared with C22-04. Core previous recorded result implemented; explicit prescribed range versus actual/evidence and progression explanation remain incomplete.                                                                                                                                                                 |
| C22-02 | Pending    | Approved three choices, actual workout always recorded. Review visual choice and stable-identity values-only/full program projection before implementation; atomic tests and omitted-exercise preservation required.                                                                                                                                                                                                                                                     |
| C22-03 | Partial    | #605 verifies bilateral load and CSV; #613 one bilateral repetition widget. #696 adds Gym V11 and profile equipment evidence. CSV basis and compatible comparisons remain. #699, #703 and #708 integrated load evidence, import basis confirmation and compatible relative strength. The December 30 end-to-end semantic matrix remains to be verified.                                                                                                                  |
| C22-04 | Partial    | Existing progression requirements and exact weight editor provide foundation. Verify fatigue/RIR/failed-set recommendations and equipment step limits; never silently change records. #691 implements opt-in guidance for comparable working sets; independent unilateral progression and remaining effort/fatigue cases are outstanding.                                                                                                                                |
| C22-05 | Integrated | #606 verified independent formatted exercise/program notes and safe explicit links; no automatic playback/network fetch. Retain regression coverage; native link behavior remains separate.                                                                                                                                                                                                                                                                              |
| C24-02 | Pending    | Existing CSV duplicate protection; #663 integrated owner-approved legacy CSV group review and explicit separate import (13/13 PR/develop). General History merge still requires reviewed identity, atomic undo and sync contract. The requested general History merge is not established by CSV identity review.                                                                                                                                                         |
| C24-03 | Partial    | Existing program equipment compatibility and exercise alternatives. Review temporary environment without changing the saved program, excluded equipment or prior records. #693 resolves a planned slot in the gym using equipment-aware selection; generalized temporary environment proposal and return remain pending.                                                                                                                                                 |
| C24-04 | Pending    | Existing global units and V11 equipment scales; optional per-gym/exercise unit preference and preservation of entered unit/loading semantics remain; coordinate with #641.                                                                                                                                                                                                                                                                                               |
| C24-05 | Partial    | Raw V11 irregular ranges/plate chains/manual off-grid steps foundation (#578/#583/#638). Review exact adjustable dumbbells and verified transmission ratios; no guessed coefficients. #699 adds explicit dumbbell/bar load modes; validated adjustable equipment availability and transmission ratios remain.                                                                                                                                                            |
| C24-06 | Pending    | Coordinate with #641 feedback work; catalog-gap request/moderation/delivery/retention needs reviewed contract. Never send private history automatically.                                                                                                                                                                                                                                                                                                                 |
| C14-02 | Pending    | Existing plan view; compact matrix layout/fields and accessibility require owner-approved mockup.                                                                                                                                                                                                                                                                                                                                                                        |
| C14-03 | Pending    | Existing editing/protection (#495). Define eligible batch fields and review/undo, with completed sets and unrelated history protected.                                                                                                                                                                                                                                                                                                                                   |
| C14-04 | Pending    | Existing modular widget editing (#533/#547/#569). Agree exact extra options and visuals; preserve fixed grid, themes, independent instances and accessibility. Existing widget editing is a foundation, not evidence that the extra approved customization scope is delivered.                                                                                                                                                                                           |
| C26-03 | Pending    | Existing templates and grouping; reusable ordered partial blocks are distinct from full templates and equipment templates. Review insertion/edit instance semantics.                                                                                                                                                                                                                                                                                                     |
| C26-04 | Pending    | Existing temporary alternatives; reversible temporary/persistent planning exclusions, availability and expiry remain. Existing temporary alternatives are not persistent or time-scoped planning exclusions.                                                                                                                                                                                                                                                             |
| C26-05 | Pending    | Combine with C18-05; explain goal alignment/diversity without rewriting programs or guessing unsupported activity.                                                                                                                                                                                                                                                                                                                                                       |
| C28-02 | Integrated | Extend Library discovery and C24-03/C26-04 alternatives. Group by verified movement/muscle/equipment; no silent replacement or invented equivalence. Integrated #685, device acceptance pending.                                                                                                                                                                                                                                                                         |
| C28-03 | Partial    | P1.1/C22-04 authored plans. #689 merged. #690 adds per-plan opt-in and explainable single-set progression with dismissal and undo. Native acceptance pending. #691 is integrated. The independent left/right recommendation behavior approved December 31 is still outstanding.                                                                                                                                                                                          |
| C28-04 | Integrated | #692 adds planned movement or primary-muscle choices, manual free equipment, explicit Library confirmation, offline recovery and finish review. Native acceptance pending. #693 integrated the scope; native device acceptance remains open.                                                                                                                                                                                                                             |
| C28-05 | Integrated | [Metric and eight views approved](PROGRESS_ANALYTICS.md#confirmed-equal-pairs) after #695. #696 covers local entry. #703 covers CSV. #705 adds the chart and History v6. Deployment and device checks pending. #708 integrated the approved chart and load provenance. History v6 migration (20261229211000_history_load_evidence.sql) must be deployed and mixed-version sync verified before releasing sync of these records; physical-device acceptance remains open. |
| C28-06 | Integrated | Extend Core Finish: review incomplete sets, preserve valid actual results, draft and single history completion. Grid #687 merged, native acceptance pending.                                                                                                                                                                                                                                                                                                             |

## P2 — Integrations, privacy and commercial boundaries

| ID     | Status  | Verified evidence / remaining acceptance                                                                                                                                                                                          |
| ------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C18-07 | Pending | Only after private diary and privacy/device acceptance C22-06; local selectable photo widget, independent removal, separate visual acceptance.                                                                                    |
| C20-05 | Pending | #608 readiness assessment only; actual HealthKit/Health Connect adapters and source/permission/retry status not established.                                                                                                      |
| C20-06 | Pending | #608 documents local Health Connect rather than legacy Google Fit; separate cloud Google Health assessment, no cloud integration implied.                                                                                         |
| C20-07 | Partial | #608/#609 backup fixture and v6 library settings; #635 verified staged files. Native fallback/restore/migration drill and beta enrollment/release remain distinct.                                                                |
| C22-06 | Pending | Private photo diary contract; group/view/deletion behavior and privacy/device acceptance remain, no external share/upload.                                                                                                        |
| C24-07 | Partial | Existing CSV and backup fidelity checks (#605/#609/#635); #661 integrated exact decimal text fidelity for CRESUM CSV, exact PR/develop 13/13; actual supported-provider fields/provenance/limitations and retry contracts remain. |
| C14-05 | Pending | Existing mixed activity/cardio foundation; HYROX-style station/interval and measurement model/templates need reviewed content and UX. No affiliation claim.                                                                       |
| C14-06 | Pending | Wearable readiness research; phone-independent capture requires Core, device, ownership, queue and reconnect acceptance, not Apple/Google store deployment.                                                                       |
| C26-06 | Pending | Approved additive commercial principles only; no pricing, trial, billing or paywall implementation from this approval.                                                                                                            |
| C28-07 | Pending | Existing cardio duration foundation; comparable fixed-distance measured best time, pace and optional effort with documented provenance. No GPS authorization. Implementation pending.                                             |
| C28-08 | Pending | Extend calendar/report/widget grouping with first-day preference, locale default and timezone/DST consistency. Preserve historical timestamps; implementation pending.                                                            |

## P3 — Discovery

| ID     | Status  | Verified evidence / remaining acceptance                                                                                                               |
| ------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C18-08 | Pending | Read-only MCP feasibility with explicit consent and minimal scopes; shared with C26-07. Research, not public server deployment.                        |
| C22-07 | Partial | #608 initial Garmin readiness; confirm practical strength-workout exchange and limitations before a dedicated client.                                  |
| C14-07 | Pending | Photo import feasibility only: local OCR, ambiguous/unsupported data, editable confirmation/privacy, no automatic uploads.                             |
| C26-07 | Pending | Combine with C18-08 for open API/ecosystem use cases, consent, revocation, security and maintenance decision. No public API or paid provider approval. |

## Evidence discipline

Use exact commit and CI receipts in the issue/PR and owning specification.
A checked-in regression, approved design, rendered web capture, physical
device result and a published store version are separate kinds of evidence.
Update the index during feature PRs and handoffs, not by opening versioned
no-op PRs. Do not treat any historical status as live; check actual GitHub.
