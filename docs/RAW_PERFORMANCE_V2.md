# Raw Performance V2 · 2026-12-17

## Approved visual acceptance

This update supersedes the earlier cover visibility rule in PRODUCT and
DESIGN_SYSTEM. An approved mockup defines the visual result. Compare real
captures at matching dimensions, language and state before claiming parity.
Report missing device checks and visible differences.

- Home has one slanted wordmark, date, compact switch, a full-width photograph
  behind the title, a separate action and a seven-day strip. Keep the cover
  when resuming. Reduce its height for compact density and allow large text.
- Workout prioritizes the current exercise, set, weight and repetitions.
  Check the full editor, rest timer, saved sets, finish and recovery.
- Raw navigation includes History between Gym and Progress. Repeated taps
  must not serialize transitions. Check reduced motion and RTL.
- Raw button and accent colors are independent. Verify persistence after
  restart and isolation from other styles.
- On a fresh Progress layout, show exercise performance first. The weekly
  chart takes the highest positive completed weight in each consecutive
  seven-day window ending today. Missing weeks remain empty. Four and eight
  weeks apply to this chart only. The broader period and saved widget order
  still control the rest of the dashboard.

## Workout identity

Choose one of twenty bundled images or a personal photo in the template
name step. Snapshot the cover ID when a session starts. An empty workout
also offers the picker. In a live Raw workout, tap elapsed time for the
session cover. Updates there only change the current workout. Local photos stay
in the device document directory. A missing file falls back to the grip
cover. Workout data contains no photo bytes or picker paths. Check cancel,
failed save, duplication, replacement and recovery on both platforms.

The twenty monochrome cover photographs are generated app assets.
They are decorative and separate from exercise technique illustrations.
Physical device visual and frame-time checks remain pending.
