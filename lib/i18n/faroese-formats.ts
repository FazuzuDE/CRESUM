// Draft fallback for reduced ICU builds. Locale data verified against Unicode
// CLDR Faroese [fo] (https://www.unicode.org/cldr/charts/48/summary/fo.html).
// Not connected to the locale registry until the complete locale is reviewed.
const locale = 'fo-FO';

const numbers = new WeakMap<typeof Intl.NumberFormat, boolean>();
const dates = new WeakMap<typeof Intl.DateTimeFormat, boolean>();
export function needsFaroeseNumberFallback() {
  const intl = Intl.NumberFormat;
  let supported = numbers.get(intl);
  if (supported === undefined) {
    supported = new intl(locale).format(12345.6) === '12.345,6';
    numbers.set(intl, supported);
  }
  return !supported;
}
export function needsFaroeseDateFallback() {
  const intl = Intl.DateTimeFormat;
  let supported = dates.get(intl);
  if (supported === undefined) {
    supported =
      new intl(locale, { month: 'long', timeZone: 'UTC' }).format(
        Date.UTC(2026, 11, 23),
      ) === 'desember';
    dates.set(intl, supported);
  }
  return !supported;
}

export function formatFaroeseNumberFallback(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  return new Intl.NumberFormat('en-US', options)
    .formatToParts(value)
    .map(({ type, value: part }) =>
      type === 'group'
        ? '.'
        : type === 'decimal'
          ? ','
          : type === 'percentSign'
            ? '\u00a0' + part
            : part,
    )
    .join('');
}

const months = {
  long: [
    'januar',
    'februar',
    'mars',
    'apríl',
    'mai',
    'juni',
    'juli',
    'august',
    'september',
    'oktober',
    'november',
    'desember',
  ],
  short: [
    'jan',
    'feb',
    'mar',
    'apr',
    'mai',
    'jun',
    'jul',
    'aug',
    'sep',
    'okt',
    'nov',
    'des',
  ],
  narrow: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
};
const weekdays = {
  long: [
    'sunnudagur',
    'mánadagur',
    'týsdagur',
    'mikudagur',
    'hósdagur',
    'fríggjadagur',
    'leygardagur',
  ],
  short: ['sun', 'mán', 'týs', 'mik', 'hós', 'frí', 'ley'],
  narrow: ['S', 'M', 'T', 'M', 'H', 'F', 'L'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatFaroeseDateFallback(
  date: Date,
  options: Intl.DateTimeFormatOptions = {},
) {
  const { dateStyle, timeStyle, ...parts } = options;
  const defaultDate =
    !dateStyle &&
    !timeStyle &&
    !parts.weekday &&
    !parts.year &&
    !parts.month &&
    !parts.day &&
    !parts.hour &&
    !parts.minute &&
    !parts.second &&
    !parts.timeZoneName &&
    !parts.era;
  const hasDate = Boolean(dateStyle || defaultDate);
  const longDate = dateStyle === 'long' || dateStyle === 'full';
  const year =
    parts.year ??
    (dateStyle === 'short' ? '2-digit' : hasDate ? 'numeric' : undefined);
  const month =
    parts.month ??
    (longDate
      ? 'long'
      : dateStyle === 'short' || dateStyle === 'medium'
        ? '2-digit'
        : defaultDate
          ? 'numeric'
          : undefined);
  const day =
    parts.day ??
    (dateStyle === 'short' || dateStyle === 'medium'
      ? '2-digit'
      : hasDate
        ? 'numeric'
        : undefined);
  const weekday = parts.weekday ?? (dateStyle === 'full' ? 'long' : undefined);
  const hour = parts.hour ?? (timeStyle ? '2-digit' : undefined);
  const minute = parts.minute ?? (timeStyle ? '2-digit' : undefined);
  const second =
    parts.second ??
    (timeStyle && timeStyle !== 'short' ? '2-digit' : undefined);
  const timeZoneName =
    parts.timeZoneName ??
    (timeStyle === 'full'
      ? 'long'
      : timeStyle === 'long'
        ? 'short'
        : undefined);
  const format = new Intl.DateTimeFormat('en-GB', {
    calendar: 'gregory',
    numberingSystem: 'latn',
    timeZone: parts.timeZone,
    hourCycle: parts.hourCycle ?? 'h23',
    hour12: parts.hour12,
    weekday: weekday ? 'short' : undefined,
    year,
    month: !month || month === '2-digit' ? month : 'numeric',
    day,
    hour,
    minute,
    second,
    timeZoneName,
    era: parts.era,
  });
  const p = Object.fromEntries(
    format.formatToParts(date).map(({ type, value }) => [type, value]),
  );
  const wordMonth = month === 'long' || month === 'short' || month === 'narrow';
  const monthValue =
    wordMonth && p.month ? months[month][Number(p.month) - 1] : p.month;
  const weekdayValue =
    weekday && weekdays[weekday][weekdayTokens.indexOf(p.weekday)];
  const dateParts = [
    wordMonth && p.day ? p.day + '.' : p.day,
    month === 'short' && p.day && monthValue ? monthValue + '.' : monthValue,
    p.year,
  ]
    .filter(Boolean)
    .join(wordMonth ? ' ' : '.');
  const dateText = [weekdayValue, [dateParts, p.era].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ');
  const timeText = [
    [p.hour, p.minute, p.second].filter(Boolean).join(':'),
    p.dayPeriod?.toUpperCase(),
    p.timeZoneName,
  ]
    .filter(Boolean)
    .join(' ');
  return [dateText, timeText]
    .filter(Boolean)
    .join(longDate && timeStyle ? ' kl. ' : ', ');
}
