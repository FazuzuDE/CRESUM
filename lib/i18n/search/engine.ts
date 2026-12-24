import {
  canonicalExerciseId,
  exerciseLibrary,
  legacyExerciseIds,
} from '../../exercise-library';
import {
  illustratedExerciseEquipment,
  exerciseEquipmentCatalog,
} from '../../exercise-equipment-catalog';
import { catalogs } from '../messages';

import { localeRegistry, type AppLocale } from '../registry';
import { searchAliases } from './aliases';
import type { SearchAliasCatalog } from './types';

const label = (locale: AppLocale, key: string): string => {
  const value = (catalogs[locale] as Record<string, unknown>)[key];
  return typeof value === 'string' ? value : '';
};

// Language-neutral folding lets a Russian query work in a German interface.
export function normalizeSearch(value: string): string {
  return (
    value
      // Fold width only for ASCII/kana in search; never rewrite stored text.
      .replace(/[\uff01-\uff9f]+/gu, (span) => span.normalize('NFKC'))
      .replace(/[\u30a1-\u30f6]/gu, (kana) =>
        String.fromCharCode(kana.charCodeAt(0) - 0x60),
      )
      .toLowerCase()
      .replace(/ß/g, 'ss')
      .replace(/ł/g, 'l')
      .replace(/đ/g, 'd')
      .replace(/ı/g, 'i')
      .replace(/\u0640/g, '')
      .replace(/ى|ی/g, 'ي')
      .replace(/ک/g, 'ك')
      .normalize('NFD')
      // Keep Latin and Cyrillic folding while retaining meaningful Indic marks.
      .replace(/(\p{Script=Latin}|\p{Script=Cyrillic})\p{M}+/gu, '$1')
      // Ignore Greek tonos and final-sigma spelling, while keeping diaeresis.
      .replace(/(\p{Script=Greek})(\u0308?)\u0301/gu, '$1$2')
      .replace(/ς/g, 'σ')
      .replace(/[\u064b-\u065f\u0670]/g, '')
      .normalize('NFC')
      .replace(/['’ʼ]/g, '')
      .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
      .trim()
      .replace(/\s+/g, ' ')
  );
}

const cyrillic: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  ґ: 'g',
  д: 'd',
  е: 'e',
  є: 'ye',
  ж: 'zh',
  з: 'z',
  и: 'i',
  і: 'i',
  ї: 'yi',
  й: 'i',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
};
const romanize = (value: string) =>
  value.replace(/[а-яіїєґ]/g, (letter) => cyrillic[letter] ?? letter);

function forms(value: string): string[] {
  const folded = normalizeSearch(value);
  // Also accept German keyboard spellings such as Bankdruecken.
  const german = normalizeSearch(
    value
      // Fold width only for ASCII/kana in search; never rewrite stored text.
      .replace(/[\uff01-\uff9f]+/gu, (span) => span.normalize('NFKC'))
      .replace(/[\u30a1-\u30f6]/gu, (kana) =>
        String.fromCharCode(kana.charCodeAt(0) - 0x60),
      )
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue'),
  );
  // Accept optional spaces between Thai words without dropping vowel or tone marks.
  const thaiJoined = folded.replace(
    /(\p{Script=Thai}) +(?=\p{Script=Thai})/gu,
    '$1',
  );
  // Khmer may use spaces or zero-width word breaks; retain vowel marks.
  const khmerJoined = folded.replace(
    /(\p{Script=Khmer}) +(?=\p{Script=Khmer})/gu,
    '$1',
  );
  // Myanmar text can have optional spaces between words; keep vowel marks.
  const myanmarJoined = folded.replace(
    /(\p{Script=Myanmar}) +(?=\p{Script=Myanmar})/gu,
    '$1',
  );
  // Lao word breaks and optional consonant ligatures are search-only variants.
  // Keep vowel and tone marks and the original written label.
  const laoJoined = folded
    .replace(/(\p{Script=Lao}) +(?=\p{Script=Lao})/gu, '$1')
    .replace(/ໜ/gu, 'ຫນ')
    .replace(/ໝ/gu, 'ຫມ');
  // Fold optional spaces and join controls in Telugu compound search terms.
  const teluguJoined = folded.replace(
    /(\p{Script=Telugu}) +(?=\p{Script=Telugu})/gu,
    '$1',
  );
  // Tamil compounds may be typed with spaces or join controls; keep the pulli.
  const tamilJoined = folded.replace(
    /(\p{Script=Tamil}) +(?=\p{Script=Tamil})/gu,
    '$1',
  );
  // Accept Arabic-script presentation forms and invisible join controls in Urdu queries.
  const presentation = normalizeSearch(
    value
      .replace(/[\ufb50-\ufdff\ufe70-\ufefc]+/gu, (span) =>
        span.normalize('NFKC'),
      )
      .replace(
        /(?<=\p{Script=Arabic})[\u200c\u200d](?=\p{Script=Arabic})/gu,
        '',
      ),
  );
  return [
    ...new Set([
      folded,
      romanize(folded),
      german,
      thaiJoined,
      khmerJoined,
      myanmarJoined,
      laoJoined,
      teluguJoined,
      tamilJoined,
      presentation,
    ]),
  ].filter(Boolean);
}

type Field = { values: string[]; tokens: string[] };
const field = (values: readonly string[]): Field => {
  const normalized = [...new Set(values.flatMap(forms))];
  return {
    values: normalized,
    tokens: [...new Set(normalized.flatMap((x) => x.split(' ')))],
  };
};
// Only Hebrew search consumes these extra forms. The ordinary query and
// every existing fuzzy index keep their marks and normalization unchanged.
const withoutHebrewMarks = (text: string) =>
  text.replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]/gu, '');
const hebrewQueryValues = new WeakMap<Field, string[]>();
const uzbekQueryValues = new WeakMap<Field, string[]>();

