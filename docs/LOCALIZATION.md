# Localization coverage and contribution rules

## Physical-device localization QA

Use a clean checkout of the QA commit and Node/npm from `.nvmrc` and
`package.json`. On a machine on the same network as the test phones, run:

```sh
npm ci
EXPO_NO_DOTENV=1 \
EXPO_PUBLIC_SUPABASE_URL=disabled \
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=disabled \
EXPO_PUBLIC_SHARING_ENABLED=false \
EXPO_PUBLIC_ACCOUNT_DELETION_ENABLED=false \
npm start -- --go --lan --clear
```

Open the Metro QR code in an SDK-compatible Expo Go on a physical iPhone and
Android. Use test data. The same bundled languages are selectable in Expo Go
and in production without a preview flag. Keep the registry and acceptance
flags unchanged during the test. Expo Go uses the picker fallback. To accept
the iOS UIKit wheel, repeat the wheel checks in the signed `preview` build
described in [Device builds](DEVICE_BUILDS.md).

Start with German, French and Russian, then cover every other registry locale
on both platforms. Record the commit, phone, OS, build type and results.

1. Choose the app language. Check automatic selection with the phone set to
   the matching language, and confirm the explicit selection survives restart.
   For an explicitly opt-in preview locale, verify that System instead uses
   the next supported device language or English.
2. Find an exercise with a local alias from `lib/i18n/search/`. Open its technique
   and inspect the exercise, equipment and muscle names.
3. Enter an exact weight with the locale's decimal separator and enter reps.
   Check an unfinished draft when switching language, then confirm the values
   and exercise identity after returning. Complete a set and finish the workout.
4. Open History and Muscle Map. Confirm values and count grammar. Force close
   and reopen, then verify the workout and selected language were retained.
5. Use a narrow phone and larger text. Check clipped labels and accessible
   actions. In Arabic check mirrored navigation, mixed-direction text and
   Arabic numeric input. For non-Latin scripts check glyphs and local keyboard
   input in search and applicable numeric fields.

Record independent review of exercise and equipment names and technique
instructions separately. Confirm web, both physical platforms and linguistic
review for each language before promoting its release flag.

The picker offers every locale in the [live registry](../lib/i18n/registry.ts). System language
appears first and is selected by default. An explicit choice is saved on the
device. Final web and native acceptance for Russian, German, French,
Ukrainian, Spanish, Brazilian Portuguese, Italian, Polish, Turkish, Simplified Chinese, Hindi, Bengali, Arabic, Japanese, Vietnamese, Marathi, Indonesian and Korean remain pending in the release eligibility ledger.

Ukrainian, Spanish, Brazilian Portuguese, Italian, Polish, Turkish, Simplified Chinese, Hindi, Bengali, Arabic, Japanese, Vietnamese, Marathi, Indonesian and Korean cover the bundled messages and catalogs, including
exercise technique, equipment and built-in plans. Shared plan titles and
descriptions use the selected locale when the publication supplies it. Older
publications use their English metadata.

## Swedish (Svenska)

