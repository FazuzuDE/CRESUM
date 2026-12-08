import { flattenTechniqueText } from '../../technique-text';
export default flattenTechniqueText({
  'standing-cable-hip-adduction': {
    scope: 'Adduction de hanche debout à la poulie basse',
    setup: [
      'Place-toi de côté et fixe la sangle juste au-dessus de la cheville la plus proche.',
    ],
    movement: [
      'Ramène cette jambe vers l’intérieur devant la jambe d’appui, puis reviens lentement.',
    ],
    checks: [
      'Garde le bassin et le buste stables. Compte chaque côté séparément.',
    ],
    mistakes: [
      'Évite l’élan et ne tourne pas le bassin ni ne bouge le pied d’appui.',
    ],
  },
  'standing-cable-hip-abduction': {
    scope: 'Abduction de hanche debout à la poulie basse',
    setup: [
      'Place-toi de profil. Fixe la sangle à la cheville la plus éloignée et passe le câble devant la jambe d’appui.',
    ],
    movement: [
      'Écarte la jambe sur le côté, loin de la poulie. Reviens lentement.',
    ],
    checks: [
      'Garde le bassin horizontal et le buste immobile. Compte chaque côté séparément.',
    ],
    mistakes: ['Ne balance pas le buste et ne tire pas par à-coups.'],
  },
  'plate-loaded-shrug-machine': {
    scope: 'Haussement d’épaules debout à la machine à disques',
    setup: [
      'Place-toi debout sur la plateforme et prends les poignées latérales, les bras allongés.',
    ],
    movement: ['Monte les épaules vers les oreilles puis descends lentement.'],
    checks: ['Garde la tête alignée, les poignets droits et le tronc stable.'],
    mistakes: [
      'Cercles d’épaules : bouge verticalement. Flexion des coudes : garde les bras longs.',
    ],
  },
  'leg-press-calf-raise': {
    scope: 'Élévation des talons à la presse à cuisses',
    setup: [
      'Appuie le dos contre le dossier et pose l’avant des pieds sur le bord inférieur du plateau, talons libres.',
    ],
    movement: [
      'Pousse sur l’avant des pieds pour lever les talons. Redescends lentement.',
    ],
    checks: [
      'Garde les genoux légèrement fléchis au même angle et le dos appuyé.',
    ],
    mistakes: ['Ne rebondis pas et ne pousse pas en tendant les genoux.'],
  },
  'seated-plate-loaded-pullover': {
    scope: 'Pullover assis à la machine à disques',
    setup: [
      'Appuyez le dos au dossier et posez les pieds à plat. Saisissez la poignée courbe au-dessus de la tête, coudes légèrement fléchis.',
    ],
    movement: [
      'Amenez la poignée vers l’avant et le bas, en arc, jusqu’au bas de la poitrine. Revenez lentement.',
    ],
    checks: [
      'Gardez le dos contre le dossier et les coudes légèrement fléchis.',
    ],
    mistakes: ['Ne creusez pas les lombaires et ne forcez pas l’étirement.'],
  },
  'lever-belt-squat': {
    scope: 'Squat avec ceinture à la machine à levier',
    setup: [
      'Fixez la ceinture aux hanches puis au levier. Montez sur la plateforme et déverrouillez selon la notice.',
    ],
    movement: [
      'Fléchissez les hanches et les genoux, puis poussez sur les deux pieds pour remonter. Descendez lentement.',
    ],
    checks: [
      'Gardez les talons en appui et alignez les genoux avec les orteils.',
    ],
    mistakes: [
      'Ne tirez pas sur les poignées. Remettez le verrou avant de détacher la ceinture.',
    ],
  },
  'pendulum-squat-machine': {
    scope: 'Squat pendulaire à la machine',
    setup: [
      'Posez les deux pieds sur la plateforme et appuyez le dos et les épaules contre les coussins. Déverrouillez selon la notice.',
    ],
    movement: [
      'Fléchissez les hanches et les genoux pour descendre en arc. Poussez sur les deux pieds pour remonter sans à-coup.',
    ],
    checks: [
      'Gardez les talons en appui et les genoux dans l’axe des orteils.',
    ],
    mistakes: [
      'Ne rebondissez pas en bas. Remettez le verrou avant de sortir.',
    ],
  },
  'roller-reverse-hyperextension': {
    scope: 'Extension inversée des hanches à la machine à rouleau',
    setup: [
      'Allongez-vous sur le ventre, hanches au bord du coussin. Tenez les poignées fixes et placez l’arrière des jambes contre le rouleau.',
    ],
    movement: [
      'Relevez les deux jambes depuis les hanches jusqu’à les aligner à peu près avec le buste. Redescendez lentement.',
    ],
    checks: [
      'Gardez le buste sur le coussin et contrôlez le levier dans les deux sens.',
    ],
    mistakes: ['Ne prenez pas d’élan et ne cambrez pas les lombaires.'],
  },
  'plate-loaded-decline-chest-press': {
    scope: 'Développé décliné à la machine à disques',
    setup: [
      'Réglez le siège pour placer les poignées juste sous le milieu de la poitrine. Appuyez le dos, posez les pieds et prenez les deux poignées.',
    ],
    movement: [
      'Poussez les poignées vers l’avant selon l’arc des leviers. Revenez lentement sans laisser les disques cogner.',
    ],
    checks: [
      'Alignez les poignets avec les avant-bras et gardez les épaules contre le dossier.',
    ],
    mistakes: [
      'Ne haussez pas les épaules et ne soulevez pas le bassin du siège.',
    ],
  },
  'donkey-calf-raise-machine': {
    scope: 'Extensions des mollets à la machine donkey',
    setup: [
      'Posez l’avant des pieds sur la marche, talons libres. Placez le coussin contre l’arrière du bassin et posez les avant-bras sur les appuis.',
    ],
    movement: [
      'Montez sur la pointe des pieds, puis abaissez lentement les talons dans une amplitude confortable et contrôlée.',
    ],
    checks: [
      'Gardez les genoux légèrement fléchis et le buste stable. Appuyez autant sur les deux avant-pieds.',
    ],
    mistakes: [
      'Ne rebondissez pas en bas, ne balancez pas le bassin et ne laissez pas les chevilles basculer vers l’extérieur.',
    ],
  },
  'kneeling-glute-kickback-machine': {
    scope: 'Extension de hanche à genou à la machine',
    setup: [
      'Posez un genou et le tibia sur le coussin, l’autre pied sur la plateforme mobile et les avant-bras sur les appuis.',
    ],
    movement: [
      'Poussez la plateforme vers l’arrière avec le talon de la jambe active en tendant la hanche. Gardez le genou fléchi et revenez lentement.',
    ],
    checks: [
      'Gardez le bassin de face et le genou d’appui sur le coussin. Comptez les répétitions pour la jambe qui déplace la plateforme.',
    ],
    mistakes: [
      'Ne tendez pas le genou actif pour pousser, ne tournez pas le bassin et ne cambrez pas les lombaires.',
    ],
  },
  'single-leg-seated-leg-curl': {
    scope: 'Leg curl assis unilatéral à la machine',
    setup: [
      'Asseyez-vous dos au dossier. Alignez le genou actif avec l’axe, ajustez le coussin sur la cuisse et posez l’arrière de la jambe sur le rouleau juste au-dessus du talon.',
    ],
    movement: [
      'Pliez le genou actif pour tirer le rouleau vers le bas et l’arrière, puis revenez lentement. L’autre jambe reste immobile, hors du rouleau.',
    ],
    checks: [
      'Gardez la cuisse sous le coussin et le bassin et le dos contre le siège. Comptez les répétitions pour la jambe qui déplace le rouleau.',
    ],
    mistakes: [
      'Ne soulevez pas le bassin, ne donnez pas d’élan au rouleau et ne tendez pas le genou d’un coup.',
    ],
  },
  'single-arm-plate-loaded-shoulder-press': {
    scope: 'Développé épaules à un bras à la machine à disques',
    setup: [
      'Réglez le siège pour placer la poignée près de l’épaule. Gardez les deux pieds au sol, le dos contre le dossier et la main libre sur la cuisse.',
    ],
    movement: [
      'Poussez la poignée active vers le haut selon la trajectoire du levier, sans tourner le buste. Redescendez lentement à hauteur d’épaule.',
    ],
    checks: [
      'Gardez le poignet dans l’axe de l’avant-bras et le buste stable. Comptez les répétitions pour le bras qui fait bouger le levier.',
    ],
    mistakes: [
      'N’aidez pas avec la main libre, ne cambrez pas les lombaires et ne laissez pas retomber le levier.',
    ],
  },
  'plate-loaded-kneeling-leg-curl': {
    scope: 'Leg curl à genou à la machine à disques',
    setup: [
      'Posez un genou et le tibia sur le coussin. Alignez le genou actif avec l’axe et placez l’arrière de la jambe sur le rouleau, juste au-dessus du talon.',
    ],
    movement: [
      'Pliez le genou actif en rapprochant le talon de l’arrière de la cuisse. Ramenez le rouleau lentement.',
    ],
    checks: [
      'Gardez le bassin stable et le genou d’appui sur le coussin. Comptez les répétitions pour la jambe qui déplace le rouleau.',
    ],
    mistakes: [
      'Ne balancez pas le levier, ne soulevez pas le bassin et ne tendez pas le genou brutalement au retour.',
    ],
  },
  'kneeling-ab-wheel-rollout': {
    scope: 'Déroulé à genoux avec roue abdominale',
    setup: ['Mettez-vous à genoux, la roue sous les épaules.'],
    movement: [
      'Gainez le ventre, roulez vers l’avant sans creuser le bas du dos, puis revenez lentement.',
    ],
    checks: ['Gardez les genoux au sol et roulez en ligne droite.'],
    mistakes: ['Réduisez l’amplitude si le bas du dos se creuse.'],
  },
  'plate-loaded-incline-chest-press': {
    scope: 'Développé incliné à la machine à disques',
    setup: [
      'Réglez le siège pour placer les poignées à hauteur du haut de la poitrine.',
    ],
    movement: [
      'Pieds stables et dos en appui, poussez les poignées vers le haut et l’avant, puis redescendez lentement.',
    ],
    checks: [
      'Alignez les poignets et les avant-bras. Gardez les coudes légèrement rentrés.',
    ],
    mistakes: [
      'Ne décollez pas le bassin et ne laissez pas retomber les leviers.',
    ],
  },
  'plate-loaded-v-squat': {
    scope: 'Squat en V à la machine à disques',
    setup: [
      'Posez les deux pieds à plat sur la plateforme fixe et placez les épaules sous les coussins.',
    ],
    movement: [
      'Déverrouillez le levier, pliez les hanches et les genoux pour descendre, puis repoussez avec les deux pieds.',
    ],
    checks: [
      'Gardez les pieds à plat et les genoux dans la direction des orteils.',
    ],
    mistakes: [
      'Ne rebondissez pas en bas. Reverrouillez le levier avant de sortir.',
    ],
  },
  'sissy-squat-machine': {
    scope: 'Sissy squat à la machine',
    setup: [
      'Placez les mollets contre le coussin arrière et calez les pieds sous le rouleau avant.',
    ],
    movement: [
      'Croisez les bras, pliez les genoux pour descendre avec contrôle, puis redressez-vous.',
    ],
    checks: ['Gardez les pieds en appui et les mollets contre le coussin.'],
    mistakes: ['Ne rebondissez pas en bas et évitez de rentrer les genoux.'],
  },
  'single-arm-landmine-press': {
    scope: 'Développé landmine debout à un bras',
    setup: [
      'Avancez légèrement un pied et tenez le bout de la barre près d’une épaule.',
    ],
    movement: [
      'Poussez d’une main en diagonale vers le haut et l’avant, puis redescendez avec contrôle.',
    ],
    checks: [
      'Gardez les pieds au sol, le tronc stable et le bras libre le long du corps.',
    ],
    mistakes: [
      'Ne pivotez pas et ne poussez pas avec les jambes. Travaillez les deux côtés.',
    ],
  },
  'single-leg-dumbbell-rdl': {
    scope: 'Soulevé de terre roumain sur une jambe avec haltères',
    setup: [
      'Tiens un haltère dans chaque main. Prends appui sur un pied, genou légèrement fléchi.',
    ],
    movement: [
      'Recule les hanches en tendant la jambe libre vers l’arrière. Garde les haltères près de la jambe d’appui et redresse-toi sans à-coup.',
    ],
    checks: [
      'Garde le bassin horizontal et le dos neutre. Compte les répétitions par jambe d’appui.',
    ],
    mistakes: [
      'Ne tourne pas le bassin, n’arrondis pas le dos et ne cherche pas à toucher le sol.',
    ],
  },
  'bodyweight-glute-bridge': {
    scope: 'Pont fessier au poids du corps',
    setup: [
      'Allongez-vous sur le dos, genoux fléchis, pieds à plat à la largeur du bassin, bras le long du corps.',
    ],
    movement: [
      'Poussez sur les deux pieds et contractez les fessiers pour soulever le bassin jusqu’à aligner épaules, hanches et genoux. Redescendez lentement.',
    ],
    checks: [
      'Gardez la tête et les épaules au sol et les genoux dans l’axe des orteils.',
    ],
    mistakes: [
      'Ne cambrez pas le bas du dos et ne laissez pas les genoux rentrer.',
    ],
  },
  'bodyweight-squat': {
    scope: 'Squat au poids du corps',
    setup: [
      'Placez les pieds à peu près à la largeur des épaules, les pointes légèrement vers l’extérieur.',
    ],
    movement: [
      'Fléchissez les hanches et les genoux ensemble, puis poussez sur les deux pieds pour remonter.',
    ],
    checks: ['Gardez les talons au sol et les genoux dans l’axe des orteils.'],
    mistakes: [
      'Ne laissez pas les genoux rentrer et ne forcez pas la profondeur.',
    ],
  },
  'dead-bug': {
    scope: 'Dead bug au sol',
    setup: [
      'Allongez-vous sur le dos. Levez les bras à la verticale, hanches et genoux fléchis à environ 90°, genoux au-dessus des hanches.',
    ],
    movement: [
      'Passez un bras au-dessus de la tête et tendez la jambe opposée vers le sol. Revenez lentement, puis changez de côté.',
    ],
    checks: [
      'Gardez l’autre bras vertical et l’autre genou au-dessus de la hanche. Comptez une répétition pour la jambe qui s’étend puis revient.',
    ],
    mistakes: [
      'Ne creusez pas le bas du dos et ne basculez pas le bassin. Réduisez l’amplitude si vous perdez le contrôle.',
    ],
  },
  'bird-dog': {
    scope: 'Bird dog à quatre pattes',
    setup: [
      'Mettez-vous à quatre pattes, poignets sous les épaules et genoux sous les hanches.',
    ],
    movement: [
      'Tendez un bras vers l’avant et la jambe opposée vers l’arrière. Ramenez-les lentement et changez de côté.',
    ],
    checks: [
      'Gardez le dos et la nuque dans une position neutre, le bassin à l’horizontale.',
    ],
    mistakes: [
      'Ne levez pas la jambe au point de creuser le bas du dos ou de tourner le bassin.',
    ],
  },
  'selectorized-preacher-curl': {
    scope: 'Curl au pupitre à la machine',
    setup: [
      'Réglez le siège pour poser le haut des bras sur le pupitre et aligner les coudes avec l’axe. Pieds à plat, prenez la poignée paumes vers le haut.',
    ],
    movement: [
      'Ramenez la poignée vers vous, puis redescendez lentement jusqu’à une extension confortable.',
    ],
    checks: [
      'Gardez les bras contre le pupitre et les poignets dans l’axe des avant-bras.',
    ],
    mistakes: [
      'Ne haussez pas les épaules, ne décollez pas les coudes et ne laissez pas retomber la pile de poids.',
    ],
  },
  'standing-ski-erg': {
    scope: 'SkiErg debout',
    setup: [
      'Placez-vous face à la machine, pieds à la largeur des hanches et genoux légèrement fléchis. Tenez les deux poignées juste au-dessus des yeux.',
    ],
    movement: [
      'Inclinez le buste à partir des hanches et tirez les deux poignées ensemble jusqu’aux côtés des cuisses. Redressez-vous quand les poignées remontent.',
    ],
    checks: ['Contrôlez le retour et gardez les deux pieds au sol.'],
    mistakes: [
      'Ne faites pas de squat profond et ne laissez pas les cordons remonter brusquement.',
    ],
  },
  'recumbent-bike': {
    scope: 'Vélo d’appartement semi-allongé',
    setup: [
      'Bloquez le siège de sorte que le genou reste légèrement fléchi lorsque la pédale est au plus loin. Appuyez le dos au dossier et attachez les sangles.',
    ],
    movement: [
      'Commencez avec une faible résistance et pédalez régulièrement.',
    ],
    checks: ['Gardez le dos appuyé et le bassin immobile.'],
    mistakes: [
      'Ne verrouillez pas les genoux et ne réglez pas le siège en pédalant. Arrêtez de pédaler avant de descendre.',
    ],
  },
  'seated-triceps-press': {
    scope: 'Presse à triceps assise',
    setup: [
      'Réglez le siège pour atteindre les poignées, coudes fléchis. Gardez le dos contre le dossier et les pieds à plat au sol.',
    ],
    movement: [
      'Expirez en poussant les poignées vers le bas par extension des coudes, sans à-coup. Inspirez en revenant de façon contrôlée.',
    ],
    checks: ['Gardez les poignets droits.'],
    mistakes: [
      'Ne haussez pas les épaules, ne vous penchez pas en avant et ne laissez pas retomber la charge.',
    ],
  },
  'machine-seated-back-extension': {
    scope: 'Extension du dos assis',
    setup: [
      'Choisissez une charge légère, placez les deux pieds sur la plateforme et appuyez le haut du dos contre le rouleau.',
    ],
    movement: [
      'Poussez le rouleau jusqu’à redresser le buste. Gardez le bassin sur le siège puis revenez lentement.',
    ],
    checks: ['Expirez en vous redressant et inspirez au retour.'],
    mistakes: [
      'Évitez les à-coups, ne soulevez pas le bassin et ne dépassez pas la position neutre.',
    ],
  },
  'rotary-torso': {
    scope: 'Rotation du buste assis',
    setup: [
      'Asseyez-vous droit, les pieds sur les repose-pieds et les genoux contre les coussins. Tenez les deux poignées.',
    ],
    movement: [
      'Tournez les épaules avec les coussins mobiles sans bouger le bassin. Revenez lentement et travaillez des deux côtés.',
    ],
    checks: ['Expirez en tournant et inspirez au retour.'],
    mistakes: [
      'Évitez les à-coups, la traction des bras et les rotations forcées.',
    ],
  },
  'seated-abdominal-crunch': {
    scope: 'Crunch assis à la machine',
    setup: [
      'Choisis une charge légère et règle le siège. Appuie les tibias contre le coussin et saisis les poignées hautes.',
    ],
    movement: [
      'Enroule le buste en rapprochant les côtes du bassin, qui reste sur le siège. Reviens lentement sans laisser retomber la pile de poids.',
    ],
    checks: ['Expire en t’enroulant, inspire au retour.'],
    mistakes: [
      'Ne tire pas d’un coup avec les bras, ne force pas sur la nuque et ne décolle pas le bassin.',
    ],
  },
  'glute-ham-raise': {
    scope: 'Glute-ham raise sur GHD',
    setup: [
      'Pousse les pieds contre la plaque et cale-les entre les rouleaux. Pose le bas des cuisses près des genoux sur le coussin.',
    ],
    movement: [
      'Depuis une position presque horizontale, pousse sur la plaque et plie les genoux pour relever le buste. Garde les hanches en extension et redescends lentement.',
    ],
    checks: ['Expire en montant et inspire en descendant.'],
    mistakes: ['Évite l’élan, la flexion des hanches et la cambrure lombaire.'],
  },
  'standing-leg-curl': {
    scope: 'Leg curl debout',
    setup: [
      'Aligne le genou qui travaille sur l’axe de la machine. Place le rouleau à l’arrière de la jambe juste au-dessus de la cheville, cale la cuisse et tiens les poignées.',
    ],
    movement: [
      'Garde le bassin fixe et plie le genou pour rapprocher le talon des fessiers. Reviens lentement sans laisser retomber la charge, puis répète de l’autre côté.',
    ],
    checks: ['Expire en pliant le genou et inspire au retour.'],
    mistakes: [
      'Ne lance pas la jambe, ne creuse pas le bas du dos et ne fais pas tourner le bassin pour soulever la charge.',
    ],
  },
  'vertical-leg-press': {
    scope: 'Presse à cuisses verticale',
    setup: [
      'Règle les butées de sécurité selon la notice. Allonge-toi sous le chariot, dos et bassin en appui, puis pose les deux pieds à plat sur la plateforme.',
    ],
    movement: [
      'Prends la charge avant de déverrouiller le chariot. Fléchis les genoux dans l’axe des orteils et descends seulement tant que le bassin reste en appui. Repousse avec les deux pieds et verrouille le chariot avant de retirer les pieds.',
    ],
    checks: ['Inspire à la descente et expire en poussant.'],
    mistakes: [
      'Ne soulève pas le bassin, ne rentre pas les genoux, ne tends pas les jambes d’un coup et ne retire pas les pieds avant le verrouillage.',
    ],
  },
  'stair-climbing': {
    scope: 'Montée sur escalier roulant de fitness',
    setup: [
      'Tiens les rampes pour monter. Repère le bouton d’arrêt et commence à faible cadence.',
    ],
    movement: [
      'Garde le buste droit et pose le pied le plus complètement possible. Monte une marche à la fois sans t’appuyer sur les rampes.',
    ],
    checks: [
      'Appuie sur arrêt et attends l’arrêt complet des marches avant de descendre.',
    ],
    mistakes: ['Tiens les rampes en descendant.'],
  },
  'indoor-rowing': {
    scope: 'Rameur en salle',
    setup: [
      'Fixe les pieds avec les sangles. À la prise d’eau, allonge les bras, penche-toi légèrement depuis les hanches et garde les tibias presque verticaux.',
    ],
    movement: [
      'Pousse d’abord avec les jambes, ouvre les hanches puis tire la poignée juste sous les côtes. Garde les poignets droits.',
    ],
    checks: [
      'Tends les bras, incline-toi en avant puis fléchis les genoux quand la poignée les a dépassés.',
    ],
    mistakes: ['Reviens en douceur.'],
  },
  'treadmill-running': {
    scope: 'Course sur tapis de course',
    setup: [
      'Attache le clip de sécurité à tes vêtements avant de démarrer. Commence en marchant et accélère peu à peu.',
    ],
    movement: [
      'Cours près du milieu du tapis, face à l’avant. Garde les coudes souples et une foulée naturelle sans tenir les poignées.',
    ],
    checks: [
      'Ralentis pour marcher puis arrête complètement le tapis avant de descendre.',
    ],
    mistakes: [
      'Ne saute pas sur une bande en mouvement, ni pour en descendre.',
    ],
  },
  'elliptical-trainer': {
    scope: 'Vélo elliptique',
    setup: [
      'Tiens les poignées fixes pour monter sur les pédales une à une. Pose les deux pieds à plat.',
    ],
    movement: [
      'Pédale vers l’avant de façon régulière. Garde le buste droit et les genoux dans l’axe des pieds. Une fois stable, saisis les longues poignées mobiles et accompagne le mouvement de tes foulées.',
    ],
    checks: ['Ralentis jusqu’à l’arrêt complet avant de descendre.'],
    mistakes: ['Ne mets pas ton poids sur les poignées.'],
  },
  'incline-push-up': {
    scope: 'Pompes inclinées mains sur banc',
    setup: [
      'Pose tes paumes sur un banc stable à largeur d’épaules. Recule sur la pointe des pieds et aligne tête, bassin et talons.',
    ],
    movement: [
      'Fléchis les coudes vers l’arrière et légèrement sur les côtés jusqu’à approcher la poitrine du banc. Garde le corps droit.',
    ],
    checks: ['Repousse pour tendre les bras.'],
    mistakes: ['Ne déplace pas les mains et ne laisse pas tomber le bassin.'],
  },
  'chin-up': {
    scope: 'Tractions en supination',
    setup: [
      'Saisis la barre par-dessous à largeur d’épaules, paumes vers toi. Suspends-toi pieds décollés, bras confortablement tendus.',
    ],
    movement: [
      'Tire les coudes vers le bas près du corps jusqu’à amener le menton à hauteur de barre. Garde la nuque neutre.',
    ],
    checks: ['Redescends avec contrôle jusqu’aux bras tendus.'],
    mistakes: ['Ne balance pas les jambes et n’avance pas le cou.'],
  },
  'incline-smith-machine-press': {
    scope: 'Développé incliné à la Smith machine',
    setup: [
      'Centre un banc incliné à environ 30°. Place les deux butées de sécurité à la même hauteur, juste sous ton point bas. Pieds au sol, tête, haut du dos et bassin en appui.',
    ],
    movement: [
      'Prends un peu plus large que les épaules. Décroche la barre, descends-la sous les clavicules vers le haut de la poitrine et repousse dans les rails.',
    ],
    checks: ['Garde les poignets au-dessus des coudes.'],
    mistakes: [
      'Ne fais pas rebondir la barre. Raccroche les deux crochets avant de te lever.',
    ],
  },
  'ez-bar-preacher-curl': {
    scope: 'Curl au pupitre avec barre EZ',
    setup: [
      'Règle le siège pour que les deux bras reposent sur le coussin. Saisis les parties obliques symétriques de la barre EZ par-dessous, poignets droits.',
    ],
    movement: [
      'Fléchis les coudes sans décoller les bras ni balancer le buste. Arrête-toi avant que les épaules ne partent en avant.',
    ],
    checks: [
      'Redescends avec contrôle, presque jusqu’à tendre les bras, sans forcer les coudes.',
    ],
    mistakes: ['Garde les poignets stables.'],
  },
  'machine-lateral-raise': {
    scope: 'Élévations latérales assis à la machine',
    setup: [
      'Règle le siège pour aligner tes épaules sur les axes de la machine. Assieds-toi droit, pieds au sol, et place l’extérieur des avant-bras contre les coussins près des coudes.',
    ],
    movement: [
      'Lève les deux coudes sur les côtés presque à hauteur d’épaules. Garde une prise souple sans hausser les épaules.',
    ],
    checks: ['Ramène lentement les coussins sur les côtés.'],
    mistakes: [
      'Ne te penche pas en arrière et ne laisse pas retomber les plaques.',
    ],
  },
  'flat-dumbbell-fly': {
    scope: 'Écarté couché avec haltères',
    setup: [
      'Allonge-toi sur un banc plat, pieds au sol, tête, haut du dos et bassin en appui. Tiens les haltères au-dessus de la poitrine, paumes face à face et coudes légèrement fléchis.',
    ],
    movement: [
      'Écarte les bras en arc jusqu’à hauteur de poitrine ou un peu au-dessus. Garde l’angle des coudes et les poignets stables.',
    ],
    checks: ['Resserre les bras sur le même arc.'],
    mistakes: [
      'Ne descends pas au-delà d’un étirement confortable et ne transforme pas le mouvement en développé.',
    ],
  },
  'parallel-bar-dip': {
    scope: 'Dips aux barres parallèles',
    setup: [
      'Saisis les deux barres à pleine main. Garde les bras tendus, les épaules éloignées des oreilles et les pieds décollés.',
    ],
    movement: [
      'Penche-toi légèrement en avant et fléchis les coudes. Descends avec contrôle tant que tu gardes les épaules stables, jusqu’à environ 90° aux coudes si tu es à l’aise.',
    ],
    checks: ['Repousse pour tendre les bras.'],
    mistakes: ['Garde les jambes immobiles et ne te laisse pas tomber en bas.'],
  },
  'machine-hip-thrust': {
    scope: 'Hip thrust à la machine',
    setup: [
      'Appuie le haut du dos sur le coussin et pose les deux pieds sur la plateforme. Place le rouleau dans le pli des hanches, pas sur le ventre. Déverrouille le mécanisme selon la notice.',
    ],
    movement: [
      'Abaisse le bassin avec contrôle. Pousse avec les deux pieds et tends les hanches jusqu’à aligner les cuisses avec le tronc.',
    ],
    checks: [
      'Garde le haut du dos en appui et les genoux dans l’axe des pieds. Redescends lentement et reverrouille avant de sortir.',
    ],
    mistakes: ['Garde les côtes basses, sans cambrer les lombaires.'],
  },
  'incline-barbell-bench-press': {
    scope: 'Développé incliné à la barre',
    setup: [
      'Règle le dossier à environ 30°. Pose les pieds à plat et garde la tête, le haut du dos et le bassin sur le banc. Saisis la barre en pronation, pouces refermés, un peu plus large que les épaules.',
    ],
    movement: [
      'Descends la barre avec contrôle vers le haut de la poitrine, sous les clavicules.',
      'Pousse vers le haut et légèrement vers l’arrière, jusqu’à tendre les bras avec la barre au-dessus des épaules.',
    ],
    checks: ['Utilise des butées de sécurité ou un partenaire.'],
    mistakes: ['Garde les poignets au-dessus des coudes et évite tout rebond.'],
  },
  'standing-dual-cable-reverse-fly': {
    scope: 'Oiseau à la poulie',
    setup: [
      'Face aux poulies à hauteur d’épaules, prends la poignée opposée dans chaque main.',
    ],
    movement: [
      'Écarte les bras sans changer la légère flexion des coudes. Ne hausse pas les épaules et reviens lentement.',
    ],
    checks: ['Contrôle le retour.'],
    mistakes: ['Évite de prendre de l’élan.'],
  },
  'standing-cable-wood-chop-high-to-low': {
    scope: 'Woodchop à la poulie haute',
    setup: [
      'Place-toi de côté par rapport à la poulie haute, les deux mains sur une poignée.',
    ],
    movement: [
      'En tournant le buste, tire en diagonale de l’épaule proche vers la hanche opposée. Garde les coudes légèrement fléchis et reviens avec contrôle ; change de côté.',
    ],
    checks: ['Contrôle le retour.'],
    mistakes: ['Évite de prendre de l’élan.'],
  },
  'cable-rope-pull-through': {
    scope: 'Pull-through à la poulie',
    setup: [
      'Place-toi dos à la poulie basse, une extrémité de la corde dans chaque main.',
    ],
    movement: [
      'Recule les hanches, fléchis légèrement les genoux et garde le dos neutre. Redresse-toi en étendant les hanches sans te pencher en arrière, puis reviens lentement.',
    ],
    checks: ['Contrôle le retour.'],
    mistakes: ['Évite de prendre de l’élan.'],
  },
  'cable-rope-face-pull': {
    scope: 'Tirage debout vers le visage avec une corde à deux brins.',
    setup: [
      'Réglez la poulie à peu près à hauteur des yeux. Prenez un brin par main et reculez pour tendre le câble, bras presque tendus et genoux souples.',
    ],
    movement: [
      'Tirez la corde vers le visage. Écartez les coudes vers l’arrière et les brins vers les tempes. Revenez lentement.',
    ],
    checks: [
      'Gardez le buste immobile, les poignets droits et les épaules basses.',
    ],
    mistakes: [
      'Si vous haussez les épaules, vous penchez en arrière ou tirez vers la poitrine, réduisez la charge.',
    ],
  },
  'upright-stationary-bike': {
    scope: 'Pédalage assis sur un vélo d’appartement droit.',
    setup: ['Règle et verrouille la hauteur de la selle avant de commencer.'],
    movement: ['Pédale en restant assis sur la selle.'],
    checks: [
      'Au point le plus bas de la pédale, le genou reste légèrement fléchi.',
    ],
    mistakes: [
      'Si les hanches oscillent, arrête-toi et vérifie la hauteur de la selle.',
    ],
  },
  'treadmill-walking': {
    scope: 'Marche sur un tapis roulant motorisé.',
    setup: ['Fixe la pince de sécurité à tes vêtements avant de démarrer.'],
    movement: ['Pars à faible vitesse et augmente-la par petits paliers.'],
    checks: ['Garde la tête et le corps orientés vers l’avant.'],
    mistakes: ['Arrête le tapis avant de te retourner.'],
  },
  'hanging-straight-leg-raise': {
    scope: 'Relevé des jambes tendues en suspension à une barre.',
    setup: [
      'Saisissez la barre en pronation, largeur des épaules ; gardez bras et jambes tendus.',
    ],
    movement: [
      'Montez les jambes tendues ensemble à l’horizontale, marquez une pause puis redescendez lentement.',
    ],
    checks: ['Gainez le tronc et contrôlez le bassin.'],
    mistakes: [
      'Balancement : arrêtez-vous et reprenez le contrôle.',
      'Genoux fléchis : choisissez plutôt le relevé des genoux.',
    ],
  },
  'captains-chair-knee-raise': {
    scope:
      'Relevé des genoux avec appui des avant-bras et du dos sur une chaise romaine.',
    setup: [
      'Posez les avant-bras sur les coussins, saisissez les poignées et appuyez le dos contre le dossier ; laissez les jambes suspendues au-dessus du sol.',
    ],
    movement: [
      'Montez les genoux fléchis vers la poitrine sans élan, puis redescendez lentement à la position initiale.',
    ],
    checks: [
      'Gardez le haut du corps stable sur les appuis pendant le mouvement.',
    ],
    mistakes: [
      'Balancement : marquez une pause et reprenez le contrôle.',
      'Chute des jambes : ralentissez la descente.',
    ],
  },
  'kettlebell-goblet-squat': {
    scope: 'Une kettlebell tenue à deux mains à hauteur de poitrine.',
    setup: [
      'Tenez la kettlebell contre la poitrine ; écartez les pieds environ à la largeur des épaules, pointes légèrement vers l’extérieur.',
    ],
    movement: [
      'Fléchissez les hanches et les genoux en descendant avec contrôle ; poussez dans les pieds pour vous relever.',
    ],
    checks: [
      'Gardez la poitrine relevée, le dos contrôlé et les coudes vers l’avant.',
    ],
    mistakes: [
      'Charge qui s’éloigne : gardez-la près du corps.',
      'Talons qui se soulèvent : réduisez la profondeur.',
      'Buste qui s’effondre : réduisez la charge.',
    ],
    adaptation:
      'Consignes ACE pour kettlebell condensées ; choisissez une profondeur confortable et contrôlée en gardant tout le pied en appui.',
  },
  'seated-cable-row-close-neutral-v-handle': {
    scope:
      'Tirage assis à la poulie basse ; poignée en V ; prise neutre serrée.',
    setup: [
      'Asseyez-vous droit, pieds fermement en appui et genoux légèrement fléchis. Saisissez chaque poignée parallèle avec une main, paumes face à face ; tendez les bras sans arrondir le dos.',
    ],
    movement: [
      'Tirez la poignée vers le ventre en ramenant les coudes près du corps ; tendez lentement les bras pour revenir.',
    ],
    checks: [
      'Gardez le buste stable et les poignets alignés avec les avant-bras. Laissez les omoplates bouger naturellement sans hausser les épaules.',
    ],
    mistakes: [
      'Se balancer en arrière pour tirer : réduisez la charge et stabilisez le buste.',
      'Casser les poignets : réajustez la prise neutre.',
      'Laisser les plaques retomber brutalement : contrôlez le retour.',
    ],
    adaptation:
      'L’exemple avec poignée serrée est utilisé pour cette configuration précise en prise neutre. Les rôles musculaires sont qualitatifs et ne mesurent ni l’activation ni une supériorité sur les autres prises.',
  },
  'lat-pulldown-close-neutral-ergonomic-handle': {
    scope:
      'Tirage vertical assis devant le corps ; poignée ergonomique courte ; prise neutre serrée.',
    setup: [
      'Bloquez les cuisses et posez les pieds au sol. Asseyez-vous face à la poulie haute ; appuyez les paumes sur les supports et entourez les bords arrondis avec les doigts, paumes face à face.',
    ],
    movement: [
      'Dirigez les coudes vers le bas près des flancs en amenant la poignée vers le haut du torse ; revenez lentement à une extension confortable au-dessus de la tête.',
    ],
    checks: [
      'Gardez les poignets alignés, le bassin stable et une légère inclinaison constante. Laissez les omoplates bouger naturellement ; toucher le torse est facultatif.',
    ],
    mistakes: [
      'Élan du tronc : réduisez la charge.',
      'Mauvais contact des mains ou poignets cassés : corrigez la prise.',
      'Coudes très loin derrière le tronc : arrêtez la traction plus tôt.',
    ],
    adaptation:
      'La technique générale du tirage est adaptée à la poignée ergonomique courte choisie. Les rôles musculaires qualitatifs ne prouvent aucun avantage sur les autres largeurs de prise.',
  },
  'barbell-bench-press': {
    scope: 'Banc horizontal ; barre.',
    setup: [
      'Règle les supports et les sécurités ; demande une assistance pour les charges exigeantes. Allonge-toi, pieds en appui et barre au-dessus des yeux.',
    ],
    movement: [
      'Prends une prise fermée un peu plus large que les épaules. Descends avec contrôle vers le milieu de la poitrine puis pousse vers le haut.',
    ],
    checks: [
      'Garde les poignets au-dessus des avant-bras, les épaules et les hanches en appui. Expire en poussant.',
    ],
    mistakes: [
      'Rebond de la barre : descends doucement.',
      'Hanches décollées : garde le contact avec le banc.',
      'Poignets cassés : aligne-les sur les avant-bras.',
    ],
  },
  'incline-dumbbell-press': {
    scope: 'Banc incliné ; deux haltères.',
    setup: [
      'Règle une inclinaison stable et garde les deux pieds en appui ; place les haltères de chaque côté du haut de la poitrine.',
    ],
    movement: [
      'Pousse les deux charges simultanément vers le haut puis descends lentement à une profondeur confortable.',
    ],
    checks: [
      'Garde les poignets au-dessus des coudes, la tête, les épaules et les hanches sur le banc.',
    ],
    mistakes: [
      'Cambrure excessive : gaine le tronc.',
      'Descente asymétrique : déplace les charges ensemble.',
      'Profondeur forcée : réduis l’amplitude.',
    ],
  },
  'dumbbell-bench-press': {
    scope: 'Banc horizontal ; deux haltères.',
    setup: [
      'Allonge-toi avec les pieds en appui ; tiens les haltères près de la poitrine avec une prise fermée sûre.',
    ],
    movement: [
      'Pousse vers le haut simultanément ; descends avec contrôle en soutenant les charges par les avant-bras.',
    ],
    checks: [
      'Aligne les poignets et garde les épaules en appui. Expire en poussant.',
    ],
    mistakes: [
      'Haltères qui se heurtent : laisse un espace.',
      'Charges qui tombent : contrôle la descente.',
      'Hanches décollées : maintiens le contact.',
    ],
  },
  'machine-chest-press': {
    scope: 'Presse à poitrine assise ; la géométrie des poignées varie.',
    setup: [
      'Règle le siège pour placer les poignées environ au milieu de la poitrine. Garde le dos en appui et les pieds stables.',
    ],
    movement: [
      'Pousse régulièrement vers l’avant ; ramène les poignées de manière contrôlée.',
    ],
    checks: [
      'Utilise une prise fermée, des poignets alignés et une amplitude confortable et contrôlée.',
    ],
    mistakes: [
      'Siège trop bas : règle la hauteur.',
      'Épaules décollées du dossier : réduis la portée.',
      'Verrouillage brutal des coudes : termine doucement.',
    ],
  },
  'cable-chest-fly': {
    scope: 'Écarté aux poulies debout ; l’angle des câbles dépend du réglage.',
    setup: [
      'Tiens-toi stable entre deux poulies réglées de la même façon ; prends les poignées avec les coudes légèrement fléchis.',
    ],
    movement: [
      'Ramène les bras en arc vers l’avant jusqu’à rapprocher les mains ; reviens lentement.',
    ],
    checks: [
      'Maintiens la flexion des coudes et le tronc stable ; ne force pas les bras derrière toi.',
    ],
    mistakes: [
      'Transformation en développé : garde l’angle des coudes.',
      'Balancement : réduis la charge.',
      'Croisement excessif : termine sans heurter les mains.',
    ],
    adaptation:
      'Résumé de l’écarté aux poulies à partir du crossover de la source ; dépasser la ligne médiane n’est pas nécessaire.',
  },
  'pec-deck-fly': {
    scope:
      'Pec deck assis ; les versions à poignées et à appuis pour avant-bras diffèrent.',
    setup: [
      'Règle le siège pour aligner confortablement les bras de l’appareil avec la poitrine et les épaules ; soutiens le dos et les pieds.',
    ],
    movement: [
      'Rapproche doucement les coussins ou les poignées puis reviens avec contrôle.',
    ],
    checks: [
      'Suis les indications de l’appareil ; évite un étirement forcé des épaules.',
    ],
    mistakes: [
      'Dos décollé du dossier : garde l’appui.',
      'Épaules haussées : réduis la charge.',
      'À-coups sur les plaques : ralentis le retour.',
    ],
    adaptation:
      'La source montre un modèle à appuis pour avant-bras ; les machines à poignées nécessitent leur propre réglage.',
  },
  'push-up': {
    scope: 'Pompe au sol.',
    setup: [
      'Place les mains environ à la largeur des épaules, tends les jambes et gaine le corps en ligne droite.',
    ],
    movement: [
      'Descends la poitrine vers le sol en un bloc ; repousse le sol pour remonter.',
    ],
    checks: [
      'Garde la tête alignée, les hanches à niveau et une trajectoire confortable des coudes. Respire normalement.',
    ],
    mistakes: [
      'Hanches qui s’affaissent : contracte les fessiers et l’abdomen.',
      'Menton en avant : déplace la poitrine en premier.',
      'Répétitions partielles incontrôlées : réduis la difficulté.',
    ],
  },
  'barbell-bent-over-row': {
    scope: 'Rowing à la barre à deux bras ; prise non précisée.',
    setup: [
      'Tiens la barre avec une prise sûre et confortable ; incline-toi depuis les hanches avec les genoux souples et le dos stable.',
    ],
    movement: [
      'Tire vers l’abdomen en guidant les coudes vers l’arrière ; descends jusqu’à tendre les bras.',
    ],
    checks: ['Garde l’angle du tronc stable et la barre près du corps.'],
    mistakes: [
      'Redressement à chaque répétition : réduis la charge.',
      'Dos arrondi : replace la charnière de hanche.',
      'Barre arrachée : tire régulièrement.',
    ],
    adaptation:
      'La source montre un exemple en pronation ; cet ID générique du catalogue ne prescrit pas une prise particulière.',
  },
  'seated-cable-row': {
    scope: 'Tirage horizontal assis à la poulie ; accessoire non précisé.',
    setup: [
      'Prends appui sur les pieds, fléchis légèrement les genoux et redresse-toi ; saisis la poignée choisie sans arrondir le dos.',
    ],
    movement: [
      'Tire vers le tronc en ramenant les coudes en arrière puis tends lentement les bras.',
    ],
    checks: [
      'Garde le tronc stable et les poignets alignés ; évite de trop te pencher.',
    ],
    mistakes: [
      'Bascule en arrière : reste stable.',
      'Dos arrondi au départ : redresse-toi.',
      'Plaques qui s’entrechoquent : contrôle le retour.',
    ],
    adaptation:
      'La source utilise une poignée étroite ; cet ID générique du catalogue ne prescrit pas une prise particulière.',
  },
  'one-arm-dumbbell-row': {
    scope: 'Rowing à un bras avec appui sur un banc.',
    setup: [
      'Pose une main et un genou sur un banc stable ; stabilise le dos et tiens l’haltère sous l’autre épaule.',
    ],
    movement: [
      'Dirige le coude vers la hanche ; descends l’haltère sans tourner le tronc.',
    ],
    checks: [
      'Garde la tête alignée et les appuis stables. Répète de l’autre côté.',
    ],
    mistakes: [
      'Rotation pour soulever : réduis la charge.',
      'Épaule haussée : guide le coude.',
      'Épaule qui s’effondre : maintiens le contrôle.',
    ],
  },
  'chest-supported-dumbbell-row': {
    scope: 'Rowing à deux bras sur banc incliné.',
    setup: [
      'Allonge-toi poitrine contre un banc incliné stable ; prends appui sur les pieds et laisse pendre les haltères.',
    ],
    movement: [
      'Tire les coudes vers l’arrière ; descends les charges en gardant la poitrine en appui.',
    ],
    checks: [
      'Utilise une trajectoire confortable des coudes et garde la tête alignée.',
    ],
    mistakes: [
      'Poitrine décollée : maintiens le contact.',
      'Épaules haussées : réduis la charge.',
      'À-coups : tire et reviens lentement.',
    ],
    adaptation:
      'Adaptation des conseils ACE pour le rowing incliné ; la trajectoire des coudes n’est pas limitée à son exemple de tirage haut.',
  },
  'lat-pulldown': {
    scope: 'Tirage vertical générique ; prise et accessoire non précisés.',
    setup: [
      'Règle l’appui des cuisses et des pieds ; utilise une prise sûre et confortable.',
    ],
    movement: [
      'Tire devant le corps ; reviens lentement en laissant les omoplates bouger naturellement.',
    ],
    checks: ['Garde le tronc stable et choisis une amplitude confortable.'],
    mistakes: [
      'Tirage derrière la nuque : reste devant.',
      'Balancement : réduis la charge.',
      'Contact forcé avec la poitrine : termine confortablement.',
    ],
  },
  'lat-pulldown-wide-pronated-bar': {
    scope: 'Barre large ; prise en pronation.',
    setup: [
      'Fixe les cuisses et les pieds ; saisis la barre en pronation, plus large que les épaules.',
    ],
    movement: [
      'Guide les coudes vers le bas à mesure que la barre approche du haut de la poitrine ; tends lentement les bras.',
    ],
    checks: [
      'Garde une légère inclinaison stable ; le contact avec la poitrine est facultatif.',
    ],
    mistakes: [
      'Prise trop large : choisis un écart confortable.',
      'Balancement du tronc : réduis la charge.',
      'Tirage derrière la nuque : reste devant.',
    ],
    adaptation:
      'Les repères pour barre large sont résumés en respectant la limite d’amplitude confortable approuvée par CRESUM.',
  },
  'lat-pulldown-close-neutral-v-handle': {
    scope: 'Prise neutre serrée ; poignée en V.',
    setup: [
      'Fixe l’appui des cuisses et les pieds ; saisis les deux côtés de la poignée en V, paumes face à face.',
    ],
    movement: ['Tire vers le haut de la poitrine puis reviens lentement.'],
    checks: [
      'Garde les poignets alignés et le tronc stable ; autorise le mouvement naturel des omoplates.',
    ],
    mistakes: [
      'Balancement : réduis la charge.',
      'Contact forcé avec la poitrine : termine confortablement.',
      'Coudes trop tirés en arrière : réduis l’amplitude.',
    ],
    adaptation:
      'Mécanique commune du tirage vertical adaptée à la variante CRESUM approuvée avec poignée en V.',
  },
  'lat-pulldown-reverse-grip': {
    scope: 'Prise en supination ; accessoire et largeur non précisés.',
    setup: [
      'Fixe les cuisses et les pieds ; choisis un écart confortable des mains, paumes vers le haut.',
    ],
    movement: [
      'Ramène les coudes vers le bas devant toi ; reviens avec contrôle.',
    ],
    checks: ['Garde les poignets confortables et le tronc stable.'],
    mistakes: [
      'Prise forcée : ajuste l’écartement.',
      'Balancement : réduis la charge.',
      'Tirage derrière la nuque : reste devant.',
    ],
    adaptation:
      'Variante de prise étayée par le résumé des auteurs chez ACSM ; exécution commune adaptée d’ACE, sans protocole validé séparément.',
  },
  'pull-up': {
    scope: 'Traction au poids du corps ; prise en pronation.',
    setup: [
      'Utilise une barre sûre et une prise fermée ; gaine le tronc en suspension contrôlée.',
    ],
    movement: [
      'Guide les coudes vers le bas pour soulever le corps ; redescends régulièrement au départ.',
    ],
    checks: [
      'Garde la tête alignée, évite les coups de jambes et utilise une amplitude confortable des épaules.',
    ],
    mistakes: [
      'Balancement : rétablis une suspension stable.',
      'Menton projeté : soulève le corps.',
      'Chute : contrôle la descente.',
    ],
  },
  'assisted-pull-up': {
    scope: 'Traction avec contrepoids ; l’appui de la machine varie.',
    setup: [
      'Choisis l’assistance et monte par les marches de l’appareil ; saisis les poignées et installe-toi sur l’appui.',
    ],
    movement: [
      'Tire vers le haut puis descends régulièrement. Replace l’appui au repos avant de descendre de l’appareil.',
    ],
    checks: [
      'Plus le contrepoids sélectionné est élevé, plus l’assistance est grande. Suis les indications de l’appareil.',
    ],
    mistakes: [
      'Saut depuis l’appui : utilise les marches.',
      'Balancement : ralentis.',
      'Assistance insuffisante : augmente l’aide.',
    ],
    adaptation:
      'L’exemple du fabricant utilise un coussin pour les genoux ; d’autres appuis nécessitent leurs propres instructions d’accès.',
  },
  'machine-high-row': {
    scope:
      'Tirage haut assis à la machine ; la trajectoire des poignées varie.',
    setup: [
      'Règle le siège et l’appui de poitrine pour atteindre confortablement les poignées ; soutiens les pieds et gaine le tronc.',
    ],
    movement: [
      'Tire les poignées vers le haut du tronc puis reviens avec contrôle.',
    ],
    checks: [
      'Garde la poitrine en appui et les poignets alignés ; suis la trajectoire de la machine.',
    ],
    mistakes: [
      'Décollage du coussin : réduis la charge.',
      'Poignées arrachées : ralentis.',
      'Trajet forcé des coudes : termine confortablement.',
    ],
    adaptation:
      'Le réglage du tirage haut horizontal d’ACE sert de base à cette entrée générique ; les machines à leviers inclinés diffèrent.',
  },
  'cable-straight-arm-pulldown': {
    scope: 'Tirage debout par extension des épaules.',
    setup: [
      'Règle une poulie haute et fixe l’accessoire ; tiens-toi droit, genoux souples et bras dirigés vers l’avant et le haut.',
    ],
    movement: [
      'Ramène les bras en arc vers les cuisses puis reviens sans modifier sensiblement la flexion des coudes.',
    ],
    checks: [
      'Garde les côtes au-dessus du bassin et le tronc stable ; bouge par les épaules.',
    ],
    mistakes: [
      'Flexion des coudes comme au pushdown : conserve la longueur des bras.',
      'Dos cambré : gaine-toi.',
      'Balancement : utilise une charge maîtrisable.',
    ],
    adaptation:
      'L’accessoire reste non précisé ; la source mentionne une barre et une corde.',
  },
  'barbell-deadlift': {
    scope: 'Soulevé de terre conventionnel à la barre.',
    setup: [
      'Place les pieds sous la barre, fléchis les hanches et les genoux pour la saisir ; gaine-toi en gardant le dos stable.',
    ],
    movement: [
      'Repousse le sol et redresse-toi avec la barre près du corps ; fléchis les hanches et les genoux pour revenir.',
    ],
    checks: [
      'Garde les bras longs ; termine debout sans te pencher en arrière.',
    ],
    mistakes: [
      'Arrachage depuis le sol : prends d’abord la tension.',
      'Barre qui s’éloigne : garde-la près de toi.',
      'Hyperextension : tiens-toi droit.',
    ],
    adaptation:
      'Une prise sûre en double pronation est une option de départ prudente ; la source montre aussi une prise mixte.',
  },
  'dumbbell-shoulder-press': {
    scope: 'Développé au-dessus de la tête avec haltères.',
    setup: [
      'Tiens-toi stable avec les genoux souples ou assieds-toi sur un banc avec dossier ; place les haltères près des épaules.',
    ],
    movement: [
      'Pousse au-dessus de la tête puis reviens régulièrement au départ.',
    ],
    checks: [
      'Garde le tronc gainé et les poignets alignés ; laisse les épaules bouger naturellement au-dessus de la tête.',
    ],
    mistakes: [
      'Cambrure lombaire : contrôle les côtes.',
      'Impulsion des jambes : utilise le développé strict prévu.',
      'Trajectoire inégale : réduis la charge.',
    ],
    adaptation:
      'L’exemple cité est debout ; la position assise avec appui est une adaptation de stabilité.',
  },
  'barbell-overhead-press': {
    scope: 'Développé militaire strict debout à la barre.',
    setup: [
      'Sors la barre des supports à hauteur des épaules avec une prise sûre, soutenue par les avant-bras ; gaine le tronc.',
    ],
    movement: [
      'Pousse au-dessus de la tête en gardant de l’espace devant le visage ; redescends soigneusement aux épaules.',
    ],
    checks: [
      'Garde les pieds et les côtes stables ; pas d’impulsion volontaire des jambes.',
    ],
    mistakes: [
      'Cambrure excessive : gaine-toi.',
      'Choc au menton : contrôle le passage de la barre.',
      'Rebond sur les épaules : marque une pause et replace-toi.',
    ],
  },
  'machine-shoulder-press': {
    scope: 'Développé épaules à la machine avec appui ; prise non précisée.',
    setup: [
      'Règle le siège pour placer les poignées environ à hauteur des épaules ; soutiens les pieds et le dos.',
    ],
    movement: [
      'Pousse vers le haut selon la trajectoire confortable de la machine puis descends régulièrement.',
    ],
    checks: ['Aligne les poignets et évite une cambrure lombaire excessive.'],
    mistakes: [
      'Mauvaise hauteur du siège : règle-la.',
      'Dos décollé du dossier : réduis la charge.',
      'Retour brutal : contrôle-le.',
    ],
    adaptation:
      'ACE présente des poignées rapprochées ; l’ID générique CRESUM n’impose pas cette prise.',
  },
  'dumbbell-lateral-raise': {
    scope: 'Élévation latérale avec haltères debout.',
    setup: [
      'Tiens-toi stable, haltères près des cuisses, coudes souples et poignets alignés.',
    ],
    movement: [
      'Élève les bras latéralement vers la hauteur des épaules puis redescends lentement.',
    ],
    checks: [
      'Garde le tronc stable ; ne force pas une position avec les pouces vers le bas.',
    ],
    mistakes: [
      'Balancement : réduis la charge.',
      'Épaules haussées : détends le cou.',
      'Hauteur excessive : reste dans une amplitude confortable.',
    ],
  },
  'cable-lateral-raise': {
    scope: 'Élévation latérale à un bras à la poulie.',
    setup: [
      'Place-toi de côté par rapport au câble et prends la poignée opposée ; adopte une position stable.',
    ],
    movement: [
      'Lève le bras latéralement vers la hauteur de l’épaule puis descends régulièrement ; change de côté.',
    ],
    checks: ['Garde le tronc stable et le coude légèrement fléchi.'],
    mistakes: [
      'Inclinaison pour soulever : réduis la charge.',
      'Épaule haussée : guide le bras.',
      'Croisement dangereux du câble : vérifie l’espace libre.',
    ],
    adaptation:
      'La source utilise une poulie à hauteur de taille ; une poulie plus basse nécessite un passage libre du câble et un réglage confortable.',
  },
  'reverse-pec-deck': {
    scope: 'Machine à écartés inversés avec appui de poitrine.',
    setup: [
      'Fais face au coussin, règle une hauteur confortable des poignées et garde la poitrine en appui.',
    ],
    movement: [
      'Écarte les bras selon la trajectoire de l’appareil ; reviens sans rebond.',
    ],
    checks: ['Garde les coudes souples et évite d’avancer la tête.'],
    mistakes: [
      'Poitrine décollée : reste en appui.',
      'Épaules haussées : réduis la charge.',
      'Tirage trop loin : termine confortablement.',
    ],
    adaptation:
      'Adaptation CRESUM à la machine de la mécanique des écartés inversés ACE ; les indications du modèle utilisé déterminent le réglage exact.',
  },
  'resistance-band-pull-apart': {
    scope: 'Écarté horizontal avec élastique debout.',
    setup: [
      'Tiens un élastique en bon état devant la poitrine, bras longs et légère tension initiale.',
    ],
    movement: ['Ouvre les bras sur les côtés puis reviens lentement.'],
    checks: ['Garde le menton neutre et le tronc stable.'],
    mistakes: [
      'À-coups sur l’élastique : ralentis.',
      'Épaules haussées : détends le cou.',
      'Dos cambré : gaine le tronc.',
    ],
    adaptation:
      'La source est un exemple d’exercice de physiothérapie, pas une prescription de rééducation individuelle.',
  },
  'dumbbell-biceps-curl': {
    scope: 'Flexion des coudes avec haltères.',
    setup: [
      'Tiens-toi stable ou assieds-toi avec appui ; tiens les haltères paumes vers l’avant et bras le long du corps.',
    ],
    movement: [
      'Fléchis les coudes pour soulever les charges puis descends lentement.',
    ],
    checks: ['Garde les poignets alignés et le tronc stable.'],
    mistakes: [
      'Balancement : réduis la charge.',
      'Coudes vers l’avant : maintiens-les fixes.',
      'Poignets cassés : aligne les avant-bras.',
    ],
    adaptation:
      'L’exemple assis d’ACE est adapté à la configuration debout ou assise non précisée du catalogue.',
  },
  'barbell-curl': {
    scope: 'Curl debout avec barre droite.',
    setup: [
      'Tiens-toi avec une prise sûre paumes vers le haut environ à la largeur des épaules ; gaine le tronc.',
    ],
    movement: [
      'Fléchis les bras pour rapprocher la barre des épaules puis descends lentement.',
    ],
    checks: ['Garde les coudes près du corps et les poignets confortables.'],
    mistakes: [
      'Inclinaison en arrière : réduis la charge.',
      'Coudes projetés en avant : garde-les fixes.',
      'Barre lâchée : contrôle la descente.',
    ],
  },
  'ez-bar-curl': {
    scope: 'Curl debout avec barre EZ coudée.',
    setup: [
      'Prends les sections inclinées avec une prise semi-supinée confortable ; tiens-toi avec les genoux souples.',
    ],
    movement: ['Fléchis par les coudes puis descends avec contrôle.'],
    checks: ['Garde les bras stables et les poignets alignés.'],
    mistakes: [
      'Balancement : réduis la charge.',
      'Angle de poignet forcé : choisis des sections confortables.',
      'Retour court et incontrôlé : ralentis.',
    ],
    adaptation:
      'Adaptation du curl à la barre à une barre EZ ; aucun écartement précis universel des mains n’est prescrit.',
  },
  'hammer-curl': {
    scope: 'Curl avec haltères en prise neutre.',
    setup: [
      'Tiens-toi stable, paumes vers l’intérieur et coudes près du tronc.',
    ],
    movement: [
      'Fléchis un bras ou les deux avec les haltères ; descends en conservant la prise neutre.',
    ],
    checks: ['Garde les poignets alignés et les épaules calmes.'],
    mistakes: [
      'Paumes tournées vers le haut : conserve la prise neutre.',
      'Balancement du tronc : réduis la charge.',
      'Épaules haussées : détends-les.',
    ],
  },
  'cable-biceps-curl': {
    scope: 'Curl debout à la poulie basse ; accessoire non précisé.',
    setup: [
      'Règle une poulie basse, fixe l’accessoire et adopte une position stable.',
    ],
    movement: [
      'Fléchis les bras avec les coudes près du tronc puis reviens lentement.',
    ],
    checks: [
      'Garde les poignets confortables et résiste au câble sans te pencher.',
    ],
    mistakes: [
      'Impulsion du bassin : réduis la charge.',
      'Coudes qui balancent : maintiens-les fixes.',
      'Plaques qui se heurtent : ralentis le retour.',
    ],
    adaptation:
      'Le curl avec élastique ACE est adapté à une poulie basse en conservant la mécanique de flexion des coudes.',
  },
  'cable-triceps-pushdown': {
    scope: 'Extension des coudes à la poulie haute ; accessoire non précisé.',
    setup: [
      'Tiens-toi droit près d’une poulie haute ; saisis l’accessoire et rapproche les coudes des côtes.',
    ],
    movement: [
      'Tends les coudes vers le bas ; reviens sans déplacer sensiblement les bras.',
    ],
    checks: ['Utilise une prise sûre, des genoux souples et un tronc stable.'],
    mistakes: [
      'Balancement des épaules : garde les bras fixes.',
      'Dos cambré : gaine-toi.',
      'Choc des plaques : reviens lentement.',
    ],
    adaptation:
      'La source montre une corde ; l’ID générique du catalogue n’impose pas cet accessoire.',
  },
  'overhead-cable-triceps-extension': {
    scope:
      'Extension des coudes au-dessus de la tête à la poulie ; réglage variable.',
    setup: [
      'Place-toi de façon stable dos à la poulie ; tiens l’accessoire au-dessus de la tête avec le câble dégagé de celle-ci.',
    ],
    movement: [
      'Fléchis confortablement les coudes puis tends-les sans mouvement excessif des bras.',
    ],
    checks: ['Contrôle les côtes et garde la tête à distance de l’accessoire.'],
    mistakes: [
      'Dos cambré : réduis la charge.',
      'Coudes brusquement écartés : garde un alignement confortable.',
      'Câble contre la tête : revois le réglage.',
    ],
    adaptation:
      'Mécanique de l’extension avec haltère au-dessus de la tête adaptée au câble ; la hauteur de poulie dépend de la station.',
  },
  'dumbbell-overhead-triceps-extension': {
    scope: 'Extension au-dessus de la tête avec un haltère à deux mains.',
    setup: [
      'Tiens-toi stable, gaine-toi et soutiens fermement un haltère avec les deux mains au-dessus de la tête.',
    ],
    movement: [
      'Fléchis les coudes pour descendre derrière la tête puis tends régulièrement.',
    ],
    checks: ['Garde les bras relativement fixes et dégagés de la tête.'],
    mistakes: [
      'Cambrure excessive : gaine-toi.',
      'Épaules déplacées pour soulever : réduis la charge.',
      'Choc avec la tête : réduis l’amplitude.',
    ],
  },
  'close-grip-bench-press': {
    scope: 'Développé couché à la barre avec prise à la largeur des épaules.',
    setup: [
      'Allonge-toi sur un banc avec les pieds au sol ; utilise une prise fermée environ à la largeur des épaules et des sécurités ou une assistance.',
    ],
    movement: [
      'Descends vers la poitrine avec les coudes près des côtes puis pousse vers le haut.',
    ],
    checks: [
      'Garde les poignets au-dessus des avant-bras et les hanches en appui.',
    ],
    mistakes: [
      'Mains trop serrées : choisis un écart confortable.',
      'Rebond : contrôle la barre.',
      'Hanches décollées : garde le contact.',
    ],
  },
  'assisted-dip-machine': {
    scope: 'Machine à dips avec contrepoids.',
    setup: [
      'Choisis l’assistance ; utilise les marches pour saisir les poignées et t’installer sur l’appui.',
    ],
    movement: [
      'Descends dans une amplitude confortable puis pousse jusqu’à avoir les coudes presque tendus. Remets l’appui au repos avant de descendre de l’appareil.',
    ],
    checks: [
      'Reste droit et contrôlé ; plus de contrepoids donne plus d’assistance.',
    ],
    mistakes: [
      'Profondeur excessive : réduis l’amplitude.',
      'Épaules haussées ou rebond : réduis la difficulté.',
      'Saut depuis le coussin : utilise les marches.',
    ],
    adaptation:
      'Exemple du fabricant à coussin pour les genoux ; les autres appuis nécessitent leurs propres indications.',
  },
  'barbell-back-squat': {
    scope: 'Squat à la barre ; position de barre individuellement confortable.',
    setup: [
      'Règle les supports et les sécurités ; pose la barre sur le haut du dos, pas sur la nuque. Sors la barre et adopte une position stable.',
    ],
    movement: [
      'Fléchis les hanches et les genoux à une profondeur contrôlée ; remonte en poussant par les pieds en appui.',
    ],
    checks: ['Garde les genoux dans la direction des pieds et le tronc gainé.'],
    mistakes: [
      'Talons décollés : ajuste la position ou la profondeur.',
      'Genoux qui rentrent : réduis la charge.',
      'Dos arrondi : limite la profondeur.',
    ],
    adaptation:
      'Une profondeur confortable et contrôlée remplace une exigence universelle de descendre sous la parallèle.',
  },
  'barbell-front-squat': {
    scope: 'Squat avant avec barre sur les épaules.',
    setup: [
      'Règle les sécurités et pose la barre sur l’avant des épaules, coudes relevés ; adopte une position stable.',
    ],
    movement: [
      'Fléchis les hanches et les genoux en gardant le tronc droit puis remonte régulièrement.',
    ],
    checks: [
      'Maintiens la position de la barre sur les épaules et les pieds en appui.',
    ],
    mistakes: [
      'Coudes qui baissent : replace la barre.',
      'Barre tenue seulement par les poignets : soutiens-la sur les épaules.',
      'Profondeur forcée : réduis l’amplitude.',
    ],
  },
  'leg-press': {
    scope:
      'Presse à cuisses ; la géométrie des machines assises ou inclinées diffère.',
    setup: [
      'Règle la machine avec le dos et le bassin en appui et les pieds sur la plateforme ; règle les butées de sécurité lorsqu’elles sont disponibles.',
    ],
    movement: [
      'Tends les jambes sans verrouillage brutal puis fléchis les hanches et les genoux pour revenir avec contrôle.',
    ],
    checks: [
      'Garde les talons et le bassin en appui ; évite de comprimer le tronc avec les cuisses.',
    ],
    mistakes: [
      'Bassin décollé : réduis la profondeur.',
      'Verrouillage des genoux : termine doucement.',
      'Rebond : contrôle le retour.',
    ],
    adaptation:
      'La source montre un modèle assis ; l’accès et les sécurités d’un chariot incliné suivent ses propres indications.',
  },
  'smith-machine-squat': {
    scope: 'Squat à barre guidée ; angle des rails et réglages variables.',
    setup: [
      'Règle les butées de sécurité ; pose la barre sur le haut du dos et trouve une position stable adaptée au trajet des rails.',
    ],
    movement: [
      'Déverrouille volontairement ; effectue le squat avec contrôle puis remonte et raccroche fermement.',
    ],
    checks: [
      'Garde les pieds en appui et le tronc gainé ; ne force pas une trajectoire fixe inconfortable.',
    ],
    mistakes: [
      'Sécurités absentes : règle-les.',
      'Position forcée : ajuste le réglage.',
      'Raccrochage incertain : vérifie les crochets.',
    ],
    adaptation:
      'Mécanique du squat libre adaptée à une barre guidée ; suis les instructions du fabricant concerné.',
  },
  'goblet-squat': {
    scope: 'Squat avec haltère tenu devant la poitrine.',
    setup: [
      'Tiens fermement un haltère contre la poitrine et adopte une position stable.',
    ],
    movement: [
      'Fléchis les hanches et les genoux puis remonte avec le tronc contrôlé.',
    ],
    checks: [
      'Garde les coudes proches, les pieds en appui et les genoux dans une direction confortable.',
    ],
    mistakes: [
      'Charge qui s’éloigne : garde-la près de toi.',
      'Talons décollés : ajuste la profondeur.',
      'Dos arrondi : réduis l’amplitude.',
    ],
    adaptation:
      'Une profondeur confortable et contrôlée prime sur l’exemple sous le niveau des genoux de la source.',
  },
  'bodyweight-inverted-row': {
    scope: 'Tirage horizontal au poids du corps sous la barre',
    setup: [
      'Verrouille une barre basse à la même hauteur des deux côtés. Saisis-la en pronation, un peu plus large que les épaules, et pose les talons au sol.',
    ],
    movement: [
      'Tire la poitrine vers la barre en ramenant les coudes en arrière. Redescends lentement jusqu’à tendre les bras.',
    ],
    checks: [
      'Garde la tête, le tronc et les jambes alignés sans déplacer les talons.',
    ],
    mistakes: [
      'Évite de te balancer, de laisser tomber le bassin ou d’avancer le menton.',
    ],
  },
  'chest-supported-t-bar-row': {
    scope: 'Rowing à la barre en T avec appui thoracique',
    setup: [
      'Place les deux pieds sur les repose-pieds, appuie la poitrine contre le coussin et saisis les deux poignées.',
    ],
    movement: [
      'Tire les poignées vers le buste en ramenant les coudes en arrière. Abaisse le levier jusqu’à tendre les bras.',
    ],
    checks: ['Garde les pieds en place et la poitrine contre le coussin.'],
    mistakes: ['Évite les à-coups et ne hausse pas les épaules.'],
  },
  'bodyweight-floor-crunch': {
    scope: 'Crunch au sol au poids du corps',
    setup: [
      'Allongez-vous sur le dos, genoux fléchis et pieds à plat. Posez le bout des doigts derrière la tête et gardez les coudes ouverts.',
    ],
    movement: [
      'Expirez en rapprochant les côtes du bassin et en décollant les omoplates. Inspirez en redescendant lentement.',
    ],
    checks: [
      'Gardez les lombaires, le bassin et les pieds au sol, la nuque détendue.',
    ],
    mistakes: [
      'Ne tirez pas sur la tête et ne remontez pas jusqu’à la position assise.',
    ],
  },
  'bent-over-resistance-band-row': {
    scope: 'Rowing penché avec élastique',
    setup: [
      'Placez les deux pieds sur un long élastique en boucle. Fléchissez légèrement les genoux, poussez les hanches en arrière et laissez pendre les bras avec une légère tension.',
    ],
    movement: [
      'Ramenez les coudes en arrière pour tirer les mains vers la taille. Tendez de nouveau les bras lentement.',
    ],
    checks: [
      'Vérifiez que l’élastique n’est pas déchiré, coincez-le sous le milieu des deux pieds et gardez le buste fixe.',
    ],
    mistakes: [
      'Ne tirez pas par à-coups, ne haussez pas les épaules et ne vous redressez pas pendant le tirage.',
    ],
  },
  'bodyweight-standing-calf-raise': {
    scope: 'Extensions de mollets debout au poids du corps',
    setup: [
      'Placez l’avant des deux pieds sur le bord antidérapant d’une marche basse et stable. Tenez-vous droit, les talons dans le vide et les genoux presque tendus.',
    ],
    movement: [
      'Montez les deux talons sans à-coup, puis redescendez lentement dans une amplitude confortable.',
    ],
    checks: [
      'Répartissez la pression sur les deux avant-pieds. Tenez-vous légèrement à un appui stable si nécessaire pour l’équilibre.',
    ],
    mistakes: [
      'Ne rebondissez pas, ne roulez pas sur l’extérieur des pieds et ne prenez pas d’élan avec les genoux.',
    ],
  },
  'dumbbell-standing-calf-raise': {
    scope: 'Extensions de mollets debout avec haltères',
    setup: [
      'Placez l’avant des deux pieds sur le bord antidérapant d’une marche basse et stable. Tenez-vous droit, les talons dans le vide et les genoux presque tendus. Tenez un haltère dans chaque main, les bras tendus le long du corps.',
    ],
    movement: [
      'Montez les deux talons sans à-coup, puis redescendez lentement dans une amplitude confortable.',
    ],
    checks: [
      'Gardez les bras immobiles et répartissez la pression sur les deux avant-pieds.',
    ],
    mistakes: [
      'Ne rebondissez pas, ne roulez pas sur l’extérieur des pieds et ne prenez pas d’élan avec les genoux.',
    ],
  },
  'bodyweight-floor-reverse-crunch': {
    scope: 'Crunch inversé au sol',
    setup: [
      'Allongez-vous sur le dos, paumes au sol de chaque côté, épaules posées. Soulevez les pieds en gardant les genoux fléchis.',
    ],
    movement: [
      'Expirez et enroulez le bassin vers les côtes pour décoller légèrement le coccyx. Ramenez lentement le bassin au sol.',
    ],
    checks: [
      'Gardez la tête et les omoplates au sol et les genoux fléchis tout au long du mouvement.',
    ],
    mistakes: [
      'Ne balancez pas les jambes et ne tendez pas les genoux pour monter plus haut.',
    ],
  },
  'lying-dumbbell-triceps-extension': {
    scope: 'Extension des triceps allongé avec haltères',
    setup: [
      'Allongez-vous sur un banc plat, pieds au sol et un haltère dans chaque main. Placez les bras presque tendus au-dessus des épaules, paumes face à face.',
    ],
    movement: [
      'Pliez les coudes pour descendre les haltères de part et d’autre de la tête, puis tendez-les pour revenir.',
    ],
    checks: [
      'Gardez la tête sur le banc, les poignets dans l’axe et le haut des bras stable.',
    ],
    mistakes: [
      'N’écartez pas les coudes et ne poussez pas les haltères avec les épaules.',
    ],
  },
  'barbell-sumo-deadlift': {
    scope: 'Soulevé de terre sumo à la barre',
    setup: [
      'Placez les pieds plus larges que les épaules, pointes vers l’extérieur et barre au-dessus du milieu des pieds. Fléchissez hanches et genoux, saisissez la barre entre les jambes bras tendus et gainez le tronc.',
    ],
    movement: [
      'Poussez avec tout le pied et tendez les genoux et les hanches ensemble, barre près des jambes. Redressez-vous, puis reculez les hanches et pliez les genoux pour poser les disques avec contrôle.',
    ],
    checks: [
      'Gardez les genoux dans l’axe des pieds, le dos et la nuque neutres. Reprenez votre position au sol avant la répétition suivante.',
    ],
    mistakes: [
      'N’arrachez pas la barre, ne levez pas les hanches avant les épaules et ne vous penchez pas en arrière en haut.',
    ],
  },
  'seated-dumbbell-arnold-press': {
    scope: 'Développé Arnold assis avec haltères',
    setup: [
      'Asseyez-vous contre le dossier, pieds au sol. Tenez les haltères devant les épaules, paumes vers vous.',
    ],
    movement: [
      'Poussez au-dessus de la tête en ouvrant les coudes et en tournant les paumes vers l’avant. Inversez le mouvement à la descente.',
    ],
    checks: ['Gardez le dos appuyé et les poignets dans l’axe des avant-bras.'],
    mistakes: ['Ne cambrez pas les lombaires et ne cognez pas les haltères.'],
  },
  'bodyweight-reverse-lunge': {
    scope: 'Fente arrière au poids du corps',
    setup: [
      'Tenez-vous debout, pieds à la largeur du bassin et bras le long du corps.',
    ],
    movement: [
      'Reculez un pied en prenant appui sur l’avant-pied et fléchissez les deux genoux. Poussez sur le pied avant pour revenir debout. Répétez des deux côtés.',
    ],
    checks: [
      'Gardez le pied avant à plat et le genou avant dans l’axe des orteils. Descendez le genou arrière sans heurter le sol.',
    ],
    mistakes: [
      'Position trop étroite sur une ligne : élargis l’écartement.',
      'Chute vers le bas : contrôle le pas.',
      'Genou qui rentre : réduis l’amplitude.',
    ],
  },
  'dumbbell-reverse-lunge': {
    scope: 'Haltères le long du corps ; pas vers l’arrière.',
    setup: ['Tiens-toi stable avec les haltères près des cuisses.'],
    movement: [
      'Recule d’un pas, descends avec contrôle puis reviens ; répète des deux côtés.',
    ],
    checks: ['Garde les pieds espacés pour l’équilibre et le tronc stable.'],
    mistakes: [
      'Position trop étroite sur une ligne : élargis l’écartement.',
      'Chute vers le bas : contrôle le pas.',
      'Genou qui rentre : réduis l’amplitude.',
    ],
  },
  'bulgarian-split-squat': {
    scope: 'Split squat avec haltères et pied arrière surélevé.',
    setup: [
      'Choisis un banc ou une plateforme stable et une position en fente équilibrée ; tiens les haltères fermement.',
    ],
    movement: [
      'Descends les hanches en fléchissant les jambes puis remonte régulièrement. Répète des deux côtés.',
    ],
    checks: ['Garde le pied avant en appui et le tronc stable.'],
    mistakes: [
      'Banc trop haut : utilise un appui confortable.',
      'Rebond de la jambe arrière : ralentis.',
      'Genou qui rentre : ajuste la position ou la charge.',
    ],
    adaptation:
      'ACE montre un haltère tenu devant soi ; le catalogue permet les haltères le long du corps sans changer l’identité de l’exercice.',
  },
  'leg-extension': {
    scope: 'Machine d’extension des genoux assise.',
    setup: [
      'Aligne les genoux avec l’axe de l’appareil, soutiens le dos et place le coussin sur les tibias au-dessus des chevilles.',
    ],
    movement: [
      'Tends régulièrement les genoux vers la position droite puis descends avec contrôle.',
    ],
    checks: [
      'Reste en appui et utilise une amplitude confortable sans verrouillage brutal.',
    ],
    mistakes: [
      'Axe mal aligné : règle le siège.',
      'Coup dans le coussin : réduis la charge.',
      'Retour partiel et saccadé : bouge régulièrement.',
    ],
  },
  'lying-leg-curl': {
    scope: 'Machine de flexion des genoux allongé sur le ventre.',
    setup: [
      'Aligne les genoux avec l’axe ; place le coussin du bas des jambes à distance des talons et tiens les poignées d’appui.',
    ],
    movement: [
      'Fléchis les genoux pour soulever le coussin puis redescends lentement.',
    ],
    checks: ['Garde le bassin en appui et évite les mouvements lombaires.'],
    mistakes: [
      'Hanches décollées : réduis la charge.',
      'Dos cambré : gaine-toi.',
      'Coussin sur le talon : ajuste la position.',
    ],
  },
  'seated-leg-curl': {
    scope: 'Machine de flexion des genoux assise.',
    setup: [
      'Soutiens le dos, aligne les genoux avec l’axe et fixe l’appui des cuisses ; pose le bas des jambes sur le rouleau.',
    ],
    movement: [
      'Ramène les talons vers le bas et l’arrière puis tends lentement les genoux vers la position initiale.',
    ],
    checks: ['Garde le tronc et les cuisses en appui ; bouge régulièrement.'],
    mistakes: [
      'À-coups : réduis la charge.',
      'Décollage du siège : fixe l’appui.',
      'Extension brutale : termine doucement.',
    ],
  },
  'barbell-romanian-deadlift': {
    scope: 'Charnière de hanche à la barre depuis la position haute.',
    setup: [
      'Tiens-toi avec la barre près des cuisses, les genoux légèrement fléchis et le tronc gainé.',
    ],
    movement: [
      'Recule les hanches pendant que la barre descend près des jambes ; remonte par extension des hanches.',
    ],
    checks: [
      'Arrête-toi tant que la charnière reste contrôlée ; toucher le sol n’est pas nécessaire.',
    ],
    mistakes: [
      'Squat à la place : recule les hanches.',
      'Barre qui s’éloigne : garde-la près de toi.',
      'Dos arrondi pour gagner en profondeur : arrête plus tôt.',
    ],
  },
  'dumbbell-romanian-deadlift': {
    scope: 'Charnière de hanche avec haltères depuis la position haute.',
    setup: [
      'Tiens les haltères devant les cuisses ; assouplis les genoux et gaine-toi.',
    ],
    movement: [
      'Recule les hanches en gardant les charges proches puis redresse-toi régulièrement.',
    ],
    checks: [
      'Laisse la tolérance des ischio-jambiers limiter la profondeur ; garde la colonne stable.',
    ],
    mistakes: [
      'Chercher le sol : arrête à une profondeur contrôlée.',
      'Dos arrondi : replace la charnière.',
      'Charges qui s’éloignent : garde-les proches.',
    ],
  },
  'barbell-hip-thrust': {
    scope: 'Extension des hanches à la barre avec appui sur banc.',
    setup: [
      'Fixe le banc et soutiens le haut du dos ; stabilise une barre rembourrée sur les hanches et pose fermement les pieds.',
    ],
    movement: [
      'Descends les hanches puis tends-les sans projeter les côtes vers le haut.',
    ],
    checks: [
      'Garde les pieds stables et termine avec les hanches et le tronc alignés.',
    ],
    mistakes: [
      'Banc qui glisse : fixe-le.',
      'Hyperextension lombaire : arrête à l’alignement.',
      'Barre qui roule : stabilise-la.',
    ],
    adaptation:
      'Mécanique du pont avec haltère sur banc adaptée à une barre rembourrée.',
  },
  'cable-glute-kickback': {
    scope: 'Extension des hanches debout à la poulie.',
    setup: [
      'Fixe une sangle de cheville à une poulie basse ; tiens un appui stable et fléchis légèrement le genou d’appui.',
    ],
    movement: [
      'Déplace la jambe active vers l’arrière par la hanche puis reviens lentement. Répète des deux côtés.',
    ],
    checks: ['Garde le bassin de face et le tronc stable.'],
    mistakes: [
      'Dos cambré : réduis l’amplitude.',
      'Rotation vers l’extérieur : garde le bassin stable.',
      'À-coup sur la sangle : réduis la charge.',
    ],
    adaptation:
      'L’exemple ACE d’extension des hanches avec élastique est adapté à une poulie avec sangle de cheville.',
  },
  'standing-calf-raise': {
    scope: 'Élévation des mollets debout à la machine ; l’appui varie.',
    setup: [
      'Place confortablement l’appui de la machine ; pose fermement l’avant des pieds sur la plateforme et garde les jambes longues sans verrouillage forcé des genoux.',
    ],
    movement: [
      'Lève les talons, marque une courte pause puis descends avec contrôle.',
    ],
    checks: [
      'Utilise une amplitude confortable des chevilles et évite les rebonds.',
    ],
    mistakes: [
      'Pompage des genoux : garde la position des jambes.',
      'Rebond rapide : marque une pause.',
      'Chevilles qui roulent : garde les pieds stables.',
    ],
    adaptation:
      'Conseils généraux debout adaptés à un appui de machine ; chargement et accès suivent les indications de l’appareil.',
  },
  'seated-calf-raise': {
    scope: 'Élévation des mollets à la machine avec genoux fléchis.',
    setup: [
      'Règle les coussins des cuisses au-dessus des genoux, avant des pieds bien soutenu et talons libres.',
    ],
    movement: [
      'Lève les talons, marque une pause puis descends lentement dans une amplitude confortable.',
    ],
    checks: [
      'Garde les genoux fléchis et utilise les chevilles sans balancer le tronc.',
    ],
    mistakes: [
      'Rebond : marque une pause.',
      'Coussin sur la rotule : règle-le.',
      'Pieds qui glissent : repositionne-les.',
    ],
    adaptation:
      'Adaptation à la machine de la technique des mollets assis ; déverrouillage et sécurités suivent les indications de l’appareil.',
  },
  'machine-hack-squat': {
    scope: 'Hack squat à 45° à la machine',
    setup: [
      'Réglez les butées de sécurité selon la notice. Posez les deux pieds à plat, dos contre le dossier, épaules sous les coussins.',
    ],
    movement: [
      'Prenez la charge, puis déverrouillez le chariot. Descendez lentement et remontez en poussant avec toute la plante du pied, sans verrouiller les genoux. Reverrouillez le chariot en fin de série.',
    ],
    checks: [
      'Gardez les talons en appui et orientez les genoux vers les orteils.',
    ],
    mistakes: ['Réduisez la profondeur si le bassin quitte le dossier.'],
  },
  'machine-hip-abduction': {
    scope:
      'Écartement des deux cuisses en position assise contre la résistance de la machine.',
    setup: [
      'Choisissez une position de départ confortable. Dos contre le dossier, posez les pieds sur les supports et placez les coussins à l’extérieur des cuisses, juste au-dessus des genoux.',
    ],
    movement: [
      'Écartez les cuisses depuis les hanches en expirant. Marquez une courte pause, puis revenez lentement en inspirant.',
    ],
    checks: [
      'Gardez le bassin sur le siège, les mains sur les poignées et les pieds sur les supports.',
    ],
    mistakes: [
      'Évitez de balancer le buste, de forcer l’amplitude ou de laisser claquer les plaques.',
    ],
    adaptation:
      'Réglez les coussins et utilisez le déverrouillage selon la notice de la machine.',
  },
  'machine-hip-adduction': {
    scope: 'Machine d’adduction des hanches assise.',
    setup: [
      'Soutiens les pieds et le dos ; règle une largeur initiale confortable avec l’intérieur des cuisses contre les coussins.',
    ],
    movement: ['Rapproche les jambes lentement puis reviens avec contrôle.'],
    checks: [
      'Tiens les poignées et utilise le mécanisme de déverrouillage avant de sortir.',
    ],
    mistakes: [
      'Largeur initiale excessive : réduis-la.',
      'Tronc qui balance : reste en appui.',
      'Plaques qui se heurtent : reviens lentement.',
    ],
    adaptation:
      'Exemple du fabricant ; les commandes exactes de réglage varient selon les machines.',
  },
  'kettlebell-swing': {
    scope:
      'Swing à deux mains par charnière de hanche, sans passage au-dessus de la tête.',
    setup: [
      'Apprends d’abord une charnière de hanche contrôlée ; saisis fermement une kettlebell maîtrisable avec les pieds stables.',
    ],
    movement: [
      'Envoie la kettlebell en arrière ; tends les hanches pour la laisser monter devant toi puis replie les hanches au retour.',
    ],
    checks: [
      'Garde la colonne stable ; produis l’impulsion par les hanches plutôt que de lever avec les bras.',
    ],
    mistakes: [
      'Squat : recule les hanches.',
      'Levée avec les bras : laisse les hanches donner l’impulsion.',
      'Inclinaison en arrière : termine droit.',
    ],
  },
  plank: {
    scope: 'Planche sur les avant-bras ; maintien chronométré.',
    setup: [
      'Place les coudes sous les épaules, prends appui sur les orteils et gaine le tronc.',
    ],
    movement: [
      'Forme une ligne droite avec le corps ; respire pendant le maintien puis descends doucement.',
    ],
    checks: [
      'Garde la tête alignée et les hanches à niveau ; termine lorsque l’alignement ne peut plus être maintenu.',
    ],
    mistakes: [
      'Dos qui s’affaisse : raccourcis le maintien.',
      'Hanches trop hautes : réaligne-toi.',
      'Apnée : respire régulièrement.',
    ],
  },
  'hanging-knee-raise': {
    scope: 'Montée des genoux fléchis en suspension.',
    setup: [
      'Saisis une barre sûre et établis une suspension stable avec les épaules soutenues.',
    ],
    movement: [
      'Monte les genoux en enroulant doucement le bassin ; descends sans balancement.',
    ],
    checks: [
      'Utilise une action contrôlée de l’abdomen et du bassin en gardant les épaules soutenues.',
    ],
    mistakes: [
      'Coups de jambes : rétablis la suspension.',
      'Jambes lâchées : descends lentement.',
      'Prise qui cède : arrête avant de perdre le contrôle.',
    ],
    adaptation:
      'Une installation prudente en suspension complète les conseils NASM de contrôle du bassin.',
  },
  'cable-crunch': {
    scope: 'Flexion du tronc à la poulie ; posture non précisée.',
    setup: [
      'Installe une poulie haute en sécurité et tiens l’accessoire près de la tête avec les hanches stables.',
    ],
    movement: [
      'Rapproche les côtes du bassin contre la résistance puis reviens lentement.',
    ],
    checks: [
      'Les mains servent surtout à soutenir l’accessoire, pas à tirer avec les bras.',
    ],
    mistakes: [
      'Charnière de hanche seule : déplace les côtes.',
      'Tirage avec les bras : garde les mains fixes.',
      'Choc des plaques : ralentis le retour.',
    ],
    adaptation:
      'La source montre un crunch debout ; les versions à genoux nécessitent leur propre position stable.',
  },
  'back-extension': {
    scope:
      'Extension des hanches ou du dos ; géométrie de machine non précisée.',
    setup: [
      'Sur un banc d’extension des hanches, soutiens le haut des cuisses avec le coussin sous les hanches et fixe les pieds.',
    ],
    movement: [
      'Incline-toi avec le tronc stable ; remonte jusqu’à aligner le corps, pas au-delà.',
    ],
    checks: [
      'Sur une machine lombaire assise, soutiens les pieds avec les genoux souples et les hanches contre le coussin lombaire ; règle l’amplitude initiale. Étends régulièrement le tronc vers l’appui puis reviens avec contrôle ; suis les indications propres à l’appareil.',
    ],
    mistakes: [
      'Hyperextension : arrête à l’alignement.',
      'Balancement : ralentis.',
      'Dos arrondi sous charge : réduis l’amplitude.',
    ],
    adaptation:
      'L’exemple du banc à charnière de hanche est explicite ; il ne redéfinit pas cet ID générique comme un seul type de machine.',
  },
  'dumbbell-shrug': {
    scope: 'Haussement des épaules avec haltères debout.',
    setup: [
      'Tiens-toi stable avec les haltères le long du corps et les bras longs.',
    ],
    movement: ['Monte les épaules vers les oreilles puis descends lentement.'],
    checks: ['Garde la tête alignée, les poignets droits et le tronc stable.'],
    mistakes: [
      'Cercles d’épaules : bouge verticalement.',
      'Flexion des coudes : garde les bras longs.',
      'Tête projetée : reste aligné.',
    ],
  },
  'farmers-carry': {
    scope: 'Marche avec deux haltères ; mesure par distance.',
    setup: [
      'Ramasse les charges avec contrôle et tiens-les fermement près des hanches ; dégage le trajet.',
    ],
    movement: [
      'Marche régulièrement avec de petits pas contrôlés ; tourne prudemment et repose les charges avec contrôle.',
    ],
    checks: ['Reste droit, respire et garde les épaules à niveau.'],
    mistakes: [
      'Virages précipités : ralentis.',
      'Inclinaison latérale : réduis la charge.',
      'Prise qui lâche : arrête en sécurité.',
    ],
    adaptation:
      'La prise neutre le long du corps précise le libellé ambigu des paumes dans la source ; une distance n’est pas une répétition.',
  },
  'standing-cable-anti-rotation-press': {
    scope: 'Développé antirotation debout à deux mains ; deux côtés.',
    setup: [
      'Place-toi de côté près d’un câble à hauteur de poitrine, pieds stables ; tiens la poignée près de la poitrine.',
    ],
    movement: [
      'Pousse les mains vers l’avant en résistant à la rotation puis reviens ; répète en faisant face à l’autre côté.',
    ],
    checks: ['Garde le bassin et les côtes dirigés vers l’avant.'],
    mistakes: [
      'Rotation du tronc : réduis la charge.',
      'Dos cambré : gaine-toi.',
      'Câble détendu : ajuste la distance.',
    ],
    adaptation:
      'Conseils ACE pour élastique et câble adaptés à la configuration à poulie du catalogue.',
  },
  'bodyweight-step-up': {
    scope: 'Montée sur marche sans charge ; chaque jambe directrice.',
    setup: [
      'Choisis une plateforme stable que tu peux maîtriser ; pose tout le pied de la jambe directrice dessus.',
    ],
    movement: [
      'Monte régulièrement puis redescends avec contrôle ; répète avec chaque jambe directrice.',
    ],
    checks: ['Garde le genou aligné avec le pied et évite de sauter.'],
    mistakes: [
      'Plateforme haute : réduis la hauteur.',
      'Genou qui rentre : contrôle l’alignement.',
      'Chute vers le bas : descends lentement.',
    ],
    adaptation:
      'Adaptation sans charge de la montée sur marche ACE avec haltères ; aucune charge externe pour cet ID.',
  },
  'dumbbell-floor-glute-bridge': {
    scope: 'Extension des hanches avec haltère et appui au sol.',
    setup: [
      'Allonge-toi au sol, genoux fléchis et pieds en appui ; stabilise un haltère en travers des hanches.',
    ],
    movement: [
      'Pousse les pieds vers le sol et soulève les hanches puis descends lentement.',
    ],
    checks: ['Garde le haut du dos au sol et les côtes contrôlées.'],
    mistakes: [
      'Dos cambré : arrête à l’alignement.',
      'Charge qui roule : fixe-la.',
      'Poussée avec le cou : détends la tête.',
    ],
  },
  'lying-barbell-triceps-extension': {
    scope: 'Extension des coudes à la barre allongé sur le dos.',
    setup: [
      'Allonge-toi sur un banc horizontal avec les pieds en appui ; utilise une prise fermée en pronation et tiens la barre au-dessus de la zone tête-poitrine.',
    ],
    movement: [
      'Fléchis les coudes pour descendre en gardant de l’espace près de la tête puis tends régulièrement.',
    ],
    checks: ['Garde les bras fixes et les poignets alignés.'],
    mistakes: [
      'Barre contre la tête : maintiens un espace.',
      'Coudes qui dérivent : réduis la charge.',
      'Poignets cassés : aligne les avant-bras.',
    ],
  },
});
