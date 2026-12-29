# Raw V11 gym branch notes

Source baseline 1769fd7d567bdb78c970487166da3d209813b807. The reviewed mockups
are CRESUM-Gym-Notes.pdf and CRESUM-Gym-Notes.html. No release version assigned.

ExerciseGyms continues to delegate to changeGyms and saveVerified. The optional
note uses the gym setting text limit. Old records need no migration. No note
is used as a storage key. The gym picker uses the existing wheel with subtitles
and the existing glass dialog. Single-line wheel styling stays unchanged.

Local checks cover data edits and JSON reload, picker logic with React and
mocked UI primitives, TSX transpilation and presence of three keys in 75 locales.
The full native suite and actual screen captures are still required.

Verify no gym, new gym, repeat names in different locations, keyboard close,
long notes, failed writes, change of gym during planning, active session snapshot,
history, backup restore, group filters, swipe and drag in the profile. Compare
320 × 640, 374 × 700 and 398 × 918 with RTL and text scaling. Run project CI
before publishing. No physical device testing is implied by these checks.

Pre-publication check on 8ccbe01 with a width cap on the selected name and
note. Isolated React Native Web rendering of GymPicker, GlassDialog, AppButton
and AppPicker in Raw, Russian, 320 × 640, 374 × 700 and 398 × 918. Ten gyms,
two FitX branches and a long note. The centered row has no horizontal rules.
The subtitle truncates without widening the screen. The new gym form fits.
Compared with CRESUM-Gym-Notes. Static visible rows, simulated modal, material,
icons and input state. Physical keyboard, glass and momentum remain unverified.

PR #698, 0.6.98. Follow-up to Quality core on 6c0586f. Reviewed the three
new profile entries across 75 variants and refreshed only the English profile
source reference in 49 tracked snapshots. Adjusted Danish, Filipino and Swedish
labels. Separated translated labels from control state and pointer settings.
