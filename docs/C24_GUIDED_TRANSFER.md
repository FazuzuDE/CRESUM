# C24-01 — Guided transfer: source and file

Owner approved the source chooser on 2026-12-27. Scope: the first stage of
the existing safe CSV history import, not a separate provider integration.
The approved visual reference remains private; do not publish personal
design-review attachments. Issue [#667](https://github.com/FazuzuDE/CRESUM/issues/667)
owns this slice.

- Auto detection is the default, with the direct file selection action.
  Hevy, Strong and CRESUM provide concise instructions on finding the
  supported CSV export. Provider names are literal; localize the instructions.
- The selected source is only guidance. The existing parser detects the
  actual format. If the choice differs, display both and block mapping until
  the user explicitly accepts the detected provider. Cancellation keeps a
  previous verified file; invalid replacement clears it. Stale callbacks
  cannot acknowledge another file or unlock its mapping. The picker cannot
  change source while a request is unresolved.
- Nothing is stored before confirmation. Preserve the existing mapping,
  identity, explicit skip/separate, final confirmation and undo flow from
  [#663](C24_CSV_IDENTITY_REVIEW.md). JSON full backup is separate. No new
  third-party API, login, paid service, schema, or stored preference.
- Initial step heading, four radio rows, 56-point file action, scrollable
  instructions and existing theme tokens follow the approved visual.
  Narrow layouts keep the CTA reachable; the existing scroll-return control
  remains unchanged on subsequent stages. Keyboard, RTL and accessible
  radio names/states use the established components.
- Localize the 14 new strings in all 75 existing picker variants.
  Language counts and Preview status remain unchanged. Authored localization
  and automated contracts are not native-speaker acceptance.

Provider instructions checked 2026-12-27:
[Hevy export](https://help.hevyapp.com/hc/en-us/articles/43708290987415-Exporting-Your-Data-from-Hevy),
[Strong export](https://help.strongapp.io/article/235-export-workout-data).

## Acceptance

Mounted file/source tests must cover auto, explicit provider, mismatched source,
cancel, invalid replacement, explicit detected-source acknowledgement, and stale
callback refusal. Render the actual candidate in Raw RU at 398/374/320 points;
compare the owner-approved source screen and verify the accessible CTA, narrow
scroll, the real mismatch and the transition to mapping. Repeat the existing
safe/legacy identity and confirmation flows in Raw, Light, Dark and Lime Tempo.
Require exact versioned PR CI and exact develop CI; native device acceptance
and the wider transfer feature remain separate.

## Local candidate verification (2026-12-27)

Rebased on verified develop `f1946478ad856f1582b47eac24f12d4c7557da03`.
Two mounted suites passed 20 tests, including actual-format Hevy, Strong and
CRESUM matching inputs; typecheck, scoped lint and localization contracts
passed (4,789 contexts, zero unclassified). Actual Web build verified 11
source/format scenarios: Raw Russian at 398/374/320, Light/Dark/Lime Russian
at 398/320, Raw German and Arabic at 320. No overflow or runtime errors.
The 48 protected existing downstream images matched the #663 capture set
pixel-for-pixel. The approved initial source/file treatment was compared
against actual Raw Russian captures; minor token/typography differences
only, including the established swap icon and read-only safety copy. No
physical device or store-release claim. Repeat exact versioned evidence
before making the PR ready.

## Exact integrated receipt

[#668](https://github.com/FazuzuDE/CRESUM/pull/668) merged as
`81da7998aa346dbe458be3b1d4562f956842ab2f` (0.6.68).
[Exact PR CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52107799455)
and [exact develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52109176974)
both passed 13/13. #667 closed. Exact stamped Web 107/107 matched the
reviewed candidate; protected downstream 48/48 matched #663. Native/device
and store acceptance remain separate.
