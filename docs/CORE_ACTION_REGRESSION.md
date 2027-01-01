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

The unit tests use invented receipt data solely to verify the comparator.
No real before/after timings or native measurements are claimed by #719.