// Compare keyboard spellings in Uzbek only. Preserve an intraword marker
// instead of conflating Uzbek O/G with Oʻ/Gʻ or dropping the tutuq sign.
// Outside Latin words, treat apostrophes as ordinary punctuation.
export const uzbekSearchSpelling = (text: string): string =>
  text.replace(/['‘’ʻʼ]/gu, (_mark, offset: number) => {
    const before = text[offset - 1] ?? '';
    const after = text[offset + 1] ?? '';
    return /\p{Script=Latin}/u.test(before) &&
      (!after || /\p{Script=Latin}/u.test(after))
      ? 'ʻ'
      : "'";
  });

export const prepareExerciseQuery = (query: string): Field => {
  const ordinary = field([query]);
  const unpointed = withoutHebrewMarks(query);
  if (unpointed !== query)
    hebrewQueryValues.set(ordinary, field([unpointed]).values);
  const uzbek = uzbekSearchSpelling(query);
  if (uzbek !== query) uzbekQueryValues.set(ordinary, field([uzbek]).values);
  return ordinary;
};
type SearchDocument = { names: Field; equipment: Field; muscle: Field };

const isSerbian = (locale: AppLocale) =>
  locale === 'sr-Cyrl' || locale === 'sr-Latn';
// Keep locale-specific Slovak tokens out of previously released search rankings.
const defaultLocales = (Object.keys(localeRegistry) as AppLocale[]).filter(
  (locale) =>
    !isSerbian(locale) &&
    locale !== 'et' &&
    locale !== 'lv' &&
    locale !== 'kk' &&
    locale !== 'he' &&
    locale !== 'ca' &&
    locale !== 'ga' &&
    locale !== 'uz' &&
    locale !== 'ka' &&
    locale !== 'hy' &&
    locale !== 'az' &&
    locale !== 'af' &&
    locale !== 'fil' &&
    locale !== 'eu' &&
    locale !== 'lb' &&
    locale !== 'mn' &&
    locale !== 'fa' &&
    locale !== 'fa-AF' &&
    locale !== 'sq' &&
    locale !== 'is' &&
    locale !== 'be' &&
    locale !== 'sl' &&
    locale !== 'lt' &&
    locale !== 'hu' &&
    locale !== 'hr' &&
    locale !== 'sk' &&
    locale !== 'dv' &&
    locale !== 'gl' &&
    locale !== 'cy' &&
    locale !== 'tg' &&
    locale !== 'fo' &&
    locale !== 'tk' &&
    locale !== 'ps' &&
    locale !== 'bg',
);
function localSearchTerms(locale: AppLocale, values: readonly string[]) {
  // Let keyboards without a middle dot find Catalan l·l without modifying
  // any existing locale's spelling or generic query normalization.
  if (locale === 'ca')
    return values.flatMap((value) => {
      const joined = value.replace(/l[·‧]l/giu, 'll');
      return joined === value ? [value] : [value, joined];
    });
  if (locale === 'he') return values.map(withoutHebrewMarks);
  if (locale === 'uz') return values.map(uzbekSearchSpelling);
  if (locale === 'hy')
    return values.flatMap((value) => {
      // Uppercasing Armenian և expands it to ԵՒ in JS. Preserve both
      // keyboard spellings in Armenian fields only, never in the base index.
      const lower = value.toLowerCase();
      return [value, lower.replace(/և/g, 'եւ'), lower.replace(/եւ/g, 'և')];
    });
  if (locale === 'fa' || locale === 'ps' || locale === 'fa-AF')
    return values.flatMap((value) => {
      // Index the usual forms with and without a Persian half-space.
      const joined = value.replace(/\u200c/g, '');
      return joined === value ? [value] : [value, joined];
    });
  if (locale === 'mn')
    return values.flatMap((value) => {
      const folded = normalizeSearch(value);
      const latin = romanize(folded.replace(/ө/g, 'o').replace(/ү/g, 'u'));
      return latin === folded ? [value] : [value, latin];
    });
  if (locale !== 'is') return values;
  return values.flatMap((value) => {
    const lowercase = value.toLowerCase();
    const ascii = lowercase
      .replace(/ð/g, 'd')
      .replace(/þ/g, 'th')
      .replace(/æ/g, 'ae');
    return ascii === lowercase ? [value] : [value, ascii];
  });
}

function buildSearchDocuments(locales: readonly AppLocale[]) {
  const documents = new Map<string, SearchDocument>();
  for (const exercise of exerciseLibrary) {
    const names = [
      exercise.name,
      ...Object.entries(legacyExerciseIds)
        .filter(([, id]) => id === exercise.id)
        .map(([alias]) => alias),
    ];
    const equipment: string[] = [];
    const muscle: string[] = [];
    for (const locale of locales) {
      names.push(
        ...localSearchTerms(locale, [
          label(locale, `catalog.exercise.${exercise.id}`),
          ...searchAliases[locale].exercise[exercise.id],
        ]),
      );
      for (const id of illustratedExerciseEquipment(exercise.id)) {
        const record = exerciseEquipmentCatalog.find(
          (entry) => entry.id === id,
        )!;
        const key =
          'messageKey' in record
            ? record.messageKey
            : `catalog.equipment.${id}`;
        const label = (catalogs[locale] as Record<string, unknown>)[key];
        equipment.push(
          ...localSearchTerms(locale, [
            ...(typeof label === 'string' ? [label] : []),
            ...searchAliases[locale].equipment[
              id as keyof SearchAliasCatalog['equipment']
            ],
          ]),
        );
      }
      for (const id of [
        ...exercise.primaryMuscles,
        ...exercise.secondaryMuscles,
      ]) {
        muscle.push(
          ...localSearchTerms(locale, [
            catalogs[locale][`catalog.muscle.${id}`],
            ...searchAliases[locale].muscle[id],
          ]),
        );
      }
    }
    documents.set(exercise.id, {
      names: field(names),
      equipment: field(equipment),
      muscle: field(muscle),
    });
  }
  return documents;
}

