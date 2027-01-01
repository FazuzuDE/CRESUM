# C18-02 — Core action measurement protocol

Compare two exact clean source revisions using the same synthetic profile,
workout fixture, ready state, expected verified outcome and measurement
conditions. The comparison tool supports manually captured evidence or a
future actual browser/native capture adapter. It does not drive the app,
measure frames, create timings, or establish physical-device acceptance.

## Capture the four mandatory actions

Use a synthetic workout with at least two strength exercises and two
unfinished working sets. Keep the exercise IDs, planned weight/reps, order,
gym, input mode and rest settings identical. Reset to the same ready state
before each attempt, including prior set state, timer and relevant screen
position. Use at least three attempts of each action per revision, with the
same count on each side. Do not select only the fastest or successful runs.

| Case ID              | Ready state                                                                    | Verify the successful outcome                                           |
| -------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| record-working-set   | Same pending working set, actual weight/reps prepared, no confirmation begun   | Exactly that set saved once with expected weight/reps                   |
| change-weight        | Same editable unfinished working set and initial weight, editor not yet opened | Intended exact weight applied to that set, no completed history changed |
| start-rest-manual    | Same eligible recorded set, rest stopped, manual start available               | Rest running for the intended set with the expected configured duration |
| switch-exercise      | Same current exercise, identical workout order, no switch action begun         | Intended next exercise active, previous recorded data preserved         |
| start-rest-automatic | Separate equivalent fixture with automatic rest enabled                        | Logging triggers the intended rest exactly once                         |

The automatic-rest case is required when applicable and separate from
manual start. Record if it is not applicable; do not silently omit it.
Use the same method for each revision (for example monotonic in-app/browser
observation, or an external recording reviewed frame by frame on a device).
Start timing immediately before the first intentional input from the ready
state; stop at the specified verified outcome. Count intentional taps,
gestures and input events, including opening editors, confirming, scrolling,
backtracking and correcting mistakes. A continuous gesture counts once;
one key press counts once. Automatic transitions are not user actions.
Record failed attempts, including observed state and reason, even when
the timer is not stopped by success. Do not count those as successful
short timings.

## Receipt format

Create one JSON file per revision. Use the same context values in both:

- `schema`: 1; `synthetic`: true; `commit`: exact 40-character source SHA.
- `context`: nonempty strings for `fixture`, `platform`, `device`, `os`,
  `renderer`, `theme`, `locale`, `viewport`, `refreshRate`, `inputMode`,
  `timerState`, `automaticRest` (applicable or not-applicable), and
  `measurementMethod`. Platform is web, ios-device, android-device,
  ios-simulator or android-emulator. Never pool those categories.
- `cases`: object indexed by the exact case IDs above. Each case has a
  textual `readyState`, textual `expectedOutcome`, and `samples` array.
  Use concrete fixture values rather than just the phrase "working set".
- Each sample has numeric `elapsedMs`, `actions` (ordered array of action
  labels), boolean `verified`, and textual `observedOutcome`. A successful
  sample's observed outcome must match the expected outcome. Include a
  nonempty `failure` for every unsuccessful sample. Keep the actual evidence
  alongside the receipt, never include personal workout history.

Run:

```sh
node scripts/core-action-regression.cjs baseline.json candidate.json
```

The report provides success-only median and worst elapsed time and action
count, deltas, all failure counts and failed attempt evidence. Exit 1 means
invalid or incomparable receipts; exit 2 means review required (any increase
in median/worst metric or any failed attempt); exit 0 means no such increase
was observed. None of these establishes acceptance. Review measurement
variability and evidence; correct material regressions or obtain explicit
owner approval. No numerical phone budget is invented. Keep frame-rate,
accessibility, visual review and physical device evidence under the existing
[visual regression](VISUAL_REGRESSION.md) workflow.

## Web pilot — 2027-01-01

The [0.7.17 baseline receipt](handoff/core-action-measurements/0.7.17-web.json)
records 15 actual successful automated attempts on exact merged develop
`28d484e34bb92a9bc54c70e75f2c31f8a94e72f3` (clean Expo Web export).
Raw dark, Russian, 398 × 918 DPR 1; fresh local Chromium 158 contexts
for each attempt, fixed app clock, synthetic squat/shoulder press,
no network. The timing clock is the outer monotonic Node clock; it
includes automation and persisted-state verification, not physical
touch latency. Manual rest is a restart from an already expired rest
in Raw Focus, with Focus entered before timing. Automatic rest is
measured independently after logging the prepared set.

| Action                           | Attempts | Elapsed ms (median / max) | Intentional actions |
| -------------------------------- | -------: | ------------------------: | ------------------: |
| Record set                       |      3/3 |                 160 / 170 |                   1 |
| Adjust weight by one 2.5 kg step |      3/3 |                 111 / 116 |                   1 |
| Restart expired rest in Focus    |      3/3 |                   82 / 82 |                   1 |
| Switch exercise through picker   |      3/3 |                 252 / 264 |                   2 |
| Automatic rest with set save     |      3/3 |                 128 / 133 |                   1 |

The [0.7.20 candidate receipt](handoff/core-action-measurements/0.7.20-web.json)
records another 15/15 successful attempts on exact merged develop
`46edcbaf2df6ed373aeaababce62a58550eac14a`. Both paired captures used
Node 24.24.0 and Playwright 1.62.1 for automation, and the same locked
Node 22.16.0 Expo build toolchain. An earlier exploratory run with
Node 22 as the measurement clock was not used for this comparison.

| Action               | Candidate median / max (ms) | Median / max delta (ms) | Action count delta |
| -------------------- | --------------------------: | ----------------------: | -----------------: |
| Record set           |                   134 / 143 |               -26 / -27 |                  0 |
| Adjust weight        |                   120 / 156 |                +9 / +40 |                  0 |
| Restart expired rest |                   104 / 141 |               +22 / +59 |                  0 |
| Switch exercise      |                   256 / 304 |                +4 / +40 |                  0 |
| Automatic rest       |                   132 / 148 |                +4 / +15 |                  0 |

Comparator exit 2: four timing increases require review, although all
30 paired attempts succeeded and action counts were unchanged. Three
Web attempts per case cannot separate host/automation variability from
app latency; do not conclude that any native action regressed or that
performance acceptance is established. Repeat on controlled hardware
and physical iOS/Android before closing the Roadmap item. These values
are not performance budgets. The optional local
capture runner uses the tested actions and fixture; it exports a clean
source checkout itself before running each attempt. Install locked
dependencies on the checkout and explicitly provide Playwright/Chromium:

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright \
CHROMIUM_EXECUTABLE=/absolute/path/to/chromium \
node scripts/core-action-web-capture.cjs SOURCE_CHECKOUT FRESH_EXPORT_DIR RECEIPT.json
```

Keep the original baseline and candidate separate; use the same browser,
host, input path, fixture hash, Node/Playwright versions and capture method. If these conditions
change, rerun both. Unit tests use invented receipt data solely to
verify the comparator; they are not the web measurements.
