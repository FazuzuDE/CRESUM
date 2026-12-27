# C24-01 / C24-02 — external CSV identity review (PROVISIONAL)

This branch is an isolated **prototype, not a merge candidate**. Issue #646
records the four failing regressions from exact develop 067c4256 (0.6.42).
It is distinct from #644 (replacement-file actions and Web runtime identity).
No change to an existing saved workout is authorized here.

## Proposed data boundary

- Native CRESUM source IDs, old singleton external hash keys, imported
  generations, undo receipts and cloud-history behavior stay unchanged.
- The title/minute match remains a _possible_ duplicate in preview. The
  current prototype compares ordered actual exercise IDs, factual loads,
  repetitions, per-side values, set type, failures, drop segments, cardio
  elapsed time and duration rather than suppressing solely by title/minute.
  One matched history record may only account for one file group.
- Distinct groups from a Strong file at the exact same start time and title
  use a group discriminator in that import. Do not treat a Strong row/group
  number as a globally durable provider identifier; a later subset or
  renumbered file may lack the same grouping. Preserve unnumbered legacy IDs.
- Old singleton identity can occupy the same start/title as multiple incoming
  groups. If an unchanged stored record matches one reviewed group, recognize
  that one and preserve distinct other groups. Attach a transient receipt
  with the actual prior snapshot and verify again before saving. If the
  previous record was edited or is ambiguous, refuse the entire affected
  transaction without modifying existing data. The prototype intentionally
  returns a generic error today; it needs the approved review presentation
  before publication. No additional saved fields are introduced.
- Exact ID collisions for changed files, ambiguous identical facts, rounded
  time zones/seconds, unmapped exercises, altered units and rows with missing
  provider identity need explicit resolution. Never infer a provider UUID,
  silently merge history, or assume two equal-looking workouts must be the
  same record. Exact immutable imported IDs retain user edits and existing
  duplicate safeguards until the user chooses otherwise.

## Review experience — proposal, not approved

Reuse the existing import review and confirmation. A distinct section for
ambiguous identities shows the current saved workout and incoming group(s)
with their timestamps, actual exercise/set values and source group labels
when available. Default: preserve existing records; no automatic deletion,
replacement, or merge. Offer explicit keep existing/skip incoming,
import selected distinct group, or cancel. Explain the outcome and require
confirmation. Exact IDs and verified unchanged receipts are not editable
merge targets. C24-02 reversible merging of history remains a separate
decision and must include sync/delete/undo contracts.

Before implementation of any new UI, obtain the applicable visual approval.
Then add all current 75 locale variants, actual rendered comparison, tests
for stale review/account/history changes, export/subset/reorder/reimport,
existing edited legacy IDs and native CRESUM/undo/sync, as well as workload
testing. Do not weaken existing CI or claim native acceptance.

## Prototype evidence

The four original synthetic reproductions are green in the isolated
prototype, plus exact-timestamp commit/reimport, reordered rows, legacy
singleton, one-to-one matching, edited or changed-after-review legacy
protections. The initial targeted CSV suites passed 23/23. The follow-up pure-model
prototype calculates collision IDs in asynchronous file preparation, exposes
ambiguous legacy-group conflicts in the review result, and accepts only
complete explicit skip/import-separately choices bound to a transient token
covering exact old data and actual mapped incoming facts. Skip choices are
counted separately from proven duplicates. The commit revalidates the
reviewed old snapshot before allowing selected distinct groups; stable ID
deduplication and historical records remain protected. Stale history or a
changed unit/mapping invalidates the review token. It covers edited legacy
records, identical factual candidates that must not be guessed, explicit
selection, repeated import, stale commit and skip-all. The production UI
does not consume these fields yet: it must block unresolved conflicts,
invalidate review on file changes, show count and compare values, and
provide localized feedback. Multiple prior matches, changed stable
source IDs, source-number instability and broader history merge still need
reviewed handling. This is not a full import conflict-resolution
implementation and is not authorized to merge.

## Changed grouped identity and partial-file safeguards — provisional

The follow-up audit of the earlier WIP found two failing cases: a changed
numbered group in a full file was treated as a confirmed duplicate, and a
changed numbered singleton subset after importing the full file could add
a third workout. Both now require a conflict review instead. Preparation
resolves grouped candidate hashes for numbered subsets and legacy hashes
for exact-start imported matches; the group number is still not treated
as a universally stable provider ID. Review compares actual mapped facts
before counting a known grouped ID as unchanged. A renumbered or numberless
subset with differing facts and exact-start imported candidates is also
held rather than inserted. The store independently revalidates grouped
aliases and exact-start candidates before committing; the legacy stable
singleton and native CRESUM ID paths retain their existing deduplication
behavior. Changed grouped-ID and multiple-prior conflicts can be explicitly
skipped using the reviewed token, but the prototype does **not** authorize
an import-separately action for these additional ambiguous cases yet.
The approved UI must reflect this limit and provide clear feedback.
For the original single-legacy-record conflict, both explicit choices
remain supported and the old record is preserved.

The two earlier red cases, unchanged subset/re-numbered reimports,
numberless changed subset, stale preview/commit, changed group commit,
explicit safe skip and existing legacy review regressions now pass.
A new ordinary synthetic Strong workload test imports 10,000 numbered
sessions with a same-exact-start collision, confirms 10,000 distinct
saved IDs, reloads every record and verifies zero additions on exact
repeat. Local mocked-store run about 6.1s including Jest; 695,632 CSV bytes,
peak RSS 402,920 KiB. This is diagnostic only, not a native performance
budget. Four focused test suites pass 35/35, including the 10k workload.
Full CI, current verified base, complete selected UI/locale/error
presentation and owner-approved visual acceptance still required.

## 2026-12-27 — current merged-base WIP checkpoint

Merged current develop `440799180ec00f6b0ea93b7ae13bdab101e9c0ac`
(0.6.49) into the provisional branch without changing the model or existing
new test blobs. Transfer correction #647 is integrated (exact PR and
develop CI 13/13); #649 foreground rest feedback is merged with exact
PR CI 13/13 and exact develop control
[52043679383](https://github.com/FazuzuDE/CRESUM/actions/runs/52043679383)
still pending at this checkpoint.

Ten focused suites passed 71/71 on this WIP, including the 10k grouped
workload, portability workload, current mounted Backup/CSV UI, history
import/sync and Web identity parity. This establishes that the existing
covered unaffected routes still pass, not that the unimplemented conflict
review is ready. Both original legacy choices and the restricted
safe-skip-only ambiguous cases still require confirmed visual direction,
complete localized UI integration, exact stamped CI and device acceptance.
Do not merge or publish a conflict UI on the basis of these model tests.
