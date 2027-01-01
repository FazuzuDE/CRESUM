# CRESUM visual regression and design QA

Owner-approved 2026-12-25. This is a staged, development-only workflow.
It does not change the app's design, add a paid service, or certify an
unobserved device build.

## 2026-12-28 — Raw Gym V11 live set gestures and review (#678)

For each shared control, compare against its latest approved state. Keep
the 398 × 918 Raw/RU live reference from #675 and the #674 ruler gestures.
At 320, 374 and 398 pt, open a checked working row, verify its own ordinal
and actual result, cancel and compare stored data. Confirm reopening, check
the selected card, reload and record it again. Reopen during its own rest
and check that the timer stops. Check independent rest and stale actions
in the plan tests. Keep screenshots private.

Tap the recorded text away from the check as well as the check itself.
Swipe right from an active card, inspect every target and undo. Swipe left,
cancel and verify no mutation. Hold, reorder two pending rows and undo.
Use a cross, complete the destructive slide and undo. Exit with Done.
Check touch input, RTL and reduced motion. Verify that recorded rows stay
locked and the active card returns without moving unrelated controls.

## Two separate acceptance checks

1. **Design fidelity:** compare the rendered screen with the matching approved
   reference in [VISUAL_GALLERY](handoff/VISUAL_GALLERY.md) and
   [DESIGN_SYSTEM](DESIGN_SYSTEM.md). Review layout, hierarchy, controls, touch
   targets, typography, artwork, contrast, overflow, and actual interaction.
   A mockup is not a screenshot of the real app.
2. **Visual regression:** after a real synthetic-data screenshot has been
   reviewed against its reference, pin it as a baseline for that renderer,
   screen, fixture, theme, locale, device, and dimensions. Compare later
   screenshots only when those conditions match; do not resize, stretch,
   crop, or silently change the baseline to obtain a pass.

The pixel comparison reports changed pixels, ratio, maximum channel
difference, and the changed region. It never certifies usability or physical
iOS/Android behavior. No accepted rendered baseline exists at the initial
tooling checkpoint. All real-screen acceptance remains pending until evidence
is captured and reviewed.

## 2026-12-27 — Raw live gym and set comparison (#673)

Exercise the real Expo Web build with Raw, ru-RU, UTC, the fixed fixture clock,
DPR 1 and reduced motion at 398×918, 374×700 and 320×640. Use three completed
sets (warm-up 36, work 36 and 41 kg), then 41 kg × 8. Give the same exercise
previous working sets of 20, 29, 36 and 30 kg × 8. Check the active card,
41 → 41.05 in free mode, draft copy, both profile choices after reload,
two-way dragging, all dismissals, both add actions and rest controls.
Compare two independent openings at each size. The header must reserve
space before the first scroll measurement. With an empty weight and six
reps, check for a dash and a disabled save action. Tap the active set
heading to open the full editor, cancel and verify the blank is preserved.
Reopen and save 35 kg × 6 via the keyboard. Tapping the weight itself
opens the ruler.

Compare against the [approved concept](handoff/VISUAL_GALLERY.md). The web
fixture has a single progress segment, a longer catalog title and the app's
shared dock. On 320×640 the exercise heading can scroll above the viewport
to expose the editable set. The owner accepted the 398×918 live workout
view on 2026-12-28 at 81fc45f. Compare the stamped PR build again with that
reference. Native edge gestures and device motion need separate review.

Check free weight with a 45 lb synthetic load: plus displays 45.11 lb and
stores exactly 20.46165665 kg. Switch to configured and back, cancel a nested
step edit, save and reopen; one reverse free division restores 20.41165665 kg.
Verify that disabled mode, nudge and Save actions do not act during motion.

## Required visual review before merge

For every PR that changes the UI, review actual rendered candidate screens
and relevant interaction states against the corresponding approved visual
references before merging. Record the exact source SHA, synthetic fixture,
theme, locale, viewport, renderer and observed differences; show both the
approved reference and actual capture in the review. Fix material deviations
or obtain the owner's explicit approval of the difference before merge.
Every mandatory CI check must also pass on the exact candidate head; a green
CI, a successful web export, or an automated pixel comparison does not alone
establish design fidelity. Web evidence cannot establish native iOS/Android
appearance or physical gesture, audio or haptic behavior. Record any
unperformed device acceptance separately and never silently accept a baseline.

