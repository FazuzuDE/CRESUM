# CRESUM appearance regression

Run the inventory on iOS and Android in Original Light, Original Dark, Original
System with the device in Light and Dark, and Lime Tempo. Lime Tempo resolves
to a single dark palette. Return to Original and confirm the prior color mode
is restored. Record the build, platform, device, palette and route for each
failure.

## Core navigation and overlays

| Entry point                     | Screens and controls to exercise                                                                                                                                                                                              | Automated across palettes                                                                                                                                     |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First launch                    | Onboarding steps, locale and character selection, measurement inputs, starter program review, completion and first Home                                                                                                       | Name, character, height picker, restored program review, schedule acceptance and first Home in [Onboarding tests]                                             |
| Home                            | Dashboard, widget layout and edit mode, workout resume, program preview and builder, phase and week editing, schedule, archive, deload review and welcome                                                                     | Saved Original layout, Lime Tempo hero, Home calendar, weekly schedule and text contrast in [Home tests]                                                      |
| Workout                         | Empty workout, plan chooser, active workout, set entry and rest, exercise replacement and removal, equipment and alternative selection, warm-up and plates, supersets, cardio and intervals, finish and discard, save summary | Completed sets, pending values, rest deadline, relaunch and Skip rest in [Workout coverage](../../lib/__tests__/workout-screen.test.tsx)                      |
| Library from Profile or Workout | Search, equipment and muscle filters, picker, exercise details, technique, media, muscle map, notes and statistics; add and remove controls where offered                                                                     | Profile library search, filters, cards and text contrast in [Library tests]                                                                                   |
| Progress                        | Overview, period controls, records, volume, performance, body weight, history filters, history details, muscle map and muscle exercise discovery, annual report                                                               | Retained muscle pane and period, history details, relaunch and saved history in [Progress coverage](../../lib/__tests__/exercise-performance-screen.test.tsx) |
| Profile                         | Appearance, Personalization, character, saved workouts, gym and machine settings, account and sync, backup and restore, local-data reset, feedback                                                                            | Appearance selection and revert in [Appearance tests]. Weight units, Back, saved character and text contrast in [Profile tests]                               |
| Plans and inbound links         | Plan library, editor, exercise picker, preview and acceptance, share sheet, scanner, owned links, inbound preview and error states                                                                                            | Profile entry, editor and library hints, paste errors, cold and warm links, and saved-copy reuse in [Plans tests]                                             |
| Shared controls                 | Dock and header, Back and swipe-back, keyboard dismissal, pickers, sheets, dialogs, confirmations, sliders, disabled controls and errors                                                                                      | Dock and Back, confirmation contrast and disabled actions in [Navigation tests]. Keyboard dismissal in [Keyboard tests]                                       |

[Navigation tests]: ../../lib/__tests__/back-swipe-screen.test.tsx
[Keyboard tests]: ../../lib/__tests__/keyboard-controls.test.tsx
[Onboarding tests]: ../../lib/__tests__/onboarding-screen.test.tsx
[Appearance tests]: ../../lib/__tests__/home-design-screen.test.tsx
[Plans tests]: ../../lib/__tests__/workout-plans-appearance.test.tsx
[Profile tests]: ../../lib/__tests__/exercise-character-flow.test.tsx
[Home tests]: ../../lib/__tests__/home-dashboard-screen.test.tsx
[Library tests]: ../../lib/__tests__/exercise-library-screen.test.tsx

Lime Tempo currently uses a fixed Home layout. The widget order and visibility
editor is available in Original, and its saved settings survive opening Home
in Lime Tempo.

For each row, check semantic text and icon colors, selected and disabled
controls, safe-area insets, RTL, large text, screen-reader focus and labels, and
Reduce Motion. Check that overlays return control to the originating screen.
Use the normal Appearance route while a workout or retained Progress pane is
open. For full-screen sheets that hide the dock, also test live device-mode
changes with Original System selected. Compare unsaved drafts, saved
preferences, History and timers before switching and after relaunch where those
values are expected to persist.

Physical acceptance is pending. Exercise the native keyboard, pickers and
glass, TalkBack and VoiceOver, notification controls, Dynamic Island or Lock
Screen and Android's ongoing workout display on supported builds. Jest executes
the React Native interactions in a test renderer. The Onboarding, Home, Library,
Profile, Plans and Navigation tests calculate contrast for the assigned opaque
colors. Rendered contrast, clipping, animations and platform behavior still
require device verification.
