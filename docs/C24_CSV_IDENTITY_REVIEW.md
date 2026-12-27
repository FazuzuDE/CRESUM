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
