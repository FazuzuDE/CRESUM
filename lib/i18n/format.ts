import {
  formatWelshDateFallback,
  needsWelshDateFallback,
} from './welsh-formats';
import {
  formatLuxembourgishDateFallback,
  formatLuxembourgishNumberFallback,
  needsLuxembourgishDateFallback,
  needsLuxembourgishNumberFallback,
} from './luxembourgish-formats';
import {
  formatBasqueDateFallback,
  formatBasqueNumberFallback,
  needsBasqueDateFallback,
  needsBasqueNumberFallback,
} from './basque-formats';
import {
  formatUzbekDateFallback,
  formatUzbekNumberFallback,
  needsUzbekDateFallback,
  needsUzbekNumberFallback,
  uzbekLocaleTag,
} from './uzbek-formats';
import {
  formatIcelandicDateFallback,
  formatIcelandicNumberFallback,
  needsIcelandicDateFallback,
  needsIcelandicNumberFallback,
} from './icelandic-formats';
import {
  formatFaroeseDateFallback,
  formatFaroeseNumberFallback,
  needsFaroeseDateFallback,
  needsFaroeseNumberFallback,
} from './faroese-formats';
import {
  formatAlbanianDateFallback,
  formatAlbanianNumberFallback,
  needsAlbanianDateFallback,
  needsAlbanianNumberFallback,
} from './albanian-formats';
import {
  formatBelarusianDateFallback,
  formatBelarusianNumberFallback,
  needsBelarusianDateFallback,
  needsBelarusianNumberFallback,
} from './belarusian-formats';
import {
  formatKazakhDateFallback,
  formatKazakhNumberFallback,
  needsKazakhDateFallback,
  needsKazakhNumberFallback,
} from './kazakh-formats';
import {
  formatIrishDateFallback,
  needsIrishDateFallback,
} from './irish-formats';
import {
  formatGeorgianDateFallback,
  formatGeorgianNumberFallback,
  needsGeorgianDateFallback,
  needsGeorgianNumberFallback,
  georgianLocaleTag,
} from './georgian-formats';
import {
  armenianLocaleTag,
  formatArmenianDateFallback,
  formatArmenianNumberFallback,
  needsArmenianDateFallback,
  needsArmenianNumberFallback,
} from './armenian-formats';
import {
  azerbaijaniLocaleTag,
  formatAzerbaijaniDateFallback,
  formatAzerbaijaniNumberFallback,
  needsAzerbaijaniDateFallback,
  needsAzerbaijaniNumberFallback,
} from './azerbaijani-formats';
import { formatLaoDate, formatLaoNumber } from './lao-formats';
import {
  formatMacedonianDate,
  formatMacedonianNumber,
} from './macedonian-formats';
import { formatTajikDate, formatTajikNumber } from './tajik-formats';
import { formatDariDate, formatDariNumber } from './dari-formats';
import { formatTurkmenDate, formatTurkmenNumber } from './turkmen-formats';
import { formatPashtoDate, formatPashtoNumber } from './pashto-formats';
import { formatDivehiDate, formatDivehiNumber } from './divehi-formats';
import {
  formatGalicianDateFallback,
  formatGalicianNumberFallback,
  galicianLocaleTag,
  needsGalicianDateFallback,
  needsGalicianNumberFallback,
} from './galician-formats';
import type { AppLocale } from './registry';
import type { WorkoutSession } from '../workout-model';
import {
  workoutCompletionAt,
  workoutCompletionContext,
  workoutWallTime,
  type WorkoutTimeContext,
} from '../workout-time';
export function displayNumberingSystem(locale: AppLocale) {
  if (locale === 'dv') return 'latn';
  if (locale === 'ar') return 'arab';
  if (locale === 'he') return 'latn';
  if (
    locale === 'ur' ||
    locale === 'fa' ||
    locale === 'ps' ||
    locale === 'fa-AF'
  )
    return 'arabext';
  if (locale === 'ne') return 'deva';
  if (locale === 'am') return 'latn';
  if (locale === 'km') return 'khmr';
  if (locale === 'my') return 'mymr';
  if (locale === 'lo') return 'latn';
  if (locale === 'te') return 'telu';
  if (locale === 'ta') return 'tamldec';
}
export function formatLocaleTag(locale: AppLocale) {
  if (locale === 'uz') return uzbekLocaleTag;
  if (locale === 'ta') return 'ta-IN';
  if (locale === 'ka') return georgianLocaleTag;
  if (locale === 'hy') return armenianLocaleTag;
  if (locale === 'az') return azerbaijaniLocaleTag;
  if (locale === 'af') return 'af-ZA';
  if (locale === 'fil') return 'fil-PH';
  if (locale === 'eu') return 'eu-ES';
  if (locale === 'lb') return 'lb-LU';
  if (locale === 'mn') return 'mn-MN';
  if (locale === 'sr-Cyrl' || locale === 'sr-Latn') return locale + '-RS';
  if (locale === 'lv') return 'lv-LV';
  if (locale === 'kk') return 'kk-KZ';
  if (locale === 'he') return 'he-IL';
  if (locale === 'fa') return 'fa-IR';
  if (locale === 'fa-AF') return 'fa-AF';
  if (locale === 'ne') return 'ne-NP';
  if (locale === 'am') return 'am-ET';
  if (locale === 'km') return 'km-KH';
  if (locale === 'my') return 'my-MM';
  if (locale === 'lo') return 'lo-LA';
  if (locale === 'mk') return 'mk-MK';
  if (locale === 'dv') return 'dv-MV';
  if (locale === 'gl') return galicianLocaleTag;
  if (locale === 'cy') return 'cy-GB';
  if (locale === 'tg') return 'tg-TJ';
  if (locale === 'fo') return 'fo-FO';
  if (locale === 'tk') return 'tk-TM';
  if (locale === 'ps') return 'ps-AF';
  if (locale === 'ca') return 'ca-ES';
  if (locale === 'ga') return 'ga-IE';
  if (locale === 'sq') return 'sq-AL';
  if (locale === 'is') return 'is-IS';
  if (locale === 'be') return 'be-BY';
  if (locale === 'et') return 'et-EE';
  if (locale === 'sl') return 'sl-SI';
  if (locale === 'lt') return 'lt-LT';
  if (locale === 'bg') return 'bg-BG';
  if (locale === 'sk') return 'sk-SK';
  if (locale === 'hr') return 'hr-HR';
  if (locale === 'cs') return 'cs-CZ';
  if (locale === 'da') return 'da-DK';
  if (locale === 'fi') return 'fi-FI';
  if (locale === 'nb') return 'nb-NO';
  if (locale === 'zh-Hant') return 'zh-TW';
  return locale;
}