const documents = buildSearchDocuments(defaultLocales);
const galicianExact = buildSearchDocuments(['gl']);
let galicianDocuments: Map<string, SearchDocument> | undefined;
const welshExact = buildSearchDocuments(['cy']);
let welshDocuments: Map<string, SearchDocument> | undefined;
const divehiExact = buildSearchDocuments(['dv']);
let divehiDocuments: Map<string, SearchDocument> | undefined;
const tajikExact = buildSearchDocuments(['tg']);
const faroeseExact = buildSearchDocuments(['fo']);
const dariExact = buildSearchDocuments(['fa-AF']);
let dariDocuments: Map<string, SearchDocument> | undefined;
let faroeseDocuments: Map<string, SearchDocument> | undefined;
let tajikDocuments: Map<string, SearchDocument> | undefined;
const turkmenExact = buildSearchDocuments(['tk']);
let turkmenDocuments: Map<string, SearchDocument> | undefined;
const pashtoExact = buildSearchDocuments(['ps']);
let pashtoDocuments: Map<string, SearchDocument> | undefined;
const hungarianExact = buildSearchDocuments(['hu']);
const croatianExact = buildSearchDocuments(['hr']);
const bulgarianExact = buildSearchDocuments(['bg']);
let serbianDocuments: Map<string, SearchDocument> | undefined;
const serbianExact = buildSearchDocuments(['sr-Cyrl', 'sr-Latn']);
const latvianExact = buildSearchDocuments(['lv']);
let latvianDocuments: Map<string, SearchDocument> | undefined;
const icelandicExact = buildSearchDocuments(['is']);
const icelandicCrossLocaleNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field([
        label('is', `catalog.exercise.${id}`),
        ...searchAliases.is.exercise[id],
      ]).values,
    ),
  ]),
);

let icelandicDocuments: Map<string, SearchDocument> | undefined;
const belarusianExact = buildSearchDocuments(['be']);
let belarusianDocuments: Map<string, SearchDocument> | undefined;
const kazakhExact = buildSearchDocuments(['kk']);
let kazakhDocuments: Map<string, SearchDocument> | undefined;
const hebrewExact = buildSearchDocuments(['he']);
const hebrewCrossLocaleNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field(
        [
          label('he', `catalog.exercise.${id}`),
          ...searchAliases.he.exercise[id],
        ].map(withoutHebrewMarks),
      ).values,
    ),
  ]),
);
let hebrewDocuments: Map<string, SearchDocument> | undefined;
const catalanExact = buildSearchDocuments(['ca']);
const irishExact = buildSearchDocuments(['ga']);
const irishCrossLocaleNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field([
        label('ga', `catalog.exercise.${id}`),
        ...searchAliases.ga.exercise[id],
      ]).values,
    ),
  ]),
);
let irishDocuments: Map<string, SearchDocument> | undefined;
const uzbekCrossLocaleNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field(
        localSearchTerms('uz', [
          label('uz', `catalog.exercise.${id}`),
          ...searchAliases.uz.exercise[id],
        ]),
      ).values,
    ),
  ]),
);
let uzbekDocuments: Map<string, SearchDocument> | undefined;
const georgianCrossLocaleNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field([
        label('ka', `catalog.exercise.${id}`),
        ...searchAliases.ka.exercise[id],
      ]).values,
    ),
  ]),
);
let georgianDocuments: Map<string, SearchDocument> | undefined;
const armenianCrossLocaleNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field(
        localSearchTerms('hy', [
          label('hy', `catalog.exercise.${id}`),
          ...searchAliases.hy.exercise[id],
        ]),
      ).values,
    ),
  ]),
);
let armenianDocuments: Map<string, SearchDocument> | undefined;
const azerbaijaniCrossLocaleNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field([
        label('az', `catalog.exercise.${id}`),
        ...searchAliases.az.exercise[id],
      ]).values,
    ),
  ]),
);
let azerbaijaniDocuments: Map<string, SearchDocument> | undefined;
let afrikaansDocuments: Map<string, SearchDocument> | undefined;
const afrikaansExactNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field([
        label('af', `catalog.exercise.${id}`),
        ...searchAliases.af.exercise[id],
      ]).values,
    ),
  ]),
);
let filipinoDocuments: Map<string, SearchDocument> | undefined;
const filipinoExactNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field([
        label('fil', `catalog.exercise.${id}`),
        ...searchAliases.fil.exercise[id],
      ]).values,
    ),
  ]),
);
let mongolianDocuments: Map<string, SearchDocument> | undefined;
let persianDocuments: Map<string, SearchDocument> | undefined;
let luxembourgishDocuments: Map<string, SearchDocument> | undefined;
let basqueDocuments: Map<string, SearchDocument> | undefined;
const basqueExactNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field([
        label('eu', `catalog.exercise.${id}`),
        ...searchAliases.eu.exercise[id],
      ]).values,
    ),
  ]),
);
const mongolianExactNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field([
        label('mn', `catalog.exercise.${id}`),
        ...searchAliases.mn.exercise[id],
      ]).values,
    ),
  ]),
);
const persianExactNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field(
        localSearchTerms('fa', [
          label('fa', `catalog.exercise.${id}`),
          ...searchAliases.fa.exercise[id],
        ]),
      ).values,
    ),
  ]),
);
const luxembourgishExactNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field([
        label('lb', `catalog.exercise.${id}`),
        ...searchAliases.lb.exercise[id],
      ]).values,
    ),
  ]),
);
const catalanCrossLocaleNames = new Map(
  exerciseLibrary.map(({ id }) => [
    id,
    new Set(
      field(
        localSearchTerms('ca', [
          label('ca', `catalog.exercise.${id}`),
          ...searchAliases.ca.exercise[id],
        ]),
      ).values,
    ),
  ]),
);
let catalanDocuments: Map<string, SearchDocument> | undefined;
const albanianExact = buildSearchDocuments(['sq']);
let albanianDocuments: Map<string, SearchDocument> | undefined;
const estonianExact = buildSearchDocuments(['et']);
let estonianDocuments: Map<string, SearchDocument> | undefined;
const slovenianExact = buildSearchDocuments(['sl']);
let slovenianDocuments: Map<string, SearchDocument> | undefined;
const lithuanianExact = buildSearchDocuments(['lt']);
let lithuanianDocuments: Map<string, SearchDocument> | undefined;
let bulgarianDocuments: Map<string, SearchDocument> | undefined;
const slovakExact = buildSearchDocuments(['sk']);
let slovakDocuments: Map<string, SearchDocument> | undefined;
let croatianDocuments: Map<string, SearchDocument> | undefined;
let hungarianDocuments: Map<string, SearchDocument> | undefined;
function searchDocumentsFor(locale: AppLocale) {
  if (locale === 'fo') {
    return (faroeseDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'fo',
    ]));
  }
  if (locale === 'cy') {
    return (welshDocuments ??= buildSearchDocuments([...defaultLocales, 'cy']));
  }
  if (locale === 'gl') {
    return (galicianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'gl',
    ]));
  }
  if (locale === 'dv') {
    return (divehiDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'dv',
    ]));
  }
  if (locale === 'tg') {
    return (tajikDocuments ??= buildSearchDocuments([...defaultLocales, 'tg']));
  }
  if (locale === 'tk') {
    return (turkmenDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'tk',
    ]));
  }
  if (locale === 'ps') {
    return (pashtoDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'ps',
    ]));
  }
  if (isSerbian(locale)) {
    return (serbianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'sr-Cyrl',
      'sr-Latn',
    ]));
  }
  if (locale === 'is') {
    return (icelandicDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'is',
    ]));
  }
  if (locale === 'be') {
    return (belarusianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'be',
    ]));
  }
  if (locale === 'kk') {
    return (kazakhDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'kk',
    ]));
  }
  if (locale === 'he') {
    return (hebrewDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'he',
    ]));
  }
  if (locale === 'ga')
    return (irishDocuments ??= buildSearchDocuments([...defaultLocales, 'ga']));
  if (locale === 'uz')
    return (uzbekDocuments ??= buildSearchDocuments([...defaultLocales, 'uz']));
  if (locale === 'ka')
    return (georgianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'ka',
    ]));
  if (locale === 'af')
    return (afrikaansDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'af',
    ]));
  if (locale === 'fil')
    return (filipinoDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'fil',
    ]));
  if (locale === 'mn')
    return (mongolianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'mn',
    ]));
  if (locale === 'fa-AF')
    return (dariDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'fa-AF',
    ]));
  if (locale === 'fa')
    return (persianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'fa',
    ]));
  if (locale === 'lb')
    return (luxembourgishDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'lb',
    ]));
  if (locale === 'eu')
    return (basqueDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'eu',
    ]));
  if (locale === 'az')
    return (azerbaijaniDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'az',
    ]));
  if (locale === 'hy')
    return (armenianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'hy',
    ]));
  if (locale === 'ca') {
    return (catalanDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'ca',
    ]));
  }
  if (locale === 'sq') {
    return (albanianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'sq',
    ]));
  }
  if (locale === 'lv') {
    return (latvianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'lv',
    ]));
  }
  if (locale === 'et') {
    return (estonianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'et',
    ]));
  }
  if (locale === 'sl') {
    return (slovenianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'sl',
    ]));
  }
  if (locale === 'lt') {
    return (lithuanianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'lt',
    ]));
  }
  // Use Croatian fuzzy matches in Hrvatski; use exact names elsewhere.
  if (locale === 'bg') {
    return (bulgarianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'bg',
    ]));
  }
  if (locale === 'sk') {
    return (slovakDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'sk',
    ]));
  }
  if (locale === 'hr') {
    return (croatianDocuments ??= buildSearchDocuments([
      ...defaultLocales,
      'hr',
    ]));
  }
  if (locale !== 'hu') return documents;
  return (hungarianDocuments ??= buildSearchDocuments([
    ...defaultLocales,
    'hu',
  ]));
}

