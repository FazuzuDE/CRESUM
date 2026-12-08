import type { ImageSourcePropType } from 'react-native';

// Explicit exact-variant bindings; technique pairs and equipment have separate approval.
const treadmillPair = {
  start: require('../assets/exercises/treadmill-walking/male/start.webp'),
  finish: require('../assets/exercises/treadmill-walking/male/finish.webp'),
};
const uprightBikePair = {
  start: require('../assets/exercises/upright-stationary-bike/male/start.webp'),
  finish: require('../assets/exercises/upright-stationary-bike/male/finish.webp'),
};
const floorBridgePair = {
  start: require('../assets/exercises/dumbbell-floor-glute-bridge/start.webp'),
  finish: require('../assets/exercises/dumbbell-floor-glute-bridge/finish.webp'),
};
const stepUpPair = {
  start: require('../assets/exercises/bodyweight-step-up/start.webp'),
  finish: require('../assets/exercises/bodyweight-step-up/finish.webp'),
};
const pallofPair = {
  start: require('../assets/exercises/standing-cable-anti-rotation-press/start.webp'),
  finish: require('../assets/exercises/standing-cable-anti-rotation-press/finish.webp'),
};
const farmersCarryPair = {
  start: require('../assets/exercises/farmers-carry/start.webp'),
  finish: require('../assets/exercises/farmers-carry/finish.webp'),
};
const plateLoadedShrugPair = {
  start: require('../assets/exercises/plate-loaded-shrug-machine/start.webp'),
  finish: require('../assets/exercises/plate-loaded-shrug-machine/finish.webp'),
};
const shrugPair = {
  start: require('../assets/exercises/dumbbell-shrug/start.webp'),
  finish: require('../assets/exercises/dumbbell-shrug/finish.webp'),
};
const backExtensionPair = {
  start: require('../assets/exercises/back-extension/start.webp'),
  finish: require('../assets/exercises/back-extension/finish.webp'),
};
const cableCrunchPair = {
  start: require('../assets/exercises/cable-crunch/start.webp'),
  finish: require('../assets/exercises/cable-crunch/finish.webp'),
};
const kneeRaisePair = {
  start: require('../assets/exercises/hanging-knee-raise/start.webp'),
  finish: require('../assets/exercises/hanging-knee-raise/finish.webp'),
};
const straightLegRaisePair = {
  start: require('../assets/exercises/hanging-straight-leg-raise/start.webp'),
  finish: require('../assets/exercises/hanging-straight-leg-raise/finish.webp'),
};
const captainChairPair = {
  start: require('../assets/exercises/captains-chair-knee-raise/start.webp'),
  finish: require('../assets/exercises/captains-chair-knee-raise/finish.webp'),
};
const bodyweightSquatPair = {
  start: require('../assets/exercises/bodyweight-squat/start.webp'),
  finish: require('../assets/exercises/bodyweight-squat/finish.webp'),
};
const bodyweightInvertedRowPair = {
  start: require('../assets/exercises/bodyweight-inverted-row/start.webp'),
  finish: require('../assets/exercises/bodyweight-inverted-row/finish.webp'),
} as const;
const chestSupportedTBarRowPair = {
  start: require('../assets/exercises/chest-supported-t-bar-row/start.webp'),
  finish: require('../assets/exercises/chest-supported-t-bar-row/finish.webp'),
} as const;
const bodyweightFloorCrunchPair = {
  start: require('../assets/exercises/bodyweight-floor-crunch/start.webp'),
  finish: require('../assets/exercises/bodyweight-floor-crunch/finish.webp'),
} as const;
const bentOverResistanceBandRowPair = {
  start: require('../assets/exercises/bent-over-resistance-band-row/start.webp'),
  finish: require('../assets/exercises/bent-over-resistance-band-row/finish.webp'),
} as const;
const bodyweightStandingCalfRaisePair = {
  start: require('../assets/exercises/bodyweight-standing-calf-raise/start.webp'),
  finish: require('../assets/exercises/bodyweight-standing-calf-raise/finish.webp'),
} as const;
const dumbbellStandingCalfRaisePair = {
  start: require('../assets/exercises/dumbbell-standing-calf-raise/start.webp'),
  finish: require('../assets/exercises/dumbbell-standing-calf-raise/finish.webp'),
} as const;
const bodyweightFloorReverseCrunchPair = {
  start: require('../assets/exercises/bodyweight-floor-reverse-crunch/start.webp'),
  finish: require('../assets/exercises/bodyweight-floor-reverse-crunch/finish.webp'),
} as const;
const lyingDumbbellTricepsExtensionPair = {
  start: require('../assets/exercises/lying-dumbbell-triceps-extension/start.webp'),
  finish: require('../assets/exercises/lying-dumbbell-triceps-extension/finish.webp'),
} as const;
const barbellSumoDeadliftPair = {
  start: require('../assets/exercises/barbell-sumo-deadlift/start.webp'),
  finish: require('../assets/exercises/barbell-sumo-deadlift/finish.webp'),
} as const;
const seatedDumbbellArnoldPressPair = {
  start: require('../assets/exercises/seated-dumbbell-arnold-press/start.webp'),
  finish: require('../assets/exercises/seated-dumbbell-arnold-press/finish.webp'),
} as const;
const bodyweightReverseLungePair = {
  start: require('../assets/exercises/bodyweight-reverse-lunge/start.webp'),
  finish: require('../assets/exercises/bodyweight-reverse-lunge/finish.webp'),
} as const;
const bodyweightGluteBridgePair = {
  start: require('../assets/exercises/bodyweight-glute-bridge/start.webp'),
  finish: require('../assets/exercises/bodyweight-glute-bridge/finish.webp'),
};
const deadBugPair = {
  start: require('../assets/exercises/dead-bug/start.webp'),
  finish: require('../assets/exercises/dead-bug/finish.webp'),
};
const birdDogPair = {
  start: require('../assets/exercises/bird-dog/start.webp'),
  finish: require('../assets/exercises/bird-dog/finish.webp'),
};
const plankPair = {
  start: require('../assets/exercises/plank/start.webp'),
  finish: require('../assets/exercises/plank/finish.webp'),
};
const kettlebellSwingPair = {
  start: require('../assets/exercises/kettlebell-swing/start.webp'),
  finish: require('../assets/exercises/kettlebell-swing/finish.webp'),
};
const standingCableHipAdductionPair = {
  start: require('../assets/exercises/standing-cable-hip-adduction/start.webp'),
  finish: require('../assets/exercises/standing-cable-hip-adduction/finish.webp'),
};
const hipAdductionPair = {
  start: require('../assets/exercises/machine-hip-adduction/start.webp'),
  finish: require('../assets/exercises/machine-hip-adduction/finish.webp'),
};
const cableRopeFacePullPair = {
  start: require('../assets/exercises/cable-rope-face-pull/start.webp'),
  finish: require('../assets/exercises/cable-rope-face-pull/finish.webp'),
};
const machineHackSquatPair = {
  start: require('../assets/exercises/machine-hack-squat/start.webp'),
  finish: require('../assets/exercises/machine-hack-squat/finish.webp'),
};
const standingCableHipAbductionPair = {
  start: require('../assets/exercises/standing-cable-hip-abduction/start.webp'),
  finish: require('../assets/exercises/standing-cable-hip-abduction/finish.webp'),
};
const hipAbductionPair = {
  start: require('../assets/exercises/machine-hip-abduction/start.webp'),
  finish: require('../assets/exercises/machine-hip-abduction/finish.webp'),
};
const seatedCalfPair = {
  start: require('../assets/exercises/seated-calf-raise/start.webp'),
  finish: require('../assets/exercises/seated-calf-raise/finish.webp'),
};
const standingCalfPair = {
  start: require('../assets/exercises/standing-calf-raise/start.webp'),
  finish: require('../assets/exercises/standing-calf-raise/finish.webp'),
};
const cableKickbackPair = {
  start: require('../assets/exercises/cable-glute-kickback/start.webp'),
  finish: require('../assets/exercises/cable-glute-kickback/finish.webp'),
};
const machineHipThrustPair = {
  start: require('../assets/exercises/machine-hip-thrust/start.webp'),
  finish: require('../assets/exercises/machine-hip-thrust/finish.webp'),
};
const parallelBarDipPair = {
  start: require('../assets/exercises/parallel-bar-dip/start.webp'),
  finish: require('../assets/exercises/parallel-bar-dip/finish.webp'),
};
const flatDumbbellFlyPair = {
  start: require('../assets/exercises/flat-dumbbell-fly/start.webp'),
  finish: require('../assets/exercises/flat-dumbbell-fly/finish.webp'),
};
const machineLateralRaisePair = {
  start: require('../assets/exercises/machine-lateral-raise/start.webp'),
  finish: require('../assets/exercises/machine-lateral-raise/finish.webp'),
};
const ezBarPreacherCurlPair = {
  start: require('../assets/exercises/ez-bar-preacher-curl/start.webp'),
  finish: require('../assets/exercises/ez-bar-preacher-curl/finish.webp'),
};
const inclineSmithMachinePressPair = {
  start: require('../assets/exercises/incline-smith-machine-press/start.webp'),
  finish: require('../assets/exercises/incline-smith-machine-press/finish.webp'),
};
const chinUpPair = {
  start: require('../assets/exercises/chin-up/start.webp'),
  finish: require('../assets/exercises/chin-up/finish.webp'),
};
const inclinePushUpPair = {
  start: require('../assets/exercises/incline-push-up/start.webp'),
  finish: require('../assets/exercises/incline-push-up/finish.webp'),
};
const ellipticalTrainerPair = {
  start: require('../assets/exercises/elliptical-trainer/start.webp'),
  finish: require('../assets/exercises/elliptical-trainer/finish.webp'),
};
const treadmillRunningPair = {
  start: require('../assets/exercises/treadmill-running/start.webp'),
  finish: require('../assets/exercises/treadmill-running/finish.webp'),
};
const indoorRowingPair = {
  start: require('../assets/exercises/indoor-rowing/start.webp'),
  finish: require('../assets/exercises/indoor-rowing/finish.webp'),
};
const verticalLegPressPair = {
  start: require('../assets/exercises/vertical-leg-press/start.webp'),
  finish: require('../assets/exercises/vertical-leg-press/finish.webp'),
};
const standingLegCurlPair = {
  start: require('../assets/exercises/standing-leg-curl/start.webp'),
  finish: require('../assets/exercises/standing-leg-curl/finish.webp'),
};
const gluteHamRaisePair = {
  start: require('../assets/exercises/glute-ham-raise/start.webp'),
  finish: require('../assets/exercises/glute-ham-raise/finish.webp'),
};
const seatedAbdominalCrunchPair = {
  start: require('../assets/exercises/seated-abdominal-crunch/start.webp'),
  finish: require('../assets/exercises/seated-abdominal-crunch/finish.webp'),
};
const rotaryTorsoPair = {
  start: require('../assets/exercises/rotary-torso/start.webp'),
  finish: require('../assets/exercises/rotary-torso/finish.webp'),
};
const selectorizedPreacherCurlPair = {
  start: require('../assets/exercises/selectorized-preacher-curl/start.webp'),
  finish: require('../assets/exercises/selectorized-preacher-curl/finish.webp'),
};
const standingSkiErgPair = {
  start: require('../assets/exercises/standing-ski-erg/start.webp'),
  finish: require('../assets/exercises/standing-ski-erg/finish.webp'),
};
const recumbentBikePair = {
  start: require('../assets/exercises/recumbent-bike/start.webp'),
  finish: require('../assets/exercises/recumbent-bike/finish.webp'),
};
const seatedTricepsPressPair = {
  start: require('../assets/exercises/seated-triceps-press/start.webp'),
  finish: require('../assets/exercises/seated-triceps-press/finish.webp'),
};
const seatedBackExtensionPair = {
  start: require('../assets/exercises/machine-seated-back-extension/start.webp'),
  finish: require('../assets/exercises/machine-seated-back-extension/finish.webp'),
};
const stairClimbingPair = {
  start: require('../assets/exercises/stair-climbing/start.webp'),
  finish: require('../assets/exercises/stair-climbing/finish.webp'),
};
const hipThrustPair = {
  start: require('../assets/exercises/barbell-hip-thrust/start.webp'),
  finish: require('../assets/exercises/barbell-hip-thrust/finish.webp'),
};
const dumbbellRomanianDeadliftPair = {
  start: require('../assets/exercises/dumbbell-romanian-deadlift/start.webp'),
  finish: require('../assets/exercises/dumbbell-romanian-deadlift/finish.webp'),
};
const seatedPlateLoadedPulloverPair = {
  start: require('../assets/exercises/seated-plate-loaded-pullover/start.webp'),
  finish: require('../assets/exercises/seated-plate-loaded-pullover/finish.webp'),
};
const leverBeltSquatPair = {
  start: require('../assets/exercises/lever-belt-squat/start.webp'),
  finish: require('../assets/exercises/lever-belt-squat/finish.webp'),
};
const pendulumSquatMachinePair = {
  start: require('../assets/exercises/pendulum-squat-machine/start.webp'),
  finish: require('../assets/exercises/pendulum-squat-machine/finish.webp'),
};
const rollerReverseHyperextensionPair = {
  start: require('../assets/exercises/roller-reverse-hyperextension/start.webp'),
  finish: require('../assets/exercises/roller-reverse-hyperextension/finish.webp'),
};
const plateLoadedDeclineChestPressPair = {
  start: require('../assets/exercises/plate-loaded-decline-chest-press/start.webp'),
  finish: require('../assets/exercises/plate-loaded-decline-chest-press/finish.webp'),
};
const legPressCalfRaisePair = {
  start: require('../assets/exercises/leg-press-calf-raise/start.webp'),
  finish: require('../assets/exercises/leg-press-calf-raise/finish.webp'),
};
const donkeyCalfRaisePair = {
  start: require('../assets/exercises/donkey-calf-raise-machine/start.webp'),
  finish: require('../assets/exercises/donkey-calf-raise-machine/finish.webp'),
};
const kneelingGluteKickbackPair = {
  start: require('../assets/exercises/kneeling-glute-kickback-machine/start.webp'),
  finish: require('../assets/exercises/kneeling-glute-kickback-machine/finish.webp'),
};
const singleLegSeatedLegCurlPair = {
  start: require('../assets/exercises/single-leg-seated-leg-curl/start.webp'),
  finish: require('../assets/exercises/single-leg-seated-leg-curl/finish.webp'),
};
const singleArmPlateLoadedShoulderPair = {
  start: require('../assets/exercises/single-arm-plate-loaded-shoulder-press/start.webp'),
  finish: require('../assets/exercises/single-arm-plate-loaded-shoulder-press/finish.webp'),
};
const plateLoadedKneelingLegCurlPair = {
  start: require('../assets/exercises/plate-loaded-kneeling-leg-curl/start.webp'),
  finish: require('../assets/exercises/plate-loaded-kneeling-leg-curl/finish.webp'),
};
const kneelingAbWheelRolloutPair = {
  start: require('../assets/exercises/kneeling-ab-wheel-rollout/start.webp'),
  finish: require('../assets/exercises/kneeling-ab-wheel-rollout/finish.webp'),
};
const plateLoadedInclineChestPressPair = {
  start: require('../assets/exercises/plate-loaded-incline-chest-press/start.webp'),
  finish: require('../assets/exercises/plate-loaded-incline-chest-press/finish.webp'),
};
const plateLoadedVSquatPair = {
  start: require('../assets/exercises/plate-loaded-v-squat/start.webp'),
  finish: require('../assets/exercises/plate-loaded-v-squat/finish.webp'),
};
const sissySquatMachinePair = {
  start: require('../assets/exercises/sissy-squat-machine/start.webp'),
  finish: require('../assets/exercises/sissy-squat-machine/finish.webp'),
};
const singleArmLandminePressPair = {
  start: require('../assets/exercises/single-arm-landmine-press/start.webp'),
  finish: require('../assets/exercises/single-arm-landmine-press/finish.webp'),
};
const singleLegDumbbellRdlPair = {
  start: require('../assets/exercises/single-leg-dumbbell-rdl/start.webp'),
  finish: require('../assets/exercises/single-leg-dumbbell-rdl/finish.webp'),
};
const barbellRomanianDeadliftPair = {
  start: require('../assets/exercises/barbell-romanian-deadlift/start.webp'),
  finish: require('../assets/exercises/barbell-romanian-deadlift/finish.webp'),
};
const seatedLegCurlPair = {
  start: require('../assets/exercises/seated-leg-curl/start.webp'),
  finish: require('../assets/exercises/seated-leg-curl/finish.webp'),
};
const lyingLegCurlPair = {
  start: require('../assets/exercises/lying-leg-curl/start.webp'),
  finish: require('../assets/exercises/lying-leg-curl/finish.webp'),
};
const legExtensionPair = {
  start: require('../assets/exercises/leg-extension/start.webp'),
  finish: require('../assets/exercises/leg-extension/finish.webp'),
};
const bulgarianSplitSquatPair = {
  start: require('../assets/exercises/bulgarian-split-squat/start.webp'),
  finish: require('../assets/exercises/bulgarian-split-squat/finish.webp'),
};
const reverseLungePair = {
  start: require('../assets/exercises/dumbbell-reverse-lunge/start.webp'),
  finish: require('../assets/exercises/dumbbell-reverse-lunge/finish.webp'),
};
const dumbbellGobletPair = {
  start: require('../assets/exercises/goblet-squat/start.webp'),
  finish: require('../assets/exercises/goblet-squat/finish.webp'),
};
// Add reviewed female pairs by exact variant; register START and FINISH together.
const femalePairs: Readonly<
  Record<
    string,
    {
      start: ImageSourcePropType;
      finish: ImageSourcePropType;
    }
  >