const decimalSeparators = new Map<AppLocale, string>();
export function formatEntryNumber(locale: AppLocale, raw: string): string {
  const normalized = normalizeDecimalInput(raw);
  if (normalized === null) return raw;
  let separator = decimalSeparators.get(locale);
  if (!separator) {
    separator = formatNumber(locale, 1.1).match(/[.,\u066b]/)?.[0] ?? '.';
    decimalSeparators.set(locale, separator);
  }
  return normalized.replace('.', separator);
}
const khmerNumberSupport = new WeakMap<typeof Intl.NumberFormat, boolean>();

function formatKhmerNumber(value: number, options?: Intl.NumberFormatOptions) {
  const intl = Intl.NumberFormat;
  let supported = khmerNumberSupport.get(intl);
  if (supported === undefined) {
    supported =
      new intl('km-KH', { numberingSystem: 'khmr' }).format(1234.5) ===
      '១.២៣៤,៥';
    khmerNumberSupport.set(intl, supported);
  }
  const numbers = new intl(supported ? 'km-KH' : 'en-US', {
    numberingSystem: supported ? 'khmr' : 'latn',
    ...options,
  });
  if (supported) return numbers.format(value);
  // Older ICU builds use the root number separators for Khmer.
  const nativeDigits =
    !options?.numberingSystem || options.numberingSystem === 'khmr';
  return numbers
    .formatToParts(value)
    .map(({ type, value: part }) => {
      if (type === 'decimal') return ',';
      if (type === 'group') return '.';
      if (
        nativeDigits &&
        ['integer', 'fraction', 'exponentInteger'].includes(type)
      )
        return part.replace(/[0-9]/g, (digit) =>
          String.fromCharCode(0x17e0 + Number(digit)),
        );
      return part;
    })
    .join('');
}
export function formatNumber(
  locale: AppLocale,
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  if (locale === 'km') return formatKhmerNumber(value, options);
  if (locale === 'lo') return formatLaoNumber(value, options);
  if (locale === 'mk') return formatMacedonianNumber(value, options);
  if (locale === 'dv') return formatDivehiNumber(value, options);
  if (locale === 'gl' && needsGalicianNumberFallback())
    return formatGalicianNumberFallback(value, options);
  if (locale === 'tg') return formatTajikNumber(value, options);
  if (locale === 'ps') return formatPashtoNumber(value, options);
  if (locale === 'fa-AF') return formatDariNumber(value, options);
  if (locale === 'fo' && needsFaroeseNumberFallback())
    return formatFaroeseNumberFallback(value, options);
  if (locale === 'tk') return formatTurkmenNumber(value, options);
  if (locale === 'lb' && needsLuxembourgishNumberFallback())
    return formatLuxembourgishNumberFallback(value, options);
  if (locale === 'eu' && needsBasqueNumberFallback())
    return formatBasqueNumberFallback(value, options);
  if (locale === 'uz' && needsUzbekNumberFallback())
    return formatUzbekNumberFallback(value, options);
  if (locale === 'hy' && needsArmenianNumberFallback())
    return formatArmenianNumberFallback(value, options);
  if (locale === 'az' && needsAzerbaijaniNumberFallback())
    return formatAzerbaijaniNumberFallback(value, options);
  if (locale === 'ka' && needsGeorgianNumberFallback())
    return formatGeorgianNumberFallback(value, options);
  if (locale === 'is' && needsIcelandicNumberFallback())
    return formatIcelandicNumberFallback(value, options);
  if (locale === 'be' && needsBelarusianNumberFallback())
    return formatBelarusianNumberFallback(value, options);
  if (locale === 'kk' && needsKazakhNumberFallback())
    return formatKazakhNumberFallback(value, options);
  if (locale === 'sq' && needsAlbanianNumberFallback())
    return formatAlbanianNumberFallback(value, options);
  return new Intl.NumberFormat(formatLocaleTag(locale), {
    numberingSystem: displayNumberingSystem(locale),
    ...options,
  }).format(value);
}
export function formatDate(
  locale: AppLocale,
  epochMs: number,
  options?: Intl.DateTimeFormatOptions,
): string {
  if (locale === 'cy' && needsWelshDateFallback())
    return formatWelshDateFallback(new Date(epochMs), options);
  if (locale === 'lo') return formatLaoDate(epochMs, options);
  if (locale === 'mk') return formatMacedonianDate(epochMs, options);
  if (locale === 'dv') return formatDivehiDate(epochMs, options);
  if (locale === 'gl' && needsGalicianDateFallback())
    return formatGalicianDateFallback(new Date(epochMs), options);
  if (locale === 'tg') return formatTajikDate(epochMs, options);
  if (locale === 'ps') return formatPashtoDate(epochMs, options);
  if (locale === 'fa-AF') return formatDariDate(epochMs, options);
  if (locale === 'fo' && needsFaroeseDateFallback())
    return formatFaroeseDateFallback(new Date(epochMs), options);
  if (locale === 'tk') return formatTurkmenDate(epochMs, options);
  if (locale === 'lb' && needsLuxembourgishDateFallback())
    return formatLuxembourgishDateFallback(new Date(epochMs), options);
  if (locale === 'eu' && needsBasqueDateFallback())
    return formatBasqueDateFallback(new Date(epochMs), options);
  if (locale === 'uz' && needsUzbekDateFallback())
    return formatUzbekDateFallback(new Date(epochMs), options);
  if (locale === 'hy' && needsArmenianDateFallback())
    return formatArmenianDateFallback(new Date(epochMs), options);
  if (locale === 'az' && needsAzerbaijaniDateFallback())
    return formatAzerbaijaniDateFallback(new Date(epochMs), options);
  if (locale === 'ka' && needsGeorgianDateFallback())
    return formatGeorgianDateFallback(new Date(epochMs), options);
  if (locale === 'is' && needsIcelandicDateFallback())
    return formatIcelandicDateFallback(new Date(epochMs), options);
  if (locale === 'be' && needsBelarusianDateFallback())
    return formatBelarusianDateFallback(new Date(epochMs), options);
  if (locale === 'kk' && needsKazakhDateFallback())
    return formatKazakhDateFallback(new Date(epochMs), options);
  if (locale === 'sq' && needsAlbanianDateFallback())
    return formatAlbanianDateFallback(new Date(epochMs), options);
  if (locale === 'ga' && needsIrishDateFallback())
    return formatIrishDateFallback(new Date(epochMs), options);
  return new Intl.DateTimeFormat(formatLocaleTag(locale), {
    numberingSystem: displayNumberingSystem(locale),
    ...(locale === 'th' ||
    locale === 'he' ||
    locale === 'fa' ||
    locale === 'ne' ||
    locale === 'am' ||
    locale === 'km' ||
    locale === 'my'
      ? { calendar: 'gregory' }
      : {}),
    ...options,
  }).format(new Date(epochMs));
}
export function formatWorkoutTime(
  locale: AppLocale,
  epochMs: number,
  time: WorkoutTimeContext | undefined,
  options: Intl.DateTimeFormatOptions,
): string {
  return time
    ? formatDate(locale, workoutWallTime(epochMs, time), {
        ...options,
        timeZone: 'UTC',
      })
    : formatDate(locale, epochMs, options);
}
export function formatWorkoutCompletion(
  locale: AppLocale,
  session: WorkoutSession,
  options: Intl.DateTimeFormatOptions,
): string {
  return formatWorkoutTime(
    locale,
    workoutCompletionAt(session),
    workoutCompletionContext(session),
    options,
  );
}
export function normalizeDecimalInput(raw: string): string | null {
  const value = normalizeInputDigits(raw).trim();
  return /^\d+(?:[.,]\d+)?$/.test(value) ? value.replace(',', '.') : null;
}

// Normalize editable digits without parsing or rounding an unfinished draft.
export function normalizeInputDigits(raw: string): string {
  return raw
    .replace(/[\u0be6-\u0bef]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0be6),
    )
    .replace(/[\u0c66-\u0c6f]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0c66),
    )
    .replace(/[\u0e50-\u0e59]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0e50),
    )
    .replace(/[\u09e6-\u09ef]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x09e6),
    )
    .replace(/[\u0966-\u096f]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0966),
    )
    .replace(/[\uff10-\uff19]/g, (digit) =>
      String(digit.charCodeAt(0) - 0xff10),
    )
    .replace(/[\u17e0-\u17e9]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x17e0),
    )
    .replace(/[\u1040-\u1049]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x1040),
    )
    .replace(/[\u0ed0-\u0ed9]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0ed0),
    )
    .replace(/\uff0e/g, '.')
    .replace(/\uff0c/g, ',')
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) =>
      String(
        digit.charCodeAt(0) - (digit.charCodeAt(0) >= 0x06f0 ? 0x06f0 : 0x0660),
      ),
    )
    .replace(/\u066b/g, '.');
}
