import verticalLegPressWordmark from '../assets/exercises/vertical-leg-press/wordmark-placement.json';
import verticalLegPressEquipmentWordmark from '../assets/equipment/vertical-leg-press-machine-wordmark.json';
import standingLegCurlWordmark from '../assets/exercises/standing-leg-curl/wordmark-placement.json';
import standingLegCurlEquipmentWordmark from '../assets/equipment/standing-leg-curl-machine-wordmark.json';
import gluteHamRaiseWordmark from '../assets/exercises/glute-ham-raise/wordmark-placement.json';
import gluteHamRaiseEquipmentWordmark from '../assets/equipment/glute-ham-developer-wordmark.json';
import seatedAbdominalCrunchWordmark from '../assets/exercises/seated-abdominal-crunch/wordmark-placement.json';
import seatedAbdominalCrunchEquipmentWordmark from '../assets/equipment/abdominal-crunch-machine-wordmark.json';
import rotaryTorsoWordmark from '../assets/exercises/rotary-torso/wordmark-placement.json';
import rotaryTorsoEquipmentWordmark from '../assets/equipment/rotary-torso-machine-wordmark.json';
import selectorizedPreacherWordmark from '../assets/exercises/selectorized-preacher-curl/wordmark-placement.json';
import selectorizedPreacherMachineWordmark from '../assets/equipment/selectorized-preacher-machine-wordmark.json';
import standingSkiErgWordmark from '../assets/exercises/standing-ski-erg/wordmark-placement.json';
import skiErgEquipmentWordmark from '../assets/equipment/ski-erg-machine-wordmark.json';
import recumbentBikeWordmark from '../assets/exercises/recumbent-bike/wordmark-placement.json';
import recumbentBikeEquipmentWordmark from '../assets/equipment/recumbent-bike-machine-wordmark.json';
import seatedTricepsPressWordmark from '../assets/exercises/seated-triceps-press/wordmark-placement.json';
import seatedTricepsPressEquipmentWordmark from '../assets/equipment/seated-triceps-press-machine-wordmark.json';
import seatedBackExtensionWordmark from '../assets/exercises/machine-seated-back-extension/wordmark-placement.json';
import seatedBackExtensionEquipmentWordmark from '../assets/equipment/seated-back-extension-machine-wordmark.json';
import stairClimbingWordmark from '../assets/exercises/stair-climbing/wordmark-placement.json';
import stairClimberWordmark from '../assets/equipment/stair-climber-wordmark.json';
import indoorRowingWordmark from '../assets/exercises/indoor-rowing/wordmark-placement.json';
import rowingMachineWordmark from '../assets/equipment/rowing-machine-wordmark.json';
import treadmillRunningWordmark from '../assets/exercises/treadmill-running/wordmark-placement.json';
import treadmillMachineWordmark from '../assets/equipment/treadmill-machine-wordmark.json';
import ellipticalTrainerWordmark from '../assets/exercises/elliptical-trainer/wordmark-placement.json';
import ellipticalCrossTrainerWordmark from '../assets/equipment/elliptical-cross-trainer-wordmark.json';
import inclinePushUpWordmark from '../assets/exercises/incline-push-up/wordmark-placement.json';
import chinUpWordmark from '../assets/exercises/chin-up/wordmark-placement.json';
import pullUpBarWordmark from '../assets/equipment/pull-up-bar-wordmark.json';
import inclineSmithMachinePressWordmark from '../assets/exercises/incline-smith-machine-press/wordmark-placement.json';
import ezBarPreacherCurlWordmark from '../assets/exercises/ez-bar-preacher-curl/wordmark-placement.json';
import preacherCurlBenchWordmark from '../assets/equipment/preacher-curl-bench-wordmark.json';
import machineLateralRaiseWordmark from '../assets/exercises/machine-lateral-raise/wordmark-placement.json';
import lateralRaiseMachineWordmark from '../assets/equipment/lateral-raise-machine-wordmark.json';
import flatDumbbellFlyWordmark from '../assets/exercises/flat-dumbbell-fly/wordmark-placement.json';
import parallelBarDipWordmark from '../assets/exercises/parallel-bar-dip/wordmark-placement.json';
import parallelDipBarsWordmark from '../assets/equipment/parallel-dip-bars-wordmark.json';
import type { AssetModel } from './exercise-variant-model';
import machineHipThrustWordmark from '../assets/exercises/machine-hip-thrust/wordmark-placement.json';
import hipThrustEquipmentWordmark from '../assets/equipment/hip-thrust-machine-wordmark.json';
import inclineBarbellWordmark from '../assets/exercises/incline-barbell-bench-press/wordmark-placement.json';
const artwork = {
  'selectorized-preacher-curl': selectorizedPreacherWordmark,
  'selectorized-preacher-machine': selectorizedPreacherMachineWordmark,
  'standing-ski-erg': standingSkiErgWordmark,
  'ski-erg-machine': skiErgEquipmentWordmark,
  'recumbent-bike': recumbentBikeWordmark,
  'recumbent-bike-machine': recumbentBikeEquipmentWordmark,
  'seated-triceps-press': seatedTricepsPressWordmark,
  'seated-triceps-press-machine': seatedTricepsPressEquipmentWordmark,
  'machine-seated-back-extension': seatedBackExtensionWordmark,
  'seated-back-extension-machine': seatedBackExtensionEquipmentWordmark,
  'rotary-torso': rotaryTorsoWordmark,
  'rotary-torso-machine': rotaryTorsoEquipmentWordmark,
  'seated-abdominal-crunch': seatedAbdominalCrunchWordmark,
  'abdominal-crunch-machine': seatedAbdominalCrunchEquipmentWordmark,
  'glute-ham-raise': gluteHamRaiseWordmark,
  'glute-ham-developer': gluteHamRaiseEquipmentWordmark,
  'standing-leg-curl': standingLegCurlWordmark,
  'standing-leg-curl-machine': standingLegCurlEquipmentWordmark,
  'vertical-leg-press': verticalLegPressWordmark,
  'vertical-leg-press-machine': verticalLegPressEquipmentWordmark,
  'stair-climbing': stairClimbingWordmark,
  'stair-climber': stairClimberWordmark,
  'indoor-rowing': indoorRowingWordmark,
  'rowing-machine': rowingMachineWordmark,
  'treadmill-running': treadmillRunningWordmark,
  'treadmill-machine': treadmillMachineWordmark,
  'elliptical-trainer': ellipticalTrainerWordmark,
  'elliptical-cross-trainer': ellipticalCrossTrainerWordmark,
  'incline-push-up': inclinePushUpWordmark,
  'chin-up': chinUpWordmark,
  'pull-up-bar': pullUpBarWordmark,
  'incline-smith-machine-press': inclineSmithMachinePressWordmark,
  'ez-bar-preacher-curl': ezBarPreacherCurlWordmark,
  'preacher-curl-bench': preacherCurlBenchWordmark,
  'machine-lateral-raise': machineLateralRaiseWordmark,
  'lateral-raise-machine': lateralRaiseMachineWordmark,
  'flat-dumbbell-fly': flatDumbbellFlyWordmark,
  'parallel-bar-dip': parallelBarDipWordmark,
  'parallel-dip-bars': parallelDipBarsWordmark,
  'hip-thrust-machine': hipThrustEquipmentWordmark,
  'machine-hip-thrust': machineHipThrustWordmark,
  'incline-barbell-bench-press': inclineBarbellWordmark,
  'cable-rope-pull-through': {
    male: {
      start: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          'c2018774408e4a873537c7fbd3c55633e5e002fd566cefd1e9b4a32df3301d95',
        model: 'male',
        phase: 'start',
        matrixNormalized: [
          0.000629244, 8.521e-5, -6.7644e-5, 0.001046867, 0.144542618,
          0.877090458,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
      finish: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          '97b649eecf064aba0afc57397315694c0b5b7ca3d715e1aca5a7b35424df9c95',
        model: 'male',
        phase: 'finish',
        matrixNormalized: [
          0.000629244, 8.521e-5, -6.7644e-5, 0.001046867, 0.144542618,
          0.877090458,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
    },
    female: {
      start: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          '644eb9b8a7efeaaeb1140788d952e4aa989368321492ae3185aa05c8e1877920',
        model: 'female',
        phase: 'start',
        matrixNormalized: [
          0.000629244, 8.521e-5, -6.7644e-5, 0.001046867, 0.144542618,
          0.877090458,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
      finish: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          '5d3994242a39db46099383e08fc9a1d34c84ffa82e49fc87c71d326aff9a0ba9',
        model: 'female',
        phase: 'finish',
        matrixNormalized: [
          0.000629244, 8.521e-5, -6.7644e-5, 0.001046867, 0.144542618,
          0.877090458,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
    },
  },
  'standing-cable-wood-chop-high-to-low': {
    male: {
      start: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          '06ef5d52e398399154a389e1b97c735faa592c307c44012baf0254fd14312014',
        model: 'male',
        phase: 'start',
        matrixNormalized: [
          0.000668572, 9.8319e-5, -6.7644e-5, 0.001127396, 0.168021289,
          0.89240581,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
      finish: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          '6de3649461ffe674f2ad62566db6ca572234c95481a4b2fac42525e19da77417',
        model: 'male',
        phase: 'finish',
        matrixNormalized: [
          0.000668572, 9.8319e-5, -6.7644e-5, 0.001127396, 0.168021289,
          0.89240581,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
    },
    female: {
      start: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          'bbeac907fda67f2fdd2fb6f9c6d933d12cd90335315c745c066e5212970169bf',
        model: 'female',
        phase: 'start',
        matrixNormalized: [
          0.000668572, 9.8319e-5, -6.7644e-5, 0.001127396, 0.168021289,
          0.89240581,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
      finish: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          '1edb319160a2e0bd7eff0419b275ac4ce870936d1d58290991b21f2bc84959ff',
        model: 'female',
        phase: 'finish',
        matrixNormalized: [
          0.000668572, 9.8319e-5, -6.7644e-5, 0.001127396, 0.168021289,
          0.89240581,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
    },
  },
  'standing-dual-cable-reverse-fly': {
    male: {
      start: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          '4245c83c6b871337f9262822864aff6bddd2c9dc748dfca75ba5505a01126ce4',
        model: 'male',
        phase: 'start',
        matrixNormalized: [
          0.000406387, 0.00018353, -6.7644e-5, 0.001006603, 0.106198055,
          0.726856551,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
      finish: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          '21169a7562cb935755347b08f785aac9c5293c2de72a51bb325c276405339ced',
        model: 'male',
        phase: 'finish',
        matrixNormalized: [
          0.000406387, 0.00018353, -6.7644e-5, 0.001006603, 0.105070659,
          0.726856551,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
    },
    female: {
      start: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          'f0da09da0e3927809f4e4bf42dca48bb692249be9a29669cdc45a237891e0894',
        model: 'female',
        phase: 'start',
        matrixNormalized: [
          0.000406387, 0.00018353, -6.7644e-5, 0.001006603, 0.102815867,
          0.725729155,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
      finish: {
        artworkRevision: 'cable-pilot-native-v1',
        sourceSha256:
          '0580f90c3ae8f6b4cfce253bca79152e897d1e0d3cee011b1122dd5ac377307f',
        model: 'female',
        phase: 'finish',
        matrixNormalized: [
          0.000406387, 0.00018353, -6.7644e-5, 0.001006603, 0.101688472,
          0.725729155,
        ],
        allowedOffsets: { x: [-0.04, 0.04], y: [-0.1, 0.1] },
        allowedScale: [0.65, 1.0],
        surface: 'front-metal-base-below-highlight',
        builtinWordmark: 'cresum',
        unapprovedProduction: true,
      },
    },
  },
} as const;
export type PilotPhase = 'start' | 'finish';
export function resolvePilotWordmark(
  id: string,
  model: AssetModel,
  phase: PilotPhase,
) {
  if (!Object.hasOwn(artwork, id)) return null;
  return artwork[id as keyof typeof artwork][model][phase];
}
