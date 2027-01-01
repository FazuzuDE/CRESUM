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

## Expanded 30-pair investigation — 2027-01-01

The owner requested 30 attempts per action on each revision, and runtime
optimization only after a reproducible regression. Keep the original three
attempt pilot receipts as historical data; do not pool them into the new
series. Alternate baseline/candidate order (AB/BA) for each pair. Prepare
up to six independent Chromium contexts with the fixed synthetic state; use
CDP to freeze each ready tab, then activate one at a time, wait two animation
frames, and execute its actual UI actions. No other measured action is in
flight. Reset state, UI and profile before every attempt. Any new source,
fixture, environment or capture schedule requires a new matched series.

The expanded runner also observes an actual DOM click timestamp and the
return from the unchanged `Storage.setItem` implementation. Both are
monotonic browser times, separate from the outer Playwright clock. For a
single verified storage write and the expected number of click events,
report the interval from the last click to that write. This diagnostic
includes app event handling and persistence but not the complete UI paint;
it is not a native performance profile. Keep the existing outer end-to-end
measure, failure checks and action-count criteria.

Report the median, p90 (nearest rank) and maximum for both revisions, the
median of the paired differences, and the exact one-sided sign test (exclude
ties). A positive paired median and p < 0.01 is a statistical slower signal
for the five actions, not a physical-device latency budget or acceptance.
Separately examine the click-to-write measurement and source/profile evidence
before attributing any difference to app code. If attempts fail or persistence
diagnostics are missing/ambiguous, do not infer performance from a favorable
subset. The existing comparator still flags any median or maximum increase
for review and retains its previous exit codes. A non-significant result is
not proof of equivalence or physical-device performance.

Run the paired local capture with two clean checkouts and their locked app
dependencies installed. Use a fresh output directory outside both checkouts;
no external user profile or network data is used. Keep the capture Node and
Playwright/Chromium versions the same while selecting the pinned Expo build
Node in PATH. For example, with the appropriate provisioned executables:

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright \
CHROMIUM_EXECUTABLE=/absolute/path/to/chromium \
node scripts/core-action-web-capture.cjs --paired BASELINE_CHECKOUT CANDIDATE_CHECKOUT FRESH_OUTPUT
node scripts/core-action-regression.cjs FRESH_OUTPUT/baseline.json FRESH_OUTPUT/candidate.json
```

The optional developer-only run is not an additional CI job. Partial JSON
checkpoints are intentionally not valid final reports; preserve them if setup
or capture fails. Local and native device acceptance remain separate.

### Observed paired results

[0.7.17 (150 attempts)](handoff/core-action-measurements/0.7.17-web-30.json)
and [0.7.20 (150 attempts)](handoff/core-action-measurements/0.7.20-web-30.json)
rebuild the same exact merged commits and reproduce the pilot export digests.
Node 24.24.0 measurement runtime, Playwright 1.62.1, Chromium 158.0.8127.0,
Node 22.16.0 Expo build toolchain, unchanged locked dependencies except
root version. The local run prepared both exports successively in the same
clean checkout and used the paired capture core. Two earlier short setup
probes (sequential fresh contexts and warm cache) were stopped to refine
capture throughput and were not included. All 300 formal attempts verified
persisted state and visible outcome; no extra actions. All 300 diagnostics
had the expected click count and exactly one storage write.

| Action               | Before median / p90 / max (ms) | After median / p90 / max (ms) | Median paired delta (ms) | Sign p (slower) |
| -------------------- | -----------------------------: | ----------------------------: | -----------------------: | --------------: |
| Record set           |              114.5 / 156 / 435 |             112.5 / 144 / 187 |                       -2 |           0.708 |
| Adjust weight        |                 88 / 117 / 239 |                84 / 113 / 208 |                       -4 |           0.900 |
| Restart expired rest |                 76 / 102 / 331 |              82.5 / 120 / 289 |                     +3.5 |           0.229 |
| Switch exercise      |                203 / 308 / 646 |             210.5 / 269 / 453 |                       +9 |           0.181 |
| Automatic rest       |                104 / 127 / 289 |               105 / 131 / 201 |                       +5 |           0.172 |

| Action               | Before last click to write median (ms) | After median (ms) | Median paired delta (ms) | Sign p (slower) |
| -------------------- | -------------------------------------: | ----------------: | -----------------------: | --------------: |
| Record set           |                                   20.5 |                21 |                     +0.5 |           0.425 |
| Adjust weight        |                                     16 |                15 |                       +0 |           0.721 |
| Restart expired rest |                                     13 |                14 |                       +0 |           0.423 |
| Switch exercise      |                                   33.5 |                35 |                       +2 |           0.100 |
| Automatic rest       |                                     20 |                19 |                     -0.5 |           0.885 |

The conservative comparator still exits 2: manual restart, exercise switch
and automatic rest have increased unpaired medians; all five maxima improved.
No action meets the pre-specified slower signal in either clock measurement.
For manual restart the original +22 ms three-attempt median difference shrank
to +6.5 ms, with a paired median of +3.5 ms and p=0.229. The direct
click-to-write median was 13 → 14 ms, paired median 0 ms. One baseline
switch attempt took 646 ms end-to-end but only 31 ms from the last click
to persistence. The remainder includes picker/automation/settling time;
this example cannot localize all remaining delay to the browser or the app.

Source review: `components/Workout.tsx`, `components/RawGym.tsx`,
`app/index.tsx`, `restartRest`, `WorkoutStore.persist` and
`WorkoutRepository.save` are unchanged between the two revisions. Superset
changes affect group validation/planning and other UI paths; no causal link
to a reproducible hot-path regression was established by this investigation.
The 3-attempt pilot's increases are consistent with sampling and scheduling
variability, rather than a demonstrated runtime defect. Do not introduce a
speculative production optimization. Keep the three conservative flags and
repeat the native/device and relevant visual checks; equivalence and native
acceptance are not established. CI parallelization is unchanged.
