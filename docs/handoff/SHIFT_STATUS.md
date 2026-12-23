# CRESUM shift status

This journal is a checkpoint, not a live CI dashboard. Before publishing, verify
actual develop HEAD, open PRs, and CI of the exact latest merge SHA. Only one
active versioned PR may target develop; old inactive drafts remain untouched.

## 2026-12-23 — Faroese (fo-FO)

- Workstream: localization; owner-authorized Agent B task, separate from the
  other agent's language assignments.
- Base develop: `8ed7c6f9ba7a38885d5baf872ef6c34937425f1c` (PR #593, 0.5.93;
  exact post-merge CI succeeded).
- Verified local functional candidate before this publication note:
  `02b11d69194faff158f64fff2bb96a60c6fba362`. Cumulative patch was reapplied
  unchanged to the above base. 2507/2507 string leaves, 864 technique messages,
  search aliases for 230 IDs, registry/picker and formats.
- Local checks: 299 suites / 4812 Jest tests; TypeScript, localization contracts,
  dependencies, lint, formatting, anatomy, config; iOS/Android/web exports; 4/4
  narrow browser QA cases (320/390 px, normal/expanded). All passed on the
  verified functional candidate. Native/fluent acceptance remains pending;
  release flag remains false.
- Publication: [draft PR #594](https://github.com/FazuzuDE/CRESUM/pull/594),
  version 0.5.94 assigned from its actual PR number. Current fresh local Expo
  dependency request timed out through the proxy; earlier identical base and
  candidate preflight passed. Next: verify the exact stamped PR head and remote
  CI before marking ready or merging, then verify the exact develop merge CI.
  Do not infer merge or release from this dated checkpoint.

## 2026-12-23 — Turkmen (tk-TM)

- Workstream: localization, primary account (Agent A). Agent B owns Dzongkha,
  Dhivehi and Greenlandic; its Faroese PR #594 is already merged.
- Base develop: `f58390bf5c9676c132b18224f8b2bd1ae8929a63` (0.5.94).
  [Exact post-merge CI](https://github.com/FazuzuDE/CRESUM/actions/runs/51288078896)
  completed successfully, including Expo exports and Database contracts.
- Local candidate: 2475 message keys / 2507 string leaves, including 864
  technique keys; 477 authored search aliases for 230 catalog IDs.
  Exact source parity and source review snapshot, 579 search replay checks and
  canonical quick-set weight/reps round trip passed. Earlier browser, Jest and
  native-export results apply to the prior candidate, not this new base.
- The owner authorized a draft before local online Expo preflight because the
  workspace cannot access the npm registry and Expo API. Require the exact
  versioned PR's full online dependency, formatting, test and export checks
  before marking ready or merging. The native/fluent acceptance is pending and
  release flag remains false.
- Next: verify current PR slot and exact head, obtain the assigned PR version,
  then verify the exact CI and post-merge develop revision. Pashto and Dari
  remain separate locally prepared tasks.
- Draft publication: [PR #595](https://github.com/FazuzuDE/CRESUM/pull/595),
  version 0.5.95. Remote functional checkpoint:
  `4410eef9331473b3d36e1b38610f1135328ec5d9`. This is not a CI
  acceptance or merge receipt; verify the stamped head separately.

- First exact CI validated version, online Expo dependencies, TypeScript, ESLint,
  all four search partitions and Database contracts. It reported formatting and
  additional required exercise alias counts; corrected those without weakening
  tests. Full CI on the corrected head is required.
