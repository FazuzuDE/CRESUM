# CRESUM visual regression and design QA

Owner-approved 2026-12-25. This is a staged, development-only workflow.
It does not change the app's design, add a paid service, or certify an
unobserved device build.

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