Swedish is bundled as `sv` for Sweden. Both test and final builds offer
Svenska and recognize `sv` and `sv-SE` in System mode. Use the
[physical-device localization QA](#physical-device-localization-qa) setup on
both phones.

1. Select Svenska manually. Restart, check that it is retained, then select
   System with Swedish (Sweden) selected on the phone.
2. Search for `bankpress` and filter by Skivstång. Try `latsdrag V-handtag`
   and compare it with the wide-grip variant. Check the STARTLÄGE and SLUTLÄGE
   views on each technique card.
3. Enter `62,5` kg and `8` repetitions. With a draft open, switch languages,
   then check the draft, active workout and rest timer. Record the set and
   complete the workout. Open Historik and Muskelkarta, restart and verify the
   saved entry.
4. Check narrow layout, large text, VoiceOver or TalkBack, the delete
   confirmation and the separate cardio timer. Record the phone, OS, commit
   and results for each platform.

The offline search uses the existing accent and punctuation normalization. Use
the same catalog and CI contracts for new Swedish labels, instructions, plans
and aliases. Shared publications may include Swedish titles and descriptions.
Older publications retain their existing fallback.

## Dutch (Nederlands)

Dutch uses a single offline catalog for the Netherlands and Dutch-speaking
Belgium. The language wheel can select Nederlands manually or follow the
device locale for `nl`, `nl-NL` and `nl-BE` in both preview and production
builds. Publication metadata uses an optional `nl` field and preserves the
English fallback for older publications.

Use the [phone QA setup](#physical-device-localization-qa) on both phones:

1. Select Nederlands or test System with the phone set to Dutch (Netherlands
   and Belgium). Check that manual selection survives restart.
2. Find `bankdrukken`, select the halterstang filter and inspect START and
   EIND in Technique. Try `lat pulldown-machine` and the exact V-grip
   variant, where applicable.
3. Enter `62,5` kg and `8` reps. Change the language with an unrecorded set,
   check the draft and the active workout, then record the set and finish.
4. Confirm the values in History and the sets in Muscle Map. Force close,
   reopen and verify the workout and language. Check both an invalid weight
   and the deletion confirmation, including the cancel path.
5. Open a supported cardio exercise. Verify elapsed cardio time starts only
   after its own Start action and survives a language change. Check narrow
   layout, large text and VoiceOver/TalkBack labels.

Record this evidence and independent fluent review of the Dutch terms and
technique separately. Dutch requires `web`, `native` and `linguistic` acceptance
before its acceptance flag can be marked released. The flag records
acceptance and does not control availability. Independent review is not
planned; leave that result unconfirmed.

## Korean — approved 2026-11-18

`ko` adds 한국어 with all 1651 bundled messages, 110 catalog labels and 70
complete technique guides (530 guide messages). Every exercise, equipment,
attachment and muscle has natural Korean gym names, spacing variants and common
search alternatives/abbreviations. Existing NFC search normalization handles
composed and decomposed Hangul without rewriting stored text or catalog IDs.
Initial-consonant search is not introduced or claimed.

Resolve ko, ko-KR and ko-Hang-KR device tags. Native name and flag come from the
registry-driven cyclic language wheel; retain current/device centering,
Done/Cancel drafts, inertia, quiet clicks and 10% transparency. Switching from
Arabic to Korean keeps mounted editors and unfinished values unchanged.
Korean uses other plural forms, decimal points and local dates through Intl;
exact manual weights retain precision, and ambiguous grouped input is rejected.
Optional publication metadata accepts ko and falls back to English for older
plans. Offline Core, historical snapshots and exact variants remain intact.

No SDK/dependency changes. Physical Expo Go Hangul layout/wrapping, keyboard,
wheel and screen-reader acceptance, plus independent Korean linguistic review,
remain pending. Automated contracts do not certify those gates; acceptance flags
stay false.

## Indonesian — approved 2026-11-18

`id` adds Bahasa Indonesia with all 1651 bundled messages, 110 catalog labels
and 70 complete technique guides (530 guide messages). Every exercise, equipment,
attachment and muscle has search alternatives using Indonesian gym vocabulary,
common borrowed terms and abbreviations. Search-only aliases preserve exact
variants, catalog IDs, personal text and historical snapshots.

Resolve id, id-ID and id-Latn-ID device tags. The registry-driven cyclic wheel
adds the native name and flag automatically; preserve the current/device opening,
Done/Cancel drafts, inertia, quiet clicks and 10% transparency. Switching from
Arabic to Indonesian keeps mounted editors and unfinished values intact.

Indonesian plural messages use other, including without native PluralRules.
Numbers use decimal commas and local grouping; exact editable weights keep their
precision and the shared comma/dot input contract rejects mixed grouping.
Dates use Indonesian Intl formatting. Optional published-plan metadata accepts
id and retains English fallback for older publications. Core stays offline.

No SDK/dependency changes. Physical Expo Go font/layout/keyboard/wheel and
screen-reader acceptance, plus independent native-speaker review, remain pending.
Automated coverage is separate evidence; web/native acceptance flags stay false.

## Marathi — approved 2026-11-18

`mr` adds मराठी with all 1651 bundled messages, 110 catalog labels and 70
complete technique guides (530 guide messages). Every searchable exercise,
equipment, attachment and muscle identity has Marathi gym names, everyday
alternatives or common abbreviations. Composed/decomposed Indic text matches
without discarding meaningful vowel marks or changing saved names and IDs.

Resolve mr, mr-IN and mr-Deva-IN device tags. The registry automatically adds
मराठी and its flag to the shared alphabetical cyclic wheel. Keep the effective
language at opening, staged Done/Cancel choices, inertia and click behavior.
Manual preferences survive reload and live RTL-to-LTR switching preserves drafts.

Use Marathi one/other plurals, dates and Devanagari number display through Intl.
Shared numeric inputs now accept Devanagari digits while preserving exact raw
precision and the existing unambiguous comma/dot decimal contract. Editable
values use normalized ASCII digits; grouped ambiguous input is still rejected.
Optional published-plan metadata accepts mr and retains English fallback for
older publications. Offline workout recovery and immutable identities stay intact.

No SDK/dependency changes. Automated translation, alias, input, formatting,
preference and direction checks do not certify physical-device or linguistic
quality. Native Expo Go rendering, keyboards, wheels, accessibility and an
independent native-speaker review remain pending; acceptance flags stay false.

## Vietnamese — approved 2026-11-18

`vi` adds Tiếng Việt with all 1651 bundled messages, 110 catalog labels and
70 complete technique guides (530 guide messages). The approved scope includes
onboarding, workout editing/logging, rest, history, progress, profile, backups,
auth/account deletion, sharing, errors and accessibility labels. Exercise,
equipment, attachment and muscle aliases include Vietnamese gym vocabulary,
regional everyday names such as hít đất and tạ chuông, and customary abbreviations
such as DB, RDL and OHP. All searchable catalog identities have alternatives.

The shared offline exercise search matches composed/decomposed Vietnamese and
queries without diacritics. Existing Latin accent folding is retained, with đ/Đ
folded to d only in search. Indic marks and Japanese voicing remain meaningful.
Stable IDs, exact variants, saved personal text and historical snapshots stay
unchanged. Published-plan metadata accepts vi when present and retains English
fallback for old plans; malformed optional metadata remains invalid.

Resolve vi, vi-VN and vi-Latn-VN device tags. The existing shared glass wheel
includes the Vietnamese flag and native name in alphabetical order, opens on the
effective language and stages choices until Done. Manual preferences survive
reload; live Arabic-to-Vietnamese switching returns to LTR without remounting
editors or discarding unfinished numeric drafts. Vietnamese uses other plural
forms, decimal commas, local grouping and calendar dates through Intl. Exact
entry precision and comma/dot validation keep the shared numeric contract.

No SDK/dependency changes or online translation service are needed. Automated
catalog, alias, formatting, preference, input and direction checks do not certify
physical-device or linguistic quality. Native Expo Go wrapping, Vietnamese font
rendering, keyboards, wheels, VoiceOver/TalkBack and independent native-speaker
review remain pending; web/native acceptance flags stay false.

## Japanese — approved 2026-11-18

`ja` adds 日本語 with all 1651 bundled messages, 110 catalog labels and 70
complete exercise guides (530 guide messages). Exercise, equipment, attachment
and muscle aliases include Japanese gym terminology and customary abbreviations
such as DB, RDL and OHP. The current shared glass language wheel resolves ja,
ja-JP and ja-Jpan-JP, opens on the effective language, stages changes until Done,
and preserves explicit preferences on reload. Japanese uses the existing LTR
presentation; switching from Arabic retains the same mounted editor and draft.

Search folds fullwidth ASCII and halfwidth kana, then matches katakana with
hiragana while retaining meaningful dakuten/handakuten and Indic marks. This
limited search transformation follows Unicode width normalization guidance
(https://www.unicode.org/reports/tr15/); stored names, aliases, stable IDs and
historical snapshots are not normalized or migrated. Existing filters and exact
variant distinctions remain authoritative.

Japanese plurals use `other`, including on runtimes without native PluralRules.
Dates/numbers use Japanese Intl formatting. Fullwidth keyboard digits, decimal
point and comma normalize in numeric inputs without parsing unfinished drafts,
rounding precision or accepting grouping/exponents/signs. Non-numeric user text
is untouched. Optional published metadata accepts ja; old plans retain English
fallback. No remote translation service or new dependency is introduced.

Automated catalog, alias, formatting, preference, live-direction and input checks
are separate from visual and language acceptance. Independent native-speaker
review and physical Expo Go typography, wrapping, keyboard, wheel, VoiceOver and
TalkBack checks remain pending; web/native acceptance flags stay false.

## Arabic — approved 2026-11-18

`ar` adds العربية with all 1651 semantic messages, 110 catalog labels and 70
complete technique guides (530 guide messages), plus Arabic exercise, equipment,
attachment and muscle search alternatives. Local gym terminology includes names
such as بنش, مجانص, باي and تراي; aliases expand discovery only. Arabic search folds
vowel marks, tatweel and common alef/ya spellings while retaining meaningful Indic
marks. All languages remain searchable offline from any interface locale.

Arabic is the first RTL application locale. The presentation context follows the
selected application language without forcing native-global I18nManager state,
reloading the app or remounting its children. Shared text/input/icon/modal seams
provide direction, physical text alignment and logical navigation arrows. The dock
uses locale-aware visual tab order and a matching pill position. Wheel component
order, artwork, anatomy and graph coordinates are not mirrored. Character choices
stay aligned with the approved unmirrored male-left/female-right artwork.

Arabic messages isolate interpolated values using FSI/PDI in presentation only.
Names, identities and saved workout snapshots are not rewritten. Six plural
categories use count-label phrasing appropriate for all counts. Presentation
numbers explicitly use the Arabic-Indic numbering system, independently of CLDR
runtime defaults. Exact editable numbers retain their precision and use the Arabic
decimal separator; Arabic/Persian keyboard digits normalize without rounding.
Grouping, signed/exponential and ambiguous numbers remain invalid.

Resolve device tags such as ar-SA and ar-EG. Optional published-plan metadata
accepts ar with the existing English fallback for older publications. Core stays
offline and no translation service is bundled. Independent native-speaker review,
physical Expo Go shaping, native direction/layout, gesture and screen-reader
acceptance remain open. Browser and renderer checks do not certify those gates.

## Bengali — approved 2026-11-17

`bn` provides all 1651 bundled semantic messages, 110 catalog labels and 70
complete technique guides (530 guide messages). বাংলা is available in the shared
language wheel and resolves device locales such as `bn-BD`, `bn-IN` and
`bn-Beng-IN`. Bengali count forms, number grouping, native presentation digits,
dates and exact decimal entry display follow the locale. Existing ASCII decimal
entry remains exact and does not rewrite saved numbers or historical names.

All exercise, equipment, attachment and muscle alias entries have Bengali
alternatives. Common Bengali gym spellings and Roman Bangla names work in every
interface language through the shared offline search. Bengali vowel signs,
virama and nukta are preserved with canonical Unicode equivalence. Exercise
variants, filters and the grouped Goblet presentation retain their identities.

Optional published-plan metadata accepts `bn`; older publications keep their
English fallback. Final Bengali content is authored against the English source;
no translation model or network translation dependency is bundled. Independent
native-speaker review and physical Expo Go shaping, layout and accessibility
acceptance remain pending. Automated coverage does not certify those gates.

## Hindi — approved 2026-11-17

`hi` adds all 1651 bundled messages, 110 catalog labels and 70 complete technique
guides (530 guide messages). It is selectable as हिन्दी and follows device tags
such as `hi-IN` and `hi-Deva-IN`. Counts include Hindi's `one` and `other` forms;
dates and exact decimal-point numbers use the selected locale.

Every current exercise has Hindi search aliases, including alternative spellings
and Roman Hindi where useful. Hindi also covers every equipment, attachment and
muscle alias entry in the shared search contract. Queries work across all bundled
interface languages. Matching preserves Devanagari vowel marks and
nukta, normalizes Unicode canonical equivalents and keeps existing filters and
English canonical-name search. Stable exercise IDs and saved workout names are
unchanged. Aliases expand search only and do not equate distinct variants.

Optional published metadata supports `hi` with the existing English fallback
for publications without it. All final messages and aliases are bundled offline
and authored against the source. Independent native-speaker review and physical
Expo Go text-shaping, layout and accessibility acceptance remain pending.

## Simplified Chinese — approved 2026-11-17

`zh-Hans` adds all 1651 bundled messages, 110 catalog labels and 70 technique
guides (530 guide messages). It is selectable as 简体中文 and follows `zh`,
`zh-CN`, `zh-SG` and explicit `zh-Hans` device tags. Explicit `zh-Hant` and
traditional-region tags (`TW`, `HK`, `MO`) retain ordered fallback rather than
silently selecting another script. An explicit `zh-Hans` tag takes precedence
over its region. This does not provide Traditional Chinese.

Counts use Chinese's single `other` form. Dates and decimal-point numbers use
the selected locale. Exercise search accepts Chinese names and canonical
English aliases. Optional published metadata supports `zh-Hans`; publications
without it keep the existing English fallback. User-authored names are unchanged.
All translations are bundled for offline use. All final Chinese messages were authored and reviewed
against their English source, including UI and exercise terminology; independent native-speaker review and physical
Expo Go layout/accessibility acceptance remain pending in the ledger.

## Current status

| Area                                               | EN                   | RU / DE / FR                    |
| -------------------------------------------------- | -------------------- | ------------------------------- |
| Locale engine, plural and interpolation contracts  | Tested               | Tested                          |
| Common language/settings message pack              | Complete             | Complete                        |
| Active workout, set entry, rest and confirmations  | Connected            | Connected and tested            |
| Home dashboard, calendar and layout editor         | Connected            | Connected and tested            |
| Onboarding, proposal preview and schedule editor   | Connected            | Connected and tested            |
| Manual workout editor                              | Connected            | Connected and tested            |
| Catalog names and Exercise Library controls/search | Connected            | 106 labels + 29 messages tested |
| Program week and workout-template management       | Connected            | Connected and tested            |
| Technique controls and 66 exercise guides          | Connected            | 502 guide messages connected    |
| History details, filters and date/count pickers    | Connected            | Connected and tested            |
| Progress, exercise statistics, charts and muscles  | Connected            | Connected and tested            |
| Progress body-weight chart and measurement editor  | Connected            | Connected and tested            |
| Profile, account, backup and recovery              | Connected            | Connected and tested            |
| Device rendering/accessibility acceptance          | Existing limitations | Pending                         |

`npm run i18n:report` emits catalog counts, locale release flags, release eligibility,
source candidates and unclassified candidates grouped by file.
`docs/localization-pending.json` retains its compatibility filename and stores the
baseline inventory with file, line, text and syntax-parent context.
`docs/localization-additions.json` records new reviewed source sites with the
same coordinates and a classification, without regenerating either baseline.
`docs/localization-classified.json` records exact reviewed sites and reasons;
it does not exempt entire files or future strings. Moving an internal token into
visible JSX invalidates that classification. The inventory includes technical
and canonical content: counts are not a percentage of translated UI.

The current resource catalog has 1651 semantic messages per language, including
110 catalog labels and 70 exercise guides (530 guide messages) and the new equipment
selection, grouped-set, retry and capability-status messages. Matching
key counts are a structural check, not independent linguistic acceptance. The native picker
receives labels/values from JavaScript; it has no separate English UI copy in its
current Swift implementation.

The active-workout test mounts the real app, changes RU → DE → FR with an open
set editor, saves a comma decimal, completes a set and switches language during
rest. It verifies unchanged session identity, rest deadline and workout storage
writes. It also covers translated unsaved-data and invalid-clock errors and a
single final history entry. Exact decimal display avoids floating-point rounding,
including manual values beyond JavaScript Number precision. A Home test preserves
the selected calendar date and unsaved block visibility across language changes.
These are renderer tests, not physical-device acceptance.

History presentation now translates controls, metadata, bilateral set details,
filter labels and date/count wheels. Tests retain the selected saved workout and
exact decimal snapshot, then change language with an unconfirmed date and count
selection and apply the filter. Calendar grouping, date bounds, stored titles
and history records are unchanged. Shared scroll-return accessibility messages
are translated as well. Progress coverage is recorded below.

Onboarding now translates name/body details, goals, experience, current program
names, complete movement previews, schedule controls, first-session reduction,
validation and save/load recovery. Date presentation follows the selected locale;
stored local dates and canonical program snapshots are unchanged. Tests switch
languages with an unfinished body-weight draft, chosen program, locked retry,
open start-date picker, custom schedule days and unsupported frequency. Locale
changes do not cause progress saves or retries. The legacy eligibility string API
remains compatible; the UI consumes coded issues instead of matching English text.

The shared manual workout editor translates editing, reorder/remove accessibility,
configuration, stale-exercise warnings, vanished-template failures and discard
confirmation. Tests preserve custom names, canonical exercise IDs, comma input,
order and failed-save drafts. Unknown callback diagnostics are replaced with a
localized retry message. Profile account/backup coverage is recorded below. These renderer tests do not
replace physical-phone layout, native wheel or screen-reader acceptance.

The pending candidate baseline was refreshed after this migration: removed UI
copy is no longer listed; newly reviewed candidates are semantic message keys,
the internal AppError class name and internal adjustment action names. No new
untranslated visible text was accepted through that refresh. Remaining domain
diagnostic messages are still inventoried even where the workout UI now presents
stable error codes in the selected language.

Workout/Home checkpoint validation: Node 22.16.0/npm 10.9.2 `npm run check` passed with
112 suites / 978 tests, including types, lint, formatting, anatomy, localization,
configuration and dependency checks. iOS and Android exports passed. Independent
review's exact-decimal rounding finding was reproduced and fixed; two translation
wording findings were corrected. Physical-device checks remain pending.

The subsequent History checkpoint passed 113 suites / 979 tests and all local
type/lint/format/anatomy/i18n/config checks; iOS and Android exports passed. Its
online dependency check hit an HTTP proxy timeout, including a separate retry.
Offline dependency validation reports installed versions up to date; this does
not substitute for the pending online dependency check. No packages changed in
the History checkpoint. Independent review's Russian count wording issue was
corrected and the additional count-wheel switching scenario passes.
History checkpoint CI run 241 subsequently passed the online dependency check
and the complete workflow.

Onboarding/manual-editor checkpoint validation: Node 22.16.0/npm 10.9.2
`npm run check` passed with 115 suites / 984 tests, including the online dependency
check. iOS/Android exports and `git diff --check` passed. The last empty-editor
message was verified in both exported bundles. Independent review found no
actionable bugs; its schedule/editor-action coverage gaps were filled with
passing regression scenarios. The full suite caught old raw-diagnostic assertions
and a lost explicit empty-editor instruction; the latter was restored in all
four languages. No packages or persisted schemas changed. Device acceptance and
the pending screen migrations above are still required before enabling RU/DE/FR.

Program/technique checkpoint: weekly dates, selection, status and recovery controls,
template menus, counts, errors and accessibility are translated. Built-in template
names use IDs; custom names and callback objects remain untouched. Regression
tests switch languages with a selected planned day, an open technique mistake
section, FINISH viewer and pending template deletion. Error diagnostics stay out
of user-visible retry messages. Source bibliography titles and publishers retain
their original names; links, canonical guide revisions and source IDs are unchanged.

All 65 technique guides have translated scope, setup, movement, checks, mistakes
and any adaptation note. `scripts/build-technique-messages.cjs` generates the English
reference from the authored technique catalog; `i18n:check` rejects a stale generated
reference and mismatched target keys. Guide tests verify every locale's lengths,
aliases and unchanged sources/revisions. Canonical English technique text remains
in the source inventory because it is authored domain content, not duplicate raw UI.
New baseline candidates were reviewed: message keys, the internal START phase
comparison and an interpolated translated badge; no new untranslated UI was accepted.
The subsequent Progress and account/backup/recovery checkpoints are described below.

The locale engine now reuses one private translator per language across component
mounts; custom resource overrides remain isolated. A local 100-call measurement
fell from 584 ms to 19 ms. Regression coverage verifies locale/override isolation,
the plural polyfill and both localized start-error paths. The drag-release test
uses a controlled clock to verify the 200 ms suppression window rather than depend
on renderer speed. No production gesture timing changed.

Program/technique local validation: six focused suites / 26 tests pass with a
30-second CLI timeout. Default-limit local full runs encountered timeout cascades;
the same 15-second workout scenario also timed out in an unchanged #71 checkout,
while an isolated current run passed in 3.97 seconds. Repository test limits were
not increased. The standard GitHub CI workflow remains a required integration gate;
these focused results do not claim a passing local full suite or device acceptance.
Program/technique exact-head CI run 244 subsequently passed all 118 suites / 990
tests, online dependencies, database contracts and iOS/Android exports.

Progress checkpoint connects overview periods and records, Training Volume,
logged exercise performance, library statistics, estimated-record bars/curves,
Muscle Map roles/coverage/source sets and the nested body-weight chart/editor.
Seventeen muscle labels use stable catalog IDs. Saved workout/exercise titles,
custom/unknown exercise searches, numeric drafts, selected periods, metric,
chart point, muscle and open set details survive language changes. Body-weight
validation and unknown save/load errors are localized without exposing diagnostics.

Numbers and dates follow the selected locale while tiny/huge values and exact
volume strings retain their precision. Tests preserve existing estimate rounding;
chart ticks accept an explicit locale without changing their scale or geometry.
Source-set weights remain exact decimal strings where the domain supplies them.
No anatomy paths, mappings, analytics formulas, time boundaries or persisted
schemas changed. Factual role colors, incomplete surface coverage and schematic
lumbar projections retain their original meaning.

Initial focused verification: ten suites / 64 tests pass. New regression cases
cover all four locales, completed-set plurals, all muscle labels, no-map coverage,
saved source names, source-set drilldown, the real app's retained overview period
and unchanged stored workout document, body-weight comma drafts and retry errors,
selected chart points and honest empty/one-point states. Native screen-reader,
small-phone and Dynamic Type acceptance remains pending. New baseline additions
were inspected: semantic message keys and numeric-only arrow/scientific templates;
no new untranslated UI was accepted. There are 2530 remaining source candidates,
including authored canonical/domain and technical strings; this is not a
translation percentage. Keep RU/DE/FR release flags off until remaining coverage
and device acceptance are complete.

Progress verification: the full local suite passed 120 suites / 1000 tests with
the repository's standard limits on Node 22.16.0/npm 10.9.2. Types, lint, formatting,
anatomy/i18n/configuration contracts passed; the online dependency check timed out
at the HTTP proxy, then a separate online retry confirmed dependencies up to date.
Independent review found two edge display regressions:
overview fixed-decimal rounding and source-weight precision. Both were reproduced
with failing tests and corrected; the full passing suite includes their guards.
The body-weight header uses its existing owner clock, satisfying render purity.
iOS/Android exports passed. Exact-head CI remains the final integration gate.

## Profile/account/backup/recovery checkpoint

All four locales now cover Profile navigation, hidden routine restoration,
account OTP and deletion states, backup policies and file previews, destructive
restore/reset confirmations, local recovery and cloud conflict comparison.
Supplemental error codes preserve the existing diagnostic strings and domain
returns. Unknown SDK/picker/storage diagnostics use localized recovery messages;
error text is never matched to choose a translation. Reset distinguishes no
removal, restored data and incomplete rollback; confirmed account deletion stays
distinct from incomplete local session cleanup. The literal `DELETE` confirmation
token stays the same in every language and is explained by translated labels.

Mounted tests switch all four locales while retaining email/OTP and deletion
drafts, invalid-file failures, a blocked recovery gate and the selected conflict
version. Language changes trigger no auth/file/recovery/sync retry or resolution.
Historical workout/exercise names and original filenames remain verbatim;
displayed dates and numbers follow the selected locale. Backup schemas/bytes,
account/session ownership, deletion rollout and cloud protocol are unchanged.
The existing hooks keep their lifecycle dependencies and domain return values;
their consumer screens own translation. Backup success notices have an optional
presentation callback so their current wording can change without repeating work.

The full local `npm run check` passed on Node 22.16.0/npm 10.9.2 with 121 suites /
1008 tests, including online dependency validation. iOS and Android exports passed.
Independent whole-branch review found no actionable bugs. The refreshed inventory has 2335
candidates: new additions were reviewed semantic keys and internal error codes,
not new untranslated interface copy. Remaining authored/domain/technical
candidates still require final classification and do not represent a coverage
percentage. RU/DE/FR remain release-disabled pending final acceptance.

External exclusions include the native file chooser, Files/share menu, provider
email/OTP delivery text and disabled Apple/Google provider pages. Those surfaces
follow the OS/provider language, not the app setting. The app translates its own
instructions around them. No live OTP, account deletion or database mutation was
performed to test translation. Physical-phone Files/share, interruption recovery,
screen-reader, Dynamic Type and language/foreground checks remain pending.

## Automated release checkpoint and acceptance ledger

The catalog contains 1468 messages per locale, including five final shared copy
fixes: tagline, named/generic illustration placeholders, save/load retry and native
share title. The body-weight chart's synthetic name also uses its translated
title. A missing conflict name is translated via explicit `fallbackName` metadata;
an actual saved title such as “Saved workout” stays verbatim. Native sharing
accepts an optional translated dialog title without changing file bytes or legacy
callers. Provider-owned email/OS controls remain external; the app-owned share
title is translated.

Every current source candidate has an exact classification with a reason in
`localization-classified.json`. Categories distinguish internal tokens, safe
diagnostics, canonical translated reference content, original bibliography,
developer asset-authoring metadata, brand geometry and the DELETE token. The
legacy `localization-pending.json` is the full inventory, not an untranslated-word
list. Generated/copied and user-edited stored names remain canonical historical
content; switching languages never rewrites those names or the existing Copy
suffix. Current catalog/guide presentation translates by stable ID.

`check-localization.cjs` reports unclassified sites separately and fails CI for
any new/unreviewed usage. It combines catalog validation, classification and
explicit acceptance flags in `localization-acceptance.json` to calculate release
eligibility. RU/DE/FR flags stay false. English retains its existing release status;
that exception does not certify its pending device checks.

| Evidence                                         | EN      | RU      | DE      | FR      |
| ------------------------------------------------ | ------- | ------- | ------- | ------- |
| Message/parameter/plural/catalog contracts       | Pass    | Pass    | Pass    | Pass    |
| Mounted flow/state/recovery regression tests     | Pass    | Pass    | Pass    | Pass    |
| Installed plural polyfill with native API absent | Pass    | Pass    | Pass    | Pass    |
| Representative 320/390px and expanded-text smoke | Pass    | Pass    | Pass    | Pass    |
| Complete web acceptance                          | Pending | Pending | Pending | Pending |
| Physical iOS/Android Hermes formatting/plurals   | Pending | Pending | Pending | Pending |
| Dynamic Type, screen readers, safe areas/actions | Pending | Pending | Pending | Pending |
| Native Files/share and foreground language       | Pending | Pending | Pending | Pending |

The initial cloud-browser attempt was blocked by `net::ERR_CONNECTION_REFUSED`
for `http://127.0.0.1:4173`. The local Playwright follow-up below now verifies a
representative smoke matrix; complete web acceptance remains pending. There is no connected physical
iPhone/Android environment. Renderer tests and native exports remain separate.
No live account deletion/OTP or production storage was used for QA.

The pseudo-catalog helper expands literal text while retaining interpolation
tokens and plural structure. Tests reject its import into application code and
verify it is absent from registry/published catalogs. Unknown or pseudo locale
selection never persists a setting. The real installed plural polyfill is tested
with native `Intl.PluralRules` removed, including Russian 0/1/2/5/11/21/22/25/1.5.
These tests do not claim execution on a physical Hermes device.

Automated checkpoint validation: full `npm run check` passed on Node 22.16.0/
npm 10.9.2 with 122 suites / 1020 tests, including online dependency validation.
iOS/Android exports passed. Independent whole-branch review found no actionable
bugs; its focused verification passed 3 suites / 22 tests. Subsequent report/docs
formatting passed lint, localization contracts and `git diff --check`. Exhaustive
native-speaker linguistic acceptance remains unclaimed. Exact-head GitHub CI is
the integration gate recorded in the PR.

## Reproducible web smoke follow-up — 2026-10-24

`npm run i18n:web:qa` exports the real application and checks four locales at
320/390 px with normal and expanded text (16 isolated browser contexts). It
checks Home, Profile, plan creation, exercise search/configuration, discard
cancellation, saved-plan persistence, Progress and Muscle Map. It records
screenshots, horizontal action clipping, runtime errors and unexpected external
requests in `.tools/localization-web-qa/browser/report.json`.

The runner needs a separately installed Playwright module and Chromium. Set
`PLAYWRIGHT_MODULE=/absolute/path/to/tools/node_modules/playwright` if it is not
resolvable from the project; optionally set `CHROMIUM_PATH` for a custom browser
executable. Browser tooling is not an application dependency. To inspect an
existing fresh export, invoke `node scripts/localization-web-qa.cjs --export-dir
/absolute/path/to/export --output-dir /absolute/path/to/results`.

The current runner uses the same language registry as the normal app. Normal
runs serve the original export. Expanded runs replace only the served message
catalogs; the original export and the production registry stay intact. Each browser context starts with
isolated test storage and no real account. The report retains the original
export hash and browser version. This is a representative smoke matrix, not full
web acceptance: onboarding/program/technique, complete chart coverage, every
destructive/retry route, native layout/keyboard/screen readers and independent
linguistic review remain outside this runner. All web/native acceptance booleans
and RU/DE/FR release flags remain false.

The first run reproduced Profile row-label overflow in German and French at
320 px. Extended labels also overflowed in expanded runs. The shared row-button
label now has a zero minimum width, allowing its existing wrapping behavior to
fit beside the chevron without hiding the action label. Primary/secondary button
labels and Library technique/Add captions also stay inside their available width.
Expanded labels cover Cyrillic and accented Latin text while preserving message
parameters. Saved plan checks bind the exact exercise ID, four planned sets and
weight `12.5` to the named routine, with no active workout or History entry.
Screenshots do not certify image-loading/compositing or complete visual coverage.

The focused matrix passes **16/16** cases (144 screen/action checkpoints), with
no recorded runtime errors or external requests. See the [recorded report](qa/2026-10-24-localization-web/report.json),
[German Profile before](qa/2026-10-24-localization-web/profile-de-before.png)
and [after](qa/2026-10-24-localization-web/profile-de-after.png), and
[expanded Russian confirmation](qa/2026-10-24-localization-web/discard-ru-expanded.png).
The report's commit identifies the baseline; its export hash identifies the
locally built bundle including this follow-up's uncommitted layout fixes. It is
not evidence for a released build or a physical-device pass.

## Every future change

Add semantic message keys and complete translations for **every locale currently
present in `lib/i18n/registry.ts` in the same change**, including selectable locales
awaiting release/device acceptance, accessibility and error/retry states.
Use complete sentences and named parameters; count forms follow each language's
plural categories. Never copy English into another locale merely to satisfy a
nonempty-value check. Review meaning and domain terminology.

`npm run i18n:check` rejects missing keys, empty translations, wrong interpolation
parameters and missing plural categories. It also rejects newly introduced raw
copy candidates absent from the reviewed migration baseline. Updating that
baseline is a reviewable migration action, not proof of translation. Existing
pending strings block target-locale release eligibility. The rule applies to all
currently selectable languages, independently of the `released` flag.

For Dutch, Swedish and Thai, unchanged English copy fails even when it is
nonempty. Use `docs/localization-<locale>-copy-exceptions.json` for established
terms or invariant units. Record the exact string (and plural form where
relevant) with an explanation. Thai search records require a Thai-script alias
for each ID. Add commonly used English gym terms as additional aliases.
Remove unused entries when their copy changes. Strings containing only
interpolation placeholders, numbers or punctuation are language neutral.

For each built-in program, CI resolves its title, day labels, movements,
holds and cardio entries against the live program and exercise catalogs.
Consult the [exercise addition workflow](EXERCISE_ADDITION_WORKFLOW.md) for the
order in which to add, translate and connect new content.

### Search alternatives — approved 2026-11-17

Every searchable catalog addition requires natural alternatives in every current
language in the same PR. Add synonyms, local gym slang and abbreviations where
applicable; slang is authored for the language rather than translated literally.
Existing official catalog names are indexed automatically, but are not a substitute
for the alias dictionaries in `lib/i18n/search/{locale}.ts`. Do not manufacture
slang for an item with no common colloquial name: use meaningful alternative terms.

The current dictionaries cover every exercise, equipment/attachment and muscle.
`npm run i18n:check` checks missing/empty/duplicate aliases, unknown IDs, missing
catalog labels and missing locale dictionaries against the live registry/catalog.
A new exercise, equipment item, muscle or language therefore expands the required
coverage automatically. Message key, parameter, plural and source-inventory checks
remain required for all other app-controlled text. Structural checks do not certify
linguistic quality; review domain meaning and local usage during contribution.

Use `exerciseSearchScore` for any exercise selection search, including saved
performance choices. Use the current locale only for preferred label ranking;
names and aliases from every bundled language must remain searchable offline.
Search-only aliases never enter `legacyExerciseIds`, saved snapshots, sync payloads,
or the canonical resolver. Shared equipment terms yield multiple matching exercises;
exact variant qualifiers must remain specific. Never merge Romanian/conventional
lifts, opposite movements or different equipment identities as synonyms.

When introducing another searchable entity, add its translated names and alias
coverage contract and connect its search before presenting it. Non-searchable UI
text requires translations, not artificial search keywords. A new language needs
all existing content and aliases before it is selectable. Physical-device and
linguistic acceptance remain independent of automated coverage.

User-entered names and historical exercise snapshots remain as recorded. Current
catalog presentation translates by stable ID, never by rewriting stored data.
Developer-only constants are classified separately during migration; provider
email, OS dialogs, external legal documents and third-party text are explicit
external exclusions. No runtime translation network requests are permitted.

The planned 30-language expansion uses the same contracts. Additional locales
require complete catalogs, script/layout review and physical-device acceptance;
RTL behavior is not certified by the initial four LTR languages.

## Workout recovery browser follow-up — 2026-10-24

The same 16-case real-export matrix now also records a workout from the saved
QA plan. It cancels a changed set draft, saves decimal-comma input as `12.5`
with eight repetitions, completes one of four sets, cancels discard, reloads
and resumes the identical session and rest deadline. It cancels Finish before
saving, compares the full saved exercise/set snapshot, and reopens populated
History after another reload to reject duplicate records. Saved plans remain
unchanged. These cases use isolated local test data, never a real account.

Expanded text reproduced overflow in the Workout technique caption and German
set-editor mode/cancel labels at 320px, as well as populated Progress actions
for viewing workouts and adding a body-weight measurement. Their text now wraps within the existing control
width, retaining typography and touch targets. Evidence for the extended matrix
is recorded in [the report](qa/2026-10-24-workout-recovery/report.json):
16/16 cases and 304 checkpoints passed with no recorded runtime errors or
external requests. The baseline commit plus export hash identify the tested
bundle, including the local layout fixes; this is not a released build.

This remains representative browser smoke. It does not certify actual destructive
workout deletion, storage-error retries, native timer/background behavior,
image compositing, complete web coverage or linguistic/accessibility acceptance.
All production language and acceptance flags remain unchanged.

## Browser storage failures and discard — 2026-10-24

The same four-locale 320/390px normal/expanded matrix now injects a one-shot
failure at the browser's real `localStorage.setItem` boundary for the Core key.
It verifies localized failure messages, absence of internal diagnostics and
unchanged durable data, then retries set saving, Finish and discard through the
actual UI. The set retry must persist exactly `12.5` × `8`; Finish must retain
session/set identity and produce exactly one History record.

A second session is discarded through its confirmation after a failed first
attempt. Its removal must survive reload while the original completed History
and saved plans remain byte-for-byte equivalent as parsed documents. Faults are
restricted to isolated browser contexts; no application hook or dependency is
added. This covers one-shot web writes, not full-disk/device failures, interrupted
writes, account deletion, reset/restore or all recovery paths. Native and full
web acceptance, linguistic review and language release gates remain pending.

Evidence: [storage recovery report](qa/2026-10-24-storage-recovery/report.json),
16/16 cases and 384 checkpoints passed; no recorded JS errors or external
requests. The baseline commit and export hash identify the actual tested app
bundle; fault injection and runner changes are development-only. Full quality
checks passed (135 suites / 1082 tests), as did iOS/Android exports.

## Technique browser follow-up — 2026-10-24

The representative real-export matrix now opens Dumbbell Lateral Raise technique
from the plan editor's Library. It checks every authored paragraph for that
exercise's setup, movement, checks and common mistakes, expands sources, switches
to FINISH, opens the full-screen placeholder viewer and switches back to START.
Closing the viewer must retain the phase and open disclosures; closing the guide
must retain the Library search and leave serialized Core data unchanged.

Browser checks exposed missing web accessibility state: legacy native
`accessibilityState` did not produce disclosure/toggle attributes in the current
React Native Web build. Technique disclosures now explicitly emit `aria-expanded`
and phase buttons emit `aria-pressed`, retaining existing native state props.

This is one representative guide and placeholder viewer, not anatomical/image
approval, a review of all 65 guides, external-source availability or physical
screen-reader acceptance. Full web/native/linguistic gates and release flags
remain pending. Bibliographic links are not opened by this offline smoke.

Evidence: [technique browser report](qa/2026-10-24-technique-web/report.json),
16/16 cases and 512 checkpoints passed, with no recorded JS errors or external
requests. The baseline commit and export hash identify the tested bundle
including the local ARIA fixes. Full quality checks passed (135 suites / 1082
tests); iOS/Android exports and independent review passed. This is not physical
accessibility acceptance or a released-language build.

## Fresh onboarding and program acceptance browser follow-up — 2026-10-24

The real-export matrix now begins with empty context storage instead of seeding
completed onboarding. It checks empty-name disablement, invalid body-weight
validation, name/height/decimal-comma draft retention across Back, goal and
experience selection, program preview, recommended schedule and reduced-first-
session selection. It accepts the Build muscle / Beginner baseline without
starting a workout or creating History, compares installed templates to the
accepted assignment and verifies unchanged onboarding/program/Core after reload.
The previous plan/technique/workout/retry/discard scenarios then run on this
onboarded state. Reloads no longer overwrite saved onboarding answers with a QA
completed-state fixture.

This is one representative goal/experience variant and its recommended schedule,
not all nine variants, manual setup, custom/date-wheel schedules or physical
keyboard/accessibility acceptance. It verifies the reduced-session preference at
acceptance, not a separately started program workout. Existing full web/native
and linguistic gates remain pending; RU/DE/FR remain release-disabled.

Evidence: [onboarding browser report](qa/2026-10-24-onboarding-web/report.json),
16/16 cases and 656 checkpoints passed, with no recorded JS errors or external
requests. The baseline commit and export hash identify the tested application;
this follow-up changes only development QA and documentation. Full quality
checks passed (135 suites / 1082 tests); independent review found no material
issues. Physical-device acceptance remains pending.

## Planned workout start browser follow-up — 2026-10-24

The representative accepted Build muscle / Beginner program is now started from
Home's planned-workout action. Its first slot must create exactly one set per
exercise, preserve authored targets and exercise IDs, and bind the correct
assignment/week/slot/date. Weight and repetitions stay blank and no completed
sets or History entries are invented. Reload/resume must preserve the complete
active session. Saved templates, onboarding and the assignment stay unchanged.

After discarding that test session, the second scheduled slot is selected and
started. It must use the original authored set counts rather than inherit the
first-slot reduction, with a new session ID and the second slot's context/date.
Discarding it must restore the original persisted baseline before the remaining
manual-plan/workout flows run. This is not a completed program workout or
program History/progression acceptance; other variants and native checks remain
pending.

This run reproduced Russian repetitions-placeholder overflow in empty set cells
at 320px. Constraining the existing value text to its cell width allows wrapping
without shrinking typography or changing values, targets or workout logic.

Evidence: [planned-start browser report](qa/2026-10-24-program-start/report.json),
16/16 cases and 720 checkpoints passed; no recorded runtime errors or external
requests. Baseline commit and export hash identify the tested bundle including
the local text-width fix. Full quality checks passed (135 suites / 1082 tests),
as did iOS/Android exports and final affected type/lint/format checks. Independent
review found no material issues. Full web/native acceptance remains pending.

## Completed planned workout browser follow-up — 2026-10-25

The representative first reduced program session is now logged through all eight
exercises (one set each), including bilateral input, rest transitions and the
full-completion confirmation. Exact exercise/set IDs, targets, values and program
slot context must survive saving. The earlier manual History record stays exact.
Seven ordinary sets at 12.5 × 10 and one bilateral 12.5 × 10/10 produce 1125 kg
of recorded volume; Progress must show 1225 kg including the prior 100 kg session,
and its workout-volume list must show the 1125 kg entry. History must show both
ordinary and bilateral values.

Home must mark the finished slot complete and suppress its planned-start action.
The following slot must retain every authored exercise in order, its exact context
and ordinary set counts. Discarding that new session and reloading must retain
exactly two History records, the completed marker and unchanged program snapshot.
This is representative program completion, not all variants, multi-week/adaptive
progression, full web/native or physical-device acceptance. Locale flags stay off.

Evidence: [completed-program browser report](qa/2026-10-25-program-completion/report.json),
16/16 cases and 960 checkpoints passed with no recorded JS errors or external
requests. Baseline commit and export hash identify the tested application. Full
quality checks passed (135 suites / 1082 tests), as did iOS/Android exports and
final script lint/format checks. Independent review found two evidence gaps
(full-confirmation wording and following-slot completeness); both are covered by
assertions in the passing matrix. The test handles locale nonbreaking grouping
spaces through normalized text matching. No production logic changed.

## Automatic language-wheel entries — 2026-11-18

LanguageSettings derives its alphabetized options from enabled locale registry
entries. Each registry entry owns its native name and flag; there is no separate
menu flag map or locale list to update. Cache those options while the wheel moves.
New locales still require complete messages, catalog guides and search aliases in
the same PR before becoming selectable. Registry types require the presentation
metadata; wheel tests verify a newly registered entry appears automatically.

## Thai phone preview

From the Thai PR checkout, install the locked dependencies with `npm ci` and
start Metro using `npx expo start --lan`. Join the same network on iPhone and
Android and scan the Expo Go QR code. On the existing Tailscale preview host,
build this branch in its own checkout and start Metro with the host's reachable
Tailscale address. The preview service that tracks `develop` gets Thai after
merge. Every bundled language, including ไทย, is available in the normal and
test builds. Acceptance records are tracked separately.

On each physical device:

1. Set the OS to Thai (Thailand) and select the system language in CRESUM.
   Verify ไทย, select another language manually, restart, and switch back to
   the system setting. Check the narrow layout and the largest text size for
   line wraps, visible Thai vowels and tone marks, and VoiceOver or TalkBack.
2. Go offline after the bundle loads. Search for ดัมเบลยกข้าง and use the
   ดัมเบล equipment filter. Record 62.5 kg × 8, including a pass with ๖๒.๕
   and ๘ pasted or typed using the device keyboard. Thai dates use Thai labels
   with the Gregorian year to align with the saved date and the date picker.
3. Change the app language with an unfinished set and an active timer. Verify
   that the same session, draft and timer are present. Finish the workout, then
   restart and check History, Muscle Map and the original workout date.

## Urdu (اردو)

Urdu is selectable in test and final builds. The device language resolves
`ur`, `ur-PK` and `ur-IN` to the bundled Urdu catalog with the Pakistan
locale conventions. The acceptance ledger is separate from language
availability. Names, exercise guides and offline search use the same stable
catalog IDs. Use Urdu-script and natural Roman Urdu aliases for new records.
Common English gym terms can be included as additional search aliases. The
localization check requires an Urdu-script search alias and validates message
parity, placeholders and technique links. Record any intentional identical
English copy in `localization-ur-copy-exceptions.json` with its exact value and
a reason.

Use the [physical-device setup](#physical-device-localization-qa) on an iPhone
and Android. Record the device, OS and commit for each platform.

1. Select اردو at first launch and from settings. Restart, then switch back to
   English and verify LTR returns. Select System with the device set to Urdu.
2. Check narrow and large-text layouts, screen readers and letter shaping.
   Check the right-edge swipe-back, calendar, progress charts and muscle map.
   The CRESUM wordmark and exercise/anatomy artwork retain their orientation.
3. After loading the app, disconnect from the network. Search for
   `بینچ پریس`, `bench par barbell press`, `bench press` and `ٹریڈ مل`.
   Open Technique, switch phases, then add an exercise and record
   `۶۲٫۵` kg and `۸` reps. Compare with `62.5` and `8` in a second set.
   Complete the workout and check History, then restart and recheck the data.

Urdu uses the existing RTL layout boundary and bidirectional text components.
The numeric fields accept Eastern Arabic and ASCII digits. Exact entered
values and workout snapshots use the existing storage format.

## Telugu (తెలుగు)

Telugu is selectable in test and final builds. The device tags `te` and
`te-IN` follow the same left-to-right catalog. Number formatting uses Telugu
digits and the platform's Telugu separators. The numeric keypad accepts
Telugu and ASCII digits and stores the same exact values for both.

Add Telugu copy and guide steps with the same stable keys as the English
catalog. Include a Telugu-script alias for every searchable exercise,
equipment item, attachment and muscle. Add local Latin spellings or common
English gym terms where they help people find the item. Search normalizes
optional spacing and join controls in Telugu compounds while preserving
vowel signs and the original labels. Document any intentionally identical
English term in `localization-te-copy-exceptions.json` with its exact value
and reason. Run `npm run i18n:check` to check declarations, guide links,
aliases, plural forms and interpolation parameters.

Use the [physical-device setup](#physical-device-localization-qa) on iPhone
and Android and record the OS, device and commit separately.

1. Select తెలుగు from onboarding and Settings. Restart and confirm the choice,
   then return to System with Telugu selected on the phone. Switch between
   Urdu and Telugu to confirm the interface changes direction.
2. With the app loaded, go offline. Try `బెంచ్ ప్రెస్`, `bench press`,
   `ట్రెడ్‌మిల్`, `ట్రెడ్ మిల్` and `treadmill`. Compare the narrow neutral
   V-handle and wide overhand variations and open the Start and Finish views.
3. Enter `౬౨.౫` kg and `౮` reps. Repeat with `62.5` and `8` in a second
   set. Finish the workout and check exact values and date in History after
   restart. Check the calendar, progress, muscle map, screen-reader names and
   vowel signs at larger system text sizes.

## Tamil (தமிழ்)

Tamil is selectable in onboarding and Settings in both test and final builds.
Device tags `ta`, `ta-IN` and `ta-LK` resolve to the same left-to-right
catalog. Numbers and dates use `ta-IN` with decimal Tamil digits. Exact entry
accepts both Tamil and ASCII digits and preserves the stored value and precision.

Add Tamil copy and guide steps under the existing message keys. Each searchable
exercise, equipment item, attachment and muscle requires a Tamil-script alias.
Use customary gym terms when they help people find the exact variant. Search
matches NFC and NFD text and tolerates optional spacing and join controls in Tamil
compounds. It retains vowel signs and pulli (்). CI checks copy parity, plural forms,
interpolation, guide links and alias coverage.

On both physical platforms, select தமிழ் in onboarding and Settings, restart,
return to System and switch from Urdu to Tamil. In airplane mode, try
`பெஞ்ச் பிரஸ்`, `bench press`, `டிரெட்மில்` and `treadmill`. Compare the
V-handle, compact ergonomic and wide overhand pulldowns. Enter `௬௨.௫` kg and
`௮` reps, then repeat with `62.5` and `8`. Confirm the saved values, date and
exercise identity in History after restart. Check calendar, progress, muscle
map, glyphs, keyboard input and screen-reader labels with larger text.

## Taiwan Traditional Chinese (繁體中文)

`zh-Hant` is the Taiwan translation. Use `zh-TW` for dates and numbers.
Explicit `Hans` or `Hant` tags take priority over region. Without a script,
Taiwan, Hong Kong and Macao use this catalog. The Taiwan catalog does not
represent a Cantonese translation. Other Chinese device tags retain `zh-Hans`.
A saved explicit preference remains authoritative.

Start from the English copy and guide intent. Use Simplified Chinese as a
reference and adapt terminology for Taiwan, including grip cues, setup and
spotter instructions. Keep a complete `zh-Hant` catalog and provide a Taiwanese
search alternative per exercise, equipment item, attachment and muscle. The
all-language search index already accepts Simplified alternatives from the
`zh-Hans` catalog. Preserve distinct variants, IDs and snapshots.

The localization check rejects missing copy, mismatched placeholders, missing
guide steps and missing local aliases. When the two Chinese locales naturally
share a term, translate it identically. Technical Latin-only terms with a
documented reason belong in `localization-zh-Hant-copy-exceptions.json`.

Check all 26 locales in the browser matrix. Use `--trace-on-failure` to retain
a failed scenario's screenshot and Playwright trace before retrying. To retry
against the same export, invoke `scripts/localization-web-qa.cjs` directly with
the original `--export-dir` and `--cases zh-Hant:320:normal` (adjust the case
and use a fresh output directory). On physical devices, check Taiwan font
rendering, larger text, localized date wheels and full-width keyboard input.

## Norwegian Bokmål (Norsk bokmål)

The registry entry is `nb` and dates and numbers use `nb-NO`. The device
resolver accepts `nb`, `nb-NO` and the legacy generic Norwegian codes `no`
and `no-NO`. An explicit Nynorsk device tag (`nn` or `nn-NO`) follows the
standard next-supported-language fallback. The picker offers Bokmål by name.
Acceptance flags do not control its availability in test or production.

Use current English meaning with natural Bokmål. Keep the actual exercise
variant, safety cues, unit symbols, placeholders and singular/plural forms.
Add idiomatic Bokmål alternatives for each exercise, equipment item, attachment
and muscle. Include established English gym terms as search aliases when
useful. The shared search folds case and combining marks (including the ring in
`å`), while `æ` and `ø` remain distinct letters. Add only unambiguous
alternatives such as `benpress` for `beinpress`.

The existing localization command checks message parity, placeholders, linked
technique and search records. The Bokmål source ledger also detects changes to
English catalogs and searchable alternatives. After reviewing the corresponding
Bokmål copy or recording that the existing translation still fits, update the
reviewed English file digest explicitly. For example:

```sh
node scripts/check-localization.cjs --record-nb-source lib/i18n/locales/en/workout.ts
```

Pass every affected source path, including `lib/i18n/search/en.ts` when
applicable. Commit the ledger alongside the localized changes. The recording
command still requires the localization contracts to pass. Only shared terms,
unit symbols or fixed technical text with an exact rationale belong in
`localization-nb-copy-exceptions.json`.

Run the 27-locale web matrix. On physical iPhone and Android, test the same
language menu in Expo Go and the signed production build. Check device
selection, manual selection across restart, return to device language,
`knebøy`, `nedtrekk`, `beinpress`, exact `62,5` kg entry, History, wrapping
at larger text sizes, and VoiceOver or TalkBack. Record results by build,
device and commit.

The signed iOS build uses the Bokmål camera usage description in
`lib/i18n/locales/nb/native.json` when iOS selects Bokmål. The in-app QR
permission screen uses the regular catalog. Changing the default camera
usage description requires reviewing `app.json` in the Bokmål source ledger.

## Finnish (Suomi)

Suomi is available in onboarding and Settings regardless of acceptance flags.
Device tags `fi` and `fi-FI` select Finnish, while `sv-FI` selects Swedish.
Finnish dates and numbers use `fi-FI`.

Translate every English message, including accessibility text, guide steps,
exercise names, equipment and muscles. Preserve placeholder names, units,
plural forms, variants, and safety instructions. Add Finnish search
alternatives for each searchable ID. Use recognizable English gym names as
additional aliases. Shared search folds case and accents, so `JALKAPRÄSSI`
and `jalkaprassi` match the same exercise. Keep distinct grips and equipment
variants separate.

Review affected Finnish and Bokmål text when the English source changes, and
update the reviewed file digests once the translations fit. For example:

```sh
node scripts/check-localization.cjs --record-fi-source lib/i18n/locales/en/workout.ts --record-nb-source lib/i18n/locales/en/workout.ts
```

The command writes the ledgers only once localization contracts pass. Review
`lib/i18n/search/en.ts` for English alias changes and `app.json` for changes to
the default iOS camera prompt. Localized native camera copy is in
`lib/i18n/locales/fi/native.json`.

Run the full browser matrix. On iPhone and Android, verify onboarding, Settings,
restart and System behavior in Expo Go and the signed build. Check Finnish
dates, weight entry with a comma, History, offline search, large text and
VoiceOver or TalkBack. Record the exact build, device, and OS.

## Danish (Dansk)

The registry entry is `da`. Device tags `da` and `da-DK` select Dansk, and
numbers, dates and weight inputs use `da-DK`. Acceptance status is independent
of availability in onboarding and Settings. The shared decimal parser accepts
`62,5` and `62.5` as the same weight and rejects grouped inputs such as
`1.234,5`.

Use idiomatic Danish for all UI, accessibility labels, exercise and equipment
names, muscle names, movements and technique cues. Keep placeholders, exact
catalog identities and safety boundaries. Provide at least one Danish search
alternative per ID. Add ASCII variants as Danish search aliases for common
queries (e.g. `baenkpres`, `haandvaegte` and `loebebaand`). Keep normal
Danish spelling in displayed names and use the shared search normalization
without changes.

When English text, search aliases or the default iOS camera permission change,
review the corresponding translations. Record the affected source paths for all
ledgers that track those paths in the same command. For example:

```sh
node scripts/check-localization.cjs \
  --record-da-source lib/i18n/locales/en/workout.ts \
  --record-fi-source lib/i18n/locales/en/workout.ts \
  --record-nb-source lib/i18n/locales/en/workout.ts
```

Leave unaffected ledger entries unchanged. The Danish iOS camera prompt lives in
`lib/i18n/locales/da/native.json`. A change to the English camera prompt
requires review of `app.json` in all affected source ledgers.

Run the full browser matrix. On physical iPhone and Android, test the test and
final builds separately, including manual selection, restart, device language,
the RTL-to-Dansk switch, offline search, decimal input, and workout History.
Check large text and VoiceOver or TalkBack. Verify the system camera prompt in a
signed iOS build with Danish selected in iOS and camera access still undecided.

## Czech (Čeština)

The registry offers Čeština in onboarding and Settings in every build. The
device resolver recognizes `cs` and `cs-CZ` and applies the normal
next-supported-language fallback to Slovak tags. Dates and numeric presentation
use `cs-CZ`. Czech uses `one`, `few` (2–4), `other` (0 and 5 or more), and
`many` (fractions). The same numeric parser accepts `62,5` and `62.5`.

Keep Czech interface, accessibility, catalog and technique text in
`lib/i18n/locales/cs/` and search alternatives in `lib/i18n/search/cs.ts`.
Preserve equipment and grip distinctions, safety cues, identifiers, and
placeholders. Keep diacritics in displayed labels. Shared search already folds
them, so `dřep` and `drep` use the same alias. Use common Czech gym terms
and precise borrowed names without attaching generic queries to every variant.

The existing CI check enforces Czech key coverage, placeholders, plurals,
technique, and aliases. When an English catalog or search alias changes,
review the affected Czech text and search terms, then update the Czech source
ledger alongside the other affected ledgers. For an English workout catalog
change, run the following command.

```sh
node scripts/check-localization.cjs \
  --record-cs-source lib/i18n/locales/en/workout.ts \
  --record-da-source lib/i18n/locales/en/workout.ts \
  --record-fi-source lib/i18n/locales/en/workout.ts \
  --record-nb-source lib/i18n/locales/en/workout.ts
```

Record `lib/i18n/search/en.ts` for English alias changes and `app.json`
for changes to the English iOS camera purpose string. The latter has its Czech
counterpart in `lib/i18n/locales/cs/native.json`. Run `npm run i18n:check`
after recording the review. Acceptance status tracks QA independently of
availability. Independent linguistic review is not planned.

The Czech browser scenarios passed at 320 px and 390 px with both standard
and expanded text on the `0.3.40` runtime from `ca737fe`. They exercised
onboarding, Settings, manual persistence, the system choice, RTL-to-LTR
switching, offline search and History with both decimal marks.

### Czech physical-device checklist

Record the device, OS, build type and source revision. The signed-build checks
remain pending for both platforms.

1. On iPhone and Android, open the language menu from onboarding and Settings
   in the test build and in the signed final build. Look for Čeština and
   Jazyk zařízení. Select Čeština, force close, and verify it after reopening.
2. Switch from اردو to Čeština and check left-to-right layout. Select Jazyk
   zařízení with the device set to Czech (Czechia). Confirm Czech dates, larger
   text and key labels with VoiceOver or TalkBack.
3. Go offline. Try `dřep` / `drep`, `bench press` / `tlak na lavici`,
   `leg press` / `tlak nohama`, and `běžecký pás` / `bezecky pas`.
   Open a technique guide and check both illustration phase labels. Enter
   `62,5` and `62.5` in separate sets and verify both in Historie.
4. With sharing enabled and camera permission undecided, open the QR scanner.
   Check the Czech in-app permission copy and the OS prompt with Czech selected
   as the OS/app language. Verify the iOS purpose string and the OS-owned
   Android permission prompt. Deny once and check the option to paste a link.

Web, Metro/Expo Go and iOS/Android JavaScript exports provide separate evidence
from installation and acceptance of the signed builds.

## European Portuguese (Português (Portugal))

The language picker offers Português (Portugal) and Português (Brasil)
in onboarding and Settings in every build. The system tag `pt-PT` selects the
Portuguese variant. Bare `pt`, `pt-BR`, and other Portuguese tags keep their
existing Brazilian fallback. Both variants use their own regional dates,
times, number formatting and plural rules. Exact manual weight accepts
`62,5` and `62.5` through the existing shared parser.

Use the current English source for meaning and compare Brazilian wording where
useful. Use consistent Portuguese gym terms such as ginásio, treino, séries,
repetições, halteres, pegas, passadeira, and peso morto. Keep exercise IDs,
safety cues, grip and equipment variants, and placeholders intact. Record
natural Portuguese search terms in `lib/i18n/search/pt-PT.ts`. Shared search
matches variants such as `elevações na barra` and `elevacoes na barra`.

CI checks Portuguese message keys, plural variants, placeholders, linked
technique and searchable alternatives. After reviewing changes to English
copy, aliases or the iOS camera purpose string, update
`docs/localization-pt-PT-source.json` together with the other affected input
ledgers. For English workout text, run the following command.

```sh
node scripts/check-localization.cjs \
  --record-pt-PT-source lib/i18n/locales/en/workout.ts \
  --record-cs-source lib/i18n/locales/en/workout.ts \
  --record-da-source lib/i18n/locales/en/workout.ts \
  --record-fi-source lib/i18n/locales/en/workout.ts \
  --record-nb-source lib/i18n/locales/en/workout.ts
```

Use `lib/i18n/search/en.ts` for alias changes and `app.json` when the English
iOS camera purpose string changes. Update its Portuguese text in
`lib/i18n/locales/pt-PT/native.json`. Document any allowed unchanged text with
its exact value and reason in `docs/localization-pt-PT-copy-exceptions.json`.
Run `npm run i18n:check` before committing.

Both Portuguese variants passed the browser scenarios at 320 px and 390 px
with standard and expanded text on runtime `0.3.41` (`06cc09d`). The
checks cover both language menu entries, saved choices, RTL-to-LTR
switching, dates, offline search and History with both decimal marks.

### Portuguese physical-device checklist

Status for physical iPhone and Android in test and signed final builds:
**not verified**. Record the device, OS, build type, and source revision.

1. Find both variants and the device-language option in onboarding and
   Settings. Select each variant, force close and reopen. Switch from Urdu to
   each Portuguese variant. Check left-to-right display and RTL draft recovery.
2. Select device language with the device set to Portugal, then Brazil.
   Confirm dates and times, larger text, and VoiceOver or TalkBack labels.
3. Go offline. Try `passadeira`, `peso morto`, and `elevacoes na barra` in
   Português (Portugal), plus `esteira` and `levantamento terra` in Português
   (Brasil). Open a technique card. Log both weights `62,5` and `62.5` and
   check that the saved results match in History.
4. With sharing enabled and a fresh camera permission, open the QR scanner.
   Verify the in-app prompt and the iOS purpose string in Português (Portugal)
   with that language selected in iOS. Verify the Android system permission,
   deny it once, and check that pasting the link is available.

Browser and JavaScript export are recorded separately from signed device
acceptance. Independent linguistic review is not planned.

## Romanian (Română)

Romanian uses the ro locale in both Romania and Moldova. System mode recognizes
ro-RO and ro-MD; manual selection uses the same language picker and persisted
preference as other locales. The Romanian catalog, technique guides and search
alternatives are offline; exercise IDs remain unchanged. Romanian uses a decimal
comma and the one, few, and other plural forms. Older public plans retain their
English metadata when a Romanian translation is not supplied.

For acceptance, test the picker and System mode on iPhone and Android, search
with and without Romanian diacritics (for example “împins la piept” and
“impins la piept”), open exact exercise variants, enter 62,5 kg, and verify
that the draft survives changing the language. Finish and reopen a workout,
check the history plural forms for 1, 2 and 20, and test QR camera permission
on iOS. Check narrow layouts with large text. Record web, physical-device and
independent linguistic acceptance separately; do not mark any of those gates
as passed on the strength of the automated localization contracts alone.

## Malay (Bahasa Melayu)

The Latin-script Malay catalog serves Malaysia and Brunei. The device language
resolver maps ms, ms-MY and ms-BN to ms and keeps Indonesian separate. Manual
selection persists across reopens. Malay uses invariant count grammar and the
app's generic Malay locale displays a decimal point; input accepts both a point
and a comma. A separate Brunei number-format setting and Jawi are not included.
Older public plans retain their English metadata when a Malay translation is not
supplied.

The offline catalog covers equipment, attachments, muscle groups and exact
exercise variants. In test and signed builds, verify manual/System language
switching, a draft workout after relaunch, searching a Malay phrase and an English
gym term, decimal input, and the localized QR camera prompt on physical iPhone
and Android. Check narrow layouts with large text. Record browser, native and
independent linguistic acceptance separately.

## Greek (Ελληνικά)

The device language resolver maps el, el-GR and el-CY to the Greek catalog.
An explicit choice is stored separately from the device language. Greek uses
a decimal comma and distinct singular/plural forms; the input parser accepts
either a point or a comma without rounding the entry. International SI unit
symbols remain unchanged.

Greek offline discovery covers exercise names and everyday aliases, equipment,
attachments and muscle groups. Search accepts capital letters, omitted tonos
and either sigma form while preserving diaeresis and display spelling.

Record browser, physical iPhone/Android and independent language review
separately. Check the language picker, workout entry with 12,5, history and
progress, exercise and equipment search, technique, sharing and QR camera
permission. Exercise metadata previously authored by users is not translated.

## Hungarian (Magyar)

Hungarian uses a decimal comma. Counted nouns remain singular after a number,
including when ICU selects the `other` form. Keep Hungarian long vowels in
displayed text; the existing Latin search normalization already supports
queries typed without accents. Complete Hungarian names and aliases work across
interface languages, like other authored aliases. Hungarian prefix, token and
fuzzy matching activates in the Magyar interface so short queries in another
language do not pick up Hungarian fragments.

The Hungarian pack includes localized technique, equipment, attachments,
muscles, search aliases, and the iOS QR camera prompt. Web, physical-device,
and independent linguistic acceptance are tracked separately.

## Croatian (hr)

`Hrvatski` uses Croatian device tags, including `hr-HR` and `hr-BA`.
Bosnian, Serbian and Montenegrin tags do not implicitly select Croatian.
The package covers all 2,331 messages, including 864 technique messages,
with aliases for all 136 exercises and the supported muscle/equipment
catalog. Croatian fuzzy matching is scoped to the Croatian interface. Exact
Croatian names and synonyms are also searchable in older locales.

The localized iOS camera prompt applies to workout-plan QR scanning.
Record browser, physical iPhone/Android and independent language review
separately. Check the language picker, workout entry with `62,5` and legacy
`62.5`, per-side technique cues, offline search, history, progress and
program editing. Store listing localization is not part of this package.

## Albanian (Shqip)

Albanian device tags, including `sq-AL`, `sq-XK` and `sq-MK`, resolve to
`Shqip` unless an explicit choice takes precedence. The shared input parser
accepts both `62,5` and `62.5`; display uses the Albanian decimal format.
The catalog includes all interface and technique messages, the iOS workout-plan
QR camera prompt, and the technique-video label. Albanian fuzzy ranking is
limited to the Albanian interface. On other interfaces, exact Albanian names
and aliases can add missing matches below existing results. The equipment
picker stays multilingual.

Test language selection and reopen, narrow and enlarged text, offline workout
entry and history, exercise/equipment lookup, technique and the QR permission
prompt. Track browser, physical iOS/Android and independent language review as
separate checks. Store listings are not part of this package.

### Icelandic (is-IS)

- Includes UI, program and sharing text, all exercise technique guides, and the native iOS camera description.
- Icelandic search accepts Icelandic letters and keyboard variants (d for ð, th for þ, and ae for æ). The variants are indexed only in Icelandic exercise search. Exact native Icelandic names and aliases can add previously missing matches in other interfaces without displacing existing scores.
- Review localized numbers, dates and saved workout values on iOS, Android and web. Keep release acceptance flags unset until independent linguistic and device checks are complete.

## Belarusian (Беларуская)

Belarusian device tags such as `be-BY` select `Беларуская` in System mode;
`ru-BY` remains Russian and a manual selection takes precedence. The shared
workout input accepts `62,5` and `62.5`. Editable entries display a comma;
thousands separators and month forms follow Belarusian locale data.

This pack covers the interface, exercise technique, equipment and muscle
labels, offline exercise/equipment synonyms, the iOS workout-plan QR camera
prompt, and the technique-video label. Belarusian fuzzy matching is scoped
to the Belarusian interface. On older interfaces a matching Belarusian exact
name or synonym fills in a missing result instead of outranking existing ones.

Check language reselection after relaunch, enlarged text, offline workout entry
and history, equipment and exercise lookup, and calendar month names.
Physical iOS/Android and independent language review are separate from CI
and browser checks. Store listings are not in scope.

## Iranian Persian (فارسی)

The `fa` catalog uses Iranian Persian and right-to-left layout. System mode
recognizes `fa`, `fa-IR` and `fa-Arab-IR`, without selecting Iranian Persian
for Afghan Dari. Formatting uses Persian digits and an explicit Gregorian
calendar. Stored workout data and date grouping are unchanged.

On both physical platforms, verify language selection and restart, mirrored
controls, accessible navigation, the camera prompt, and the exercise and
equipment catalog. Search for `لت سیم‌کش دست باز` with and without the
half-space or an Arabic keyboard. Enter `۱۲٫۵` and `12.5`, complete a set,
and verify History and Progress show the same weight. Repeat with larger
text and check that mixed-direction exercise names and labels remain readable.

## Afghan Dari (دری)

The separately selectable `fa-AF` variant uses Afghan Persian vocabulary,
right-to-left layout, Persian digits and the explicit Gregorian workout
calendar. System selection maps `fa-AF`, `fa-Arab-AF`, `prs` and `prs-AF`
to Dari and keeps generic Iranian Persian (`fa`) separate. Explicitly
non-Arabic scripts are not automatically selected. This adds one picker
variant, not a second distinct language.

Validate the camera prompt, native keyboard entry (`۱۲٫۵` and `12.5`),
recorded set retention in History and Progress, and mixed-direction labels on
both physical platforms, including larger text. Afghan search terms such as
`بایسکل ثابت قائم` and `چوکی تمرین` must resolve in other UI languages without
changing the rank of existing matches. Independent fluent review and
physical device acceptance remain pending.

## Nepali (नेपाली)

CRESUM bundles the Devanagari Nepali catalog as `ne`, with Nepali (Nepal)
number grouping and Gregorian workout dates. The picker follows `ne-NP`
and `ne-Deva-NP`; an explicitly different script is not auto-selected.
The numeric editor accepts both Devanagari and ASCII digits. Exercise,
equipment, attachment and muscle aliases are available offline.

Test the picker in System and manual modes, a `१२.५` kg entry, exact V-handle
and wide-grip search results, dip station distinctions, and the localized
camera permission before scanning a plan QR code. Check narrow layouts and
large text on iOS and Android. Physical-device and independent linguistic
acceptance remain pending; this package does not publish to either store.

## Amharic (አማርኛ)

CRESUM bundles Amharic as `am` and uses `am-ET` formatting with Latin digits
and the Gregorian calendar. An explicit non-Ethiopic script is not auto-selected.
The package includes the interface, exercise technique, offline catalog and search,
and the iOS workout-plan camera permission.

## Khmer (ភាសាខ្មែរ)

CRESUM bundles Khmer as `km`, with `km-KH` formatting, Khmer display digits,
and the Gregorian calendar. Numeric entry accepts both Khmer and ASCII digits.
The package includes the interface, exercise technique, offline catalog and search,
and the iOS workout-plan camera permission.

## Burmese (မြန်မာ)

CRESUM bundles Burmese as `my`, formats numbers with Myanmar digits using
`my-MM`, and uses the Gregorian calendar. Device tags `my`, `my-MM` and
`my-Mymr-MM` select Burmese; unsupported explicit scripts fall through to the
next supported device language. Numeric entry accepts both Myanmar and ASCII
digits, with canonical stored weights and repetitions.

The package covers interface, catalog, exercise technique, iOS camera
permission and Burmese search alternatives for exercises, equipment, cable
attachments and muscles. The search index accepts optional spaces within
Myanmar-script terms without stripping dependent vowel signs. Keep the
English source ledger synchronized after reviewing affected Burmese copy.
Physical-device and independent linguistic acceptance remain separate from
automated validation.

## Lao (ລາວ)

CRESUM bundles Lao as `lo`, using `lo-LA` formatting with Latin display
digits and the Gregorian calendar. Device tags `lo`, `lo-LA` and
`lo-Laoo-LA` select Lao; unsupported explicit scripts fall through to the
next supported device language. Numeric entry accepts Lao digits and stores
weights and repetitions in their canonical form. On clients without Lao ICU
data, the fallback preserves the decimal comma, localized unit labels, and
Lao Gregorian month and weekday names.

The package covers the interface, exercise technique, offline catalog, search
and iOS camera permission. Lao search supports optional word breaks and the
common consonant ligature spellings in Lao terms without changing stored names
or removing tone marks. Physical-device and independent linguistic acceptance
remain separate from automated validation.

## Macedonian (Македонски)

CRESUM bundles Macedonian as `mk`, with Macedonian Cyrillic labels and
`mk-MK` formatting. Device tags `mk`, `mk-MK` and `mk-Cyrl-MK` select
Macedonian; unsupported explicit scripts fall through to the next supported
device language. Decimal-comma input retains canonical numeric storage. On
clients without Macedonian ICU data, formatting preserves Macedonian numbers,
Gregorian dates and count forms.

The package covers the interface, exercise technique, offline catalog, search
and iOS camera permission. Search aliases for exercises, equipment, attachments
and muscles also work when the interface uses another language. Physical-device
and independent linguistic acceptance remain separate from automated validation.

## Tajik (Тоҷикӣ)

The Cyrillic Tajik package uses `tg` and resolves Tajikistan’s `tg-TJ` and
`tg-Cyrl-TJ` settings without covering non-Cyrillic script choices. The catalog
includes the interface, exercise technique, iOS camera permission, and
search aliases for exercises, equipment, attachments, and muscles. Tajik
fuzzy matching is scoped to the Tajik UI; exact Tajik matches remain available
in other interfaces without displacing already scored exercise results.

Numbers use a decimal comma. Tajik cardinal selection follows [Unicode
CLDR](https://www.unicode.org/cldr/charts/50/supplemental/language_plural_rules.html#tg);
runtimes without Tajik plural data use a local fallback. Select Тоҷикӣ in
Settings, restart, search for `жим лёжа бо штанга`, and verify recording
`12,5` kg and reading it back from History. Physical-device and independent
linguistic acceptance are not implied by the package or CI checks.

## Faroese (Føroyskt) — publication candidate

The Faroese (`fo`) candidate follows the `fo-FO` device locale, with Latin-script
selection, Faroe Islands flag, and LTR. It contains all English-source message
keys, equipment and exercise labels, guide instructions and locally authored
search alternatives; shared publications preserve the existing English fallback.
The candidate uses native Gregorian date names and decimal-comma notation, with
standalone reduced-ICU fallback. It follows the existing registry-driven language
wheel and exact cross-locale search without changing existing language rankings.

The owner authorized publication of the technically verified candidate on 2026-12-23. Independent fluent linguistic review,
including exact exercise variants and safety-critical technique instructions,
physical iOS/Android narrow-screen, keyboard and accessibility acceptance remain
pending. Keep the release flag false. Do not merge until required PR CI is
verified; do not promote release acceptance without the recorded independent
linguistic and physical-device evidence.

## Turkmen (Türkmençe)

The Turkmen Latin package uses `tk` and resolves `tk-TM` and `tk-Latn-TM`.
Other explicit scripts fall through to the next supported preference. The
package includes the app interface, exercise technique, iOS camera permission,
and search names for exercises, equipment, attachments and muscles. Fuzzy
search is scoped to the Turkmen interface; exact Turkmen matches remain
discoverable elsewhere without overriding existing exercise scores.

[Unicode CLDR](https://www.unicode.org/cldr/charts/48/summary/tk.html) defines
decimal comma, nonbreaking-space grouping and localized Gregorian dates.
Select Türkmençe and restart, enter `62,5` kg, save the workout and verify the
weight in History. Physical-device and native-speaker acceptance remain
separate from automated validation.

## Pashto (پښتو)

The Afghan Pashto (`ps`, `ps-AF`) candidate uses Arabic script and RTL. It
keeps Gregorian calendar dates for workout history, uses Eastern Arabic
presentation digits, and accepts English and Eastern Arabic numeric input.
The search catalog includes at least two authored names per exercise,
equipment, attachment and muscle ID (477 aliases), including the catalog-specific
minimums. Fuzzy matching is limited to the Pashto interface.

Before merging, validate the full locale contract and search replay, Expo iOS
and Android exports and both 320/390 px browser scenarios at normal/expanded
text sizes. Select پښتو, restart, enter `۱۲٫۵ kg ۸` and `12,5 kg 8`, save
and inspect actual workout history. Review RTL reading order and usable
controls. Independent fluent linguistic review and physical-device acceptance
remain separate; keep the release flag false.

## Divehi (dv-MV)

Divehi uses canonical app locale `dv`, Maldives device locale `dv-MV` and
the Thaana right-to-left script. As approved by the owner on 2026-12-24,
Divehi is a manual opt-in preview: all `dv` device tags are skipped in System
language mode, and a saved explicit `dv` preference remains valid. The registry
drives the Maldives flag, native name and cyclic selector; the fixed Preview
status suffix is part of the displayed locale name, not a translation of the
language's autonym. CLDR
default Latin digits are retained, Arabic-Indic keyboard digits normalize to
the stored decimal value, and the cardinal rule is one iff n = 1. Gregorian
date fallback uses government-attested full month and weekday names when
device Intl lacks Divehi. Review abbreviation/clock conventions on physical
devices. The offline exercise/equipment/muscle identifiers are unchanged;
Divehi exact alternatives work in other interface languages without changing
existing fuzzy rankings.

Owner authorized Google-assisted public locale text translation on 2026-12-23.
All candidate text, exercise technique and search alternatives are structurally
covered. Supplemental backtranslation and contextual correction covered all
864 technique/warning messages, 235 catalog labels and 677 authored aliases.
Independent fluent review of the exercise terminology, safety instructions
and natural gym aliases remains pending. The owner accepted this status only
for a visibly labeled, manually selected preview in develop after all required
CI checks pass. Keep the release flag false and do not claim full linguistic
acceptance or store release. Inspect mixed-direction
text, numeric input, name wrapping, actual glyphs and narrow-screen layout
using both physical platforms before release.

## Galician (Galego)

The Galician package uses `gl` and resolves compatible Latin-script
`gl-ES` device preferences. It includes all 2475 English-source message
keys, 864 technique messages, camera permission and 477 authored search
aliases for 230 catalog identities. Galician uses decimal commas and
Gregorian dates; local fallback labels follow Unicode CLDR 48. Additional
`many` forms accommodate the CLDR 49 cardinal category on future runtimes.
Search keeps fuzzy Galician matches scoped to the Galician interface and
allows exact alternatives elsewhere.

Independent fluent linguistic and physical-device acceptance remain pending.
Keep `released: false`; an integrated package is not a store release.

## Welsh (Cymraeg)

The Welsh package uses `cy` and resolves compatible Latin-script `cy-GB`
device preferences. All 2475 source keys (2635 text/plural leaves), 864
technique messages, native camera permission and 288 authored aliases for
230 catalog identities are included. Welsh uses decimal points, comma
grouping, Gregorian dates and all six cardinal plural categories. The
Welsh date fallback matches native Intl in 108 direct date/time scenarios;
fuzzy Welsh search is scoped to the Welsh interface, with exact matches
available elsewhere.

The primary coordinator reviewed the transferred candidate against the
English source, including safety instructions, movement directions and
exercise/equipment terminology. Independent fluent linguistic review and
physical-device acceptance remain pending. Keep `released: false`; an
integrated language is not a store release. Verify all required PR CI
checks and the exact develop merge before proceeding.
