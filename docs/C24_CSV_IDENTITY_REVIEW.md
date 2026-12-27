# C24-01 / C24-02 — external CSV identity review (#646)

Current state: **owner-approved review integrated in #663 (0.6.63)**.
The verified implementation preserves existing history, provides explicit
choices for ambiguous incoming groups, and requires final confirmation.
[#663](https://github.com/FazuzuDE/CRESUM/pull/663) merged at `2b2501bfe86612c252306ef1b640627976504bab`; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52101606607) passed 13/13. Exact PR CI passed 13/13 and actual Web comparison matched 48/48. Native device acceptance remains separate. Issue
#646 records the original four failing regressions from exact develop
067c4256 (0.6.42). It is distinct from #644 (replacement-file actions and
Web runtime identity). No existing saved workout may be rewritten.

The first sections below preserve the earlier prototype and decision history;
use the dated owner-approved implementation checkpoint for current behavior.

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

## Historical review proposal — before owner approval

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

## 2026-12-27 — owner-approved review implemented

The owner approved all four review states on 27 December: the inline
mapping summary, comparison with an unchanged stored workout and explicit
choices for each incoming group, resolved choices before Continue, and the
restricted changed-data state with only safe skip enabled. Actual approved
references are in the private design review; do not publish those private
attachments. The design is not authorization to rewrite existing History.

The review screen uses file-group labels, actual mapped exercises and
canonical kilogram values, timestamps and explicit choices. Changing mappings,
units or matching history invalidates an applicable transient review receipt.
No database or schema change. Nothing is written before final confirmation;
all-skip confirms the result without a store write. Verified repeats, explicitly
skipped records and skipped rows remain distinct. The model additionally
requires an exact start when using factual equality to identify a repeated
record rather than treating identical exercises at different seconds as
proof. With no stable provider ID, a Strong export with an altered start can
represent a distinct workout; it is not silently reconciled to a nearby time.
The existing preview hint is not an authoritative duplicate result. General
source reconciliation and reversible saved-history merging remain P1, separate
from this P0 import review.

Synthetic mounted and model tests include the changed-start boundary,
identical-fact distinct sessions, explicit skip and separate import,
all-skip without writing, stale history, and a mixed verified-repeat /
explicitly-skipped / added batch. Rendered comparison and exact stamped CI
are separate publication gates. The 75 locale variants include the existing
manual Preview language. These strings are authored/localization-checked,
not independently native-speaker certified. Native file picker, device
appearance, accessibility and store release are still separate acceptance.

## 2026-12-27 — verified local review and actual merged-base preparation

On local source 80e199fd, seven focused suites passed 87/87, the final
mounted tests passed 15/15, TypeScript, scoped lint and localization
(4,750 inventoried / zero unclassified) passed. Twenty-three new keys were
authored in all 75 registered locale variants. Actual Expo Web used
synthetic Strong files and stored workouts in Raw Russian at 398/374/320,
and Light, Dark and Lime Tempo at 398. All 12 full file-selection,
comparison, confirmation and add/undo or safe-skip flows passed with no
preliminary write or horizontal overflow. All 48 repeat screenshots were
pixel-identical. Compared actual Raw screenshots with the approved reference.

After #662 merged at e30ad75f74bc48745d09d3ac158e45d6d4757e7c, its exact tree
matched the independently tested candidate. Reconciled only 50 shared
localization documents; validated the exact union of all 75 profile catalogs,
49 English-source review snapshots and both classification sets. The
combined tree 935df7d812a85a3fcdab1a2891b0a77caeff8eba passed TypeScript,
localization (4,779 / zero unclassified), 74 focused tests and all 12 actual
Web flows. All 48 captures matched the previous candidate pixel for pixel.
The exact numbered PR, final schema-independent source and its CI remain
separate gates. No native device or store-release claim.

## 2026-12-27 — integration receipt

[#663](https://github.com/FazuzuDE/CRESUM/pull/663) merged at `2b2501bfe86612c252306ef1b640627976504bab`; [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52101606607) passed 13/13. Exact PR head `94cd0b1155ab391b398ce4288a397c9046dc6d17`, [PR CI 52099996013](https://github.com/FazuzuDE/CRESUM/actions/runs/52099996013) passed 13/13. The exact stamped checkout passed TypeScript, all 75 locale contracts (4779/0), 99/99 focused tests and all 12 actual Web flows. All 48 final captures matched the reviewed candidate pixel-for-pixel. Issue #646 closed. No general saved-history merge, physical-device or store acceptance claim.