> = {
  'standing-dual-cable-reverse-fly': {
    start: require('../assets/exercises/standing-dual-cable-reverse-fly/female/start.webp'),
    finish: require('../assets/exercises/standing-dual-cable-reverse-fly/female/finish.webp'),
  },
  'standing-cable-wood-chop-high-to-low': {
    start: require('../assets/exercises/standing-cable-wood-chop-high-to-low/female/start.webp'),
    finish: require('../assets/exercises/standing-cable-wood-chop-high-to-low/female/finish.webp'),
  },
  'cable-rope-pull-through': {
    start: require('../assets/exercises/cable-rope-pull-through/female/start.webp'),
    finish: require('../assets/exercises/cable-rope-pull-through/female/finish.webp'),
  },
  'upright-stationary-bike': {
    start: require('../assets/exercises/upright-stationary-bike/female/start.webp'),
    finish: require('../assets/exercises/upright-stationary-bike/female/finish.webp'),
  },
  'treadmill-walking': {
    start: require('../assets/exercises/treadmill-walking/female/start.webp'),
    finish: require('../assets/exercises/treadmill-walking/female/finish.webp'),
  },
  'dumbbell-shoulder-press': {
    start: require('../assets/exercises/dumbbell-shoulder-press/female/start.webp'),
    finish: require('../assets/exercises/dumbbell-shoulder-press/female/finish.webp'),
  },
  'barbell-overhead-press': {
    start: require('../assets/exercises/barbell-overhead-press/female/start.webp'),
    finish: require('../assets/exercises/barbell-overhead-press/female/finish.webp'),
  },
  'machine-shoulder-press': {
    start: require('../assets/exercises/machine-shoulder-press/female/start.webp'),
    finish: require('../assets/exercises/machine-shoulder-press/female/finish.webp'),
  },
  'dumbbell-lateral-raise': {
    start: require('../assets/exercises/dumbbell-lateral-raise/female/start.webp'),
    finish: require('../assets/exercises/dumbbell-lateral-raise/female/finish.webp'),
  },
  'cable-lateral-raise': {
    start: require('../assets/exercises/cable-lateral-raise/female/start.webp'),
    finish: require('../assets/exercises/cable-lateral-raise/female/finish.webp'),
  },
  'reverse-pec-deck': {
    start: require('../assets/exercises/reverse-pec-deck/female/start.webp'),
    finish: require('../assets/exercises/reverse-pec-deck/female/finish.webp'),
  },
  'barbell-bent-over-row': {
    start: require('../assets/exercises/barbell-bent-over-row/female/start.webp'),
    finish: require('../assets/exercises/barbell-bent-over-row/female/finish.webp'),
  },
  'one-arm-dumbbell-row': {
    start: require('../assets/exercises/one-arm-dumbbell-row/female/start.webp'),
    finish: require('../assets/exercises/one-arm-dumbbell-row/female/finish.webp'),
  },
  'chest-supported-dumbbell-row': {
    start: require('../assets/exercises/chest-supported-dumbbell-row/female/start.webp'),
    finish: require('../assets/exercises/chest-supported-dumbbell-row/female/finish.webp'),
  },
  'resistance-band-pull-apart': {
    start: require('../assets/exercises/resistance-band-pull-apart/female/start.webp'),
    finish: require('../assets/exercises/resistance-band-pull-apart/female/finish.webp'),
  },
  'pull-up': {
    start: require('../assets/exercises/pull-up/female/start.webp'),
    finish: require('../assets/exercises/pull-up/female/finish.webp'),
  },
  'assisted-pull-up': {
    start: require('../assets/exercises/assisted-pull-up/female/start.webp'),
    finish: require('../assets/exercises/assisted-pull-up/female/finish.webp'),
  },
  'cable-straight-arm-pulldown': {
    start: require('../assets/exercises/cable-straight-arm-pulldown/female/start.webp'),
    finish: require('../assets/exercises/cable-straight-arm-pulldown/female/finish.webp'),
  },
  'lat-pulldown-reverse-grip': {
    start: require('../assets/exercises/lat-pulldown-reverse-grip/female/start.webp'),
    finish: require('../assets/exercises/lat-pulldown-reverse-grip/female/finish.webp'),
  },
  'lat-pulldown-close-neutral-ergonomic-handle': {
    start: require('../assets/exercises/lat-pulldown-close-neutral-ergonomic-handle/female/start.webp'),
    finish: require('../assets/exercises/lat-pulldown-close-neutral-ergonomic-handle/female/finish.webp'),
  },
  'lat-pulldown-close-neutral-v-handle': {
    start: require('../assets/exercises/lat-pulldown-close-neutral-v-handle/female/start.webp'),
    finish: require('../assets/exercises/lat-pulldown-close-neutral-v-handle/female/finish.webp'),
  },
  'lat-pulldown-wide-pronated-bar': {
    start: require('../assets/exercises/lat-pulldown-wide-pronated-bar/female/start.webp'),
    finish: require('../assets/exercises/lat-pulldown-wide-pronated-bar/female/finish.webp'),
  },
  'seated-cable-row-close-neutral-v-handle': {
    start: require('../assets/exercises/seated-cable-row-close-neutral-v-handle/female/start.webp'),
    finish: require('../assets/exercises/seated-cable-row-close-neutral-v-handle/female/finish.webp'),
  },
  'machine-high-row': {
    start: require('../assets/exercises/machine-high-row/female/start.webp'),
    finish: require('../assets/exercises/machine-high-row/female/finish.webp'),
  },
  'push-up': {
    start: require('../assets/exercises/push-up/female/start.webp'),
    finish: require('../assets/exercises/push-up/female/finish.webp'),
  },
  'cable-chest-fly': {
    start: require('../assets/exercises/cable-chest-fly/female/start.webp'),
    finish: require('../assets/exercises/cable-chest-fly/female/finish.webp'),
  },
  'pec-deck-fly': {
    start: require('../assets/exercises/pec-deck-fly/female/start.webp'),
    finish: require('../assets/exercises/pec-deck-fly/female/finish.webp'),
  },
  'machine-chest-press': {
    start: require('../assets/exercises/machine-chest-press/female/start.webp'),
    finish: require('../assets/exercises/machine-chest-press/female/finish.webp'),
  },
  'incline-dumbbell-press': {
    start: require('../assets/exercises/incline-dumbbell-press/female/start.webp'),
    finish: require('../assets/exercises/incline-dumbbell-press/female/finish.webp'),
  },
  'dumbbell-bench-press': {
    start: require('../assets/exercises/dumbbell-bench-press/female/start.webp'),
    finish: require('../assets/exercises/dumbbell-bench-press/female/finish.webp'),
  },
  'incline-barbell-bench-press': {
    start: require('../assets/exercises/incline-barbell-bench-press/female/start.webp'),
    finish: require('../assets/exercises/incline-barbell-bench-press/female/finish.webp'),
  },
  'barbell-bench-press': {
    start: require('../assets/exercises/barbell-bench-press/female/start.webp'),
    finish: require('../assets/exercises/barbell-bench-press/female/finish.webp'),
  },
  'assisted-dip-machine': {
    start: require('../assets/exercises/assisted-dip-machine/female/start.webp'),
    finish: require('../assets/exercises/assisted-dip-machine/female/finish.webp'),
  },
  'close-grip-bench-press': {
    start: require('../assets/exercises/close-grip-bench-press/female/start.webp'),
    finish: require('../assets/exercises/close-grip-bench-press/female/finish.webp'),
  },
  'lying-barbell-triceps-extension': {
    start: require('../assets/exercises/lying-barbell-triceps-extension/female/start.webp'),
    finish: require('../assets/exercises/lying-barbell-triceps-extension/female/finish.webp'),
  },
  'dumbbell-overhead-triceps-extension': {
    start: require('../assets/exercises/dumbbell-overhead-triceps-extension/female/start.webp'),
    finish: require('../assets/exercises/dumbbell-overhead-triceps-extension/female/finish.webp'),
  },
  'overhead-cable-triceps-extension': {
    start: require('../assets/exercises/overhead-cable-triceps-extension/female/start.webp'),
    finish: require('../assets/exercises/overhead-cable-triceps-extension/female/finish.webp'),
  },
  'cable-triceps-pushdown': {
    start: require('../assets/exercises/cable-triceps-pushdown/female/start.webp'),
    finish: require('../assets/exercises/cable-triceps-pushdown/female/finish.webp'),
  },
  'cable-biceps-curl': {
    start: require('../assets/exercises/cable-biceps-curl/female/start.webp'),
    finish: require('../assets/exercises/cable-biceps-curl/female/finish.webp'),
  },
  'hammer-curl': {
    start: require('../assets/exercises/hammer-curl/female/start.webp'),
    finish: require('../assets/exercises/hammer-curl/female/finish.webp'),
  },
  'ez-bar-curl': {
    start: require('../assets/exercises/ez-bar-curl/female/start.webp'),
    finish: require('../assets/exercises/ez-bar-curl/female/finish.webp'),
  },
  'barbell-curl': {
    start: require('../assets/exercises/barbell-curl/female/start.webp'),
    finish: require('../assets/exercises/barbell-curl/female/finish.webp'),
  },
  'dumbbell-biceps-curl': {
    start: require('../assets/exercises/dumbbell-biceps-curl/female/start.webp'),
    finish: require('../assets/exercises/dumbbell-biceps-curl/female/finish.webp'),
  },
  'kettlebell-goblet-squat': {
    start: require('../assets/exercises/kettlebell-goblet-squat/female/start.webp'),
    finish: require('../assets/exercises/kettlebell-goblet-squat/female/finish.webp'),
  },
  'barbell-deadlift': {
    start: require('../assets/exercises/barbell-deadlift/female/start.webp'),
    finish: require('../assets/exercises/barbell-deadlift/female/finish.webp'),
  },
  'barbell-front-squat': {
    start: require('../assets/exercises/barbell-front-squat/female/start.webp'),
    finish: require('../assets/exercises/barbell-front-squat/female/finish.webp'),
  },
  'barbell-back-squat': {
    start: require('../assets/exercises/barbell-back-squat/female/start.webp'),
    finish: require('../assets/exercises/barbell-back-squat/female/finish.webp'),
  },
  'smith-machine-squat': {
    start: require('../assets/exercises/smith-machine-squat/female/start.webp'),
    finish: require('../assets/exercises/smith-machine-squat/female/finish.webp'),
  },
  'bulgarian-split-squat': {
    start: require('../assets/exercises/bulgarian-split-squat/female/start.webp'),
    finish: require('../assets/exercises/bulgarian-split-squat/female/finish.webp'),
  },
  'dumbbell-reverse-lunge': {
    start: require('../assets/exercises/dumbbell-reverse-lunge/female/start.webp'),
    finish: require('../assets/exercises/dumbbell-reverse-lunge/female/finish.webp'),
  },
  'dumbbell-floor-glute-bridge': {
    start: require('../assets/exercises/dumbbell-floor-glute-bridge/female/start.webp'),
    finish: require('../assets/exercises/dumbbell-floor-glute-bridge/female/finish.webp'),
  },
  'bodyweight-step-up': {
    start: require('../assets/exercises/bodyweight-step-up/female/start.webp'),
    finish: require('../assets/exercises/bodyweight-step-up/female/finish.webp'),
  },
  'standing-cable-anti-rotation-press': {
    start: require('../assets/exercises/standing-cable-anti-rotation-press/female/start.webp'),
    finish: require('../assets/exercises/standing-cable-anti-rotation-press/female/finish.webp'),
  },
  'farmers-carry': {
    start: require('../assets/exercises/farmers-carry/female/start.webp'),
    finish: require('../assets/exercises/farmers-carry/female/finish.webp'),
  },
  'plate-loaded-shrug-machine': {
    start: require('../assets/exercises/plate-loaded-shrug-machine/female/start.webp'),
    finish: require('../assets/exercises/plate-loaded-shrug-machine/female/finish.webp'),
  },
  'dumbbell-shrug': {
    start: require('../assets/exercises/dumbbell-shrug/female/start.webp'),
    finish: require('../assets/exercises/dumbbell-shrug/female/finish.webp'),
  },
  'back-extension': {
    start: require('../assets/exercises/back-extension/female/start.webp'),
    finish: require('../assets/exercises/back-extension/female/finish.webp'),
  },
  'cable-crunch': {
    start: require('../assets/exercises/cable-crunch/female/start.webp'),
    finish: require('../assets/exercises/cable-crunch/female/finish.webp'),
  },
  'hanging-knee-raise': {
    start: require('../assets/exercises/hanging-knee-raise/female/start.webp'),
    finish: require('../assets/exercises/hanging-knee-raise/female/finish.webp'),
  },
  'hanging-straight-leg-raise': {
    start: require('../assets/exercises/hanging-straight-leg-raise/female/start.webp'),
    finish: require('../assets/exercises/hanging-straight-leg-raise/female/finish.webp'),
  },
  'captains-chair-knee-raise': {
    start: require('../assets/exercises/captains-chair-knee-raise/female/start.webp'),
    finish: require('../assets/exercises/captains-chair-knee-raise/female/finish.webp'),
  },
  'bodyweight-squat': {
    start: require('../assets/exercises/bodyweight-squat/female/start.webp'),
    finish: require('../assets/exercises/bodyweight-squat/female/finish.webp'),
  },
  'bodyweight-inverted-row': {
    start: require('../assets/exercises/bodyweight-inverted-row/female/start.webp'),
    finish: require('../assets/exercises/bodyweight-inverted-row/female/finish.webp'),
  },
  'chest-supported-t-bar-row': {
    start: require('../assets/exercises/chest-supported-t-bar-row/female/start.webp'),
    finish: require('../assets/exercises/chest-supported-t-bar-row/female/finish.webp'),
  },
  'bodyweight-floor-crunch': {
    start: require('../assets/exercises/bodyweight-floor-crunch/female/start.webp'),
    finish: require('../assets/exercises/bodyweight-floor-crunch/female/finish.webp'),
  },
  'bent-over-resistance-band-row': {
    start: require('../assets/exercises/bent-over-resistance-band-row/female/start.webp'),
    finish: require('../assets/exercises/bent-over-resistance-band-row/female/finish.webp'),
  },
  'bodyweight-standing-calf-raise': {
    start: require('../assets/exercises/bodyweight-standing-calf-raise/female/start.webp'),
    finish: require('../assets/exercises/bodyweight-standing-calf-raise/female/finish.webp'),
  },
  'dumbbell-standing-calf-raise': {
    start: require('../assets/exercises/dumbbell-standing-calf-raise/female/start.webp'),
    finish: require('../assets/exercises/dumbbell-standing-calf-raise/female/finish.webp'),
  },
  'bodyweight-floor-reverse-crunch': {
    start: require('../assets/exercises/bodyweight-floor-reverse-crunch/female/start.webp'),
    finish: require('../assets/exercises/bodyweight-floor-reverse-crunch/female/finish.webp'),
  },
  'lying-dumbbell-triceps-extension': {
    start: require('../assets/exercises/lying-dumbbell-triceps-extension/female/start.webp'),
    finish: require('../assets/exercises/lying-dumbbell-triceps-extension/female/finish.webp'),
  },
  'barbell-sumo-deadlift': {
    start: require('../assets/exercises/barbell-sumo-deadlift/female/start.webp'),
    finish: require('../assets/exercises/barbell-sumo-deadlift/female/finish.webp'),
  },
  'seated-dumbbell-arnold-press': {
    start: require('../assets/exercises/seated-dumbbell-arnold-press/female/start.webp'),
    finish: require('../assets/exercises/seated-dumbbell-arnold-press/female/finish.webp'),
  },
  'bodyweight-reverse-lunge': {
    start: require('../assets/exercises/bodyweight-reverse-lunge/female/start.webp'),
    finish: require('../assets/exercises/bodyweight-reverse-lunge/female/finish.webp'),
  },
  'bodyweight-glute-bridge': {
    start: require('../assets/exercises/bodyweight-glute-bridge/female/start.webp'),
    finish: require('../assets/exercises/bodyweight-glute-bridge/female/finish.webp'),
  },
  'dead-bug': {
    start: require('../assets/exercises/dead-bug/female/start.webp'),
    finish: require('../assets/exercises/dead-bug/female/finish.webp'),
  },
  'bird-dog': {
    start: require('../assets/exercises/bird-dog/female/start.webp'),
    finish: require('../assets/exercises/bird-dog/female/finish.webp'),
  },
  plank: {
    start: require('../assets/exercises/plank/female/start.webp'),
    finish: require('../assets/exercises/plank/female/finish.webp'),
  },
  'kettlebell-swing': {
    start: require('../assets/exercises/kettlebell-swing/female/start.webp'),
    finish: require('../assets/exercises/kettlebell-swing/female/finish.webp'),
  },
  'standing-cable-hip-adduction': {
    start: require('../assets/exercises/standing-cable-hip-adduction/female/start.webp'),
    finish: require('../assets/exercises/standing-cable-hip-adduction/female/finish.webp'),
  },
  'machine-hip-adduction': {
    start: require('../assets/exercises/machine-hip-adduction/female/start.webp'),
    finish: require('../assets/exercises/machine-hip-adduction/female/finish.webp'),
  },
  'cable-rope-face-pull': {
    start: require('../assets/exercises/cable-rope-face-pull/female/start.webp'),
    finish: require('../assets/exercises/cable-rope-face-pull/female/finish.webp'),
  },
  'machine-hack-squat': {
    start: require('../assets/exercises/machine-hack-squat/female/start.webp'),
    finish: require('../assets/exercises/machine-hack-squat/female/finish.webp'),
  },
  'standing-cable-hip-abduction': {
    start: require('../assets/exercises/standing-cable-hip-abduction/female/start.webp'),
    finish: require('../assets/exercises/standing-cable-hip-abduction/female/finish.webp'),
  },
  'machine-hip-abduction': {
    start: require('../assets/exercises/machine-hip-abduction/female/start.webp'),
    finish: require('../assets/exercises/machine-hip-abduction/female/finish.webp'),
  },
  'seated-calf-raise': {
    start: require('../assets/exercises/seated-calf-raise/female/start.webp'),
    finish: require('../assets/exercises/seated-calf-raise/female/finish.webp'),
  },
  'standing-calf-raise': {
    start: require('../assets/exercises/standing-calf-raise/female/start.webp'),
    finish: require('../assets/exercises/standing-calf-raise/female/finish.webp'),
  },
  'cable-glute-kickback': {
    start: require('../assets/exercises/cable-glute-kickback/female/start.webp'),
    finish: require('../assets/exercises/cable-glute-kickback/female/finish.webp'),
  },
  'machine-hip-thrust': {
    start: require('../assets/exercises/machine-hip-thrust/female/start.webp'),
    finish: require('../assets/exercises/machine-hip-thrust/female/finish.webp'),
  },
  'parallel-bar-dip': {
    start: require('../assets/exercises/parallel-bar-dip/female/start.webp'),
    finish: require('../assets/exercises/parallel-bar-dip/female/finish.webp'),
  },
  'flat-dumbbell-fly': {
    start: require('../assets/exercises/flat-dumbbell-fly/female/start.webp'),
    finish: require('../assets/exercises/flat-dumbbell-fly/female/finish.webp'),
  },
  'machine-lateral-raise': {
    start: require('../assets/exercises/machine-lateral-raise/female/start.webp'),
    finish: require('../assets/exercises/machine-lateral-raise/female/finish.webp'),
  },
  'ez-bar-preacher-curl': {
    start: require('../assets/exercises/ez-bar-preacher-curl/female/start.webp'),
    finish: require('../assets/exercises/ez-bar-preacher-curl/female/finish.webp'),
  },
  'incline-smith-machine-press': {
    start: require('../assets/exercises/incline-smith-machine-press/female/start.webp'),
    finish: require('../assets/exercises/incline-smith-machine-press/female/finish.webp'),
  },
  'chin-up': {
    start: require('../assets/exercises/chin-up/female/start.webp'),
    finish: require('../assets/exercises/chin-up/female/finish.webp'),
  },
  'incline-push-up': {
    start: require('../assets/exercises/incline-push-up/female/start.webp'),
    finish: require('../assets/exercises/incline-push-up/female/finish.webp'),
  },
  'elliptical-trainer': {
    start: require('../assets/exercises/elliptical-trainer/female/start.webp'),
    finish: require('../assets/exercises/elliptical-trainer/female/finish.webp'),
  },
  'treadmill-running': {
    start: require('../assets/exercises/treadmill-running/female/start.webp'),
    finish: require('../assets/exercises/treadmill-running/female/finish.webp'),
  },
  'indoor-rowing': {
    start: require('../assets/exercises/indoor-rowing/female/start.webp'),
    finish: require('../assets/exercises/indoor-rowing/female/finish.webp'),
  },
  'vertical-leg-press': {
    start: require('../assets/exercises/vertical-leg-press/female/start.webp'),
    finish: require('../assets/exercises/vertical-leg-press/female/finish.webp'),
  },
  'standing-leg-curl': {
    start: require('../assets/exercises/standing-leg-curl/female/start.webp'),
    finish: require('../assets/exercises/standing-leg-curl/female/finish.webp'),
  },
  'glute-ham-raise': {
    start: require('../assets/exercises/glute-ham-raise/female/start.webp'),
    finish: require('../assets/exercises/glute-ham-raise/female/finish.webp'),
  },
  'seated-abdominal-crunch': {
    start: require('../assets/exercises/seated-abdominal-crunch/female/start.webp'),
    finish: require('../assets/exercises/seated-abdominal-crunch/female/finish.webp'),
  },
  'rotary-torso': {
    start: require('../assets/exercises/rotary-torso/female/start.webp'),
    finish: require('../assets/exercises/rotary-torso/female/finish.webp'),
  },
  'selectorized-preacher-curl': {
    start: require('../assets/exercises/selectorized-preacher-curl/female/start.webp'),
    finish: require('../assets/exercises/selectorized-preacher-curl/female/finish.webp'),
  },
  'standing-ski-erg': {
    start: require('../assets/exercises/standing-ski-erg/female/start.webp'),
    finish: require('../assets/exercises/standing-ski-erg/female/finish.webp'),
  },
  'recumbent-bike': {
    start: require('../assets/exercises/recumbent-bike/female/start.webp'),
    finish: require('../assets/exercises/recumbent-bike/female/finish.webp'),
  },
  'seated-triceps-press': {
    start: require('../assets/exercises/seated-triceps-press/female/start.webp'),
    finish: require('../assets/exercises/seated-triceps-press/female/finish.webp'),
  },
  'machine-seated-back-extension': {
    start: require('../assets/exercises/machine-seated-back-extension/female/start.webp'),
    finish: require('../assets/exercises/machine-seated-back-extension/female/finish.webp'),
  },
  'stair-climbing': {
    start: require('../assets/exercises/stair-climbing/female/start.webp'),
    finish: require('../assets/exercises/stair-climbing/female/finish.webp'),
  },
  'barbell-hip-thrust': {
    start: require('../assets/exercises/barbell-hip-thrust/female/start.webp'),
    finish: require('../assets/exercises/barbell-hip-thrust/female/finish.webp'),
  },
  'barbell-romanian-deadlift': {
    start: require('../assets/exercises/barbell-romanian-deadlift/female/start.webp'),
    finish: require('../assets/exercises/barbell-romanian-deadlift/female/finish.webp'),
  },
  'dumbbell-romanian-deadlift': {
    start: require('../assets/exercises/dumbbell-romanian-deadlift/female/start.webp'),
    finish: require('../assets/exercises/dumbbell-romanian-deadlift/female/finish.webp'),
  },
  'seated-plate-loaded-pullover': {
    start: require('../assets/exercises/seated-plate-loaded-pullover/female/start.webp'),
    finish: require('../assets/exercises/seated-plate-loaded-pullover/female/finish.webp'),
  },
  'lever-belt-squat': {
    start: require('../assets/exercises/lever-belt-squat/female/start.webp'),
    finish: require('../assets/exercises/lever-belt-squat/female/finish.webp'),
  },
  'pendulum-squat-machine': {
    start: require('../assets/exercises/pendulum-squat-machine/female/start.webp'),
    finish: require('../assets/exercises/pendulum-squat-machine/female/finish.webp'),
  },
  'roller-reverse-hyperextension': {
    start: require('../assets/exercises/roller-reverse-hyperextension/female/start.webp'),
    finish: require('../assets/exercises/roller-reverse-hyperextension/female/finish.webp'),
  },
  'plate-loaded-decline-chest-press': {
    start: require('../assets/exercises/plate-loaded-decline-chest-press/female/start.webp'),
    finish: require('../assets/exercises/plate-loaded-decline-chest-press/female/finish.webp'),
  },
  'leg-press-calf-raise': {
    start: require('../assets/exercises/leg-press-calf-raise/female/start.webp'),
    finish: require('../assets/exercises/leg-press-calf-raise/female/finish.webp'),
  },
  'donkey-calf-raise-machine': {
    start: require('../assets/exercises/donkey-calf-raise-machine/female/start.webp'),
    finish: require('../assets/exercises/donkey-calf-raise-machine/female/finish.webp'),
  },
  'kneeling-glute-kickback-machine': {
    start: require('../assets/exercises/kneeling-glute-kickback-machine/female/start.webp'),
    finish: require('../assets/exercises/kneeling-glute-kickback-machine/female/finish.webp'),
  },
  'single-leg-seated-leg-curl': {
    start: require('../assets/exercises/single-leg-seated-leg-curl/female/start.webp'),
    finish: require('../assets/exercises/single-leg-seated-leg-curl/female/finish.webp'),
  },
  'single-arm-plate-loaded-shoulder-press': {
    start: require('../assets/exercises/single-arm-plate-loaded-shoulder-press/female/start.webp'),
    finish: require('../assets/exercises/single-arm-plate-loaded-shoulder-press/female/finish.webp'),
  },
  'plate-loaded-kneeling-leg-curl': {
    start: require('../assets/exercises/plate-loaded-kneeling-leg-curl/female/start.webp'),
    finish: require('../assets/exercises/plate-loaded-kneeling-leg-curl/female/finish.webp'),
  },
  'kneeling-ab-wheel-rollout': {
    start: require('../assets/exercises/kneeling-ab-wheel-rollout/female/start.webp'),
    finish: require('../assets/exercises/kneeling-ab-wheel-rollout/female/finish.webp'),
  },
  'plate-loaded-incline-chest-press': {
    start: require('../assets/exercises/plate-loaded-incline-chest-press/female/start.webp'),
    finish: require('../assets/exercises/plate-loaded-incline-chest-press/female/finish.webp'),
  },
  'plate-loaded-v-squat': {
    start: require('../assets/exercises/plate-loaded-v-squat/female/start.webp'),
    finish: require('../assets/exercises/plate-loaded-v-squat/female/finish.webp'),
  },
  'sissy-squat-machine': {
    start: require('../assets/exercises/sissy-squat-machine/female/start.webp'),
    finish: require('../assets/exercises/sissy-squat-machine/female/finish.webp'),
  },
  'single-arm-landmine-press': {
    start: require('../assets/exercises/single-arm-landmine-press/female/start.webp'),
    finish: require('../assets/exercises/single-arm-landmine-press/female/finish.webp'),
  },
  'single-leg-dumbbell-rdl': {
    start: require('../assets/exercises/single-leg-dumbbell-rdl/female/start.webp'),
    finish: require('../assets/exercises/single-leg-dumbbell-rdl/female/finish.webp'),
  },
  'seated-leg-curl': {
    start: require('../assets/exercises/seated-leg-curl/female/start.webp'),
    finish: require('../assets/exercises/seated-leg-curl/female/finish.webp'),
  },
  'lying-leg-curl': {
    start: require('../assets/exercises/lying-leg-curl/female/start.webp'),
    finish: require('../assets/exercises/lying-leg-curl/female/finish.webp'),
  },
  'leg-extension': {
    start: require('../assets/exercises/leg-extension/female/start.webp'),
    finish: require('../assets/exercises/leg-extension/female/finish.webp'),
  },
  'leg-press': {
    start: require('../assets/exercises/leg-press/female/start.webp'),
    finish: require('../assets/exercises/leg-press/female/finish.webp'),
  },
  'goblet-squat': {
    start: require('../assets/exercises/goblet-squat/female/start.webp'),
    finish: require('../assets/exercises/goblet-squat/female/finish.webp'),
  },
};
const kettlebellGobletPair = {
  start: require('../assets/exercises/kettlebell-goblet-squat/start.webp'),
  finish: require('../assets/exercises/kettlebell-goblet-squat/finish.webp'),
};
const ergonomic = 'lat-pulldown-close-neutral-ergonomic-handle';
const pair = {
  start: require('../assets/exercises/lat-pulldown-close-neutral-ergonomic-handle/start.webp'),
  finish: require('../assets/exercises/lat-pulldown-close-neutral-ergonomic-handle/finish.webp'),
};
const vHandlePair = {
  start: require('../assets/exercises/lat-pulldown-close-neutral-v-handle/start.webp'),
  finish: require('../assets/exercises/lat-pulldown-close-neutral-v-handle/finish.webp'),
};
const wideBarPair = {
  start: require('../assets/exercises/lat-pulldown-wide-pronated-bar/start.webp'),
  finish: require('../assets/exercises/lat-pulldown-wide-pronated-bar/finish.webp'),
};
const reverseGripPair = {
  start: require('../assets/exercises/lat-pulldown-reverse-grip/start.webp'),
  finish: require('../assets/exercises/lat-pulldown-reverse-grip/finish.webp'),
};
const seatedRowPair = {
  start: require('../assets/exercises/seated-cable-row-close-neutral-v-handle/start.webp'),
  finish: require('../assets/exercises/seated-cable-row-close-neutral-v-handle/finish.webp'),
};
const oneArmRowPair = {
  start: require('../assets/exercises/one-arm-dumbbell-row/start.webp'),
  finish: require('../assets/exercises/one-arm-dumbbell-row/finish.webp'),
};
const chestSupportedRowPair = {
  start: require('../assets/exercises/chest-supported-dumbbell-row/start.webp'),
  finish: require('../assets/exercises/chest-supported-dumbbell-row/finish.webp'),
};
const barbellRowPair = {
  start: require('../assets/exercises/barbell-bent-over-row/start.webp'),
  finish: require('../assets/exercises/barbell-bent-over-row/finish.webp'),
};
const pullUpPair = {
  start: require('../assets/exercises/pull-up/start.webp'),
  finish: require('../assets/exercises/pull-up/finish.webp'),
};
const assistedPullUpPair = {
  start: require('../assets/exercises/assisted-pull-up/start.webp'),
  finish: require('../assets/exercises/assisted-pull-up/finish.webp'),
};
const highRowPair = {
  start: require('../assets/exercises/machine-high-row/start.webp'),
  finish: require('../assets/exercises/machine-high-row/finish.webp'),
};
const straightArmPair = {
  start: require('../assets/exercises/cable-straight-arm-pulldown/start.webp'),
  finish: require('../assets/exercises/cable-straight-arm-pulldown/finish.webp'),
};
const smithSquatPair = {
  start: require('../assets/exercises/smith-machine-squat/start.webp'),
  finish: require('../assets/exercises/smith-machine-squat/finish.webp'),
};
const legPressPair = {
  start: require('../assets/exercises/leg-press/start.webp'),
  finish: require('../assets/exercises/leg-press/finish.webp'),
};
const frontSquatPair = {
  start: require('../assets/exercises/barbell-front-squat/start.webp'),
  finish: require('../assets/exercises/barbell-front-squat/finish.webp'),
};
const backSquatPair = {
  start: require('../assets/exercises/barbell-back-squat/start.webp'),
  finish: require('../assets/exercises/barbell-back-squat/finish.webp'),
};
const pushUpPair = {
  start: require('../assets/exercises/push-up/start.webp'),
  finish: require('../assets/exercises/push-up/finish.webp'),
};
const pecDeckPair = {
  start: require('../assets/exercises/pec-deck-fly/start.webp'),
  finish: require('../assets/exercises/pec-deck-fly/finish.webp'),
};
const cableChestFlyPair = {
  start: require('../assets/exercises/cable-chest-fly/start.webp'),
  finish: require('../assets/exercises/cable-chest-fly/finish.webp'),
};
const machineChestPair = {
  start: require('../assets/exercises/machine-chest-press/start.webp'),
  finish: require('../assets/exercises/machine-chest-press/finish.webp'),
};
const dumbbellBenchPair = {
  start: require('../assets/exercises/dumbbell-bench-press/start.webp'),
  finish: require('../assets/exercises/dumbbell-bench-press/finish.webp'),
};
const inclinePressPair = {
  start: require('../assets/exercises/incline-dumbbell-press/start.webp'),
  finish: require('../assets/exercises/incline-dumbbell-press/finish.webp'),
};
const inclineBarbellPair = {
  start: require('../assets/exercises/incline-barbell-bench-press/start.webp'),
  finish: require('../assets/exercises/incline-barbell-bench-press/finish.webp'),
};
const benchPressPair = {
  start: require('../assets/exercises/barbell-bench-press/start.webp'),
  finish: require('../assets/exercises/barbell-bench-press/finish.webp'),
};
const assistedDipPair = {
  start: require('../assets/exercises/assisted-dip-machine/start.webp'),
  finish: require('../assets/exercises/assisted-dip-machine/finish.webp'),
};
const lyingTricepsPair = {
  start: require('../assets/exercises/lying-barbell-triceps-extension/start.webp'),
  finish: require('../assets/exercises/lying-barbell-triceps-extension/finish.webp'),
};
const closeGripBenchPair = {
  start: require('../assets/exercises/close-grip-bench-press/start.webp'),
  finish: require('../assets/exercises/close-grip-bench-press/finish.webp'),
};
const overheadDumbbellTricepsPair = {
  start: require('../assets/exercises/dumbbell-overhead-triceps-extension/start.webp'),
  finish: require('../assets/exercises/dumbbell-overhead-triceps-extension/finish.webp'),
};
const overheadCableTricepsPair = {
  start: require('../assets/exercises/overhead-cable-triceps-extension/start.webp'),
  finish: require('../assets/exercises/overhead-cable-triceps-extension/finish.webp'),
};
const tricepsPushdownPair = {
  start: require('../assets/exercises/cable-triceps-pushdown/start.webp'),
  finish: require('../assets/exercises/cable-triceps-pushdown/finish.webp'),
};
const cableCurlPair = {
  start: require('../assets/exercises/cable-biceps-curl/start.webp'),
  finish: require('../assets/exercises/cable-biceps-curl/finish.webp'),
};
const hammerCurlPair = {
  start: require('../assets/exercises/hammer-curl/start.webp'),
  finish: require('../assets/exercises/hammer-curl/finish.webp'),
};
const ezBarCurlPair = {
  start: require('../assets/exercises/ez-bar-curl/start.webp'),
  finish: require('../assets/exercises/ez-bar-curl/finish.webp'),
};
const barbellCurlPair = {
  start: require('../assets/exercises/barbell-curl/start.webp'),
  finish: require('../assets/exercises/barbell-curl/finish.webp'),
};
const dumbbellCurlPair = {
  start: require('../assets/exercises/dumbbell-biceps-curl/start.webp'),
  finish: require('../assets/exercises/dumbbell-biceps-curl/finish.webp'),
};
const bandPullApartPair = {
  start: require('../assets/exercises/resistance-band-pull-apart/start.webp'),
  finish: require('../assets/exercises/resistance-band-pull-apart/finish.webp'),
};
const reversePecDeckPair = {
  start: require('../assets/exercises/reverse-pec-deck/start.webp'),
  finish: require('../assets/exercises/reverse-pec-deck/finish.webp'),
};
const cableLateralRaisePair = {
  start: require('../assets/exercises/cable-lateral-raise/start.webp'),
  finish: require('../assets/exercises/cable-lateral-raise/finish.webp'),
};
const lateralRaisePair = {
  start: require('../assets/exercises/dumbbell-lateral-raise/start.webp'),
  finish: require('../assets/exercises/dumbbell-lateral-raise/finish.webp'),
};
const machineShoulderPressPair = {
  start: require('../assets/exercises/machine-shoulder-press/start.webp'),
  finish: require('../assets/exercises/machine-shoulder-press/finish.webp'),
};
const overheadPressPair = {
  start: require('../assets/exercises/barbell-overhead-press/start.webp'),
  finish: require('../assets/exercises/barbell-overhead-press/finish.webp'),
};
const shoulderPressPair = {
  start: require('../assets/exercises/dumbbell-shoulder-press/start.webp'),
  finish: require('../assets/exercises/dumbbell-shoulder-press/finish.webp'),
};
const deadliftPair = {
  start: require('../assets/exercises/barbell-deadlift/start.webp'),
  finish: require('../assets/exercises/barbell-deadlift/finish.webp'),
};
const attachment = require('../assets/exercises/lat-pulldown-close-neutral-ergonomic-handle/attachment.webp');
const vHandleAttachment = require('../assets/exercises/lat-pulldown-close-neutral-v-handle/attachment.webp');
const wideBarAttachment = require('../assets/exercises/lat-pulldown-wide-pronated-bar/attachment.webp');

