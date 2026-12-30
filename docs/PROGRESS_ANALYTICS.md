# CRESUM Progress Analytics

## 2026-12-29 — Hevy and Strong load confirmation (#702)

Local CSV imports retain source, quantity, unit and basis on matched sets.
Only confirmed pairs get pair metadata. The plates-only option stores the
bar mass plus the combined plates once. A bar-inclusive total gives no
evidence of the bar mass. Existing scalar records stay unchanged. [History v6](CLOUD_SYNC.md) and the optional final CRESUM CSV column
`load_evidence` retain the basis and source. Old CSV headers remain valid.
Never derive a comparison from missing evidence.

## Gym V11 load evidence (#696)

New simultaneous sets store one total in kg plus optional setup metadata.
For a pair, one hand is half of that total. For independent weights, save
the left mass and derive the right from the total. At 12 + 10 kg × 8,
volume is 176 kg. Do not infer a symmetric 1RM or auto-progress a split.
A 15 kg bar and 30 kg on each side store 75 kg. Legacy sets have no
such evidence. Workout entry does not add a CSV assumption or chart.

## Confirmed equal pairs

The owner approved the metric and eight views on 2026-12-29 following
[research #695](https://github.com/FazuzuDE/CRESUM/pull/695). Progress now includes the chart (#705).
Device acceptance remains pending. For this scope the following rules
take precedence over the earlier proposal below.

- Only explicit evidence of two equal dumbbells used simultaneously
  supports both series from one set. Preserve the source quantity, unit
  and basis. Normalize a confirmed combined value once. A scalar without
  pair evidence never implies two implements. Never double a total or
  multiply existing left/right rep counts again.
- Compare working load divided by body mass within each basis at the
  same exact reps, performed variant and equipment setup. Use the
  selection and gap rules below, including a valid measurement no more
  than 168 hours before workout start. Preserve the original point sources.
- At 80 kg body mass, 24 + 24 kg × 8 gives 0.30× per dumbbell and 0.60×
  combined. The 384 kg volume never enters either numerator. A confirmed
  24 kg total gives 0.15× and 0.30× respectively. Unknown basis yields
  neither point. Missing evidence leaves a gap.
- Default to the latest eligible working set's reps. Use its setup for
  those reps across all periods. Per-hand and total entry formats of
  equal pairs describe one physical setup. Compare known bars by bar mass.
  Explicit bar-inclusive totals without a known bar mass form a separate
  series. Omit independent, single and alternating loads from this version.
- Read the latest valid measurement within 168 hours before or at the start.
  Ties with conflicting weights yield a gap. Divide before rounding. Derive
  the first-to-last change only when two or more points exist. Preserve
  scalar records, personal records and recommendations.

## Relative strength research (C28-05)

**Proposal for review · 2026-12-29 · [#694](https://github.com/FazuzuDE/CRESUM/issues/694).**
The [approved research scope](COMPETITIVE_ACCEPTANCE_DEC28.md#c28-05--relative-strength-analytics)
led to the approved subset above. The original proposal below also describes
future cases outside that subset.

### What the user can compare

For one exercise at a fixed repetition count, how much external weight did
I lift relative to my body mass at that time? The candidate is **working
weight ÷ body mass**, both in kg. Show the unitless multiple, repetition
count, load basis and both source values. For example, 24 kg per dumbbell
for 8 repetitions at 80 kg is **0.30× per dumbbell**. A change from 0.25×
to 0.30× is +0.05×. At a constant 24 kg, going from 80 to 75 kg also changes
the ratio, to 0.32×. The load itself stayed constant. Avoid a strength gain
claim or a green/red judgement about body mass.

Alternatives considered:

- **Estimated 1RM ÷ body mass** would compare rep ranges via a prediction.
  The existing Epley series already labels estimates and rejects paired
  repetitions. Preserve that series separately. A study of chest and leg
  presses found prediction accuracy varied by repetition count and exercise
  ([Reynolds et al.](https://pubmed.ncbi.nlm.nih.gov/16937972/)). It does
  not validate a universal dumbbell conversion or a new estimate here.
- **Volume ÷ body mass** mixes load, repetition count and number of sets.
  Leave volume in the existing analysis.
- A simple ratio cannot remove all effects of body size across individuals.
  [Jaric et al.](https://pubmed.ncbi.nlm.nih.gov/12032408/) found that
  scaling depends on the assessment task. Their force tests do not establish
  a conversion for these exercises. Restrict this proposal to personal
  comparisons. No norms, demographic scores, exercise equivalents or
  muscle-balance rankings.

### Evidence needed before implementation

At [0.6.93](https://github.com/FazuzuDE/CRESUM/tree/d608be9b93b6416877f9b0cd66a5189c9ed7479d)
`WorkoutSetEntry` holds one weight, reps and optional other-side reps.
`BodyWeightRepository` holds dated kg measurements separately. The current
CSV weight and repetition fields cannot establish per-hand or combined
load. A workout template, image, gym name or equipment category cannot
supply that fact. See the [C22-03 audit](COMPETITIVE_ACCEPTANCE_DEC22.md#c22-03--existing-load-semantics-audit).

A future implementation needs evidence linked to the saved workout,
exercise snapshot and set. Record load basis, side and source (explicit
entry, user confirmation or a trusted import with explicit semantics).
Retain original units and value when available. Resolve the saved
measurement ID, time and kg for each point and expose both sources in
detail. Any correction must invalidate affected projections. Keep missing
sources unknown. Before enabling entry, review edit/undo, restore,
deduplication, deletion, privacy, CSV and sync round trips. Do not write
assumptions into legacy history.

| Recorded basis                                        | Candidate interpretation                                                                                                                        |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Total external mass                                   | Use the confirmed total including the bar where applicable. A confirmed combined dumbbell total stays combined.                                 |
| Per dumbbell                                          | Use the confirmed mass of one dumbbell. Never double it or mix it with a combined series.                                                       |
| One side                                              | Require explicit side and load. Compare the same side and matched reps only. No side inference from field order.                                |
| Paired counts                                         | Keep both counters on the existing card. Only separately evidenced side samples can enter side series. No combined estimate or synthetic sum.   |
| Additional load                                       | A separately labelled added-load ratio is possible for the same variant. Keep it separate pending review. Never add the whole body mass.        |
| Assistance, unloaded movement, cable stack or machine | Keep logged facts only in this first proposal. Assistance has reversed meaning and an equipment reading may not represent the resistance moved. |
| Unknown or ambiguous                                  | Show why the point is missing. Do not infer the basis from the current profile, import provider, unit, exercise name or another set.            |

### Candidate selection and presentation

1. Reuse the selected Progress window and completed workout boundaries.
   Raw's 4/8-week exercise trend uses its own calendar window. Keep
   measurement lookup independent of the visible window. Use the actual
   performed canonical ID via `stableExerciseIdentity`, never the planned
   movement. Require the same variant, load basis, equipment setup, side
   and exact reps. Unknown identity or incompatible setup leaves a gap.
2. Use `completedSetTimestamp` and `completedSetMetrics` on actual completed
   sets. Require valid positive finite external mass and working-set evidence.
   Exclude warm-ups, incomplete sets, drop sequences, timed work and any
   explicit analytics exclusion. Keep History and existing records intact.
   A proposed default is the latest eligible working set's repetition count.
   Show that count and keep it fixed when switching periods.
3. Select the most recent valid measurement at or before workout start.
   Proposed maximum age is seven elapsed days inclusive, a product choice
   to review, not a physiological rule. Reject future values, conflicting
   measurements at the same latest timestamp and missing or stale weights.
   Never substitute today's profile weight or silently interpolate.
4. Choose the largest eligible load per workout in each matching series.
   Tie-break by later completion, then smaller encoded source key and saved
   indices as in exercise performance. Keep the winning set ID. Order points
   by workout finish and stable workout ID. Convert lb once with
   `storedWeight` (1 lb = 0.45359237 kg). Divide before display rounding.
   Reject non-finite results. An incompatible newer workout must not relabel
   an older value as current.
5. Offer the comparison inside the selected exercise in Progress. Preserve
   the current chart as default, the 4/8-week control and existing widgets.
   Show the latest dated eligible point and first-to-last difference in
   multiples. Break the line at missing evidence. One point has no change.
   Zero points show a specific reason and a route to the relevant record.
   Tapping a point reveals its working set, body measurement, dates, source
   and calculation. Accessible text must convey the same information.
   No blocking prompt during set logging or effect on progression advice.

### Worked checks for review

Synthetic examples below use one setup and 8 reps unless specified.
These are acceptance vectors for the proposal, not automated tests of a
shipped feature.

| Case                                                                       | Expected result                                                           |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 60 kg total, 80 kg body mass                                               | 0.75× total                                                               |
| 24 kg per dumbbell, 80 kg body mass                                        | 0.30× per dumbbell                                                        |
| 48 kg combined, 80 kg body mass                                            | 0.60× combined, separate series from 24 kg per dumbbell                   |
| 60 lb total, 200 lb body mass                                              | 27.2155422 ÷ 90.718474 = 0.30× in either display unit                     |
| 20 kg left at 8 reps, 20 kg right at 6 reps, 80 kg body mass               | 0.25× left for 8 reps with confirmed side data. No right point for 8 reps |
| 20 kg and 8/6 legacy paired reps, no basis                                 | Retain 280 kg volume and both counts. No ratio or estimated 1RM           |
| Strong or Hevy scalar 20 kg × 10 with no basis                             | Retain 200 kg volume. No ratio even when mapped to a dumbbell exercise    |
| 10 kg added, 20 kg assisted or body weight only                            | No ordinary working-weight ratio for any of the three                     |
| Measurement exactly 168 h old, then 168 h + 1 ms                           | First eligible, second missing. A later weigh-in cannot fill either gap   |
| Same start and conflicting latest masses, no mass, zero or non-finite mass | No point, no zero placeholder                                             |
| Work 20 and 24 kg × 8, warm-up 30 × 8, work 26 × 6, 80 kg body mass        | Use 24 ÷ 80 = 0.30× at 8 reps. The six-rep set belongs elsewhere          |
| Same exercise on two days at 20 and 24 kg per hand, both at 80 kg          | 0.25× → 0.30×, +0.05×. Missing middle observation stays a gap             |
| One qualifying session or another exercise with a similar name             | No change figure or cross-exercise comparison                             |

## Approved follow-up — reversible atypical-set exclusion (2026-12-16)

The planned P1 exclusion is an explicit user choice independent of completion
or numerical validity. Retain the performed set and its identity in History;
make exclusion and reversal visible and recalculate affected derived views
through shared eligibility. Preserve factual History totals and distinguish
them from filtered analytical totals. Define durable metadata and
backup/import/sync compatibility before implementation. This does not change
the current eligibility rules below. See
[acceptance criteria](COMPETITIVE_ROADMAP.md#p1--exclude-atypical-sets-from-analytics).

Progress analytics are derived from completed `WorkoutSession` snapshots stored in the existing schema-v1 workout state. The projection is read-only: it does not rewrite History, migrate persistence, or reconstruct saved workouts from current templates or Exercise Library display metadata.

## Exercise identity and labels

Known canonical and legacy `libraryId` values resolve to the same canonical exercise identity. Unknown non-empty IDs retain their saved value, while unusable empty IDs are isolated to their saved workout/exercise snapshot instead of being merged by display name. Internal identity keys use distinct canonical, unknown, and snapshot namespaces with encoded snapshot tuples, so unusual saved IDs cannot collide with fallback identities or object properties.

Saved exercise names are labels, not identity. An aggregated record uses the newest relevant saved snapshot label; later catalog renames do not replace historical labels or split records for the same stable exercise.

## Safe completed-set samples

Only completed sets contribute to analytics. Weight uses the Workout Engine's decimal syntax, must be finite, and may be zero. Repetitions must be a finite positive integer. Negative, malformed, scientific, hexadecimal, infinite, and non-finite derived values are excluded from analytics without changing or deleting the saved workout.

Training volume remains the sum of valid completed `weight × repetitions` samples. Totals remain finite. Only positive external-load, non-paired sets have an estimated 1RM. Zero-load and paired sets remain valid logs and volume samples, not excluded/corrupt samples. Estimated 1RM retains the existing Epley formula and is always presented as an estimate; best records retain their saved set timestamp and use deterministic timestamp-based ordering. TOP PR marks the largest eligible estimate among exercise records in the selected period; it is not a measured maximum or a claim of a new lifetime record.

## Progress periods

The period choices are `1W`, `1M`, `3M`, `6M`, `1Y`, and `ALL`; the default is `1M`. Finite periods roll back from an explicit `now` by one local-calendar week, one/three/six local-calendar months, or one local-calendar year. Local wall-clock time is preserved where it exists; month-end and leap-day subtraction clamp to the final day of the target month. Tests supply `now` directly; the Progress screen refreshes it while open and when the app becomes active.

A completed workout belongs to a finite period when its saved `finishedAt` is in `[start, now]`, including both boundaries. `ALL` includes all valid completed workouts with `finishedAt <= now`. Future-dated sessions do not contribute to any Progress period. The selection scopes workout count, safe volume, Estimated 1RM records, and the existing recent-workout volume bars. Empty periods show zero workouts and volume, no estimated record, and no fabricated workout bar.

The selected period is presentation state, not a schema-v1 field. History remains the complete saved archive, including workouts outside the selected period; neither History nor its timestamps are rewritten.

## Training volume visualization

The Progress volume card shows at most seven recent completed workouts from the selected period as separate bars with short saved completion-date labels. It identifies this as a recent overview rather than the entire period. An accompanying full-period view exposes every qualifying workout separately with its saved completion date/time, workout name, and volume in kilograms. Same-day workouts are not combined. Zero-volume workouts remain visible as entries but have no positive bar height. The selected period and History contracts above are unchanged.

## Exercise-specific logged performance

The first exercise-specific view presents factual saved workout dates and valid completed-set weight and repetitions for one selected stable exercise identity. Its selectable exercises come from completed saved history, not the full current catalog. It uses the existing Progress period and safe sample rules; a selection trained only outside that period has an empty period view. Saved set order is retained within each workout, and History remains unchanged.

This view does not define a Strength Score, percentage improvement, "best set", or strength-growth claim. Estimated 1RM remains an explicitly estimated existing metric, not a new trend in this view.

## Exercise-specific Estimated 1RM series

For the selected stable exercise identity, the series derives one point per qualifying completed workout from the highest valid completed-set Epley estimate across matching exercise snapshots. It retains the source weight, repetitions, set identity and saved order. All estimate projections share eligibility and source ordering. Equal estimates prefer later `completedAt`, then the smaller encoded `[workoutId, exerciseSnapshotId, setId]` source key and earlier saved exercise/set indices. Progress records, logged performance and Library statistics therefore retain the same source weight/reps for a tied estimate. Legacy done-only sets use the workout completion time as the persistence loader does. Points are ordered by workout `finishedAt` and stable workout ID, use the selected Progress period, and do not rewrite saved data.

Each point is explicitly labeled Estimated 1RM and dated by the workout finish time. Zero external load has no estimated 1RM; its logged sets, zero volume and top weight remain available. Paired-side sets also have no estimate. A single point is one estimate, not a trend; no measured-strength, percentage-change, Strength Score, or new PR claim is made.

Date buckets, a training-frequency formula, recommendations, and cloud analytics remain outside this foundation.

## Muscle Load Concept Architecture v1 (future)

Muscle Load remains a future analytical model, not an implemented Core metric. Its approved responsibility chain is:

`canonical muscle taxonomy → exact exercise-variant mapping → factual completed sets → per-set stimulus → Primary/Secondary contribution → raw aggregation → period aggregation → normalization → renderer`

The Workout Engine stores factual performed work and stable historical identity; it does not store one derived Muscle Load score as the sole truth. Variant mapping and model rules interpret those facts outside the critical logging path. Aggregate raw contributions before presentation normalization; never add together already-normalized UI intensities. The renderer receives prepared values and never calculates stimulus, variant mapping, or training meaning.

`MuscleGroup` and `VisualRegion` are separate concepts because one canonical muscle may map to one or more presentation regions and a visual region is not analytical truth. Male and Female views use the same muscle IDs, variant mapping, calculations, and intensity meaning; only presentation geometry differs. Mapping and calculation/model versions must remain identifiable so later corrections do not silently reinterpret historical output.

This architecture does not approve the final muscle taxonomy, variant contribution values, stimulus formula, normalization thresholds, fatigue/recovery claims, migrations, or implementation shape. Muscle Load and the red-intensity Muscle Map remain estimates derived from logged training, not measurements of growth, injury, or medical recovery.
