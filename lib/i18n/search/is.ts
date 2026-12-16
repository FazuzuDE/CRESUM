import type { SearchAliasCatalog } from './types';

export default {
  exercise: {
    'vertical-leg-press': [
      'fótapressa beint upp',
      'lóðréttur fótapressubekkur',
      'fótapressa liggjandi undir lóðum',
    ],
    'upright-stationary-bike': ['upprétt æfingahjól', 'þrekhjól án bakstoðar'],
    'elliptical-trainer': ['krossþjálfari', 'sporöskjuþjálfi'],
    'treadmill-running': ['brettahlaup', 'skokk á hlaupabretti'],
    'indoor-rowing': ['innanhússróður', 'róður á róðrarvél'],
    'stair-climbing': ['stigaganga í tæki', 'þjálfun í stigavél'],
    'treadmill-walking': ['brettaganga', 'rösk ganga á bretti'],
    'barbell-bench-press': [
      'bekkpressa með lyftingastöng',
      'flöt bekkpressa með stöng',
    ],
    'incline-smith-machine-press': [
      'upphallandi Smith-bekkpressa',
      'brjóstpressa á hallandi bekk í Smith-tæki',
    ],
    'incline-barbell-bench-press': [
      'upphallandi bekkpressa með stöng',
      'ská bekkpressa með lyftingastöng',
    ],
    'incline-dumbbell-press': [
      'upphallandi handlóðapressa',
      'ská brjóstpressa með handlóðum',
    ],
    'dumbbell-bench-press': [
      'flöt brjóstpressa með handlóðum',
      'handlóðabekkpressa',
    ],
    'plate-loaded-decline-chest-press': [
      'brjóstpressa niður á við með skífum',
      'niðurhallandi brjóstpressutæki með lóðaskífum',
    ],
    'plate-loaded-incline-chest-press': [
      'brjóstpressa upp á við með skífum',
      'upphallandi brjóstpressutæki með lóðaskífum',
    ],
    'machine-chest-press': [
      'sitjandi brjóstpressa í tæki',
      'brjóstæfing í pressuvél',
    ],
    'flat-dumbbell-fly': [
      'fluga fyrir brjóst með handlóðum',
      'handlóðaopnun á flötum bekk',
    ],
    'cable-chest-fly': ['kapalfluga fyrir brjóst', 'brjóstflug með vírum'],
    'pec-deck-fly': ['pec deck fyrir brjóst', 'fiðrildatæki fyrir brjóst'],
    'incline-push-up': ['armbeygjur á bekk', 'armbeygjur með hendur á palli'],
    'push-up': ['armbeygjur á gólfi', 'armbeygjur með líkamsþyngd'],
    'bodyweight-inverted-row': [
      'öfugt róðurtog undir stöng',
      'ástralskar upphífingar',
    ],
    'chest-supported-t-bar-row': [
      'T-stangartog með brjóststoð',
      'róður á T-stöng með stuðningi við brjóst',
    ],
    'bent-over-resistance-band-row': [
      'róðurtog með æfingateygju í framhalla',
      'bakróður í framhalla með teygju',
    ],
    'barbell-bent-over-row': [
      'stangarróður í framhalla',
      'róðurtog fyrir bak með lyftingastöng',
    ],
    'cable-rope-face-pull': [
      'andlitstog með kaðli',
      'face pull með reipi',
      'kaðaltog að enni',
      'reipitog að nefi',
      'kapaltog í andlitshæð',
      'tog fyrir aftari axlir með kaðli',
      'face pull í kapaltæki',
      'toga kaðal að andliti',
    ],
    'seated-cable-row': ['sitjandi kapaltog fyrir bak', 'róður í neðri trissu'],
    'seated-cable-row-close-neutral-v-handle': [
      'róður með V-handfangi',
      'sitjandi róður með þröngu hlutlausu gripi',
    ],
    'one-arm-dumbbell-row': [
      'einhendis handlóðaróður',
      'bakróður með einu handlóði',
    ],
    'chest-supported-dumbbell-row': [
      'handlóðaróður á brjóststoð',
      'róðurtog með handlóðum á hallandi bekk',
    ],
    'seated-plate-loaded-pullover': [
      'pullover í tæki með lóðaskífum',
      'sitjandi yfirhöfuðstog með skífum',
    ],
    'pendulum-squat-machine': [
      'pendúlbekkur fyrir hnébeygjur',
      'hnébeygja í pendúlvél',
    ],
    'lat-pulldown': ['tog niður að brjósti', 'breiðbaksæfing í niðurtogstæki'],
    'lat-pulldown-wide-pronated-bar': [
      'breitt niðurtog með yfirhandargripi',
      'baktog með breiðri stöng',
    ],
    'lat-pulldown-close-neutral-v-handle': [
      'niðurtog með V-handfangi',
      'þröngt niðurtog með samsíða gripi',
    ],
    'lat-pulldown-reverse-grip': [
      'niðurtog með undirhandargripi',
      'öfugt grip á niðurtogi',
    ],
    'lat-pulldown-close-neutral-ergonomic-handle': [
      'mjótt niðurtog með gripvænu handfangi',
      'niðurtog með stuttu mótuðu handfangi',
    ],
    'chin-up': [
      'upphífingar með lófana að sér',
      'upphífingar með undirhandargripi',
    ],
    'pull-up': ['upphífingar með yfirhandargripi', 'toga sig upp á stöng'],
    'assisted-pull-up': [
      'upphífingar með mótvægi',
      'upphífingar í hjálpartæki',
    ],
    'machine-high-row': ['hárróður í tæki', 'efra róðurtog í vél'],
    'cable-straight-arm-pulldown': [
      'niðurtog í kapal með beina handleggi',
      'standandi pullover í kapaltæki',
    ],
    'barbell-sumo-deadlift': ['sumo-dedd', 'réttstöðulyfta í breiðri stöðu'],
    'barbell-deadlift': ['dedd með stöng', 'hefðbundin réttstöðulyfta'],
    'dumbbell-shoulder-press': [
      'axlapressa með lóðum í höndum',
      'handlóðaþrýstingur yfir höfuð',
    ],
    'seated-dumbbell-arnold-press': [
      'Arnold-axlapressa',
      'sitjandi handlóðaþrýstingur með snúningi',
    ],
    'single-arm-landmine-press': [
      'landmine-axlapressa með annarri hendi',
      'einhendis skápressa í stangarfestingu',
    ],
    'barbell-overhead-press': [
      'standandi axlapressa með stöng',
      'herpressa með lyftingastöng',
    ],
    'single-arm-plate-loaded-shoulder-press': [
      'einhendis axlapressa með skífum',
      'axlapressa í lóðaskífutæki með annarri hendi',
    ],
    'machine-shoulder-press': [
      'sitjandi axlapressa í tæki',
      'axlapressa í vél',
    ],
    'machine-lateral-raise': [
      'sitjandi hliðarlyfta í vél',
      'hliðarlyfta fyrir axlir í tæki',
    ],
    'dumbbell-lateral-raise': [
      'handlóðalyfta út til hliðanna',
      'hliðarlyfta fyrir axlir með handlóðum',
    ],
    'cable-lateral-raise': [
      'hliðarlyfta fyrir axlir í kapli',
      'kapalhliðarlyfta',
    ],
    'reverse-pec-deck': ['öfug fiðrildavél', 'aftari axlarfluga í pec deck'],
    'resistance-band-pull-apart': [
      'draga æfingateygju í sundur',
      'sundurtog með teygju',
    ],
    'dumbbell-biceps-curl': [
      'handlóðakreppa fyrir tvíhöfða',
      'armkreppa með handlóðum',
    ],
    'barbell-curl': [
      'tvíhöfðakreppa með beinni stöng',
      'armkreppa með lyftingastöng',
    ],
    'ez-bar-preacher-curl': [
      'preacher-kreppa með EZ-stöng',
      'sitjandi tvíhöfðakreppa með olnbogastoð og boginni stöng',
    ],
    'ez-bar-curl': [
      'tvíhöfðakreppa með boginni stöng',
      'armkreppa með EZ-stöng',
    ],
    'hammer-curl': ['hamarkreppa', 'tvíhöfðakreppa með hlutlausu gripi'],
    'cable-biceps-curl': [
      'tvíhöfðakreppa í neðri trissu',
      'armkreppa með kapli',
    ],
    'cable-triceps-pushdown': [
      'þríhöfðapressa niður í kapal',
      'olnbogarétta niður í trissu',
    ],
    'overhead-cable-triceps-extension': [
      'þríhöfðarétta yfir höfði í kapli',
      'olnbogarétta yfir höfuð í kapaltæki',
    ],
    'dumbbell-overhead-triceps-extension': [
      'þríhöfðarétta yfir höfði með handlóði',
      'handlóðaþríhöfðaæfing fyrir ofan höfuð',
    ],
    'close-grip-bench-press': [
      'bekkpressa með þröngu gripi',
      'mjó bekkpressa fyrir þríhöfða',
    ],
    'parallel-bar-dip': ['dýfur á tvíslá', 'tvísláardýfur'],
    'assisted-dip-machine': ['dýfur með mótvægi', 'dýfur í hjálpartæki'],
    'barbell-back-squat': [
      'klassísk hnébeygja með stöng á baki',
      'hnébeygja með stöng á öxlum',
    ],
    'barbell-front-squat': [
      'hnébeygja með stöng að framan',
      'framhnébeygja með lyftingastöng',
    ],
    'lever-belt-squat': [
      'hnébeygja með mjaðmabelti',
      'hnébeygja með belti á vogararmi',
    ],
    'plate-loaded-v-squat': [
      'V-squat með skífum',
      'V-hnébeygjutæki með lóðaskífum',
    ],
    'sissy-squat-machine': [
      'sissy squat í tæki',
      'sissy-beygja með fótastuðningi',
    ],
    'machine-hack-squat': [
      'hack squat 45 gráður',
      'hnébeygja í hack-tæki',
      'hallandi hack-hnébeygja',
    ],
    'leg-press': ['fótapressa í tæki', 'þrýsta palli með fótum'],
    'smith-machine-squat': [
      'hnébeygja í Smith-tæki',
      'hnébeygja með stöng í lóðréttri braut',
    ],
    'bodyweight-squat': ['hnébeygja án lóða', 'óhlaðin hnébeygja'],
    'goblet-squat': [
      'goblet hnébeygja með handlóði',
      'hnébeygja með handlóð við bringu',
    ],
    'kettlebell-goblet-squat': [
      'hnébeygja með ketilbjöllu við bringu',
      'goblet hnébeygja með ketilbjöllu',
    ],
    'bodyweight-reverse-lunge': ['afturlunga án þyngdar', 'stig aftur án lóða'],
    'dumbbell-reverse-lunge': [
      'afturlunga með handlóðum',
      'lungaskref aftur með lóðum',
    ],
    'bulgarian-split-squat': [
      'búlgarsk hnébeygja á öðrum fæti',
      'klofhnébeygja með aftari fæti á bekk',
    ],
    'leg-extension': ['fótarétta í vél', 'sitjandi hnéstrekkja'],
    'lying-leg-curl': [
      'liggjandi aftanlærisæfing í tæki',
      'fótakreppa á maganum',
    ],
    'single-leg-seated-leg-curl': [
      'einfótar fótakreppa í sæti',
      'sitjandi hnébeygja í tæki með einum fæti',
    ],
    'seated-leg-curl': ['sitjandi aftanlærisæfing í tæki', 'fótakreppa í sæti'],
    'plate-loaded-kneeling-leg-curl': [
      'krjúpandi hnékreppa með skífum',
      'fótakreppa á hné í lóðaskífutæki',
    ],
    'kneeling-ab-wheel-rollout': [
      'kviðhjól á hnjám',
      'rúlla fram með kviðhjóli á hnjám',
    ],
    'standing-leg-curl': [
      'standandi aftanlærisæfing í tæki',
      'fótakreppa í standandi stöðu',
      'standandi lærabeygja á öðrum fæti',
    ],
    'glute-ham-raise': [
      'GHD hnékreppa',
      'rass- og aftanlærislyfta á GHD',
      'aftanlærisrétta með hnébeygju á GHD',
    ],
    'barbell-romanian-deadlift': [
      'rúmensk deddlyfta með stöng',
      'RDL með lyftingastöng',
    ],
    'dumbbell-romanian-deadlift': [
      'rúmensk deddlyfta með handlóðum',
      'RDL með tveimur handlóðum',
    ],
    'single-leg-dumbbell-rdl': [
      'einfótar RDL með handlóðum',
      'rúmensk réttstöðulyfta með lóðum á öðrum fæti',
    ],
    'machine-hip-thrust': ['hip thrust í vél', 'mjaðmarétta á mjaðmalyftutæki'],
    'barbell-hip-thrust': [
      'hip thrust með stöng',
      'mjaðmalyfta á bekk með lyftingastöng',
    ],
    'kneeling-glute-kickback-machine': [
      'krjúpandi rassspark í tæki',
      'rassæfing með afturýtingu í tæki',
    ],
    'cable-glute-kickback': [
      'rassspark í kapaltæki',
      'mjaðmarétta aftur með ökklabandi',
    ],
    'donkey-calf-raise-machine': [
      'donkey calf raise í tæki',
      'kálfalyfta með púða á mjöðmum',
    ],
    'leg-press-calf-raise': [
      'kálfapressa í fótapressu',
      'tábergslyfta á fótapressupalli',
    ],
    'standing-calf-raise': [
      'standandi kálfapressa í tæki',
      'kálfalyfta með axlarpúðum',
    ],
    'bodyweight-standing-calf-raise': [
      'standandi tábergslyfta án lóða',
      'kálfalyfta með eigin þyngd',
    ],
    'dumbbell-standing-calf-raise': [
      'tábergslyfta með handlóðum',
      'kálfalyfta með lóð í hvorri hendi',
    ],
    'seated-calf-raise': ['kálfapressa í sæti', 'sitjandi tábergslyfta í tæki'],
    'standing-cable-hip-abduction': [
      'fótfærsla út með ökklabandi',
      'standandi fráfærsla í neðri trissu',
    ],
    'machine-hip-abduction': [
      'sitjandi lærafráfærsla',
      'ytrilæraæfing í mjaðmafráfærslutæki',
    ],
    'standing-cable-hip-adduction': [
      'fótfærsla inn með ökklabandi',
      'standandi innanfótartog í kapal',
    ],
    'machine-hip-adduction': ['innrilæraæfing í tæki', 'sitjandi læraaðfærsla'],
    'kettlebell-swing': [
      'ketilbjöllusveifla',
      'sveifla með ketilbjöllu með báðum höndum',
    ],
    'dead-bug': [
      'bakliggjandi móthreyfing handleggs og fótar',
      'dauða bjallan',
    ],
    'bird-dog': ['gagnstæð handar- og fótalyfta á fjórum fótum', 'fuglahundur'],
    plank: ['framhandleggsplanki', 'planki á olnbogum'],
    'captains-chair-knee-raise': [
      'hnélyfta á framhandleggsstoð',
      'hnélyfta í captain’s chair',
    ],
    'hanging-straight-leg-raise': [
      'hangandi lyfta með beinum fótum',
      'fótalyfta í hangi með bein hné',
    ],
    'hanging-knee-raise': [
      'hnélyfta á upphífingarstöng',
      'bogin fótalyfta hangandi',
    ],
    'bodyweight-floor-crunch': [
      'kviðkreppa liggjandi á gólfi',
      'stuttar kviðbeygjur á gólfi',
    ],
    'bodyweight-floor-reverse-crunch': [
      'bakliggjandi mjaðmaveltur fyrir kvið',
      'öfug kviðbeygja á gólfi',
    ],
    'cable-crunch': ['kviðkreppa með kaðli', 'kviðbeygja gegn kapalmótstöðu'],
    'seated-abdominal-crunch': [
      'sitjandi kviðbeygja í vél',
      'kviðkreppa í kviðtæki',
      'bolbeygja í sitjandi kviðvél',
    ],
    'rotary-torso': [
      'sitjandi bolsnúningur',
      'bolvinda í vél',
      'snúningsæfing fyrir bol í sæti',
      'bolsnúningstæki',
      'kviðsnúningur í vél',
    ],
    'selectorized-preacher-curl': [
      'sitjandi tvíhöfðakreppa með lóðastafla',
      'preacher-kreppa í vél',
    ],
    'standing-ski-erg': ['skíðatog í SkiErg', 'standandi tog í skíðavél'],
    'recumbent-bike': [
      'æfingahjól með bakstoð',
      'þrekhjól með hallandi setstöðu',
    ],
    'seated-triceps-press': [
      'sitjandi þríhöfðapressa í vél',
      'þríhöfðarétta í sitjandi pressutæki',
    ],
    'machine-seated-back-extension': [
      'mjóbaksrétta í sæti',
      'sitjandi bakréttuvél',
      'bakrétta í tæki með bakstoð',
      'sitjandi bolrétta í tæki',
      'mjóbaksæfing í sitjandi réttutæki',
    ],
    'roller-reverse-hyperextension': [
      'öfug bakrétta með fótleggjarúllu',
      'mjaðmarétta á reverse hyper-tæki með rúllu',
    ],
    'back-extension': ['bakrétta á bekk', 'mjóbaksrétta á rómverskum bekk'],
    'plate-loaded-shrug-machine': [
      'axlarypping í skífuhleðslutæki',
      'standandi axlayfta með lóðaskífum',
    ],
    'dumbbell-shrug': [
      'axlarypping með handlóðum',
      'herðalyfta með lóðum í höndum',
    ],
    'farmers-carry': ['bóndaganga með lóðum', 'ganga með lóð í hvorri hendi'],
    'standing-cable-anti-rotation-press': [
      'Pallof-pressa í kapli',
      'standandi pressa gegn bolsnúningi',
    ],
    'bodyweight-step-up': [
      'uppstig með líkamsþyngd',
      'stíga upp á pall án lóða',
    ],
    'bodyweight-glute-bridge': [
      'rassbrú á gólfi án lóða',
      'bakliggjandi mjaðmalyfta með eigin þyngd',
    ],
    'dumbbell-floor-glute-bridge': [
      'rassbrú á gólfi með handlóði',
      'mjaðmalyfta liggjandi með lóð á mjöðmum',
    ],
    'lying-dumbbell-triceps-extension': [
      'liggjandi olnbogarétta með handlóðum',
      'þríhöfðakreppa á bekk með handlóðum',
    ],
    'lying-barbell-triceps-extension': [
      'liggjandi olnbogarétta með stöng',
      'þríhöfðakreppa á bekk með stöng',
    ],
    'standing-dual-cable-reverse-fly': [
      'öfug fluga í krosskapli',
      'standandi aftari axlarfluga milli tveggja trissa',
    ],
    'standing-cable-wood-chop-high-to-low': [
      'kapalhögg skáhallt niður',
      'viðarhögg með kapli frá efri trissu',
    ],
    'cable-rope-pull-through': [
      'kaðaltog milli fóta fyrir rass',
      'framhallandi mjaðmarétta með kaðli í neðri trissu',
    ],
  },
  equipment: {
    'assisted-dip-station': ['dýfuvél með aðstoð', 'mótvægisstöð fyrir dýfur'],
    'selectorized-standing-calf-machine': [
      'kálfalyftuvél með lóðastafla',
      'standandi kálfapressa með pinnastillingu',
    ],
    'roller-reverse-hyper-machine': [
      'reverse hyper með rúllu',
      'rúllutæki fyrir öfuga bakréttu',
    ],
    'strap-reverse-hyper-machine': [
      'reverse hyper með fótól',
      'öfug bakréttuvél með ól',
    ],
    'sissy-squat-station': ['sissy squat stöð', 'bekkur fyrir sissy-hnébeygju'],
    'plate-loaded-kneeling-leg-curl-machine': [
      'krjúpandi fótakreppuvél með skífum',
      'aftanlærisvél með hnépúða',
    ],
    'kneeling-glute-kickback-station': [
      'krjúpandi rasssparktæki',
      'mjaðmaréttuvél með hnéstoð',
    ],
    'plate-loaded-donkey-calf-machine': [
      'donkey kálfalyftuvél',
      'skífutæki fyrir framhallandi kálfalyftu',
    ],
    'plate-loaded-seated-calf-machine': [
      'kálfalyftuvél með sæti og skífum',
      'skífuhlaðin kálfapressa í sæti',
    ],
    'roman-chair': ['bakréttubekkur', 'bekkur fyrir ofurréttu'],
    'floor-landmine-attachment': [
      'landmine-gólffesting',
      'gólfliður fyrir lyftingastöng',
    ],
    'inclined-leg-press-machine': ['45 gráðu fótapressa', 'ská fótapressuvél'],
    'seated-leg-curl-machine': [
      'sitjandi aftanlærisvél',
      'hnékreppuvél með sæti',
    ],
    'leg-extension-machine': ['fótaréttuvél', 'vél fyrir sitjandi hnéstrekkju'],
    'lying-leg-curl-machine': ['liggjandi aftanlærisvél', 'fótakreppubekkur'],
    'upright-exercise-bike': [
      'upprétt þrekhjól',
      'kyrrstætt hjól án bakstoðar',
    ],
    'plate-loaded-seated-chest-press-machine': [
      'sitjandi brjóstpressuvél með skífum',
      'brjóstpressutæki með sæti og lóðaskífum',
    ],
    'selectorized-shoulder-press-machine': [
      'axlapressuvél með lóðastafla',
      'axlapressa með pinnastillingu',
    ],
    'plate-loaded-shoulder-press-machine': [
      'axlapressutæki með sjálfstæðum örmum',
      'skífuhlaðin axlapressuvél',
    ],
    'plate-loaded-high-row-machine': [
      'hátt róðurtogstæki með skífum',
      'skífuhlaðin high row vél',
    ],
    'open-high-pulley-tower': [
      'opin kapalsúla með efri trissu',
      'hátt tog í opnum turni',
    ],
    'hack-squat-sled': ['hack-tæki á sleða', 'hnébeygjusleði 45 gráður'],
    'plate-loaded-v-squat-machine': [
      'V-squat vél',
      'V-hnébeygjutæki með skífum',
    ],
    'pendulum-squat-apparatus': [
      'pendúlvél fyrir hnébeygju',
      'sveifluhnébeygjutæki',
    ],
    'lever-belt-squat-machine': [
      'belt squat vél',
      'vogararmstæki með mjaðmabelti',
    ],
    'assisted-pull-up-station': [
      'upphífingarstöð með aðstoð',
      'upphífingavél með mótvægi',
    ],
    'plate-loaded-incline-chest-press-machine': [
      'ská brjóstpressuvél upp með skífum',
      'skífuhlaðin upphallandi brjóstpressa',
    ],
    'plate-loaded-decline-chest-press-machine': [
      'ská brjóstpressuvél niður með skífum',
      'skífuhlaðin niðurhallandi brjóstpressa',
    ],
    'ab-wheel': ['kviðrúlla', 'hjól fyrir kviðæfingar'],
    'chest-supported-t-bar-row-machine': [
      'T-stangarvél með bringustoð',
      'T-róðurtæki með brjóstpúða',
    ],
    'selectorized-preacher-machine': [
      'preacher-vél með lóðastafla',
      'tvíhöfðavél með olnbogastoð',
    ],
    'ski-erg-machine': ['skíðavél innanhúss', 'SkiErg togstöð'],
    'recumbent-bike-machine': ['þrekhjól með bakstoð', 'liggjandi æfingahjól'],
    'seated-triceps-press-machine': [
      'sitjandi þríhöfðapressutæki',
      'þríhöfðavél með sæti',
    ],
    'seated-back-extension-machine': [
      'sitjandi bakréttutæki',
      'vél fyrir mjóbaksréttu í sæti',
    ],
    'rotary-torso-machine': [
      'bolsnúningsvél',
      'sitjandi snúningstæki fyrir bol',
    ],
    'abdominal-crunch-machine': ['kviðkreppuvél', 'sitjandi kviðbeygjutæki'],
    'glute-ham-developer': ['GHD bekkur', 'rass- og aftanlærabekkur'],
    'standing-leg-curl-machine': [
      'standandi aftanlærisvél',
      'standandi hnékrepputæki',
    ],
    'vertical-leg-press-machine': [
      'lóðrétt fótapressuvél',
      'fótapressa með lóðréttri lyftingu',
    ],
    'stair-climber': ['stigagönguvél', 'stigabretti'],
    'rowing-machine': ['róðrartæki', 'þolróðrarvél'],
    'treadmill-machine': ['hlaupavél', 'bretti fyrir hlaup og göngu'],
    'elliptical-cross-trainer': ['krossþjálfari', 'sporöskjuþjálfi'],
    'pull-up-bar': ['upphífingastöng', 'stöng fyrir upphífingar'],
    'preacher-curl-bench': ['Scott-bekkur', 'tvíhöfðabekkur með olnbogastoð'],
    'lateral-raise-machine': [
      'hliðarlyftuvél fyrir axlir',
      'axlarvél fyrir lyftu til hliðar',
    ],
    'parallel-dip-bars': ['dýfustangir', 'samhliða stangir fyrir dýfur'],
    'hip-thrust-machine': ['mjaðmalyftuvél', 'hip thrust tæki'],
    barbell: ['lyftingastöng', 'bein stöng fyrir lóðaskífur'],
    dumbbell: ['handþyngdir', 'frjáls handlóð'],
    bench: ['lyftingabekkur', 'æfingabekkur'],
    'step-platform': ['uppstigspallur', 'stöðugur æfingapallur'],
    cable: ['kapaltæki', 'trissutæki'],
    machine: ['styrktarvél', 'líkamsræktartæki með mótstöðu'],
    'smith-machine': ['Smith-vél', 'stöng í lóðréttri braut'],
    bodyweight: ['eigin þyngd', 'engin lóð'],
    kettlebell: ['ketilbjalla', 'kettlebell-lóð'],
    'ez-bar': ['bogin lyftingastöng', 'EZ-beygjustöng'],
    'resistance-band': ['æfingateygja', 'mótstöðuband'],
    'short-straight-bar': ['stutt bein kapalstöng', 'stutt togstöng'],
    'wide-bar': ['löng niðurtogsstöng', 'breið togstöng'],
    'v-handle': ['þríhyrningshandfang', 'V-grip'],
    'ergonomic-handle': ['mótað toggrip', 'stutt vinnuvistvænt handfang'],
    rope: ['kapalkaðall', 'þríhöfðareipi'],
    'single-handle': ['einhendis kaplahandfang', 'stakt toggrip'],
    'ankle-strap': ['ökklafesting', 'ól um ökkla'],
    'convertible-pec-deck': [
      'breytanleg fiðrildavél',
      'pec deck fyrir brjóst og aftari axlir',
    ],
    'seated-hip-abduction-machine': [
      'fráfærsluvél fyrir mjaðmir',
      'ytrilæratæki',
    ],
    'seated-hip-adduction-machine': [
      'aðfærsluvél fyrir mjaðmir',
      'innrilæratæki',
    ],
    'captains-chair-station': [
      'hnélyftustöð með olnbogapúðum',
      'captain’s chair stöð',
    ],
    'plate-loaded-pullover-machine': [
      'pullover-vél með skífum',
      'sitjandi pullover-tæki með lóðaskífum',
    ],
    'plate-loaded-shrug-apparatus': [
      'axlaryppingartæki með skífum',
      'standandi herðalyftuvél með lóðaskífum',
    ],
    'bridged-high-cable-crossover': [
      'há krosskapalstöð með brú',
      'tvöföld efri trissustöð',
    ],
    'compact-dual-adjustable-cable-station': [
      'fyrirferðarlítil tvöföld kapalstöð',
      'tvær stillanlegar trissur',
    ],
    'single-adjustable-cable-tower': [
      'einfaldur stillanlegur kapalturn',
      'kapalsúla með einni stillanlegri trissu',
    ],
    'lat-pulldown-low-row-station': [
      'samsett niðurtogs- og róðrarvél',
      'kapaltæki fyrir niðurtog og neðri róður',
    ],
  },
  muscle: {
    chest: ['brjóstvöðvar', 'bringuvöðvar'],
    'upper-back': ['vöðvar í efra baki', 'milli herðablaða'],
    lats: ['breiðasti bakvöðvi', 'breiðbaksvöðvar'],
    traps: ['sjálfvöðvi', 'trapezius', 'trapisuvöðvi'],
    'front-delts': ['fremri axlarvöðvar', 'fremri hluti axlar'],
    'side-delts': ['hliðaraxlir', 'miðhluti axlarvöðva'],
    'rear-delts': ['afturaxlir', 'aftari hluti axlarvöðva'],
    biceps: ['tvíhöfði', 'fremri upphandleggsvöðvar'],
    triceps: ['þríhöfði', 'aftari upphandleggsvöðvar'],
    forearms: ['framhandleggsvöðvar', 'vöðvar í framhandlegg'],
    abs: ['kviðvöðvar', 'magavöðvar'],
    'lower-back': ['mjóbaksvöðvar', 'neðri bakvöðvar'],
    glutes: ['rassvöðvar', 'þjóvöðvar'],
    quadriceps: ['fjórhöfði læris', 'framanverð læri'],
    hamstrings: ['aftanlærisvöðvar', 'vöðvar aftan á læri'],
    calves: ['kálfavöðvar', 'vöðvar aftan á kálfa'],
    adductors: ['aðfærsluvöðvar læris', 'innrilæravöðvar'],
  },
} as const satisfies SearchAliasCatalog;
