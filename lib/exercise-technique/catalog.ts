import type { ExerciseId } from '../exercise-library';
import type { ExerciseTechnique } from './types';
export const techniqueCatalog = {
  'incline-smith-machine-press': {
    revision: 1,
    scope: 'Incline Smith Machine Press',
    setup: [
      'Center a bench at about 30° in the vertical Smith rack. Set both safety stops at equal height just below your intended bottom position. Plant your feet; keep your head, upper back and hips supported.',
    ],
    movement: [
      'Grip slightly wider than shoulders. Unhook the bar, lower it toward your upper chest below the collarbones and press back up along the rails.',
    ],
    checks: ['Keep wrists aligned over elbows.'],
    mistakes: [
      'Do not bounce. Secure both bar hooks before getting off the bench.',
    ],
    sources: ['matrix-smith-safety'],
  },
  'incline-barbell-bench-press': {
    revision: 1,
    scope: 'Incline Barbell Bench Press',
    setup: [
      'Set the backrest to about 30°. Keep both feet flat, and your head, upper back and hips supported. Take a closed overhand grip slightly wider than shoulder width.',
    ],
    movement: [
      'Lower the bar under control to your upper chest, below the collarbones.',
      'Press up and slightly back until the bar is over your shoulders and your arms are extended.',
    ],
    checks: ['Use safety arms or a spotter.'],
    mistakes: ["Keep your wrists over your elbows; don't bounce the bar."],
    sources: ['nasm-incline-barbell', 'rodriguez-ridao-incline-emg'],
  },
  'standing-dual-cable-reverse-fly': {
    revision: 1,
    scope: 'Cable reverse fly',
    setup: [
      'Face the pulleys at shoulder height, holding the opposite handle in each hand.',
    ],
    movement: [
      'Open the arms to the sides with a slight fixed elbow bend. Do not shrug; return slowly.',
    ],
    checks: ['Keep the return controlled.'],
    mistakes: ['Avoid using momentum.'],
    sources: ['pilot-fly-manual'],
  },
  'standing-cable-wood-chop-high-to-low': {
    revision: 1,
    scope: 'High-to-low cable wood chop',
    setup: [
      'Stand side-on to the high pulley and hold one handle with both hands.',
    ],
    movement: [
      'Pull diagonally from the near shoulder to the far hip as your trunk turns. Keep the elbows soft and return under control; repeat on the other side.',
    ],
    checks: ['Keep the return controlled.'],
    mistakes: ['Avoid using momentum.'],
    sources: ['pilot-chop-manual'],
  },
  'cable-rope-pull-through': {
    revision: 1,
    scope: 'Cable rope pull-through',
    setup: [
      'Face away from the low pulley and hold one rope end in each hand.',
    ],
    movement: [
      'Hinge at the hips with soft knees and a neutral back. Stand by extending the hips without leaning back, then return slowly.',
    ],
    checks: ['Keep the return controlled.'],
    mistakes: ['Avoid using momentum.'],
    sources: ['pilot-pull-manual'],
  },
  'upright-stationary-bike': {
    revision: 1,
    scope: 'Seated cycling on an upright stationary bike.',
    setup: ['Adjust and lock the saddle height before starting.'],
    movement: ['Stay seated as you pedal.'],
    checks: ['Keep a slight knee bend at the bottom of the pedal stroke.'],
    mistakes: [
      'If your hips rock from side to side, stop and check the saddle height.',
    ],
    sources: ['horizon-upright-bike-owner-guide'],
  },
  'elliptical-trainer': {
    revision: 1,
    scope: 'Elliptical Trainer',
    setup: [
      'Hold the fixed grips as you step onto the pedals one at a time. Rest both feet flat on their platforms.',
    ],
    movement: [
      'Pedal forward in smooth cycles. Stay upright and let your knees follow the direction of your toes. Once steady, hold the long moving handles and guide them smoothly in time with your stride.',
    ],
    checks: ['Slow to a complete stop before stepping off.'],
    mistakes: ['Do not lean your weight on the handles.'],
    sources: ['life-fitness-elliptical-safety'],
  },
  'treadmill-running': {
    revision: 1,
    scope: 'Treadmill Running',
    setup: [
      'Clip the safety tether to your clothing before starting. Begin with a walk and increase speed gradually.',
    ],
    movement: [
      'Run near the middle of the belt, facing forward. Keep your elbows soft and use a natural stride without holding the rails.',
    ],
    checks: [
      'Slow to a walk, then stop the belt completely before stepping off.',
    ],
    mistakes: ['Do not jump on or off a moving belt.'],
    sources: ['horizon-treadmill-owner-guide'],
  },
  'indoor-rowing': {
    revision: 1,
    scope: 'Indoor Rowing',
    setup: [
      'Secure your feet under the straps. At the catch, reach with straight arms and hinge slightly forward with shins near vertical.',
    ],
    movement: [
      'Drive with your legs first, then open your hips and pull the handle just below your ribs. Keep your wrists straight.',
    ],
    checks: [
      'Send the hands away, hinge forward, then bend the knees after the handle clears them.',
    ],
    mistakes: ['Return smoothly.'],
    sources: ['concept2-rowing-technique'],
  },
  'vertical-leg-press': {
    revision: 1,
    scope: 'Vertical Leg Press',
    setup: [
      'Set the safety stops as directed. Lie beneath the sled with your back and pelvis supported, and place both feet flat on the platform.',
    ],
    movement: [
      'Support the sled before releasing its catches. Bend your knees in line with your toes and lower only while your pelvis stays supported. Press up through both feet and lock the sled before removing them.',
    ],
    checks: ['Inhale as the sled comes down and exhale as you press it up.'],
    mistakes: [
      'Do not lift your pelvis, let your knees cave in, snap them straight, or remove your feet before the sled is locked.',
    ],
    sources: ['titan-vertical-leg-press-manual'],
  },
  'standing-leg-curl': {
    revision: 1,
    scope: 'Standing Leg Curl',
    setup: [
      'Align the working knee with the machine pivot. Set the roller behind the lower leg just above the ankle, support the thigh and hold the handles.',
    ],
    movement: [
      'Keep your pelvis still and bend the working knee to bring your heel toward your glutes. Return slowly without dropping the weight, then repeat on the other side.',
    ],
    checks: ['Exhale as you curl and inhale on the return.'],
    mistakes: [
      'Do not swing your leg, arch your lower back or let your hips turn to lift the weight.',
    ],
    sources: ['body-masters-standing-leg-curl-manual'],
  },
  'glute-ham-raise': {
    revision: 1,
    scope: 'Glute-ham raise on a GHD',
    setup: [
      'Brace your feet against the footplate and secure them between the rollers. Support your lower thighs on the pad near the knees.',
    ],
    movement: [
      'From nearly horizontal, press into the footplate and bend your knees to raise your torso. Keep your hips extended and lower slowly.',
    ],
    checks: ['Exhale as you rise; inhale as you lower.'],
    mistakes: [
      'Do not swing, bend at the hips to cheat, or arch your lower back.',
    ],
    sources: ['nsca-glute-ham-raise-technique'],
  },
  'seated-abdominal-crunch': {
    revision: 1,
    scope: 'Seated machine crunch',
    setup: [
      'Select a light load and adjust the seat. Brace your lower legs against the pad and grasp the overhead handles.',
    ],
    movement: [
      'Use your abs to curl your ribs toward your pelvis, keeping the pelvis on the seat. Return slowly without letting the weight stack slam.',
    ],
    checks: ['Exhale as you curl forward; inhale as you return.'],
    mistakes: [
      'Do not yank with the arms, pull on your neck, or lift your hips off the seat.',
    ],
    sources: ['life-fitness-insignia-seated-abdominal-technique'],
  },
  'rotary-torso': {
    revision: 1,
    scope: 'Seated torso rotation',
    setup: [
      'Sit upright with your feet on the supports and knees against the pads. Hold both handles.',
    ],
    movement: [
      'Turn your shoulders with the moving pads while keeping your pelvis still. Return slowly and train both sides.',
    ],
    checks: ['Exhale as you turn; inhale as you return.'],
    mistakes: ['Do not jerk, pull with your arms or force the range.'],
    sources: ['technogym-selection-rotary-torso', 'woodside-rotary-torso-demo'],
  },
  'selectorized-preacher-curl': {
    revision: 1,
    scope: 'Seated Machine Preacher Curl',
    setup: [
      'Adjust the seat so your upper arms rest on the pad and your elbows line up with the pivot. Grip the handle from underneath, with your feet flat.',
    ],
    movement: [
      'Curl the handle toward you, then lower it slowly to a comfortable extension.',
    ],
    checks: [
      'Keep your upper arms on the pad and your wrists in line with your forearms.',
    ],
    mistakes: [
      "Don't shrug, lift your elbows off the pad or let the stack slam.",
    ],
    sources: ['life-fitness-hs-bc-biceps-curl'],
  },
  'standing-ski-erg': {
    revision: 1,
    scope: 'Standing SkiErg',
    setup: [
      'Stand facing the machine with feet hip-width apart and knees soft. Hold both grips just above eye level.',
    ],
    movement: [
      'Hinge at the hips and pull both grips together down alongside your thighs. Stand tall as the grips rise.',
    ],
    checks: ['Keep the return smooth and both feet planted.'],
    mistakes: [
      'Do not turn the pull into a deep squat or let the cords snap back.',
    ],
    sources: [
      'concept2-skierg-double-pole-technique',
      'concept2-skierg-double-pole-demo',
    ],
  },
  'recumbent-bike': {
    revision: 1,
    scope: 'Recumbent Stationary Bike',
    setup: [
      'Lock the seat with a slight knee bend at the farthest pedal position. Support your back and fasten the pedal straps.',
    ],
    movement: ['Start with light resistance and pedal smoothly and evenly.'],
    checks: ['Keep your back against the pad and your pelvis still.'],
    mistakes: [
      'Do not lock your knees or adjust the seat while pedaling. Stop pedaling before getting off.',
    ],
    sources: [
      'life-fitness-atmos-recumbent-setup',
      'life-fitness-atmos-recumbent-demo',
    ],
  },
  'seated-triceps-press': {
    revision: 1,
    scope: 'Seated Machine Triceps Press',
    setup: [
      'Adjust the seat so you can reach both grips with bent elbows and your back supported. Plant your feet flat on the floor.',
    ],
    movement: [
      'Exhale and press both handles smoothly down by extending your elbows. Inhale as you let the handles rise back under control.',
    ],
    checks: ['Keep your wrists straight.'],
    mistakes: [
      'Do not shrug, lean forward, snap the elbows straight or let the stack drop.',
    ],
    sources: [
      'life-fitness-insignia-triceps-press',
      'life-fitness-triceps-press-demo',
    ],
  },
  'machine-seated-back-extension': {
    revision: 1,
    scope: 'Seated Back Extension',
    setup: [
      'Choose a light load, plant both feet on the footplate and rest your upper back against the roller.',
    ],
    movement: [
      'Press into the roller until your torso is upright. Keep your hips seated and return slowly.',
    ],
    checks: ['Exhale as you extend and inhale as you return.'],
    mistakes: ['Do not bounce, lift your hips or arch past neutral.'],
    sources: ['precor-resolute-back-extension', 'bft-back-extension-demo'],
  },
  'stair-climbing': {
    revision: 1,
    scope: 'Stair Climbing Machine',
    setup: [
      'Use the rails when getting on. Locate Stop and begin at a low step rate.',
    ],
    movement: [
      'Stay upright and put as much of each foot as possible on the next tread. Take one step at a time without leaning on the rails.',
    ],
    checks: [
      'Use Stop and wait for the steps to come to rest before stepping off.',
    ],
    mistakes: ['Hold the rails as you dismount.'],
    sources: ['stairmaster-owner-guide'],
  },
  'treadmill-walking': {
    revision: 1,
    scope: 'Walking on a motorized treadmill.',
    setup: ['Attach the safety clip to your clothing before starting.'],
    movement: ['Start at a low speed and increase it in small steps.'],
    checks: ['Keep your head and body facing forward.'],
    mistakes: ['Turning around on the moving belt: stop the belt first.'],
    sources: ['horizon-treadmill-owner-guide'],
  },
  'hanging-straight-leg-raise': {
    revision: 1,
    scope: 'Straight-leg raise while hanging from an overhead bar.',
    setup: [
      'Grip the bar overhand at shoulder width; hang with straight arms and legs.',
    ],
    movement: [
      'Raise straight legs together toward horizontal, pause, then lower slowly.',
    ],
    checks: ['Brace the trunk and keep the pelvis controlled.'],
    mistakes: [
      'Swinging: stop and reset.',
      'Bending knees: choose the knee-raise variant instead.',
    ],
    sources: ['puregym-hanging-leg-raise'],
  },
  'captains-chair-knee-raise': {
    revision: 1,
    scope:
      'Bent-knee raise with forearm and back support on a captain’s chair.',
    setup: [
      'Rest forearms on the pads, grip the handles and support your back against the pad; let legs hang clear of the floor.',
    ],
    movement: [
      'Lift bent knees toward your chest under control, then lower slowly to the starting position.',
    ],
    checks: [
      'Keep the upper body steady against the supports throughout the movement.',
    ],
    mistakes: [
      'Swinging: pause and regain control.',
      'Dropping legs: slow the lowering.',
    ],
    sources: ['ace-captains-chair'],
  },
  'barbell-bench-press': {
    revision: 1,
    scope: 'Flat bench; barbell.',
    setup: [
      'Set rack and safeties; use a spotter for demanding loads. Lie with feet supported and bar above your eyes.',
    ],
    movement: [
      'Use a closed grip slightly wider than shoulders. Lower toward mid-chest under control; press up.',
    ],
    checks: [
      'Keep wrists over forearms and shoulders and hips supported. Exhale on the press.',
    ],
    mistakes: [
      'Bouncing the bar: lower gently.',
      'Lifting hips: keep bench contact.',
      'Bent wrists: align the forearms.',
    ],
    sources: ['ace-5'],
  },
  'incline-dumbbell-press': {
    revision: 1,
    scope: 'Incline bench; two dumbbells.',
    setup: [
      'Set a stable incline and support both feet; bring dumbbells beside the upper chest.',
    ],
    movement: [
      'Press both weights upward together, then lower slowly to a comfortable depth.',
    ],
    checks: [
      'Keep wrists above elbows and head, shoulders and hips on the bench.',
    ],
    mistakes: [
      'Overarching: brace the trunk.',
      'Uneven lowering: move together.',
      'Forced depth: shorten the range.',
    ],
    sources: ['ace-25'],
  },
  'dumbbell-bench-press': {
    revision: 1,
    scope: 'Flat bench; two dumbbells.',
    setup: [
      'Lie with feet supported; hold dumbbells beside the chest with a secure closed grip.',
    ],
    movement: [
      'Press upward in unison; lower under control with forearms supporting the weights.',
    ],
    checks: [
      'Keep wrists aligned and shoulders supported. Breathe out while pressing.',
    ],
    mistakes: [
      'Clashing weights: stop them apart.',
      'Dropping weights: control the descent.',
      'Lifting hips: maintain contact.',
    ],
    sources: ['ace-19'],
  },
  'machine-chest-press': {
    revision: 2,
    scope: 'Seated machine press; handle geometry varies.',
    setup: [
      'Adjust seat so handles are around mid-chest. Keep back supported and feet stable.',
    ],
    movement: ['Press forward smoothly; return the handles under control.'],
    checks: [
      'Use a closed grip, aligned wrists and a controlled comfortable range.',
    ],
    mistakes: [
      'Seat too low: reset height.',
      'Shoulders leaving pad: reduce reach.',
      'Forceful elbow lockout: finish gently.',
    ],
    sources: ['ace-188'],
  },
  'flat-dumbbell-fly': {
    revision: 1,
    scope: 'Flat Dumbbell Fly',
    setup: [
      'Lie on a flat bench with feet planted and head, upper back and hips supported. Hold the dumbbells above your chest with palms facing and elbows slightly bent.',
    ],
    movement: [
      'Open your arms in a wide arc to chest level or just above it. Keep the elbow angle and wrists steady.',
    ],
    checks: ['Close the arc back above your chest.'],
    mistakes: [
      'Avoid dropping the weights below a comfortable stretch or turning the movement into a press.',
    ],
    sources: ['ace-lying-chest-fly'],
  },
  'cable-chest-fly': {
    revision: 1,
    scope: 'Standing cable fly; pulley angle depends on the selected setup.',
    setup: [
      'Stand between matched pulleys in a stable stance; hold both handles with softly bent elbows.',
    ],
    movement: [
      'Bring arms forward in an arc until hands approach each other; return slowly.',
    ],
    checks: [
      'Maintain the elbow bend and a steady torso; avoid forcing the arms behind you.',
    ],
    mistakes: [
      'Turning it into a press: hold elbow angle.',
      'Swinging: reduce load.',
      'Excessive crossover: finish without hand collision.',
    ],
    sources: ['ace-chest'],
    adaptation:
      'Cable-fly summary of the source crossover; crossing past the midline is not required.',
  },
  'pec-deck-fly': {
    revision: 1,
    scope: 'Seated pec deck; handle and forearm-pad versions differ.',
    setup: [
      'Adjust seat to align the machine arms comfortably with your chest/shoulders; support back and feet.',
    ],
    movement: [
      'Bring the pads or handles inward smoothly, then reverse under control.',
    ],
    checks: ['Follow the machine placard; avoid a forced shoulder stretch.'],
    mistakes: [
      'Leaving the backrest: keep support.',
      'Shrugging: lower load.',
      'Jerking the stack: slow the return.',
    ],
    sources: ['ace-chest'],
    adaptation:
      'Source shows a forearm-pad model; handle-based machines require their own setup.',
  },
  'incline-push-up': {
    revision: 1,
    scope: 'Incline Push-Up',
    setup: [
      'Place your palms on a stable bench about shoulder-width apart. Step back onto your toes and align head, hips and heels.',
    ],
    movement: [
      'Bend your elbows back and out slightly until your chest approaches the bench. Keep your body straight throughout.',
    ],
    checks: ['Push back to straight arms.'],
    mistakes: ['Keep your hands fixed and do not let your hips sag.'],
    sources: ['ace-incline-push-up'],
  },
  'push-up': {
    revision: 1,
    scope: 'Floor push-up.',
    setup: [
      'Place hands around shoulder width, extend legs and brace the body in a straight line.',
    ],
    movement: [
      'Lower chest toward the floor as one unit; press the floor away to rise.',
    ],
    checks: [
      'Keep head aligned, hips level and a comfortable elbow path. Breathe normally.',
    ],
    mistakes: [
      'Sagging hips: brace glutes and abdomen.',
      'Leading with chin: move chest first.',
      'Partial uncontrolled reps: reduce difficulty.',
    ],
    sources: ['ace-41'],
  },
  'barbell-bent-over-row': {
    revision: 1,
    scope: 'Two-arm barbell row; grip remains unspecified.',
    setup: [
      'Hold the bar with a secure comfortable grip; hinge at the hips with soft knees and a steady back.',
    ],
    movement: [
      'Pull toward the abdomen, guiding elbows backward; lower until arms extend.',
    ],
    checks: ['Keep the torso angle steady and the bar close.'],
    mistakes: [
      'Standing up each rep: reduce load.',
      'Rounding the back: reset the hinge.',
      'Jerking the bar: pull smoothly.',
    ],
    sources: ['ace-12'],
    adaptation:
      'The source shows an overhand-grip example; this generic catalog ID does not prescribe one grip.',
  },
  'cable-rope-face-pull': {
    revision: 1,
    scope: 'Standing face pull with a two-ended rope on a cable machine.',
    setup: [
      'Set the pulley at about eye level. Grip one end per hand and step back until the cable is taut, arms almost straight and knees soft.',
    ],
    movement: [
      'Pull the rope toward your face. Move your elbows out and back and separate the ends toward your temples. Return slowly.',
    ],
    checks: [
      'Keep your torso still, wrists neutral and shoulders away from your ears.',
    ],
    mistakes: [
      'If you shrug, lean back or pull toward your chest, reduce the weight.',
    ],
    sources: ['nasm-face-pull', 'nsca-face-pull'],
  },
  'seated-cable-row': {
    revision: 1,
    scope: 'Seated cable row; attachment remains unspecified.',
    setup: [
      'Support feet, soften knees and sit tall; grasp the selected handle without rounding the back.',
    ],
    movement: [
      'Pull toward the trunk with elbows moving backward, then extend arms slowly.',
    ],
    checks: [
      'Keep torso steady and wrists aligned; avoid exaggerating the lean.',
    ],
    mistakes: [
      'Rocking back: stay steady.',
      'Rounding at the start: sit tall.',
      'Crashing stack: control return.',
    ],
    sources: ['ace-48'],
    adaptation:
      'The source uses a narrow handle; this generic catalog ID does not prescribe one grip.',
  },
  'seated-cable-row-close-neutral-v-handle': {
    revision: 1,
    scope: 'Seated low cable row; V-handle; close neutral grip.',
    setup: [
      'Sit tall with feet firmly supported and knees slightly bent. Wrap each hand around its own parallel grip, palms facing each other, and extend arms without rounding the back.',
    ],
    movement: [
      'Pull the handle toward the abdomen with elbows moving back near your sides; slowly extend arms to return.',
    ],
    checks: [
      'Keep the torso steady and wrists aligned with forearms. Allow natural shoulder-blade movement without shrugging.',
    ],
    mistakes: [
      'Rocking backward to pull: reduce the load and keep the trunk steady.',
      'Bending the wrists: reset the neutral grip.',
      'Crashing the stack: control the return.',
    ],
    sources: ['ace-48', 'muscle-strength-seated-row'],
    adaptation:
      'The narrow-handle source example is used for this explicit neutral-grip configuration. Muscle roles are qualitative and do not measure activation or establish superiority over other grips.',
  },
  'one-arm-dumbbell-row': {
    revision: 1,
    scope: 'Bench-supported single-arm row.',
    setup: [
      'Support one hand and knee on a stable bench; brace your back and hold the dumbbell beneath the other shoulder.',
    ],
    movement: [
      'Draw the elbow toward the hip; lower the dumbbell without rotating the torso.',
    ],
    checks: [
      'Keep head aligned and support points steady. Repeat on the other side.',
    ],
    mistakes: [
      'Twisting to lift: lower load.',
      'Shrugging: guide the elbow.',
      'Dropping the shoulder: maintain control.',
    ],
    sources: ['ace-126'],
  },
  'chest-supported-dumbbell-row': {
    revision: 1,
    scope: 'Two-arm incline-bench row.',
    setup: [
      'Lie chest-down on a stable incline bench; support feet and let dumbbells hang.',
    ],
    movement: [
      'Pull elbows backward; lower weights while keeping the chest supported.',
    ],
    checks: ['Use a comfortable elbow path and keep head aligned.'],
    mistakes: [
      'Lifting chest: maintain pad contact.',
      'Shrugging: reduce load.',
      'Jerking: pull and return slowly.',
    ],
    sources: ['ace-shoulders'],
    adaptation:
      'Adapted from ACE incline-row guidance; elbow path is not fixed to its high-row example.',
  },
  'lat-pulldown': {
    revision: 1,
    scope: 'Generic pulldown; grip and attachment unspecified.',
    setup: ['Set thigh support and feet; use a comfortable secure grip.'],
    movement: [
      'Pull in front of the body; return slowly with natural shoulder-blade movement.',
    ],
    checks: ['Keep torso steady; choose comfortable range.'],
    mistakes: [
      'Behind-neck pulling: stay in front.',
      'Swinging: reduce load.',
      'Forced chest contact: stop comfortably.',
    ],
    sources: ['ace-158'],
  },
  'lat-pulldown-wide-pronated-bar': {
    revision: 1,
    scope: 'Wide bar; pronated grip.',
    setup: [
      'Secure thighs and feet; hold the bar overhand, wider than shoulders.',
    ],
    movement: [
      'Guide elbows down as the bar approaches the upper chest; extend arms slowly.',
    ],
    checks: ['Keep a modest stable lean; chest contact is optional.'],
    mistakes: [
      'Excessive width: choose a comfortable grip.',
      'Torso swing: reduce load.',
      'Behind-neck pull: stay in front.',
    ],
    sources: ['nsca-pulldown'],
    adaptation:
      "Wide-bar checklist summarized with CRESUM's approved comfortable-range boundary.",
  },
  'lat-pulldown-close-neutral-v-handle': {
    revision: 1,
    scope: 'Close neutral grip; V-handle.',
    setup: [
      'Secure thigh pad and feet; grip both sides of the V-handle, palms facing each other.',
    ],
    movement: ['Pull toward upper chest; return slowly.'],
    checks: [
      'Keep wrists aligned and torso steady; allow natural scapular movement.',
    ],
    mistakes: [
      'Swinging: reduce load.',
      'Forcing chest contact: stop comfortably.',
      'Overpulling elbows: shorten range.',
    ],
    sources: ['ace-158'],
    adaptation:
      'Shared pulldown mechanics adapted to the approved CRESUM V-handle variant.',
  },
  'lat-pulldown-close-neutral-ergonomic-handle': {
    revision: 1,
    scope:
      'Seated front pulldown; compact ergonomic handle; close neutral grip.',
    setup: [
      'Secure thighs and support feet. Face the high pulley; rest palms on the handle supports and wrap fingers around the rounded edges, palms facing each other.',
    ],
    movement: [
      'Draw elbows down toward your sides, bringing the handle toward the upper chest; return under control to comfortable overhead extension.',
    ],
    checks: [
      'Keep wrists aligned, pelvis stable and a modest constant lean. Allow natural shoulder-blade movement; chest contact is optional.',
    ],
    mistakes: [
      'Pulling with a body swing: lower the load.',
      'Reversing the hand contact or forcing bent wrists: reset the grip.',
      'Driving elbows far behind the trunk: stop the pull earlier.',
    ],
    sources: ['ace-158'],
    adaptation:
      'Shared pulldown mechanics adapted to the selected compact ergonomic attachment. Qualitative muscle roles do not measure activation or prove a benefit over other widths.',
  },
  'lat-pulldown-reverse-grip': {
    revision: 1,
    scope: 'Supinated grip; attachment and width unspecified.',
    setup: ['Secure thighs and feet; choose comfortable palm-up hand spacing.'],
    movement: ['Draw elbows down in front; return under control.'],
    checks: ['Keep wrists comfortable and torso steady.'],
    mistakes: [
      'Forced grip: adjust spacing.',
      'Swinging: reduce load.',
      'Behind-neck pull: stay in front.',
    ],
    sources: ['ace-158', 'grip-variants'],
    adaptation:
      'Grip variant supported by the ACSM author abstract; shared execution adapted from ACE, not a separately validated protocol.',
  },
  'chin-up': {
    revision: 1,
    scope: 'Chin-Up',
    setup: [
      'Grip a fixed bar from underneath about shoulder-width apart, palms facing you. Hang with feet clear and arms comfortably extended.',
    ],
    movement: [
      'Pull your elbows down close to your sides until your chin reaches the bar. Keep your neck neutral.',
    ],
    checks: ['Lower with control to straight arms.'],
    mistakes: ['Do not swing your legs or crane your neck.'],
    sources: ['ace-chin-ups'],
  },
  'pull-up': {
    revision: 1,
    scope: 'Bodyweight pull-up; overhand grip.',
    setup: [
      'Use a secure bar and closed grip; brace the trunk in a controlled hang.',
    ],
    movement: [
      'Guide elbows down to lift the body; lower smoothly to the start.',
    ],
    checks: [
      'Keep head aligned and avoid kicking; use a comfortable shoulder range.',
    ],
    mistakes: [
      'Swinging: reset the hang.',
      'Reaching with chin: lift the body.',
      'Dropping down: control descent.',
    ],
    sources: ['ace-191'],
  },
  'assisted-pull-up': {
    revision: 1,
    scope: 'Counterweighted pull-up; machine support differs.',
    setup: [
      'Select assistance and mount using the machine steps; grip handles and settle on its support.',
    ],
    movement: [
      'Pull upward, then lower smoothly. Return support to rest before dismounting.',
    ],
    checks: [
      'More selected counterweight means more assistance. Follow the machine placard.',
    ],
    mistakes: [
      'Jumping off support: use steps.',
      'Swinging: lower speed.',
      'Too little assistance: increase support.',
    ],
    sources: ['lf-assist'],
    adaptation:
      'Manufacturer example uses a knee pad; other support designs need their own mounting instructions.',
  },
  'machine-high-row': {
    revision: 1,
    scope: 'Seated high-row machine; handle path varies.',
    setup: [
      'Adjust seat and chest pad for comfortable reach; support feet and brace the trunk.',
    ],
    movement: ['Pull handles toward the upper trunk; return with control.'],
    checks: [
      'Keep chest supported and wrists aligned; follow the machine path.',
    ],
    mistakes: [
      'Lifting off pad: reduce load.',
      'Yanking handles: slow down.',
      'Forced elbow travel: stop comfortably.',
    ],
    sources: ['ace-169'],
    adaptation:
      "ACE's horizontal high-row setup informs this generic entry; angled-lever machines differ.",
  },
  'cable-straight-arm-pulldown': {
    revision: 1,
    scope: 'Standing shoulder-extension pulldown.',
    setup: [
      'Set a high pulley and secure the attachment; stand tall with soft knees and arms reaching forward/up.',
    ],
    movement: [
      'Sweep arms toward the thighs, then return without changing elbow bend substantially.',
    ],
    checks: ['Keep ribs stacked and torso steady; move through the shoulders.'],
    mistakes: [
      'Bending elbows into pushdown: keep arm length.',
      'Back arching: brace.',
      'Swinging: use a manageable load.',
    ],
    sources: ['ace-334'],
    adaptation:
      'Attachment remains unspecified; the source mentions both bar and rope.',
  },
  'barbell-deadlift': {
    revision: 1,
    scope: 'Conventional barbell deadlift.',
    setup: [
      'Place feet under the bar, hinge and bend knees to grip it; brace with the back steady.',
    ],
    movement: [
      'Push the floor away and stand with the bar close; hinge and bend knees to return.',
    ],
    checks: ['Keep arms long; finish upright rather than leaning back.'],
    mistakes: [
      'Jerking from floor: take up slack.',
      'Bar drifting away: keep close.',
      'Overextension: stand tall.',
    ],
    sources: ['ace-6'],
    adaptation:
      'A secure double-overhand grip is a conservative starting option; the source also depicts mixed grip.',
  },
  'dumbbell-shoulder-press': {
    revision: 1,
    scope: 'Dumbbell overhead press.',
    setup: [
      'Stand stably with soft knees or sit on a supported bench; bring dumbbells beside shoulders.',
    ],
    movement: ['Press overhead, then lower smoothly to the start.'],
    checks: [
      'Keep trunk braced and wrists aligned; let shoulders move naturally overhead.',
    ],
    mistakes: [
      'Low-back arch: keep ribs controlled.',
      'Leg drive: use the intended strict press.',
      'Uneven path: reduce load.',
    ],
    sources: ['ace-shoulders'],
    adaptation:
      'The cited example is standing; supported seating is a stability adaptation.',
  },
  'barbell-overhead-press': {
    revision: 1,
    scope: 'Standing strict barbell overhead press.',
    setup: [
      'Unrack at shoulder height with a secure grip and forearms supporting the bar; brace the trunk.',
    ],
    movement: [
      'Press overhead with clearance for the face; lower carefully to the shoulders.',
    ],
    checks: ['Maintain stable feet and ribs; no deliberate leg drive.'],
    mistakes: [
      'Excessive backbend: brace.',
      'Striking chin: control bar clearance.',
      'Bouncing from shoulders: pause and reset.',
    ],
    sources: ['ace-71', 'novus-band'],
  },
  'machine-shoulder-press': {
    revision: 1,
    scope: 'Supported overhead machine press; grip unspecified.',
    setup: [
      'Adjust seat so handles are around shoulder height; support feet and back.',
    ],
    movement: [
      "Press upward through the machine's comfortable path; lower smoothly.",
    ],
    checks: ['Keep wrists aligned and avoid excessive lumbar arch.'],
    mistakes: [
      'Wrong seat height: adjust.',
      'Leaving backrest: reduce load.',
      'Slamming the return: control it.',
    ],
    sources: ['ace-187'],
    adaptation:
      "ACE demonstrates close handles; CRESUM's generic ID does not require that grip.",
  },
  'machine-lateral-raise': {
    revision: 1,
    scope: 'Seated Machine Lateral Raise',
    setup: [
      'Set the seat so your shoulders line up with the machine pivots. Sit upright, plant your feet and rest your outer forearms against the pads near the elbows.',
    ],
    movement: [
      'Lift both elbows out to the sides until the upper arms approach shoulder height. Keep a soft, steady grip and avoid shrugging.',
    ],
    checks: ['Lower the pads slowly to your sides.'],
    mistakes: ['Do not lean back or bounce the weight stack.'],
    sources: ['hammer-select-lateral-raise'],
  },
  'dumbbell-lateral-raise': {
    revision: 1,
    scope: 'Standing dumbbell lateral raise.',
    setup: [
      'Stand stably with dumbbells beside thighs, elbows soft and wrists aligned.',
    ],
    movement: [
      'Raise upper arms sideways toward shoulder level; lower slowly.',
    ],
    checks: ['Keep the torso steady; avoid forcing a thumbs-down position.'],
    mistakes: [
      'Swinging: reduce load.',
      'Shrugging: keep neck relaxed.',
      'Excessive height: stop in comfortable range.',
    ],
    sources: ['ace-26'],
  },
  'cable-lateral-raise': {
    revision: 1,
    scope: 'Single-arm cable lateral raise.',
    setup: [
      'Stand side-on to a cable and hold the opposite handle; use a stable stance.',
    ],
    movement: [
      'Lift the arm sideways toward shoulder height, then lower smoothly; change sides.',
    ],
    checks: ['Keep torso steady and a small elbow bend.'],
    mistakes: [
      'Leaning to lift: lower load.',
      'Shrugging: guide the upper arm.',
      'Crossing cable unsafely: check clearance.',
    ],
    sources: ['ace-354'],
    adaptation:
      'Source uses waist-height pulley; lower-pulley arrangements need cable clearance and comfortable setup.',
  },
  'reverse-pec-deck': {
    revision: 1,
    scope: 'Chest-supported reverse-fly machine.',
    setup: [
      'Face the pad, adjust seat for comfortable handle height and support the chest.',
    ],
    movement: ['Spread arms along the machine path; return without bouncing.'],
    checks: ['Keep a soft elbow angle and avoid pushing the head forward.'],
    mistakes: [
      'Chest lifting: stay supported.',
      'Shrugging: reduce load.',
      'Overpulling: stop comfortably.',
    ],
    sources: ['ace-353'],
    adaptation:
      'CRESUM machine adaptation of ACE reverse-fly mechanics; exact machine placard governs setup.',
  },
  'resistance-band-pull-apart': {
    revision: 1,
    scope: 'Standing horizontal band pull-apart.',
    setup: [
      'Hold a sound band in front at chest height with arms long and light initial tension.',
    ],
    movement: ['Open arms sideways, then return slowly.'],
    checks: ['Keep chin neutral and trunk steady.'],
    mistakes: [
      'Jerking band: slow down.',
      'Shrugging: relax neck.',
      'Arching back: brace the trunk.',
    ],
    sources: ['novus-band'],
    adaptation:
      'Source is a physiotherapy exercise example, not an individualized rehabilitation prescription.',
  },
  'dumbbell-biceps-curl': {
    revision: 1,
    scope: 'Dumbbell elbow-flexion curl.',
    setup: [
      'Stand stably or sit supported; hold dumbbells with palms forward and arms by your sides.',
    ],
    movement: ['Bend elbows to raise weights; lower slowly.'],
    checks: ['Keep wrists aligned and trunk steady.'],
    mistakes: [
      'Swinging: lower load.',
      'Elbows travelling forward: keep them steady.',
      'Bent wrists: align forearms.',
    ],
    sources: ['ace-44'],
    adaptation:
      "ACE's seated example is adapted to the catalog's unspecified standing/seated configuration.",
  },
  'barbell-curl': {
    revision: 1,
    scope: 'Straight-bar standing curl.',
    setup: [
      'Stand with a secure palm-up grip around shoulder width; brace torso.',
    ],
    movement: ['Curl bar toward shoulders, then lower slowly.'],
    checks: ['Keep elbows near the body and wrists comfortable.'],
    mistakes: [
      'Leaning back: reduce load.',
      'Throwing elbows forward: keep steady.',
      'Dropping bar: control descent.',
    ],
    sources: ['ace-70'],
  },
  'ez-bar-preacher-curl': {
    revision: 1,
    scope: 'Seated EZ-Bar Preacher Curl',
    setup: [
      'Adjust the seat so both upper arms rest fully on the pad. Grip matching angled sections of the EZ bar from underneath, with wrists straight.',
    ],
    movement: [
      'Bend your elbows smoothly without lifting your upper arms or rocking your torso. Stop before your shoulders move forward.',
    ],
    checks: [
      'Lower the bar under control to near-straight elbows without forcing them.',
    ],
    mistakes: ['Keep your wrists steady and reset before another rep.'],
    sources: ['ace-preacher-curl'],
  },
  'ez-bar-curl': {
    revision: 1,
    scope: 'Standing angled EZ-bar curl.',
    setup: [
      'Use the angled sections for a comfortable semi-supinated grip; stand with knees soft.',
    ],
    movement: ['Curl through the elbows; lower with control.'],
    checks: ['Keep upper arms steady and wrists aligned.'],
    mistakes: [
      'Swinging: reduce load.',
      'Forced wrist angle: choose comfortable sections.',
      'Short uncontrolled return: slow down.',
    ],
    sources: ['nasm-curl'],
    adaptation:
      'Adaptation of barbell-curl mechanics to an EZ bar; no universal exact hand spacing prescribed.',
  },
  'hammer-curl': {
    revision: 1,
    scope: 'Neutral-grip dumbbell curl.',
    setup: [
      'Stand stably with palms facing inward and elbows beside the trunk.',
    ],
    movement: [
      'Curl one or both dumbbells; lower while retaining the neutral grip.',
    ],
    checks: ['Keep wrists aligned and shoulders quiet.'],
    mistakes: [
      'Turning palms up: keep neutral grip.',
      'Torso swing: lower load.',
      'Shrugging: relax the shoulders.',
    ],
    sources: ['ace-10'],
  },
  'cable-biceps-curl': {
    revision: 1,
    scope: 'Standing low-cable curl; attachment unspecified.',
    setup: [
      'Set a low pulley, secure the attachment and stand in a stable position.',
    ],
    movement: ['Curl with elbows beside the torso; return slowly.'],
    checks: ['Keep wrists comfortable and resist the cable without leaning.'],
    mistakes: [
      'Hip thrust: reduce load.',
      'Elbows swinging: keep steady.',
      'Stack collision: slow the return.',
    ],
    sources: ['ace-322'],
    adaptation:
      "ACE's resistance-band curl is adapted to a low cable, preserving elbow-flexion mechanics.",
  },
  'cable-triceps-pushdown': {
    revision: 1,
    scope: 'High-cable elbow extension; attachment unspecified.',
    setup: [
      'Stand tall by a high pulley; hold attachment and bring elbows beside the ribs.',
    ],
    movement: [
      'Extend elbows downward; return without moving upper arms substantially.',
    ],
    checks: ['Use a secure grip, soft knees and stable trunk.'],
    mistakes: [
      'Shoulder swing: keep upper arms still.',
      'Back arching: brace.',
      'Stack crashing: return slowly.',
    ],
    sources: ['ace-3'],
    adaptation:
      'Source depicts rope; the generic catalog ID does not mandate that attachment.',
  },
  'overhead-cable-triceps-extension': {
    revision: 1,
    scope: 'Overhead cable elbow extension; pulley setup varies.',
    setup: [
      'Choose a stable stance facing away from the pulley; hold the attachment overhead with cable clear of the head.',
    ],
    movement: [
      'Bend elbows comfortably, then extend without moving the upper arms excessively.',
    ],
    checks: ['Keep ribs controlled and head clear of the attachment.'],
    mistakes: [
      'Arching back: reduce load.',
      'Elbows flaring abruptly: keep comfortable alignment.',
      'Cable hitting head: reset setup.',
    ],
    sources: ['ace-74'],
    adaptation:
      'Overhead dumbbell mechanics adapted to cable resistance; pulley height follows the actual station.',
  },
  'dumbbell-overhead-triceps-extension': {
    revision: 1,
    scope: 'Two-hand overhead dumbbell extension.',
    setup: [
      'Stand stably, brace and support one dumbbell securely with both hands overhead.',
    ],
    movement: ['Bend elbows to lower behind the head; extend smoothly.'],
    checks: ['Keep upper arms relatively steady and clear of the head.'],
    mistakes: [
      'Excessive backbend: brace.',
      'Moving shoulders to lift: reduce load.',
      'Hitting head: shorten range.',
    ],
    sources: ['ace-74'],
  },
  'close-grip-bench-press': {
    revision: 1,
    scope: 'Shoulder-width barbell bench press.',
    setup: [
      'Lie on a supported bench with feet planted; use a closed grip about shoulder width and safeties/spotter.',
    ],
    movement: ['Lower toward chest with elbows near ribs; press upward.'],
    checks: ['Keep wrists above forearms and hips supported.'],
    mistakes: [
      'Hands too narrow: use comfortable spacing.',
      'Bouncing: control the bar.',
      'Lifting hips: maintain contact.',
    ],
    sources: ['ace-311'],
  },
  'parallel-bar-dip': {
    revision: 1,
    scope: 'Parallel Bar Dip',
    setup: [
      'Take a full grip on both bars. Support yourself with your arms straight, shoulders away from your ears and feet clear of the floor.',
    ],
    movement: [
      'Lean slightly forward and bend your elbows. Lower under control only as far as you can keep your shoulders stable, around 90° at the elbows if comfortable.',
    ],
    checks: ['Press back to straight arms.'],
    mistakes: [
      'Keep your legs still and avoid dropping into the bottom position.',
    ],
    sources: ['ace-parallel-dip'],
  },
  'assisted-dip-machine': {
    revision: 1,
    scope: 'Counterweighted dip machine.',
    setup: [
      'Select assistance; use steps to grip handles and settle on the support.',
    ],
    movement: [
      'Lower through a comfortable range; press until elbows are nearly straight. Return support to rest before dismounting.',
    ],
    checks: [
      'Stay upright and controlled; more counterweight gives more assistance.',
    ],
    mistakes: [
      'Excessive depth: shorten range.',
      'Shrugging or bouncing: reduce difficulty.',
      'Jumping off pad: use steps.',
    ],
    sources: ['lf-assist'],
    adaptation:
      'Manufacturer knee-pad example; other support designs require their own placard.',
  },
  'barbell-back-squat': {
    revision: 1,
    scope: 'Barbell squat; bar position remains individually comfortable.',
    setup: [
      'Set rack/safeties; rest bar on the upper-back shelf, not the neck. Unrack into a stable stance.',
    ],
    movement: [
      'Bend hips and knees to a controlled depth; stand by pressing through supported feet.',
    ],
    checks: ['Keep knees tracking with feet and trunk braced.'],
    mistakes: [
      'Heels lifting: adjust stance/depth.',
      'Knees collapsing: reduce load.',
      'Back rounding: limit depth.',
    ],
    sources: ['ace-11'],
    adaptation:
      'Comfortable controlled depth replaces a universal below-parallel requirement.',
  },
  'barbell-front-squat': {
    revision: 1,
    scope: 'Front-rack barbell squat.',
    setup: [
      'Set safeties and rest bar on front shoulders with elbows lifted; stand in a stable stance.',
    ],
    movement: [
      'Bend hips and knees while keeping the torso upright; stand smoothly.',
    ],
    checks: ['Maintain the rack position and supported feet.'],
    mistakes: [
      'Elbows dropping: reset rack.',
      'Bar held only in wrists: support on shoulders.',
      'Forced depth: shorten range.',
    ],
    sources: ['nsca-front'],
  },
  'machine-hack-squat': {
    revision: 1,
    scope: 'Bilateral 45° sled hack squat with a fixed, inclined footplate.',
    setup: [
      'Set the safety stops as shown on the machine. Place both feet flat on the platform, with your back against the pad and shoulders under the pads.',
    ],
    movement: [
      'Support the load, release the catches, and lower the sled under control. Push through your whole feet to rise without locking your knees. Re-engage the catches at the end of the set.',
    ],
    checks: [
      'Keep both heels on the plate and let your knees track in the direction of your toes.',
    ],
    mistakes: [
      'If your pelvis lifts away from the back pad, shorten the descent.',
    ],
    sources: ['lf-plate-loaded-hack-squat'],
  },
  'leg-press': {
    revision: 1,
    scope: 'Leg press; seated or inclined machine geometry differs.',
    setup: [
      'Adjust the machine with back/pelvis supported and feet planted on the plate; set safety stops where available.',
    ],
    movement: [
      'Extend legs without forceful lockout; bend hips/knees to return under control.',
    ],
    checks: [
      'Keep heels and pelvis supported; avoid thighs compressing the trunk.',
    ],
    mistakes: [
      'Pelvis lifting: shorten depth.',
      'Knee lockout: finish softly.',
      'Bouncing: control return.',
    ],
    sources: ['ace-154'],
    adaptation:
      'Source is a seated model; inclined sled mounting/safeties follow its placard.',
  },
  'smith-machine-squat': {
    revision: 1,
    scope: 'Guided-bar squat; rail angle and setup vary.',
    setup: [
      'Set safety stops; place bar on the upper-back shelf and find a stable stance suited to the rail path.',
    ],
    movement: [
      'Unlock deliberately; squat within a controlled range, then stand and rerack securely.',
    ],
    checks: [
      'Keep supported feet and braced trunk; do not force an uncomfortable fixed path.',
    ],
    mistakes: [
      'Missing safeties: set them.',
      'Forced stance: adjust setup.',
      'Unsecured rerack: verify hooks.',
    ],
    sources: ['ace-11', 'lf-smith'],
    adaptation:
      "Free-squat mechanics adapted to a guided bar; follow the particular manufacturer's instructions.",
  },
  'goblet-squat': {
    revision: 1,
    scope: 'Front-held dumbbell squat.',
    setup: ['Hold one dumbbell securely at the chest; set a stable stance.'],
    movement: ['Bend hips and knees; stand with the trunk controlled.'],
    checks: [
      'Keep elbows close, feet supported and knees tracking comfortably.',
    ],
    mistakes: [
      'Weight drifting away: keep close.',
      'Heels lifting: adjust depth.',
      'Rounding: reduce range.',
    ],
    sources: ['ace-362'],
    adaptation:
      "Controlled comfortable depth takes priority over the source's below-knee example.",
  },
  'kettlebell-goblet-squat': {
    revision: 1,
    scope: 'One kettlebell held at chest height with both hands.',
    setup: [
      'Hold the kettlebell at your chest; stand about shoulder-width with toes slightly outward.',
    ],
    movement: [
      'Bend hips and knees, lowering under control; press through your feet to stand.',
    ],
    checks: ['Keep your chest lifted, back controlled and elbows forward.'],
    mistakes: [
      'Weight drifting away: keep it close.',
      'Heels lifting: reduce depth.',
      'Trunk collapsing: use a lighter weight.',
    ],
    sources: ['ace-kettlebells'],
    adaptation:
      'ACE kettlebell instructions condensed; use a comfortable controlled depth and keep the whole foot supported.',
  },
  'bodyweight-inverted-row': {
    scope: 'Bodyweight Inverted Row',
    setup: [
      'Lock a low bar at the same height on both sides. Take an overhand grip just wider than your shoulders and plant your heels.',
    ],
    movement: [
      'Pull your chest toward the bar with your elbows moving back. Lower smoothly until your arms are straight.',
    ],
    checks: ['Keep your head, torso and legs aligned and your heels still.'],
    mistakes: ['Do not swing, drop your hips or reach with your chin.'],
    revision: 1,
    sources: ['nsca-smith-inverted-row'],
  },
  'chest-supported-t-bar-row': {
    scope: 'Chest-Supported T-Bar Row',
    setup: [
      'Stand on both footplates, rest your chest against the pad and grasp both handles.',
    ],
    movement: [
      'Pull the handles toward your torso, driving your elbows back. Lower the lever until your arms straighten.',
    ],
    checks: ['Keep both feet planted and your chest on the pad throughout.'],
    mistakes: ['Do not jerk the lever or shrug your shoulders.'],
    revision: 1,
    sources: ['atlantis-incline-t-bar-row'],
  },
  'bodyweight-floor-crunch': {
    scope: 'Bodyweight Floor Crunch',
    setup: [
      'Lie on your back with knees bent and feet flat. Rest your fingertips behind your head and keep your elbows open.',
    ],
    movement: [
      'Breathe out as you curl your ribs toward your pelvis and lift your shoulder blades. Breathe in as you lower slowly.',
    ],
    checks: [
      'Keep your lower back, pelvis and feet on the floor, with your neck relaxed.',
    ],
    mistakes: ['Do not pull on your head or rise into a full sit-up.'],
    revision: 1,
    sources: ['ace-floor-crunch'],
  },
  'bent-over-resistance-band-row': {
    scope: 'Bent-Over Resistance Band Row',
    setup: [
      'Stand on a long loop band with both feet. Soften your knees, hinge at your hips and let your arms hang with light tension.',
    ],
    movement: [
      'Drive your elbows back to bring your hands to your waist. Slowly straighten your arms again.',
    ],
    checks: [
      'Check the band for tears, pin it under the middle of both soles and keep your torso still.',
    ],
    mistakes: [
      'Do not yank the band, shrug your shoulders or stand up as you pull.',
    ],
    revision: 1,
    sources: ['st-georges-band-row'],
  },
  'bodyweight-standing-calf-raise': {
    scope: 'Bodyweight Standing Calf Raise',
    setup: [
      'Stand tall with the balls of both feet on the nonslip edge of a low, stable step. Keep your heels free and your knees almost straight.',
    ],
    movement: [
      'Raise both heels smoothly, then lower slowly within a comfortable range.',
    ],
    checks: [
      'Keep pressure even across both forefeet. Lightly hold a stable support if needed for balance.',
    ],
    mistakes: [
      'Do not bounce, roll onto the outer edges of your feet, or push off with your knees.',
    ],
    revision: 1,
    sources: ['crisis-step-calf-raise'],
  },
  'dumbbell-standing-calf-raise': {
    scope: 'Standing Dumbbell Calf Raise',
    setup: [
      'Stand tall with the balls of both feet on the nonslip edge of a low, stable step. Keep your heels free and your knees almost straight. Hold a dumbbell at each side with your arms hanging straight.',
    ],
    movement: [
      'Raise both heels smoothly, then lower slowly within a comfortable range.',
    ],
    checks: [
      'Keep your arms still and distribute pressure evenly across both forefeet.',
    ],
    mistakes: [
      'Do not bounce, roll onto the outer edges of your feet, or push off with your knees.',
    ],
    revision: 1,
    sources: ['crisis-step-calf-raise'],
  },
  'bodyweight-floor-reverse-crunch': {
    scope: 'Floor Reverse Crunch',
    setup: [
      'Lie on your back with palms down at your sides, shoulders resting on the floor, knees bent and feet lifted.',
    ],
    movement: [
      'Exhale and curl your pelvis toward your ribs until your tailbone lifts slightly. Lower the pelvis slowly to the starting position.',
    ],
    checks: [
      'Keep your head and shoulder blades down and your knees bent throughout.',
    ],
    mistakes: [
      'Do not swing your legs or straighten your knees to gain height.',
    ],
    revision: 1,
    sources: ['ace-floor-reverse-crunch'],
  },
  'lying-dumbbell-triceps-extension': {
    scope: 'Lying Dumbbell Triceps Extension',
    setup: [
      'Lie on a flat bench with feet planted and one dumbbell in each hand. Start with arms almost straight above your shoulders and palms facing each other.',
    ],
    movement: [
      'Bend your elbows to lower the dumbbells beside your head, then straighten your elbows to return.',
    ],
    checks: [
      'Keep your head on the bench, wrists straight and upper arms steady.',
    ],
    mistakes: [
      'Avoid flaring the elbows or moving the shoulders to press the weights.',
    ],
    revision: 1,
    sources: ['fitour-lying-dumbbell-triceps'],
  },
  'barbell-sumo-deadlift': {
    scope: 'Barbell Sumo Deadlift',
    setup: [
      'Stand wider than shoulder width with toes turned out and the bar over midfoot. Bend at the hips and knees, grip inside your legs with straight arms and brace your trunk.',
    ],
    movement: [
      'Push through your whole foot and extend your knees and hips together while keeping the bar close. Stand tall, then send your hips back and bend your knees to lower the plates under control.',
    ],
    checks: [
      'Keep your knees tracking with your toes and your back and neck neutral. Reset on the floor before the next rep.',
    ],
    mistakes: [
      'Do not yank the bar, let your hips shoot up ahead of your shoulders, or lean back at the top.',
    ],
    revision: 1,
    sources: ['fletcher-sumo-deadlift'],
  },
  'seated-dumbbell-arnold-press': {
    scope: 'Seated Dumbbell Arnold Press',
    setup: [
      'Sit against the backrest with feet flat. Hold one dumbbell in each hand in front of your shoulders, palms facing you.',
    ],
    movement: [
      'Press overhead while opening your elbows and rotating your palms forward. Reverse the motion on the way down.',
    ],
    checks: ['Keep your back supported and wrists in line with your forearms.'],
    mistakes: ['Do not arch your lower back or bang the dumbbells together.'],
    revision: 1,
    sources: ['puregym-arnold-press'],
  },
  'bodyweight-reverse-lunge': {
    revision: 1,
    scope: 'Bodyweight Reverse Lunge',
    setup: [
      'Stand with your feet hip-width apart and your arms at your sides.',
    ],
    movement: [
      'Step back onto the ball of one foot and bend both knees. Press through the front foot to stand and return to the start. Repeat on both sides.',
    ],
    checks: [
      'Keep the front foot flat and the front knee tracking in the direction of your toes. Lower the rear knee without striking the floor.',
    ],
    mistakes: [
      'Avoid placing both feet on a single line.',
      'Lower smoothly instead of dropping into the lunge.',
      'If the front knee falls inward, shorten the range.',
    ],
    sources: ['tcr-bodyweight-reverse-lunge'],
  },
  'dumbbell-reverse-lunge': {
    revision: 1,
    scope: 'Dumbbells at sides; backward step.',
    setup: ['Stand stably holding dumbbells beside thighs.'],
    movement: [
      'Step back, lower under control, then return; repeat both sides.',
    ],
    checks: ['Keep feet separated for balance and trunk steady.'],
    mistakes: [
      'Narrow tightrope stance: widen spacing.',
      'Dropping down: control the step.',
      'Knee collapse: reduce range.',
    ],
    sources: ['hss-posterior'],
  },
  'bulgarian-split-squat': {
    revision: 1,
    scope: 'Rear-foot-elevated dumbbell split squat.',
    setup: [
      'Choose a stable bench/platform and balanced split stance; hold dumbbells securely.',
    ],
    movement: [
      'Lower hips by bending the legs; rise smoothly. Repeat on both sides.',
    ],
    checks: ['Keep lead foot supported and trunk steady.'],
    mistakes: [
      'Bench too high: use comfortable support.',
      'Bouncing rear leg: slow down.',
      'Knee collapse: adjust stance/load.',
    ],
    sources: ['ace-366'],
    adaptation:
      'ACE shows a front-held dumbbell; the catalog permits side-held dumbbells without changing the exercise identity.',
  },
  'leg-extension': {
    revision: 1,
    scope: 'Seated knee-extension machine.',
    setup: [
      'Align knees with machine pivot, support back and set shin pad above the ankles.',
    ],
    movement: ['Extend knees smoothly toward straight; lower under control.'],
    checks: [
      'Stay supported and use comfortable range without forceful lockout.',
    ],
    mistakes: [
      'Pivot mismatch: reset seat.',
      'Kicking pad: reduce load.',
      'Partial jerky return: move smoothly.',
    ],
    sources: ['mayo-leg-extension'],
  },
  'lying-leg-curl': {
    revision: 1,
    scope: 'Prone knee-flexion machine.',
    setup: [
      'Align knees with pivot; set lower-leg pad clear of heels and hold support handles.',
    ],
    movement: ['Bend knees to raise pad; lower slowly.'],
    checks: ['Keep pelvis supported and avoid lumbar movement.'],
    mistakes: [
      'Hips lifting: reduce load.',
      'Back arching: brace.',
      'Pad on heel: adjust position.',
    ],
    sources: ['ace-153'],
  },
  'seated-leg-curl': {
    revision: 1,
    scope: 'Seated knee-flexion machine.',
    setup: [
      'Support back, align knees with pivot and secure thigh support; place lower legs on the roller.',
    ],
    movement: [
      'Curl heels down/back, then extend knees slowly toward the start.',
    ],
    checks: ['Keep trunk and thighs supported; move smoothly.'],
    mistakes: [
      'Jerking: reduce load.',
      'Rising out of seat: secure support.',
      'Forceful straightening: finish gently.',
    ],
    sources: ['mayo-leg-curl'],
  },
  'barbell-romanian-deadlift': {
    revision: 1,
    scope: 'Top-down barbell hip hinge.',
    setup: ['Stand with bar near thighs, knees softly bent and trunk braced.'],
    movement: [
      'Push hips back as bar descends close to legs; stand by extending hips.',
    ],
    checks: [
      'Stop where the hinge remains controlled; floor contact is unnecessary.',
    ],
    mistakes: [
      'Squatting instead: move hips back.',
      'Bar drifting: keep close.',
      'Rounding for depth: stop sooner.',
    ],
    sources: ['ace-317'],
  },
  'dumbbell-romanian-deadlift': {
    revision: 1,
    scope: 'Top-down dumbbell hip hinge.',
    setup: [
      'Stand holding dumbbells in front of thighs; soften knees and brace.',
    ],
    movement: ['Hinge hips back, keeping weights close; stand smoothly.'],
    checks: ['Let hamstring tolerance set depth; keep spine steady.'],
    mistakes: [
      'Reaching floor: stop at controlled depth.',
      'Back rounding: reset hinge.',
      'Weights drifting: keep close.',
    ],
    sources: ['hss-posterior'],
  },
  'seated-plate-loaded-pullover': {
    revision: 1,
    scope: 'Seated Plate-Loaded Pullover',
    setup: [
      'Sit against the backrest with both feet flat. Grip the curved handle overhead with elbows slightly bent.',
    ],
    movement: [
      'Pull the handle forward and down in an arc toward your lower chest. Return slowly.',
    ],
    checks: [
      'Keep your back against the pad and your elbows softly bent throughout.',
    ],
    mistakes: ['Do not arch your lower back or force a deeper stretch.'],
    sources: ['panatta-freeweight-pullover'],
  },
  'lever-belt-squat': {
    revision: 1,
    scope: 'Lever Belt Squat',
    setup: [
      'Secure the belt around your hips and attach it to the lever. Stand on the platform and release the catch as indicated on the machine.',
    ],
    movement: [
      'Bend your hips and knees to squat, then push through both feet to stand. Lower with control.',
    ],
    checks: ['Keep your heels down and knees in line with your toes.'],
    mistakes: [
      'Do not pull yourself up by the rails. Re-engage the catch before unhooking the belt.',
    ],
    sources: ['hammer-strength-plate-loaded-belt-squat'],
  },
  'pendulum-squat-machine': {
    revision: 1,
    scope: 'Pendulum Squat Machine',
    setup: [
      'Plant both feet on the platform and set your back and shoulders firmly against the pads. Release the catch as indicated on the machine.',
    ],
    movement: [
      'Bend your hips and knees to descend along the arc. Push through both feet to rise with control.',
    ],
    checks: ['Keep your heels down and knees in line with your toes.'],
    mistakes: [
      'Do not bounce out of the bottom. Secure the catch before stepping out.',
    ],
    sources: ['panatta-freeweight-pendulum-squat'],
  },
  'roller-reverse-hyperextension': {
    revision: 1,
    scope: 'Reverse Hyperextension on a Roller Machine',
    setup: [
      'Lie face down with your hips at the edge of the pad. Hold the fixed handles and place the backs of your lower legs against the roller.',
    ],
    movement: [
      'Lift both legs from your hips until they are roughly in line with your torso, then lower slowly.',
    ],
    checks: [
      'Keep your torso on the pad and control the lever in both directions.',
    ],
    mistakes: ['Do not swing or arch your lower back to lift higher.'],
    sources: ['rogue-hyper-roller-attachment'],
  },
  'plate-loaded-decline-chest-press': {
    revision: 1,
    scope: 'Plate-Loaded Decline Chest Press',
    setup: [
      'Set the seat so the handles start just below mid-chest. Sit against the pad, plant both feet and grip both handles.',
    ],
    movement: [
      'Press both handles forward along the levers’ path. Return slowly without letting the plates slam.',
    ],
    checks: [
      'Keep your wrists in line with your forearms and your shoulders against the pad.',
    ],
    mistakes: [
      'Avoid shrugging your shoulders or lifting your hips off the seat.',
    ],
    sources: ['hammer-strength-il-decline-chest-press'],
  },
  'donkey-calf-raise-machine': {
    revision: 1,
    scope: 'Donkey Calf Raise Machine',
    setup: [
      'Place the balls of your feet on the step with your heels free. Set the pad against the back of your hips and rest your forearms on the supports.',
    ],
    movement: [
      'Rise onto the balls of your feet, then lower your heels slowly as far as you can comfortably control.',
    ],
    checks: [
      'Keep your knees softly bent and your torso steady. Press evenly through both forefeet.',
    ],
    mistakes: [
      'Do not bounce at the bottom, rock your hips, or let your ankles roll outward.',
    ],
    sources: ['arsenal-m1-donkey-calf-raise'],
  },
  'leg-press-calf-raise': {
    revision: 1,
    scope: 'Leg Press Calf Raise',
    setup: [
      'Sit against the backrest. Place the balls of your feet on the lower edge of the plate, with your heels free.',
    ],
    movement: [
      'Push through your forefeet to raise your heels. Lower them slowly.',
    ],
    checks: [
      'Keep a slight, constant bend in both knees and your back supported.',
    ],
    mistakes: ['Do not bounce or press by straightening your knees.'],
    sources: ['nasm-leg-press-calf-raise'],
  },
  'kneeling-glute-kickback-machine': {
    revision: 1,
    scope: 'Kneeling Glute Kickback Machine',
    setup: [
      'Place one knee and shin on the pad, the opposite sole on the moving platform, and your forearms on the supports.',
    ],
    movement: [
      'Drive the platform back with the working heel by extending your hip. Keep that knee bent, then return slowly.',
    ],
    checks: [
      'Keep your pelvis square and the supporting knee on the pad. Log reps for the leg that moves the platform.',
    ],
    mistakes: [
      'Do not straighten the working knee to push the platform, twist your pelvis, or arch your lower back.',
    ],
    sources: ['precor-pendulum-glute-kickback'],
  },
  'single-leg-seated-leg-curl': {
    revision: 1,
    scope: 'Single-Leg Seated Leg Curl',
    setup: [
      'Sit with your back supported. Align the working knee with the machine pivot, secure the thigh pad, and rest the back of your lower leg on the roller just above the heel.',
    ],
    movement: [
      'Bend the working knee to pull the roller down and back, then return slowly. Keep the other leg still and clear of the roller.',
    ],
    checks: [
      'Keep your thigh under the pad and your hips and back against the seat. Log reps for the leg that moves the roller.',
    ],
    mistakes: [
      'Do not lift your hips, swing the roller, or snap your knee straight.',
    ],
    sources: ['mayo-leg-curl'],
  },
  'single-arm-plate-loaded-shoulder-press': {
    revision: 1,
    scope: 'Single-Arm Plate-Loaded Shoulder Press',
    setup: [
      'Adjust the seat so the handle is near shoulder height. Keep both feet planted, your back supported, and your free hand on your thigh.',
    ],
    movement: [
      'Press the working handle up along the lever path without twisting, then lower it slowly to shoulder height.',
    ],
    checks: [
      'Keep your wrist over your forearm and your torso steady. Log reps for the arm moving the lever.',
    ],
    mistakes: [
      'Do not push with your free hand, arch your lower back, or let the lever drop.',
    ],
    sources: ['hammer-strength-il-shoulder-press'],
  },
  'plate-loaded-kneeling-leg-curl': {
    revision: 1,
    scope: 'Plate-Loaded Kneeling Leg Curl',
    setup: [
      'Put one knee and shin on the support pad. Align the working knee with the machine pivot and place the back of the lower leg on the roller just above the heel.',
    ],
    movement: [
      'Bend the working knee and bring the heel toward the back of the thigh. Lower the roller back slowly.',
    ],
    checks: [
      'Keep your pelvis steady and your supporting knee on the pad. Log reps for the leg moving the roller.',
    ],
    mistakes: [
      'Do not swing the lever, lift your hips or force the knee straight on the return.',
    ],
    sources: ['hammer-strength-il-kneeling-leg-curl'],
  },
  'kneeling-ab-wheel-rollout': {
    revision: 1,
    scope: 'Kneeling Ab Wheel Rollout',
    setup: ['Kneel and hold the wheel beneath your shoulders.'],
    movement: [
      'Brace and roll forward as far as you can without arching your lower back, then roll back under control.',
    ],
    checks: ['Keep the wheel tracking straight and your knees on the floor.'],
    mistakes: ['If your lower back arches, shorten the rollout.'],
    sources: ['nsca-kneeling-ab-wheel-rollout', 'escamilla-power-wheel-emg'],
  },
  'plate-loaded-incline-chest-press': {
    revision: 1,
    scope: 'Plate-Loaded Incline Chest Press',
    setup: ['Set the seat so the handles start by your upper chest.'],
    movement: [
      'With feet planted and back supported, press both handles up and forward, then lower slowly.',
    ],
    checks: ['Keep wrists in line with forearms and elbows slightly inward.'],
    mistakes: ['Do not lift your hips or let the levers drop.'],
    sources: ['hammer-strength-il-incline-press'],
  },
  'plate-loaded-v-squat': {
    revision: 1,
    scope: 'Plate-Loaded V-Squat',
    setup: [
      'Set both feet firmly on the fixed platform and place your shoulders under the pads.',
    ],
    movement: [
      'Unlock the lever, bend your hips and knees to descend, then push through both feet to rise.',
    ],
    checks: ['Keep your feet flat and let your knees follow your toes.'],
    mistakes: [
      'Do not bounce at the bottom. Re-engage the catches before stepping out.',
    ],
    sources: ['hammer-strength-v-squat'],
  },
  'sissy-squat-machine': {
    revision: 1,
    scope: 'Sissy Squat Machine',
    setup: [
      'Set your calves against the rear pad and secure your feet under the front roller.',
    ],
    movement: [
      'Cross your arms, bend your knees to lower under control, then stand back up.',
    ],
    checks: [
      'Keep both feet supported and your lower legs in contact with the pad.',
    ],
    mistakes: [
      'Avoid bouncing at the bottom or letting your knees collapse inward.',
    ],
    sources: ['legend-fitness-sissy-squat'],
  },
  'single-arm-landmine-press': {
    revision: 1,
    scope: 'Single-Arm Landmine Press',
    setup: [
      'Stand with one foot slightly ahead and hold the bar end by one shoulder.',
    ],
    movement: [
      'Press the bar diagonally up and forward with one hand, then lower under control.',
    ],
    checks: [
      'Keep both feet planted, your torso steady, and your free arm by your side.',
    ],
    mistakes: ['Do not twist or push off with your legs. Train both sides.'],
    sources: ['nsca-split-stance-landmine-press'],
  },
  'single-leg-dumbbell-rdl': {
    revision: 1,
    scope: 'Single-Leg Dumbbell Romanian Deadlift',
    setup: [
      'Hold one dumbbell in each hand. Stand on one foot with that knee slightly bent.',
    ],
    movement: [
      'Hinge at the hip as the free leg reaches back. Keep the weights close to the supporting leg, then return to standing with control.',
    ],
    checks: [
      'Keep your hips level and your back neutral. Log each side by the supporting leg.',
    ],
    mistakes: [
      'Do not twist your pelvis, round your back, or reach for the floor.',
    ],
    sources: ['nsca-single-leg-dumbbell-rdl'],
  },
  'machine-hip-thrust': {
    revision: 1,
    scope: 'Machine Hip Thrust',
    setup: [
      'Support your upper back on the pad and plant both feet on the platform. Position the roller across your hip crease, not your abdomen. Release the catch as instructed on the machine.',
    ],
    movement: [
      'Lower your hips with control. Push through both feet and extend your hips until your thighs and torso line up.',
    ],
    checks: [
      'Keep your upper back supported and your knees in line with your feet. Return slowly and engage the catch before getting out.',
    ],
    mistakes: ['Keep your ribs down and do not arch your lower back.'],
    sources: ['panatta-fitevo-hip-thrust'],
  },
  'barbell-hip-thrust': {
    revision: 1,
    scope: 'Bench-supported barbell hip extension.',
    setup: [
      'Secure bench and support upper back; stabilize a padded bar over hips and plant feet.',
    ],
    movement: [
      'Lower hips, then extend them without throwing the ribs upward.',
    ],
    checks: ['Keep feet stable and finish with hips and trunk aligned.'],
    mistakes: [
      'Bench sliding: secure it.',
      'Lumbar overextension: stop upright.',
      'Bar rolling: stabilize it.',
    ],
    sources: ['ace-367'],
    adaptation:
      'Bench-supported dumbbell bridge mechanics adapted to a padded barbell.',
  },
  'cable-glute-kickback': {
    revision: 1,
    scope: 'Standing cable hip extension.',
    setup: [
      'Secure an ankle cuff to a low pulley; hold stable support and soften standing knee.',
    ],
    movement: [
      'Move the working leg backward through the hip; return slowly. Repeat sides.',
    ],
    checks: ['Keep pelvis square and trunk steady.'],
    mistakes: [
      'Arching back: shorten range.',
      'Turning out: keep pelvis steady.',
      'Jerking cuff: reduce load.',
    ],
    sources: ['ace-hip-extension'],
    adaptation:
      "ACE's band hip-extension example is adapted to an ankle-cuff cable.",
  },
  'standing-calf-raise': {
    revision: 1,
    scope: 'Standing machine calf raise; support varies.',
    setup: [
      'Position machine support comfortably; place forefeet securely on platform and keep knees long, not forced locked.',
    ],
    movement: ['Raise heels, pause briefly, then lower under control.'],
    checks: ['Use comfortable ankle range and avoid bouncing.'],
    mistakes: [
      'Knee pumping: keep leg position.',
      'Rapid bounce: pause.',
      'Rolling ankles: keep feet stable.',
    ],
    sources: ['nasm-calves'],
    adaptation:
      'General standing-calf guidance adapted to machine support; placard governs loading and mounting.',
  },
  'seated-calf-raise': {
    revision: 1,
    scope: 'Bent-knee machine calf raise.',
    setup: [
      'Set thigh pads above knees with forefeet securely supported and heels free.',
    ],
    movement: [
      'Lift heels, pause, then lower slowly through a comfortable range.',
    ],
    checks: [
      'Keep knees bent and use the ankles rather than rocking the torso.',
    ],
    mistakes: [
      'Bouncing: pause.',
      'Pad on kneecap: reset.',
      'Feet slipping: reposition.',
    ],
    sources: ['nasm-calves'],
    adaptation:
      'Machine adaptation of seated-calf technique; machine release/safeties follow its placard.',
  },
  'standing-cable-hip-abduction': {
    revision: 1,
    scope: 'Standing Cable Hip Abduction',
    setup: [
      'Stand side-on to a low pulley. Attach the cuff to the farther ankle and pass the cable in front of the supporting leg.',
    ],
    movement: [
      'Move the cuffed leg out to the side, away from the pulley. Return slowly and under control.',
    ],
    checks: [
      'Keep the pelvis level and torso still. Count reps separately for each side.',
    ],
    mistakes: ['Do not tilt the pelvis, swing your torso or jerk the cable.'],
    sources: ['bmjopen-standing-cable-hip-abduction'],
  },
  'machine-hip-abduction': {
    revision: 1,
    sources: ['lf-axiom-hip-abduction', 'seated-abduction-emg'],
    scope: 'Seated outward movement of both thighs against the machine pads.',
    setup: [
      'Set a comfortable starting range. Sit with your back supported, feet on the rests, and pads against the outer thighs just above the knees.',
    ],
    movement: [
      'Press both thighs outward from the hips, exhale, pause briefly, then inhale as you return slowly.',
    ],
    checks: [
      'Keep your pelvis on the seat, hold the handles and keep both feet supported.',
    ],
    mistakes: [
      'Avoid swinging your torso, forcing the range or letting the weight stack slam.',
    ],
    adaptation:
      'Adjust the pads and release mechanism according to the machine’s instructions.',
  },
  'standing-cable-hip-adduction': {
    revision: 1,
    scope: 'Standing Cable Hip Adduction',
    setup: [
      'Stand side-on to the low pulley and fasten the cuff above the nearer ankle.',
    ],
    movement: [
      'Draw that leg inward across the front of the planted leg, then return slowly.',
    ],
    checks: [
      'Keep pelvis and torso steady. Count reps separately on each side.',
    ],
    mistakes: ['Do not swing, twist your hips or move your supporting foot.'],
    sources: ['ace-standing-cable-hip-adduction'],
  },
  'machine-hip-adduction': {
    revision: 1,
    scope: 'Seated hip-adduction machine.',
    setup: [
      'Support feet and back; set a comfortable starting width with inner thighs against pads.',
    ],
    movement: ['Bring legs inward slowly, then return under control.'],
    checks: ['Hold handles and use the release mechanism before exiting.'],
    mistakes: [
      'Excessive starting width: reduce it.',
      'Torso rocking: stay supported.',
      'Stack collision: return slowly.',
    ],
    sources: ['lf-adduction'],
    adaptation:
      'Manufacturer example; exact adjustment controls vary between machines.',
  },
  'kettlebell-swing': {
    revision: 1,
    scope: 'Two-hand hip-hinge swing, not an overhead swing.',
    setup: [
      'Learn a controlled hip hinge first; grip a manageable kettlebell securely with stable feet.',
    ],
    movement: [
      'Hike bell back; extend hips to let it rise in front, then hinge for the return.',
    ],
    checks: [
      'Keep spine steady; drive from hips rather than lifting with arms.',
    ],
    mistakes: [
      'Squatting: hinge back.',
      'Arm lifting: let hips drive.',
      'Leaning back: finish tall.',
    ],
    sources: ['ace-swing'],
  },
  'bodyweight-squat': {
    revision: 1,
    scope: 'Bodyweight Squat',
    setup: [
      'Stand with your feet about shoulder-width apart and your toes slightly turned out.',
    ],
    movement: [
      'Bend your hips and knees together, then press through both feet to stand back up.',
    ],
    checks: [
      'Keep your heels down and your knees tracking in the direction of your toes.',
    ],
    mistakes: ['Do not let your knees cave in or force a deeper squat.'],
    sources: ['ace-bodyweight-squat', 'usms-bodyweight-squat'],
  },
  'bodyweight-glute-bridge': {
    revision: 1,
    scope: 'Bodyweight Glute Bridge',
    setup: [
      'Lie on your back with knees bent, feet flat and hip-width apart, and arms by your sides.',
    ],
    movement: [
      'Press through both feet and squeeze your glutes to lift your hips until your shoulders, hips and knees form a line. Lower slowly.',
    ],
    checks: [
      'Keep your head and shoulders down, and knees in line with your toes.',
    ],
    mistakes: ['Do not arch your lower back or let your knees fall inward.'],
    sources: ['ace-bodyweight-glute-bridge', 'brock-glute-bridge'],
  },
  'dead-bug': {
    revision: 1,
    scope: 'Dead Bug',
    setup: [
      'Lie on your back. Reach both arms straight up and bend your hips and knees to about 90°, knees over hips.',
    ],
    movement: [
      'Reach one arm overhead and extend the opposite leg toward the floor. Return slowly, then switch sides.',
    ],
    checks: [
      'Keep the other arm upright and the other knee over your hip. Count one rep for the leg that extends and returns.',
    ],
    mistakes: [
      'Do not arch your lower back or tilt your pelvis. Shorten the reach if you lose control.',
    ],
    sources: ['ucsf-dead-bug', 'middlebury-dead-bug'],
  },
  'bird-dog': {
    revision: 1,
    scope: 'Bird Dog',
    setup: [
      'Start on hands and knees, wrists under shoulders and knees under hips.',
    ],
    movement: [
      'Reach one arm forward and the opposite leg back. Lower both slowly and switch sides.',
    ],
    checks: ['Keep your back and neck neutral and your hips level.'],
    mistakes: [
      'Do not raise the leg so high that your lower back arches or your hips rotate.',
    ],
    sources: ['ace-bird-dog'],
  },
  plank: {
    revision: 1,
    scope: 'Forearm plank; timed hold / duration.',
    setup: ['Place elbows under shoulders, support toes and brace the trunk.'],
    movement: [
      'Lift into a straight body line; breathe while holding, then lower gently.',
    ],
    checks: [
      'Keep head aligned and hips level; end when alignment cannot be maintained.',
    ],
    mistakes: [
      'Sagging back: shorten hold.',
      'Hips high: realign.',
      'Holding breath: breathe steadily.',
    ],
    sources: ['ace-32'],
  },
  'hanging-knee-raise': {
    revision: 1,
    scope: 'Hanging bent-knee raise.',
    setup: ['Grip a secure bar and establish a steady supported hang.'],
    movement: [
      'Raise knees while curling pelvis gently; lower without swinging.',
    ],
    checks: [
      'Move through controlled abdominal/pelvic action and keep shoulders supported.',
    ],
    mistakes: [
      'Kicking: reset hang.',
      'Dropping legs: lower slowly.',
      'Losing grip: stop before control fails.',
    ],
    sources: ['nasm-knee-raise'],
    adaptation:
      "Conservative hang setup supplements NASM's pelvic-control coaching guidance.",
  },
  'cable-crunch': {
    revision: 1,
    scope: 'Cable trunk flexion; posture unspecified.',
    setup: [
      'Position a high cable securely and hold attachment beside the head with hips stable.',
    ],
    movement: ['Curl ribs toward pelvis against resistance; return slowly.'],
    checks: ['Keep hands mostly as attachment supports, not pulling arms.'],
    mistakes: [
      'Hip hinging only: move ribs.',
      'Arm pulling: keep hands steady.',
      'Stack crash: slow return.',
    ],
    sources: ['ace-331'],
    adaptation:
      'Source shows standing crunch; kneeling versions need their own stable setup.',
  },
  'back-extension': {
    revision: 1,
    scope: 'Hip/back extension; machine geometry unspecified.',
    setup: [
      'For a hip-extension bench, support upper thighs with the pad below the hips and secure feet.',
    ],
    movement: [
      'Hinge down with a steady trunk; rise until body aligns, not beyond.',
    ],
    checks: [
      'For a seated lumbar machine, support feet with knees softly bent and hips against its lumbar pad; adjust the starting range. Extend the trunk smoothly into support, then return with control; follow its own placard.',
    ],
    mistakes: [
      'Hyperextension: stop aligned.',
      'Swinging: slow down.',
      'Rounding under load: reduce range.',
    ],
    sources: ['ace-back-extension', 'lf-adduction'],
    adaptation:
      'Hip-hinge bench example is explicit; it does not redefine this generic ID as one machine type.',
  },
  'plate-loaded-shrug-machine': {
    revision: 1,
    scope: 'Standing Plate-Loaded Shrug',
    setup: [
      'Stand on the platform and take the side handles with your arms long.',
    ],
    movement: ['Raise shoulders toward ears, then lower slowly.'],
    checks: ['Keep head aligned, wrists straight and trunk steady.'],
    mistakes: [
      'Shoulder circles: move vertically. Elbow curling: keep arms long.',
    ],
    sources: ['hammer-strength-plate-loaded-standing-shrug'],
  },
  'dumbbell-shrug': {
    revision: 1,
    scope: 'Standing dumbbell shoulder elevation.',
    setup: ['Stand stably holding dumbbells at sides with arms long.'],
    movement: ['Raise shoulders toward ears, then lower slowly.'],
    checks: ['Keep head aligned, wrists straight and trunk steady.'],
    mistakes: [
      'Shoulder circles: move vertically.',
      'Elbow curling: keep arms long.',
      'Head jutting: stay aligned.',
    ],
    sources: ['ace-75'],
  },
  'farmers-carry': {
    revision: 1,
    scope: 'Two-dumbbell carry; distance-based.',
    setup: [
      'Pick weights up with control and establish a secure grip beside hips; clear the route.',
    ],
    movement: [
      'Walk steadily with short controlled steps; turn carefully and set weights down under control.',
    ],
    checks: ['Stay tall, breathe and keep shoulders level.'],
    mistakes: [
      'Rushing turns: slow down.',
      'Side lean: reduce load.',
      'Grip failing: stop safely.',
    ],
    sources: ['ace-359'],
    adaptation:
      "Neutral side-held grip clarifies the source's ambiguous palm wording; distance is not repetitions.",
  },
  'standing-cable-anti-rotation-press': {
    revision: 1,
    scope: 'Standing two-hand anti-rotation press; both sides.',
    setup: [
      'Stand beside a chest-height cable, feet stable; hold handle near chest.',
    ],
    movement: [
      'Press hands forward resisting rotation, then return; repeat facing the opposite side.',
    ],
    checks: ['Keep pelvis and ribs facing forward.'],
    mistakes: [
      'Trunk turning: reduce load.',
      'Back arching: brace.',
      'Cable slack: adjust distance.',
    ],
    sources: ['ace-332'],
    adaptation:
      "ACE band/cable guidance adapted to the catalog's cable configuration.",
  },
  'bodyweight-step-up': {
    revision: 1,
    scope: 'Unloaded step-up; each lead leg.',
    setup: [
      'Choose a stable platform you can control; place the whole lead foot on it.',
    ],
    movement: [
      'Rise smoothly, then step down under control; repeat each lead side.',
    ],
    checks: ['Keep knee aligned with the foot and avoid jumping.'],
    mistakes: [
      'High platform: lower height.',
      'Knee collapse: control alignment.',
      'Dropping down: lower slowly.',
    ],
    sources: ['ace-28'],
    adaptation:
      "Unloaded adaptation of ACE's dumbbell step-up; no external weight for this ID.",
  },
  'dumbbell-floor-glute-bridge': {
    revision: 1,
    scope: 'Floor-supported dumbbell hip extension.',
    setup: [
      'Lie on the floor with knees bent and feet planted; stabilize one dumbbell across hips.',
    ],
    movement: ['Press feet down and raise hips, then lower slowly.'],
    checks: ['Keep upper back on floor and ribs controlled.'],
    mistakes: [
      'Arching back: stop aligned.',
      'Weight rolling: secure it.',
      'Pushing with neck: keep head relaxed.',
    ],
    sources: ['hss-posterior'],
  },
  'lying-barbell-triceps-extension': {
    revision: 1,
    scope: 'Supine barbell elbow extension.',
    setup: [
      'Lie on a flat bench with feet supported; use a closed overhand grip and hold bar above the head/chest area.',
    ],
    movement: ['Bend elbows to lower with head clearance; extend smoothly.'],
    checks: ['Keep upper arms steady and wrists aligned.'],
    mistakes: [
      'Bar hitting head: maintain clearance.',
      'Elbows drifting: reduce load.',
      'Bent wrists: align forearms.',
    ],
    sources: ['ace-36'],
  },
} as const satisfies Record<ExerciseId, ExerciseTechnique>;