// A single edit only on longer tokens: short abbreviations must stay precise.
function oneEdit(left: string, right: string): boolean {
  if (left.length < 5 || Math.abs(left.length - right.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < left.length && j < right.length) {
    if (left[i] === right[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (left.length >= right.length) i++;
    if (right.length >= left.length) j++;
  }
  return edits + Number(i < left.length || j < right.length) <= 1;
}

function fieldScore(target: Field, query: string): number {
  if (target.values.includes(query)) return 100;
  if (target.values.some((value) => value.startsWith(query))) return 85;
  const tokens = query.split(' ');
  if (tokens.every((token) => target.tokens.includes(token))) return 80;
  if (
    tokens.every((token) =>
      target.tokens.some((word) => word.startsWith(token)),
    )
  )
    return 70;
  if (target.values.some((value) => value.includes(query))) return 60;
  return 0;
}

/** Pure discovery score. Zero means no match; never resolves or rewrites history. */
export function exerciseSearchScore(
  exerciseId: string,
  query: Field,
  locale: AppLocale,
  snapshotName?: string,
): number {
  if (!query.values.length) return 1;
  const id = canonicalExerciseId(exerciseId);
  const document = id ? searchDocumentsFor(locale).get(id) : undefined;
  const exact = id && locale !== 'hu' ? hungarianExact.get(id) : undefined;
  const exactCroatian =
    id && locale !== 'hr' ? croatianExact.get(id) : undefined;
  const exactBulgarian =
    id && locale !== 'bg' ? bulgarianExact.get(id) : undefined;
  const exactSlovak = id && locale !== 'sk' ? slovakExact.get(id) : undefined;
  const snapshot = snapshotName ? field([snapshotName]) : undefined;
  let best = 0;
  const unpointed = hebrewQueryValues.get(query);
  const uzbek = uzbekQueryValues.get(query);
  const values =
    locale === 'he'
      ? (unpointed ?? query.values)
      : locale === 'uz' && uzbek
        ? [...new Set([...query.values, ...uzbek])]
        : query.values;
  for (const value of values) {
    const snapshotScore = snapshot ? fieldScore(snapshot, value) : 0;
    if (snapshotScore) best = Math.max(best, 900 + snapshotScore);
    if (!document || !id) continue;
    if (
      exact?.names.values.includes(value) ||
      exactCroatian?.names.values.includes(value) ||
      exactSlovak?.names.values.includes(value) ||
      exactBulgarian?.names.values.includes(value)
    )
      best = Math.max(best, 1000);
    if (exact?.equipment.values.includes(value)) best = Math.max(best, 500);
    if (exact?.muscle.values.includes(value)) best = Math.max(best, 300);
    if (isSerbian(locale) && serbianExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (locale === 'is' && icelandicExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (
      locale === 'be' &&
      belarusianExact.get(id)?.names.values.includes(value)
    )
      best = Math.max(best, 1000.5);
    if (locale === 'kk' && kazakhExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (locale === 'he' && hebrewExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (locale === 'ga' && irishExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (locale === 'uz' && uzbekCrossLocaleNames.get(id)?.has(value))
      best = Math.max(best, 1000.5);
    if (locale === 'ka' && georgianCrossLocaleNames.get(id)?.has(value))
      best = Math.max(best, 1000.5);
    if (locale === 'hy' && armenianCrossLocaleNames.get(id)?.has(value))
      best = Math.max(best, 1000.5);
    if (locale === 'af' && afrikaansExactNames.get(id)?.has(value))
      best = Math.max(best, 1000.5);
    if (locale === 'fil' && filipinoExactNames.get(id)?.has(value))
      best = Math.max(best, 1000.5);
    if (locale === 'eu' && basqueExactNames.get(id)?.has(value))
      best = Math.max(best, 1000.5);
    if (locale === 'mn' && mongolianExactNames.get(id)?.has(value))
      best = Math.max(best, 1000.5);
    if (locale === 'fa-AF' && dariExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (locale === 'fa' && persianExactNames.get(id)?.has(value))
      best = Math.max(best, 1000.5);
    if (locale === 'lb' && luxembourgishExactNames.get(id)?.has(value))
      best = Math.max(best, 1000.5);
    if (locale === 'az' && azerbaijaniCrossLocaleNames.get(id)?.has(value))
      best = Math.max(best, 1000.5);
    if (locale === 'ca' && catalanExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (locale === 'sq' && albanianExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (locale === 'lv' && latvianExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (locale === 'et' && estonianExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (locale === 'sl' && slovenianExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (
      locale === 'lt' &&
      lithuanianExact.get(id)?.names.values.includes(value)
    )
      best = Math.max(best, 1000.5);
    if (locale === 'gl' && galicianExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    if (locale === 'cy' && welshExact.get(id)?.names.values.includes(value))
      best = Math.max(best, 1000.5);
    const nameScore = fieldScore(document.names, value);
    if (nameScore) best = Math.max(best, 900 + nameScore);
    // For equivalent results, favor the current display language's exact name.
    const displayLabel = label(locale, `catalog.exercise.${id}`);
    if (
      forms(
        locale === 'he'
          ? withoutHebrewMarks(displayLabel)
          : locale === 'uz'
            ? uzbekSearchSpelling(displayLabel)
            : displayLabel,
      ).includes(value)
    )
      best = Math.max(best, 1001);
    const equipmentScore = fieldScore(document.equipment, value);
    if (equipmentScore) best = Math.max(best, 400 + equipmentScore);
    const muscleScore = fieldScore(document.muscle, value);
    if (muscleScore) best = Math.max(best, 200 + muscleScore);
    const tokens = value.split(' ');
    const combined = [
      ...document.names.tokens,
      ...document.equipment.tokens,
      ...document.muscle.tokens,
    ];
    if (
      tokens.every((token) => combined.some((word) => word.startsWith(token)))
    )
      best = Math.max(best, 150);
    if (
      tokens.every((token) =>
        document.names.tokens.some(
          (word) => word === token || oneEdit(token, word),
        ),
      )
    )
      best = Math.max(best, 100);
  }
  // Exact Serbian queries also work in other UI languages without outranking
  // any existing matches. Keep Serbian fuzzy matching in the two Serbian UIs.
  if (!best && id && !isSerbian(locale)) {
    const exactSerbianNames = serbianExact.get(id)?.names.values;
    if (query.values.some((value) => exactSerbianNames?.includes(value)))
      return 1;
  }
  // Localized exact names work in other interfaces without displacing existing scores.
  if (!best && id && locale !== 'sl') {
    const exactNames = slovenianExact.get(id)?.names.values;
    if (query.values.some((value) => exactNames?.includes(value))) return 1;
  }
  // Exact Latvian terms are available in other interfaces without displacing existing matches.
  if (!best && id && locale !== 'lv') {
    const exactNames = latvianExact.get(id)?.names.values;
    if (query.values.some((value) => exactNames?.includes(value))) return 1;
  }
  // Exact Belarusian matches don't displace existing positive scores.
  if (!best && id && locale !== 'be') {
    const exactNames = belarusianExact.get(id)?.names.values;
    if (query.values.some((value) => exactNames?.includes(value))) return 1;
  }
  // Albanian exact queries can find a missing match in another UI, but cannot
  // displace any scored match or add Albanian tokens to that language's index.
  if (!best && id && locale !== 'sq') {
    const exactNames = albanianExact.get(id)?.names.values;
    if (query.values.some((value) => exactNames?.includes(value))) return 1;
  }
  // Find exact Icelandic terms in other interfaces without changing positive
  // scores or introducing Icelandic keyboard expansions into their indexes.
  if (!best && id && locale !== 'is') {
    const exactNames = icelandicCrossLocaleNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  if (!best && id && locale !== 'et') {
    const exactNames = estonianExact.get(id)?.names.values;
    if (query.values.some((value) => exactNames?.includes(value))) return 1;
  }
  if (!best && id && locale !== 'lt') {
    const exactNames = lithuanianExact.get(id)?.names.values;
    if (query.values.some((value) => exactNames?.includes(value))) return 1;
  }
  // Exact Kazakh names can fill missing legacy matches without changing any positive score.
  if (!best && id && locale !== 'kk') {
    const exactNames = kazakhExact.get(id)?.names.values;
    if (query.values.some((value) => exactNames?.includes(value))) return 1;
  }
  // Hebrew names fill missing legacy matches without changing any positive score.
  if (!best && id && locale !== 'he') {
    const exactNames = hebrewCrossLocaleNames.get(id);
    if ((unpointed ?? query.values).some((value) => exactNames?.has(value)))
      return 1;
  }
  // Fill missing cross-language Catalan matches without changing any positive score.
  if (!best && id && locale !== 'ca') {
    const exactNames = catalanCrossLocaleNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  // Irish exact terms fill missing results without changing any existing ranks.
  if (!best && id && locale !== 'ga') {
    const exactNames = irishCrossLocaleNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  // Other UIs receive only exact Uzbek names, never fuzzy terms or reranking.
  if (!best && id && locale !== 'uz') {
    const exactNames = uzbekCrossLocaleNames.get(id);
    if ((uzbek ?? query.values).some((value) => exactNames?.has(value)))
      return 1;
  }
  // Existing locales receive missing exact Georgian names, not Georgian
  // fuzzy terms or equipment/muscle synonyms, and keep their positive scores.
  if (!best && id && locale !== 'ka') {
    const exactNames = georgianCrossLocaleNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  // Existing locales receive missing exact Armenian names, not Armenian
  // fuzzy terms or equipment/muscle synonyms, and keep their positive scores.
  if (!best && id && locale !== 'hy') {
    const exactNames = armenianCrossLocaleNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  // Don't mix Azerbaijani fuzzy features into existing locales. Exact
  // cross-language names can add a result without replacing a positive score.
  if (!best && id && locale !== 'az') {
    const exactNames = azerbaijaniCrossLocaleNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  // Expose exact Afrikaans names in other languages without overriding matches.
  if (!best && id && locale !== 'af') {
    const exactNames = afrikaansExactNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  // Expose exact Filipino names in other languages without overriding matches.
  if (!best && id && locale !== 'fil') {
    const exactNames = filipinoExactNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  // Expose exact Basque names in other languages without overriding matches.
  if (!best && id && locale !== 'eu') {
    const exactNames = basqueExactNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  // A Mongolian exact name can add a result, but never changes an existing score.
  if (!best && id && locale !== 'mn') {
    const exactNames = mongolianExactNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  if (!best && id && locale !== 'fa') {
    const exactNames = persianExactNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  // Exact Luxembourgish names can be discovered in older UIs without outranking matches.
  if (!best && id && locale !== 'lb') {
    const exactNames = luxembourgishExactNames.get(id);
    if (query.values.some((value) => exactNames?.has(value))) return 1;
  }
  // Welsh exact aliases are available cross-language without changing existing ranks.
  if (!best && id && locale !== 'cy') {
    const welsh = welshExact.get(id);
    if (
      welsh &&
      query.values.some(
        (value) =>
          welsh.names.values.includes(value) ||
          welsh.equipment.values.includes(value) ||
          welsh.muscle.values.includes(value),
      )
    )
      return 1;
  }
  // Galician exact names are available cross-language without changing existing ranks.
  if (!best && id && locale !== 'gl') {
    const galician = galicianExact.get(id);
    if (
      galician &&
      query.values.some(
        (value) =>
          galician.names.values.includes(value) ||
          galician.equipment.values.includes(value) ||
          galician.muscle.values.includes(value),
      )
    )
      return 1;
  }
  // Divehi exact aliases are available cross-language without changing existing ranks.
  if (!best && id && locale !== 'dv') {
    const exactDivehi = divehiExact.get(id);
    if (
      exactDivehi &&
      query.values.some(
        (value) =>
          exactDivehi.names.values.includes(value) ||
          exactDivehi.equipment.values.includes(value) ||
          exactDivehi.muscle.values.includes(value),
      )
    )
      return 1;
  }
  // Tajik fuzzy tokens must not affect ranking in existing interface languages.
  if (!best && id && locale !== 'tg') {
    const exactTajik = tajikExact.get(id);
    if (
      exactTajik &&
      query.values.some(
        (value) =>
          exactTajik.names.values.includes(value) ||
          exactTajik.equipment.values.includes(value) ||
          exactTajik.muscle.values.includes(value),
      )
    )
      return 1;
  }
  // Faroese fuzzy tokens must not affect ranking in existing interface languages.
  if (!best && id && locale !== 'fo') {
    const exactFaroese = faroeseExact.get(id);
    if (
      exactFaroese &&
      query.values.some(
        (value) =>
          exactFaroese.names.values.includes(value) ||
          exactFaroese.equipment.values.includes(value) ||
          exactFaroese.muscle.values.includes(value),
      )
    )
      return 1;
  }
  // Turkmen fuzzy tokens must not affect ranking in existing interface languages.
  if (!best && id && locale !== 'tk') {
    const exactTurkmen = turkmenExact.get(id);
    if (
      exactTurkmen &&
      query.values.some(
        (value) =>
          exactTurkmen.names.values.includes(value) ||
          exactTurkmen.equipment.values.includes(value) ||
          exactTurkmen.muscle.values.includes(value),
      )
    )
      return 1;
  }
  // Pashto fuzzy tokens must not affect ranking in existing interface languages.
  if (!best && id && locale !== 'ps') {
    const exactPashto = pashtoExact.get(id);
    if (
      exactPashto &&
      query.values.some(
        (value) =>
          exactPashto.names.values.includes(value) ||
          exactPashto.equipment.values.includes(value) ||
          exactPashto.muscle.values.includes(value),
      )
    )
      return 1;
  }
  // Dari fuzzy tokens must not affect ranking in existing interface languages.
  if (!best && id && locale !== 'fa-AF') {
    const exactDari = dariExact.get(id);
    if (
      exactDari &&
      query.values.some(
        (value) =>
          exactDari.names.values.includes(value) ||
          exactDari.equipment.values.includes(value) ||
          exactDari.muscle.values.includes(value),
      )
    )
      return 1;
  }
  return best;
}

// A separate equipment index keeps exercise ranking and history IDs unchanged.
let equipmentIndex: Map<string, Field> | undefined;
let catalanEquipmentIndex: Map<string, Field> | undefined;
let irishEquipmentIndex: Map<string, Field> | undefined;
let uzbekEquipmentIndex: Map<string, Field> | undefined;
let georgianEquipmentIndex: Map<string, Field> | undefined;
let armenianEquipmentIndex: Map<string, Field> | undefined;
let azerbaijaniEquipmentIndex: Map<string, Field> | undefined;
let afrikaansEquipmentIndex: Map<string, Field> | undefined;
let filipinoEquipmentIndex: Map<string, Field> | undefined;
let mongolianEquipmentIndex: Map<string, Field> | undefined;
let dariEquipmentIndex: Map<string, Field> | undefined;
let persianEquipmentIndex: Map<string, Field> | undefined;
let luxembourgishEquipmentIndex: Map<string, Field> | undefined;
let basqueEquipmentIndex: Map<string, Field> | undefined;
let hebrewEquipmentIndex: Map<string, Field> | undefined;
let galicianEquipmentIndex: Map<string, Field> | undefined;
let welshEquipmentIndex: Map<string, Field> | undefined;
let divehiEquipmentIndex: Map<string, Field> | undefined;
let tajikEquipmentIndex: Map<string, Field> | undefined;
let faroeseEquipmentIndex: Map<string, Field> | undefined;
let turkmenEquipmentIndex: Map<string, Field> | undefined;
let pashtoEquipmentIndex: Map<string, Field> | undefined;
export function searchEquipment(query: string, locale?: AppLocale) {
  const terms = prepareExerciseQuery(query);
  if (!terms.values.length) return exerciseEquipmentCatalog;
  if (!equipmentIndex) {
    const locales = (Object.keys(localeRegistry) as AppLocale[]).filter(
      (entry) =>
        entry !== 'he' &&
        entry !== 'ca' &&
        entry !== 'ga' &&
        entry !== 'uz' &&
        entry !== 'ka' &&
        entry !== 'hy' &&
        entry !== 'az' &&
        entry !== 'af' &&
        entry !== 'eu' &&
        entry !== 'lb' &&
        entry !== 'mn' &&
        entry !== 'fa' &&
        entry !== 'fa-AF' &&
        entry !== 'tg' &&
        entry !== 'fo' &&
        entry !== 'tk' &&
        entry !== 'ps' &&
        entry !== 'dv' &&
        entry !== 'gl' &&
        entry !== 'cy' &&
        entry !== 'fil',
    );
    equipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field([
            id,
            ...locales.flatMap((locale) =>
              localSearchTerms(locale, [
                label(locale, key),
                ...searchAliases[locale].equipment[id],
              ]),
            ),
          ]),
        ];
      }),
    );
  }
  const index = equipmentIndex;
  const hebrewTerms = (hebrewQueryValues.get(terms) ?? terms.values).filter(
    (term) => /\p{Script=Hebrew}/u.test(term),
  );
  if (hebrewTerms.length && !hebrewEquipmentIndex) {
    hebrewEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field(
            localSearchTerms('he', [
              label('he', key),
              ...searchAliases.he.equipment[id],
            ]),
          ),
        ];
      }),
    );
  }
  catalanEquipmentIndex ??= new Map(
    exerciseEquipmentCatalog.map((item) => {
      const id = item.id as keyof SearchAliasCatalog['equipment'];
      const key =
        'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
      return [
        id,
        field(
          localSearchTerms('ca', [
            label('ca', key),
            ...searchAliases.ca.equipment[id],
          ]),
        ),
      ];
    }),
  );
  irishEquipmentIndex ??= new Map(
    exerciseEquipmentCatalog.map((item) => {
      const id = item.id as keyof SearchAliasCatalog['equipment'];
      const key =
        'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
      return [id, field([label('ga', key), ...searchAliases.ga.equipment[id]])];
    }),
  );
  // Uzbek keyboard variants are folded only against this dedicated index.
  // Outside Uzbek, allow complete names only (legacy equipment lookup contract).
  uzbekEquipmentIndex ??= new Map(
    exerciseEquipmentCatalog.map((item) => {
      const id = item.id as keyof SearchAliasCatalog['equipment'];
      const key =
        'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
      return [
        id,
        field(
          localSearchTerms('uz', [
            label('uz', key),
            ...searchAliases.uz.equipment[id],
          ]),
        ),
      ];
    }),
  );
  const uzbekIndex = uzbekEquipmentIndex;
  const uzbekTerms = uzbekQueryValues.get(terms) ?? terms.values;
  if (!georgianEquipmentIndex) {
    georgianEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field([label('ka', key), ...searchAliases.ka.equipment[id]]),
        ];
      }),
    );
  }
  if (!armenianEquipmentIndex) {
    armenianEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field(
            localSearchTerms('hy', [
              label('hy', key),
              ...searchAliases.hy.equipment[id],
            ]),
          ),
        ];
      }),
    );
  }
  const catalanIndex = catalanEquipmentIndex;
  const georgianIndex = georgianEquipmentIndex;
  const armenianIndex = armenianEquipmentIndex;
  if (!azerbaijaniEquipmentIndex) {
    azerbaijaniEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field([label('az', key), ...searchAliases.az.equipment[id]]),
        ];
      }),
    );
  }
  const azerbaijaniIndex = azerbaijaniEquipmentIndex;
  if (!afrikaansEquipmentIndex) {
    afrikaansEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field([label('af', key), ...searchAliases.af.equipment[id]]),
        ];
      }),
    );
  }
  if (!filipinoEquipmentIndex) {
    filipinoEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field([label('fil', key), ...searchAliases.fil.equipment[id]]),
        ];
      }),
    );
  }
  if (!mongolianEquipmentIndex) {
    mongolianEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field(
            localSearchTerms('mn', [
              label('mn', key),
              ...searchAliases.mn.equipment[id],
            ]),
          ),
        ];
      }),
    );
  }
  if (!persianEquipmentIndex) {
    persianEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field(
            localSearchTerms('fa', [
              label('fa', key),
              ...searchAliases.fa.equipment[id],
            ]),
          ),
        ];
      }),
    );
  }
  if (!dariEquipmentIndex) {
    dariEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field(
            localSearchTerms('fa-AF', [
              label('fa-AF', key),
              ...searchAliases['fa-AF'].equipment[id],
            ]),
          ),
        ];
      }),
    );
  }
  if (!luxembourgishEquipmentIndex) {
    luxembourgishEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field([label('lb', key), ...searchAliases.lb.equipment[id]]),
        ];
      }),
    );
  }
  if (!basqueEquipmentIndex) {
    basqueEquipmentIndex = new Map(
      exerciseEquipmentCatalog.map((item) => {
        const id = item.id as keyof SearchAliasCatalog['equipment'];
        const key =
          'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
        return [
          id,
          field([label('eu', key), ...searchAliases.eu.equipment[id]]),
        ];
      }),
    );
  }
  welshEquipmentIndex ??= new Map(
    exerciseEquipmentCatalog.map((item) => {
      const id = item.id as keyof SearchAliasCatalog['equipment'];
      const key =
        'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
      return [id, field([label('cy', key), ...searchAliases.cy.equipment[id]])];
    }),
  );
  galicianEquipmentIndex ??= new Map(
    exerciseEquipmentCatalog.map((item) => {
      const id = item.id as keyof SearchAliasCatalog['equipment'];
      const key =
        'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
      return [id, field([label('gl', key), ...searchAliases.gl.equipment[id]])];
    }),
  );
  divehiEquipmentIndex ??= new Map(
    exerciseEquipmentCatalog.map((item) => {
      const id = item.id as keyof SearchAliasCatalog['equipment'];
      const key =
        'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
      return [id, field([label('dv', key), ...searchAliases.dv.equipment[id]])];
    }),
  );
  tajikEquipmentIndex ??= new Map(
    exerciseEquipmentCatalog.map((item) => {
      const id = item.id as keyof SearchAliasCatalog['equipment'];
      const key =
        'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
      return [id, field([label('tg', key), ...searchAliases.tg.equipment[id]])];
    }),
  );
  faroeseEquipmentIndex ??= new Map(
    exerciseEquipmentCatalog.map((item) => {
      const id = item.id as keyof SearchAliasCatalog['equipment'];
      const key =
        'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
      return [id, field([label('fo', key), ...searchAliases.fo.equipment[id]])];
    }),
  );
  turkmenEquipmentIndex ??= new Map(
    exerciseEquipmentCatalog.map((item) => {
      const id = item.id as keyof SearchAliasCatalog['equipment'];
      const key =
        'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
      return [id, field([label('tk', key), ...searchAliases.tk.equipment[id]])];
    }),
  );
  pashtoEquipmentIndex ??= new Map(
    exerciseEquipmentCatalog.map((item) => {
      const id = item.id as keyof SearchAliasCatalog['equipment'];
      const key =
        'messageKey' in item ? item.messageKey : `catalog.equipment.${id}`;
      return [id, field([label('ps', key), ...searchAliases.ps.equipment[id]])];
    }),
  );
  return exerciseEquipmentCatalog.filter(
    (item) =>
      terms.values.some((term) =>
        locale === 'ca'
          ? fieldScore(catalanIndex.get(item.id)!, term) > 0
          : catalanIndex.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'ga'
          ? fieldScore(irishEquipmentIndex!.get(item.id)!, term) > 0
          : irishEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      uzbekTerms.some((term) =>
        locale === 'uz'
          ? fieldScore(uzbekIndex.get(item.id)!, term) > 0
          : uzbekIndex.get(item.id)!.values.includes(term),
      ) ||
      // Explicit Georgian UI gets fuzzy matching. The locale-agnostic picker
      // and older locales get exact names only, in the existing catalog order.
      terms.values.some((term) =>
        locale === 'ka'
          ? fieldScore(georgianIndex.get(item.id)!, term) > 0
          : georgianIndex.get(item.id)!.values.includes(term),
      ) ||
      // Explicit Armenian UI gets fuzzy matching. The locale-agnostic picker
      // and older locales get exact names only, in the existing catalog order.
      terms.values.some((term) =>
        locale === 'hy'
          ? fieldScore(armenianIndex.get(item.id)!, term) > 0
          : armenianIndex.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'az'
          ? fieldScore(azerbaijaniIndex.get(item.id)!, term) > 0
          : azerbaijaniIndex.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'af'
          ? fieldScore(afrikaansEquipmentIndex!.get(item.id)!, term) > 0
          : afrikaansEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'fil'
          ? fieldScore(filipinoEquipmentIndex!.get(item.id)!, term) > 0
          : filipinoEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'eu'
          ? fieldScore(basqueEquipmentIndex!.get(item.id)!, term) > 0
          : basqueEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'mn'
          ? fieldScore(mongolianEquipmentIndex!.get(item.id)!, term) > 0
          : mongolianEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'fa'
          ? fieldScore(persianEquipmentIndex!.get(item.id)!, term) > 0
          : persianEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'fa-AF'
          ? fieldScore(dariEquipmentIndex!.get(item.id)!, term) > 0
          : dariEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'lb'
          ? fieldScore(luxembourgishEquipmentIndex!.get(item.id)!, term) > 0
          : luxembourgishEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'cy'
          ? fieldScore(welshEquipmentIndex!.get(item.id)!, term) > 0
          : welshEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'gl'
          ? fieldScore(galicianEquipmentIndex!.get(item.id)!, term) > 0
          : galicianEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'dv'
          ? fieldScore(divehiEquipmentIndex!.get(item.id)!, term) > 0
          : divehiEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'tg'
          ? fieldScore(tajikEquipmentIndex!.get(item.id)!, term) > 0
          : tajikEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'fo'
          ? fieldScore(faroeseEquipmentIndex!.get(item.id)!, term) > 0
          : faroeseEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'tk'
          ? fieldScore(turkmenEquipmentIndex!.get(item.id)!, term) > 0
          : turkmenEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) =>
        locale === 'ps'
          ? fieldScore(pashtoEquipmentIndex!.get(item.id)!, term) > 0
          : pashtoEquipmentIndex!.get(item.id)!.values.includes(term),
      ) ||
      terms.values.some((term) => fieldScore(index.get(item.id)!, term) > 0) ||
      hebrewTerms.some(
        (term) => fieldScore(hebrewEquipmentIndex!.get(item.id)!, term) > 0,
      ),
  );
}