For interface changes affecting Core actions, include the comparable before/after time and action-count measurements defined in [C18-02](COMPETITIVE_ACCEPTANCE_DEC18.md#c18-02--measurable-usability-before-and-after-redesign): record a set, change weight, start rest and switch exercise. This complements, not replaces, visual and mandatory CI gates. Use the [Core action receipt protocol](CORE_ACTION_REGRESSION.md) to compare matched measurements without interpreting mocked results as native performance.

## Capture matrix

Start with synthetic data, a fixed workout and date, stable typography and
viewport, and animations settled or deliberately paused at the named state.
Use a clean test profile, never a user's history, account, or real photos.

- Primary: V11 set plan, machine picker, weight-step sheet, manual plates,
  pre-start review, gestures, edit set, and warm-up/working rest.
- Next: Home/Progress widget editor and bilateral repetitions in one card,
  including the details graph; active workout and library common controls.
- Themes: Light, Dark, Lime Tempo, and Raw Performance V2.
- Locale/size: Russian approved references; English, longer German at 320 px,
  and representative RTL (Hebrew/Arabic); normal and enlarged text.
  Test meaningful native size classes, safe area and keyboard on each device.
- Motion/interaction: record a distinct state for each gesture and check
  physical tracking/settling, VoiceOver/TalkBack and reduced motion separately.
  Static screenshots cannot prove those properties.

The first useful pilot is one actual, normally rendered V11/Raw state with
a deterministic fixture. Expand the matrix only once the capture is reliable,
so CI does not grow unnecessarily.

## Existing capture path

For web, the existing `npm run i18n:web:qa` script exports the real Expo web
bundle and captures screens with its local Playwright module. It records the
exact commit and export hashes and checks clipping. It is not a theme matrix
or native screenshot runner. Its optional `--cases`, `--screenshot-locale`,
`--screenshot-screens` and `--output-dir` switches allow a small reproducible
capture. Use its already supported Playwright setup; do not install a paid
service or change the app to enable QA.

Native capture uses the verified source/build and actual device or simulator.
Record OS/device, scale, theme, locale and exact fixture. A web screenshot,
Jest renderer result, healthy Metro server or iOS JavaScript export is not a
native screenshot. Follow [DEVICE_BUILDS](DEVICE_BUILDS.md) for native evidence;
do not start paid EAS builds or change signing/access for this workflow.

## Raw V11 web capture pilot

The first state is the warm-up set editor (machine shoulder press, 18 kg
and 8 repetitions), Russian and Raw, at 398 × 918 CSS pixels, DPR 1.
The fixture is synthetic and validated by the strict workout repository before
capture. The approved visual reference is
`docs/handoff/raw-v2-gallery/v11-07-edit-set.jpg`. The real current
implementation may differ; document the differences rather than accepting
the candidate unconditionally.

With the pinned application dependencies installed in a clean checkout and
the provisioned Playwright Chromium module available, run:

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright node scripts/visual-web-capture.cjs
```

The script performs a fresh web export, disables remote data access, serves
it locally, loads the same fixture in two fresh browser contexts, validates
the actual selected set and wheel state, and records the exact source SHA,
export hashes, PNGs, receipts and repeat drift. Output is written beneath
`.tools/visual-web-capture/`; use a fresh directory for each run. Candidate
evidence is not approval; never compare a mockup as a pixel baseline.
A physical iPhone and Android check remains separate.
For the compact plan state, confirm that every rendered exercise-title line
fits beneath the plan header and above the editor; verify the actual blur
layer covers the underlying plan without accepting a change in ruler, wheel,
or cancellation behavior.

### Direct workout entry (Issues #633 and #669)

Test direct workout entry independently of the plan. Use a completed
synthetic squat set followed by an empty weight and six repetitions.
Open the second set from its weight. Confirm the idle panel is 320 pt,
both picker controls are absent and both step pairs have 44 pt targets.
Enter 35 on the keypad, return to the idle value, then tap it to reveal the
full-width ruler alone. Drag in both directions and check 37.5, 30 and
37.5 kg. Save into the draft and decrement to 35. Check backdrop, cross
and downward dismissal separately after moving. Each must preserve 35.
Verify native Back registration outside the displayed ruler (idle, options,
keypad and after closing), and that Save and other adjustments do not act
while the ruler is in motion. Nested step cancellation must retain the
provisional ruler value, without committing it to the outer set.
Before any scrolling, check the top and bottom of the weight step button
are both reachable at all three sizes. Change the step to 5 kg. Confirm a single increment
now yields 40, then decrement back to 35.
Change repetitions with +/- and tap the repetition value to reveal only
its wheel in the 356 pt panel. Select the next repetition and verify the
wheel closes back to the shorter panel; restore six. Check options and
cancel. Reopen from repetitions and save. Verify both the unchanged draft
after cancel and the saved 35 × 6 on the workout screen.
Review active-set.png, active-keypad.png, active-value.png,
active-ruler.png, active-reps.png, active-step.png and active-options.png at each phone size. On iOS verify that the compact
editor opens over the workout and respects Reduce Transparency.

### V11 07 card review (Issue #621)

Compare the unmodified gallery JPEG and both actual Raw RU captures at
18 kg × 8. Verify both field surfaces, in-card symbols and localized labels,
the selected digits, horizontal ruler and visible 7/8/9 wheel, plate action,
separator, keyboard toggle and checked Save. Keep the 398 × 918 footer at
y=826 with a 36 px bottom inset. Check the full plate action in both input
modes, including 320 × 640. Keep the three sizes and all interaction and
drift checks below. Report the extra height required by the wheel relative
to the original stepper cards, any remaining deviations and the source SHA
on the draft PR. Only the owner accepts the visual comparison.

### Compact height and narrow returns (Issue #621)

Run the same exercise through two fresh contexts per size at 398 × 918,
374 × 700 and 320 × 640. Check the 356 px bottom sheet starts at y=562,
344 and 284 respectively. Require the visible exercise title, actual web
blur, ruler needle, highlighted repetitions, secondary controls and
unobstructed actions on all three sizes. Check keyboard button semantics
and the decorative SVG separately.

Use real clicks. Switch to the keypad and back twice per context. Measure
18 kg and centered 7 / 8 / 9 immediately after each return and again after
capture. Do not mask late rows with a delay. Check 1, 12, 99, 100 and 8
through digit entry. Verify Cancel leaves the 18 × 8 row unchanged after
an edit, then Save commits 18 × 12. Compare exact PNG bytes within each
context and run the zero-tolerance pixel comparison across contexts.
The report and per-width first/repeat folders retain receipts, geometry,
keypad and return states. Compare the actual candidate to V11 07 visually.
Never treat repeatability as owner approval.

### Earlier horizontal ruler follow-up (Issue #619)

The current candidate uses the approved Raw V11 horizontal weight ruler and
a separate repetitions wheel. The capture checks the accessible and visible
18 kg value, the ruler needle and graduation alignment, the selected 8
repetitions within the wheel selection band, and the paired Save/Cancel
controls. Keep the two independent captures and exact source and export
hashes. The original wheel pilot below is historical; its image is not a
baseline for the new ruler. The panel height is a separate design finding,
not silently approved as part of this ruler change.

Observed local candidate at
`eae5dce3c7fa3f036445e559607e078cc64465c0`: both 398 × 918 captures
succeeded in Chromium 143.0.7499.0 with the fixed Russian Raw fixture.
The reported ruler center and needle were at x=104, with the selected
18 kg tick and number centered; 8 repetitions were centered in their
own band. Both PNGs had SHA-256
`20e9c4c9633330928e0e3f0ef0ba91065855bf8d598cac40906511f9c6e498b6`;
0 of 365364 pixels changed. This is repeatability evidence, not visual
approval. The exported entry SHA-256 was
`e0d6e84d3f9c309b818fe5d3f0b36c8597fdeda97f394fe39e31a94a1f6a50d7`.

The gallery's original 18 × 8 reference shows the compact editor and
pre-ruler weight and repetition cards. The candidate reflects the later
approved horizontal ruler, separate repetitions wheel and paired
Save/Cancel controls. Its web sheet extends from approximately y=214
to the bottom, versus y=562 in the gallery reference. The panel-height
discrepancy remains a separate design acceptance question; correct it
or obtain explicit owner approval before merging the UI PR. No
compatible rendered baseline was approved, and native iOS/Android
appearance, audio, haptics and touch were not verified physically.

### First observed pilot result

[Draft run 51811535243](https://github.com/FazuzuDE/CRESUM/actions/runs/51811535243)
captured the actual web screen twice from
`72776e37248e0039a67c31409bc3d8e9eb989096` (0.6.18).
Both 398 × 918 PNGs and their receipts were recovered from the job logs and
independently checked against their SHA-256 hashes and the approved reference.
The selected values were 18 kg and 8 repetitions and both were centered in
the selection band in both captures. The exact synthetic repository fixture
passed both targeted tests.

The two screenshots differed by 179 of 365364 pixels (0.049%), with maximum
channel difference 125 in a small region of the repetitions wheel. The
strict zero-drift comparison failed; capture succeeded, but no tolerance
or accepted baseline was established. The observed web screen uses a
full-height editor with visible vertical wheels and a large empty area,
rather than the approved compact bottom sheet over the set plan. This
is a design-review finding, not evidence that native iOS or Android behaves
the same. Confirm on physical devices and review the horizontal ruler
work in Issue #619 before accepting a new baseline. The temporary capture
workflow was removed before the final production CI; the required 13 CI
gates remain unchanged.

## Compare actual captures

The comparator uses the already resolved, pinned PNG decoder for
development only. It accepts opaque non-interlaced RGB/RGBA 8-bit PNGs,
up to 12 megapixels and 20 MiB per screenshot. Place images and metadata
in a local QA directory (for example `.tools/visual-regression/`).

Use a descriptor with the actual metadata from the capture run:

```json
{
  "schema": 1,
  "kind": "capture",
  "commit": "0000000000000000000000000000000000000000",
  "synthetic": true,
  "screens": [
    {
      "id": "v11-plan-raw-ru",
      "fixture": "v11-plan-synthetic-v1",
      "locale": "ru",
      "theme": "raw",
      "platform": "web",
      "environment": "Chromium exact-version / Linux exact-version / DPR=1",
      "width": 390,
      "height": 850,
      "reference": "docs/handoff/raw-v2-gallery/v11-01-plan.jpg",
      "referenceSha256": "0000000000000000000000000000000000000000000000000000000000000000",
      "file": "v11-plan.png"
    }
  ]
}
```

The example is illustrative, not evidence: replace the example commit,
reference checksum, environment, dimensions and file with observed values.
Use `git rev-parse HEAD` and `sha256sum` on the actual reference file.
Use the same directory for the descriptor, receipt and images.

```sh
npm run --silent visual:receipt -- .tools/visual-regression/descriptor.json > .tools/visual-regression/candidate.json
npm run --silent visual:compare -- .tools/visual-regression/baseline.json .tools/visual-regression/candidate.json
```

The receipt fingerprints the actual PNG bytes; it does not approve an image.
Only after owner-approved visual review of a real screenshot, preserve its
receipt as an independent `approved-baseline` with the actual approval
reference, `channelTolerance` and `maxChangedPixels` explicitly selected.
Begin with zero changed pixels and zero channel tolerance, then calibrate
only from demonstrated renderer variance, with review. The comparator
cannot update or create the approved baseline; it fails closed on missing
images, mismatched hashes/dimensions/metadata, unexpected screens,
transparent images, or excess changes. Never edit the tolerance just to
make a failure green.

`npm run visual:check` tests the comparison and receipt contracts using
generated PNG fixtures in the existing static quality job. It adds no extra
CI job and does not replace existing required tests. The screenshot matrix
and baseline are not claimed as executed by those fixture tests.

## Shared agent workflow

Both agents use the actual `lib/theme.ts` palette/type/spacing source and
the approved gallery. A Figma foundations mirror was verified from the
0.6.14 source (four separate Starter-compatible theme collections, 317
variables); its private workspace link is shared through the approved
coordination channel, not committed publicly. When source tokens change,
update the mirror and document the source SHA, preserve the approved
mockups, and notify the other agent. Product Design, Figma and the design
skills support review, not permission to redesign.

One agent prepares capture/QA evidence, the primary coordinator validates
and publishes through the same single-PR queue. Review any visual failure
as a genuine difference, an input mismatch, or an explicitly approved
new baseline. Keep raw screenshots with their receipts; do not publish
private artifacts or modify approval history. Native acceptance remains
separate.
