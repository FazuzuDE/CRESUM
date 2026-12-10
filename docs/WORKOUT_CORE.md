# Workout Core

## Scope and existing work

Continues the foundation PR and the unfinished local engine/model/catalog files.
The eight existing metrics tests remain unchanged. Home, templates and analytics
are adapted from the existing implementation. No backend is required.

## Implemented scenario

- Start a template, or resume the single active session.
- Enter decimal weight (dot or comma) and positive integer repetitions.
- Mark/unmark sets; completed inputs are locked until unmarked.
- Start a timestamp-based rest timer after logging; adjust ±15 seconds, restart
  or skip. It survives tab navigation and reopening without countdown drift.
- Automatically select the next incomplete exercise after the last set;
  manual exercise navigation and adding exercises/sets remain available.
- Confirm Finish, including intentional partial workouts. Empty workouts cannot
  finish. Show success and History/Progress only after the write succeeds.
- Keep the active session and show a retry action if a write fails.
- Show history with actual completed weights/reps, duration and volume.

### Confirming suggested set values

The Repeat action shows the proposed weight and repetitions, the target set,
and whether the values came from the active workout or History. Apply writes
them to the active incomplete draft. Cancel leaves it as it was. Completed sets
always display their recorded values, including older entries without draft
provenance. A proposal expires if the target draft changes, is completed, or is
no longer the active set.

Undo repeat restores the exact earlier draft and survives a successful offline
save and restart. A subsequent value or set-type edit, or recording the set,
retires its undo. History records contain no undo data. Program values remain
targets used for suggestions and native rest controls do not write set values.
Future watch logging or recommendation providers need an equally guarded review
path before they can write a draft.

### Exercise order in scheduled workouts

Moving an exercise by drag or accessibility action in a scheduled program
workout offers **This workout only** or **This workout and future sessions**.
Cancel keeps the current order. The future option changes the relative order
of planned exercises for later occurrences of the same training day in the
same assignment and phase. A workout outside any phase applies to later
occurrences outside phases. Extra exercises and temporary replacements stay
in the active workout. The saved plan retains its original exercise identities.

The active order and future preference are saved together in the workout
document. Existing sets, active exercise identity, timers and History survive a
move. Grouped stations move together. The Home and schedule previews use the
same future order as workout start and keep phase targets and deloads by ID.

### Program archive

The existing program document stores archived assignment snapshots alongside
the current assignment. Archiving and restoring update only that document.
The current assignment drives the schedule, and templates belonging to archived
assignments are hidden from start, management and sharing lists. The workout
document retains template IDs, completion history, future exercise order and
deload plans. Existing version 1 program documents without an archive load
normally. Full local backups include the archive.

### Compare with program start

The workout and saved-session detail use the first comparable working set from
the earliest earlier completed workout in the same assignment. Planned values,
warm-ups, drop sets, workout fragments and prior deload sessions are excluded.
The current comparison uses the first completed ordinary working set in set
order, including in a current deload. Legacy untyped sets are treated as working sets.
Exercise variants use canonical performed IDs, and single-value and per-side
reps compare independently. Unscheduled assignments can identify sessions by their
installed template IDs. Both live and saved comparisons derive from history and
preserve the recorded values.

## Storage

The workout repository stores the active workout, history and templates in one
versioned document under `fitflow_state_v1`. Writes are serialized, including
pending draft writes before Finish. Finish disables edits and duplicate
submission while saving.

Android uses the Expo SDK SQLite key-value store for the workout document and
the backup restore journal. These two values can exceed the AsyncStorage 2.2
Android database and row limits. iOS and web use AsyncStorage. Other Android
settings still use AsyncStorage. Exported backups keep the same format.

An Android install reads each existing value from AsyncStorage until its first
successful SQLite write. The SQLite copy takes precedence. Legacy cleanup runs
after the commit and retries on a later write if needed. Explicit deletion
removes the old copy before deleting the SQLite entry so reopening cannot
resurrect stale data. If Android already rejects a legacy row as oversized,
the app keeps the row and surfaces the existing load error. A previously
exported backup can be restored from a test or fresh install. An older binary
expects AsyncStorage, so export a backup before downgrading an Android build
that has used SQLite.

The three original `fitflow_*` keys are migrated on first load; original values
are retained as backup. Legacy `done` fields become completion timestamps.
Nested corrupt data or unknown schema versions block editing and preserve the
original stored values. Migration/read failures expose a retry, never a silent
empty state. An interrupted legacy finish does not restore an active workout
already present in history.

## Design

Tokens come from `docs/DESIGN_SYSTEM.md`; the document's formatting was normalized
to pass the existing Prettier gate, without changing its design values or rules.
Cards are opaque white; the dock alone uses restrained light blur. Native system
fonts, safe areas, 44-point workout controls and keyboard avoidance are retained.

## Verification

- `npm run check`: types, lint, formatting, unit/integration/component tests,
  Expo config and dependency checks.
- `npm run export:check`: iOS and Android JavaScript/Hermes bundles.
- Browser smoke at 375×812 and 320×640: start, decimal comma, set logging,
  exercise advance, rest skip, active recovery after reload, confirmation,
  saved history/progress and persisted history after another reload.
- Native device smoke remains required before release: software keyboard,
  safe-area insets, haptics and background/force-close behavior on iOS/Android.
  Bundling and a phone-sized browser are not native device tests.
- Android large-history acceptance covers upgrading with an existing workout,
  restoring a 10,000-workout file, finishing a new workout and reopening the app.
  Interrupt another restore and verify the journal returns the previous
  history. The SQLite integration tests use a desktop SQLite file alongside
  a simulated AsyncStorage cap. Android device acceptance remains pending.
- The Android workout storage workflow runs the same large fixture on Android
  API 35 in Expo Go on a GitHub-hosted runner. The three launches exercise
  migration of a small legacy history, restore, rollback after an interrupted
  restore, Finish, and verification after another process restart. The runner
  uses a temporary test entry in place of the app UI. A standalone physical
  build and the system document picker are covered by device acceptance.

Timer timestamps recover when returning to the app; this iteration does not
schedule operating-system notifications while the app is suspended.

## Personal notes

Exercise details use the exact catalog variant ID. The program schedule uses
the installed assignment ID, so a new assignment starts with an empty note
and restoring an archived assignment brings its note back. Notes are edited
offline and preserve the user's language. They are separate from routine
sharing, logged sets, historical snapshots, gym settings and phase instructions.

An ordinary note renders as literal text. Formatting enables a small syntax
for bold, italics, bullet lists and HTTP(S) links. Only a tap on a rendered
link opens it. Other markup stays literal. Full backup version 5 carries notes
together with existing data. The app still accepts versions 1–4. Importing
history does not import notes. A full restore applies the notes from the
selected backup, and the local-data reset removes notes.