export function resolveExerciseArtwork(
  variantId: string,
  phase: 'start' | 'finish',
  model: 'male' | 'female',
): ImageSourcePropType | null {
  if (model === 'female') return femalePairs[variantId]?.[phase] ?? null;
  if (model !== 'male') return null;
  if (variantId === 'upright-stationary-bike') return uprightBikePair[phase];
  if (variantId === 'treadmill-walking') return treadmillPair[phase];
  if (variantId === 'dumbbell-floor-glute-bridge')
    return floorBridgePair[phase];
  if (variantId === 'bodyweight-step-up') return stepUpPair[phase];
  if (variantId === 'standing-cable-anti-rotation-press')
    return pallofPair[phase];
  if (variantId === 'farmers-carry') return farmersCarryPair[phase];
  if (variantId === 'plate-loaded-shrug-machine')
    return plateLoadedShrugPair[phase];
  if (variantId === 'dumbbell-shrug') return shrugPair[phase];
  if (variantId === 'back-extension') return backExtensionPair[phase];
  if (variantId === 'cable-crunch') return cableCrunchPair[phase];
  if (variantId === 'hanging-knee-raise') return kneeRaisePair[phase];
  if (variantId === 'hanging-straight-leg-raise')
    return straightLegRaisePair[phase];
  if (variantId === 'captains-chair-knee-raise') return captainChairPair[phase];
  if (variantId === 'bodyweight-squat') return bodyweightSquatPair[phase];
  if (variantId === 'bodyweight-inverted-row')
    return bodyweightInvertedRowPair[phase];
  if (variantId === 'chest-supported-t-bar-row')
    return chestSupportedTBarRowPair[phase];
  if (variantId === 'bodyweight-floor-crunch')
    return bodyweightFloorCrunchPair[phase];
  if (variantId === 'bent-over-resistance-band-row')
    return bentOverResistanceBandRowPair[phase];
  if (variantId === 'bodyweight-standing-calf-raise')
    return bodyweightStandingCalfRaisePair[phase];
  if (variantId === 'dumbbell-standing-calf-raise')
    return dumbbellStandingCalfRaisePair[phase];
  if (variantId === 'bodyweight-floor-reverse-crunch')
    return bodyweightFloorReverseCrunchPair[phase];
  if (variantId === 'lying-dumbbell-triceps-extension')
    return lyingDumbbellTricepsExtensionPair[phase];
  if (variantId === 'barbell-sumo-deadlift')
    return barbellSumoDeadliftPair[phase];
  if (variantId === 'seated-dumbbell-arnold-press')
    return seatedDumbbellArnoldPressPair[phase];
  if (variantId === 'bodyweight-reverse-lunge')
    return bodyweightReverseLungePair[phase];
  if (variantId === 'bodyweight-glute-bridge')
    return bodyweightGluteBridgePair[phase];
  if (variantId === 'dead-bug') return deadBugPair[phase];
  if (variantId === 'bird-dog') return birdDogPair[phase];
  if (variantId === 'plank') return plankPair[phase];
  if (variantId === 'kettlebell-swing') return kettlebellSwingPair[phase];
  if (variantId === 'standing-cable-hip-adduction')
    return standingCableHipAdductionPair[phase];
  if (variantId === 'machine-hip-adduction') return hipAdductionPair[phase];
  if (variantId === 'cable-rope-face-pull') return cableRopeFacePullPair[phase];
  if (variantId === 'standing-dual-cable-reverse-fly')
    return {
      start: require('../assets/exercises/standing-dual-cable-reverse-fly/start.webp'),
      finish: require('../assets/exercises/standing-dual-cable-reverse-fly/finish.webp'),
    }[phase];
  if (variantId === 'standing-cable-wood-chop-high-to-low')
    return {
      start: require('../assets/exercises/standing-cable-wood-chop-high-to-low/start.webp'),
      finish: require('../assets/exercises/standing-cable-wood-chop-high-to-low/finish.webp'),
    }[phase];
  if (variantId === 'cable-rope-pull-through')
    return {
      start: require('../assets/exercises/cable-rope-pull-through/start.webp'),
      finish: require('../assets/exercises/cable-rope-pull-through/finish.webp'),
    }[phase];
  if (variantId === 'machine-hack-squat') return machineHackSquatPair[phase];
  if (variantId === 'standing-cable-hip-abduction')
    return standingCableHipAbductionPair[phase];
  if (variantId === 'machine-hip-abduction') return hipAbductionPair[phase];
  if (variantId === 'seated-calf-raise') return seatedCalfPair[phase];
  if (variantId === 'standing-calf-raise') return standingCalfPair[phase];
  if (variantId === 'cable-glute-kickback') return cableKickbackPair[phase];
  if (variantId === 'machine-hip-thrust') return machineHipThrustPair[phase];
  if (variantId === 'parallel-bar-dip') return parallelBarDipPair[phase];
  if (variantId === 'flat-dumbbell-fly') return flatDumbbellFlyPair[phase];
  if (variantId === 'machine-lateral-raise')
    return machineLateralRaisePair[phase];
  if (variantId === 'ez-bar-preacher-curl') return ezBarPreacherCurlPair[phase];
  if (variantId === 'incline-smith-machine-press')
    return inclineSmithMachinePressPair[phase];
  if (variantId === 'chin-up') return chinUpPair[phase];
  if (variantId === 'incline-push-up') return inclinePushUpPair[phase];
  if (variantId === 'elliptical-trainer') return ellipticalTrainerPair[phase];
  if (variantId === 'treadmill-running') return treadmillRunningPair[phase];
  if (variantId === 'indoor-rowing') return indoorRowingPair[phase];
  if (variantId === 'vertical-leg-press') return verticalLegPressPair[phase];
  if (variantId === 'standing-leg-curl') return standingLegCurlPair[phase];
  if (variantId === 'glute-ham-raise') return gluteHamRaisePair[phase];
  if (variantId === 'seated-abdominal-crunch')
    return seatedAbdominalCrunchPair[phase];
  if (variantId === 'rotary-torso') return rotaryTorsoPair[phase];
  if (variantId === 'selectorized-preacher-curl')
    return selectorizedPreacherCurlPair[phase];
  if (variantId === 'standing-ski-erg') return standingSkiErgPair[phase];
  if (variantId === 'recumbent-bike') return recumbentBikePair[phase];
  if (variantId === 'seated-triceps-press')
    return seatedTricepsPressPair[phase];
  if (variantId === 'machine-seated-back-extension')
    return seatedBackExtensionPair[phase];
  if (variantId === 'stair-climbing') return stairClimbingPair[phase];
  if (variantId === 'barbell-hip-thrust') return hipThrustPair[phase];
  if (variantId === 'seated-plate-loaded-pullover')
    return seatedPlateLoadedPulloverPair[phase];
  if (variantId === 'lever-belt-squat') return leverBeltSquatPair[phase];
  if (variantId === 'pendulum-squat-machine')
    return pendulumSquatMachinePair[phase];
  if (variantId === 'roller-reverse-hyperextension')
    return rollerReverseHyperextensionPair[phase];
  if (variantId === 'plate-loaded-decline-chest-press')
    return plateLoadedDeclineChestPressPair[phase];
  if (variantId === 'leg-press-calf-raise') return legPressCalfRaisePair[phase];
  if (variantId === 'donkey-calf-raise-machine')
    return donkeyCalfRaisePair[phase];
  if (variantId === 'kneeling-glute-kickback-machine')
    return kneelingGluteKickbackPair[phase];
  if (variantId === 'single-leg-seated-leg-curl')
    return singleLegSeatedLegCurlPair[phase];
  if (variantId === 'single-arm-plate-loaded-shoulder-press')
    return singleArmPlateLoadedShoulderPair[phase];
  if (variantId === 'plate-loaded-kneeling-leg-curl')
    return plateLoadedKneelingLegCurlPair[phase];
  if (variantId === 'kneeling-ab-wheel-rollout')
    return kneelingAbWheelRolloutPair[phase];
  if (variantId === 'plate-loaded-incline-chest-press')
    return plateLoadedInclineChestPressPair[phase];
  if (variantId === 'plate-loaded-v-squat') return plateLoadedVSquatPair[phase];
  if (variantId === 'sissy-squat-machine') return sissySquatMachinePair[phase];
  if (variantId === 'single-arm-landmine-press')
    return singleArmLandminePressPair[phase];
  if (variantId === 'single-leg-dumbbell-rdl')
    return singleLegDumbbellRdlPair[phase];
  if (variantId === 'dumbbell-romanian-deadlift')
    return dumbbellRomanianDeadliftPair[phase];
  if (variantId === 'barbell-romanian-deadlift')
    return barbellRomanianDeadliftPair[phase];
  if (variantId === 'seated-leg-curl') return seatedLegCurlPair[phase];
  if (variantId === 'lying-leg-curl') return lyingLegCurlPair[phase];
  if (variantId === 'leg-extension') return legExtensionPair[phase];
  if (variantId === 'bulgarian-split-squat')
    return bulgarianSplitSquatPair[phase];
  if (variantId === 'dumbbell-reverse-lunge') return reverseLungePair[phase];
  if (variantId === 'goblet-squat') return dumbbellGobletPair[phase];
  if (variantId === 'kettlebell-goblet-squat')
    return kettlebellGobletPair[phase];
  if (variantId === ergonomic) return pair[phase];
  if (variantId === 'lat-pulldown-close-neutral-v-handle')
    return vHandlePair[phase];
  if (variantId === 'lat-pulldown-wide-pronated-bar') return wideBarPair[phase];
  if (variantId === 'lat-pulldown-reverse-grip') return reverseGripPair[phase];
  if (variantId === 'seated-cable-row-close-neutral-v-handle')
    return seatedRowPair[phase];
  if (variantId === 'one-arm-dumbbell-row') return oneArmRowPair[phase];
  if (variantId === 'chest-supported-dumbbell-row')
    return chestSupportedRowPair[phase];
  if (variantId === 'barbell-bent-over-row') return barbellRowPair[phase];
  if (variantId === 'dumbbell-lateral-raise') return lateralRaisePair[phase];
  if (variantId === 'cable-lateral-raise') return cableLateralRaisePair[phase];
  if (variantId === 'reverse-pec-deck') return reversePecDeckPair[phase];
  if (variantId === 'resistance-band-pull-apart')
    return bandPullApartPair[phase];
  if (variantId === 'barbell-curl') return barbellCurlPair[phase];
  if (variantId === 'ez-bar-curl') return ezBarCurlPair[phase];
  if (variantId === 'hammer-curl') return hammerCurlPair[phase];
  if (variantId === 'cable-biceps-curl') return cableCurlPair[phase];
  if (variantId === 'smith-machine-squat') return smithSquatPair[phase];
  if (variantId === 'leg-press') return legPressPair[phase];
  if (variantId === 'barbell-front-squat') return frontSquatPair[phase];
  if (variantId === 'barbell-back-squat') return backSquatPair[phase];
  if (variantId === 'push-up') return pushUpPair[phase];
  if (variantId === 'pec-deck-fly') return pecDeckPair[phase];
  if (variantId === 'cable-chest-fly') return cableChestFlyPair[phase];
  if (variantId === 'machine-chest-press') return machineChestPair[phase];
  if (variantId === 'dumbbell-bench-press') return dumbbellBenchPair[phase];
  if (variantId === 'incline-dumbbell-press') return inclinePressPair[phase];
  if (variantId === 'incline-barbell-bench-press')
    return inclineBarbellPair[phase];
  if (variantId === 'barbell-bench-press') return benchPressPair[phase];
  if (variantId === 'assisted-dip-machine') return assistedDipPair[phase];
  if (variantId === 'lying-barbell-triceps-extension')
    return lyingTricepsPair[phase];
  if (variantId === 'close-grip-bench-press') return closeGripBenchPair[phase];
  if (variantId === 'dumbbell-overhead-triceps-extension')
    return overheadDumbbellTricepsPair[phase];
  if (variantId === 'overhead-cable-triceps-extension')
    return overheadCableTricepsPair[phase];
  if (variantId === 'cable-triceps-pushdown') return tricepsPushdownPair[phase];
  if (variantId === 'dumbbell-biceps-curl') return dumbbellCurlPair[phase];
  if (variantId === 'machine-shoulder-press')
    return machineShoulderPressPair[phase];
  if (variantId === 'barbell-overhead-press') return overheadPressPair[phase];
  if (variantId === 'dumbbell-shoulder-press') return shoulderPressPair[phase];
  if (variantId === 'barbell-deadlift') return deadliftPair[phase];
  if (variantId === 'pull-up') return pullUpPair[phase];
  if (variantId === 'assisted-pull-up') return assistedPullUpPair[phase];
  if (variantId === 'machine-high-row') return highRowPair[phase];
  if (variantId === 'cable-straight-arm-pulldown')
    return straightArmPair[phase];
  return null;
}

// Whole-image placement in the shared square contain frame. Calibrated to
// this selected pair's fixed equipment; preserve aspect ratio and source bytes.
export function resolveAttachmentArtwork(
  variantId: string,
): ImageSourcePropType | null {
  if (variantId === 'standing-dual-cable-reverse-fly')
    return require('../assets/equipment/single-d-handle.webp');
  if (variantId === 'standing-cable-wood-chop-high-to-low')
    return require('../assets/equipment/single-d-handle.webp');
  if (variantId === 'cable-rope-pull-through')
    return require('../assets/equipment/triceps-rope.webp');
  if (variantId === 'cable-rope-face-pull')
    return require('../assets/equipment/triceps-rope.webp');
  if (variantId === ergonomic) return attachment;
  if (variantId === 'lat-pulldown-close-neutral-v-handle')
    return vHandleAttachment;
  if (variantId === 'lat-pulldown-wide-pronated-bar') return wideBarAttachment;
  if (variantId === 'seated-cable-row-close-neutral-v-handle')
    return vHandleAttachment;
  return null;
}
