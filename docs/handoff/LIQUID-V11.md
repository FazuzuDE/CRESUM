# Raw V11 · Liquid Glass feedback

Base: [develop 46d5e227](https://github.com/FazuzuDE/CRESUM/commit/46d5e22768377293accdcf189a662abeef2220b4).
[Visual contract](../DESIGN_SYSTEM.md) and [approval](../DECISIONS.md).
The source review above is preserved as local commit a112be9. Integration
[#679](https://github.com/FazuzuDE/CRESUM/issues/679) starts from
[0.6.77](https://github.com/FazuzuDE/CRESUM/commit/015b155463772573f75000c3fd3a45b2b66af649).
Keep the staged weight picker, new Raw Gym and existing Back behavior.
No duplicate title or drag handle in the set sheet.

## Recovery

Before integration, keep develop unchanged by withdrawing this candidate.
After integration revert the glass delta on a new branch from current develop.
Use the actual integrated diff, retain subsequent fixes and shared template
rules, and stamp the recovery PR by its own number. Do not reset develop,
replace the saved training state or roll back #674, #675 or #677.
Verify workout entry, gym profiles and slide confirmation before release.

## Ownership

- LiquidPolicy subscribes to accessibility preferences above modal hosts.
  GlassMaterial retains the iOS API and availability checks, with the
  existing iOS blur fallback and Android/Web tint.
- LiquidFeedback owns only inset light, short transitions and measured
  highlights. No frame loop, custom shader, new dependency or storage.
  [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) served
  as motion reference. No library source or assets were copied.
- SlidingSelection retains the existing pan recognizer and selection callback.
  RawLibrary uses the real localized tab layout. Press, focus and switch
  feedback preserve the platform controls and the existing handlers.
- AppPicker shares one band across its columns. Wheel state, WeightRuler,
  AppSlider and SlideConfirm remain the sole owners of their values.
  No feedback layer schedules a save or a destructive action.
- Shared cards, banners, gym and widget menus, dialogs and set editor use
  the same non-interactive edge. Record announcements and timers are unchanged.

## Review

Compare the same synthetic Raw dark Expo Web fixture on 320 × 640,
374 × 700 and 398 × 918. Check Arabic tab order and wheel alignment,
reduced motion, opaque fallback, interrupted slide and search focus.
Keep the paired captures outside the app. No accepted baseline is replaced.
Run the normal parallel CI and inspect the submitted SHA after publication
is authorized. Keep all existing jobs, time limits and online Expo checks.
On devices verify gesture arbitration, VoiceOver/TalkBack, native optics,
wheel momentum, haptics, and GPU/battery behavior. Exports alone do not
establish device acceptance.

## Original 0.6.72 local evidence · 2026-12-28

- Expo Web in Chromium, 24 paired states per size, 72 pairs total.
  Rounded bounding boxes for 1,739 visible role and input instances agreed
  with the base. This comparison checks layout, not optical fidelity.
  A partial slide restored the label and kept three synthetic gyms. A full
  slide removed one gym at each width. Arabic and reduced-motion captures
  include a simulated reduced-transparency media query.
- TypeScript, lint, formatting, localization inventory, anatomy, config,
  visual regression tooling and source archive tests passed. The focused
  Jest runs covered 30 suites and 241 tests. Full Jest and the exhaustive
  synonym run produced no final report in the previous session.
- Expo Web and both Hermes exports succeeded. No device build or physical
  performance measurements. No remote CI run for this unpublished change.

## Integration · [#680](https://github.com/FazuzuDE/CRESUM/pull/680)

The workout card caption and the picker highlight both contain SVGs.
Measure only the icon next to the caption. Keep the existing geometry,
repeat-capture, interaction and visibility checks on all three viewports.
Focused integration checks passed (264 tests in 32 suites). The reverse
patch applied to an isolated index at 4ce6d80 and restored #677 application
sources, retaining the shared template rules and the PR version metadata.
See [#679](https://github.com/FazuzuDE/CRESUM/issues/679) for live results.

## Lead correction — weight stepper contrast

Independent visual review of all 144 submitted Web PNGs confirmed the reference
composition, but the separate weight sheet's continuous optical fill changed
the surrounding panel from RGB (33, 34, 30) to (44, 45, 41) beside the existing
circle fill (44, 46, 40) at all three widths. Preserve the existing background
and add only the inset glass rim on this sheet. Keep the 48-point circular
buttons, original theme tokens, exact kilogram logic, save/cancel and free or
configured step semantics. The regression test fails on the previous head and
passes with the rim-only correction; 65 focused tests passed. A synthetic
Web pixel check now detects loss of the circular affordance at each width.
Final exact-head Web captures and representative Light/Lime Tempo selection
checks remain required before integration. Native acceptance remains separate.

The long Web capture on Chromium 158 also exposed an assertion timing issue:
with reduced motion, the library modal's 53-point safe-area inset settled
after the first row measurement. Instrumentation showed the actual filter
button Y and its scroll ancestor's offset unchanged through open, cancel,
and settle. Compare a real nonzero scroll offset before and after the
dialog rather than two absolute Y coordinates taken at different layout
stages. Keep the existing horizontal layout, hit target and all other
visual assertions. No library runtime change is needed for this correction.

## Integrated receipt — 2026-12-28

[PR #680](https://github.com/FazuzuDE/CRESUM/pull/680) final head
`1a5b1f6c7b0b9e951b170916c98a4c057a82371d` and squash commit
`72807bab8e4d6c7aad4d75254ba9bed8bc98f5df` have identical tree
`f5eadf3966c622a1ff205c7bdb8a7200eb12706e`. Exact [PR CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52297123986)
and [develop CI](https://github.com/FazuzuDE/CRESUM/actions/runs/52301237288)
both passed all 13 mandatory jobs. Actual synthetic Web captures at 320,
374 and 398 points passed the full corrected harness, circular weight stepper
contrast 12/15, 48-point controls and 18→23→18 round-trip. Light/Lime Tempo
selection and focus passed. Issue #679 closed; native-device acceptance remains
separate. No store release inferred.
