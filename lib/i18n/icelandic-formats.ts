// Some ICU builds provide Icelandic plurals but omit its date and number data.
// Use Intl for rounding, timezone conversion, and numeric parts in that case.
const locale = 'is-IS';

export function needsIcelandicNumberFallback() {
  return Intl.NumberFormat.supportedLocalesOf(locale).length === 0;
}

export function needsIcelandicDateFallback() {
  return Intl.DateTimeFormat.supportedLocalesOf(locale).length === 0;
}

export function formatIcelandicNumberFallback(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  const useGermanUnits =
    options?.style === 'unit' &&
    Intl.NumberFormat.supportedLocalesOf('de-DE').length > 0;
  return new Intl.NumberFormat(useGermanUnits ? 'de-DE' : 'en-US', options)
    .formatToParts(value)
    .map(({ type, value: part }) =>
      type === 'group' ? '.' : type === 'decimal' ? ',' : part,
    )
    .join('');
}

const months = {
  long: [
    'janúar',
    'febrúar',
    'mars',
    'apríl',
    'maí',
    'júní',
    'júlí',
    'ágúst',
    'september',
    'október',
    'nóvember',
    'desember',
  ],
  short: [
    'jan.',
    'feb.',
    'mar.',
    'apr.',
    'maí',
    'jún.',
    'júl.',
    'ágú.',
    'sep.',
    'okt.',
    'nóv.',
    'des.',
  ],
  narrow: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'Á', 'S', 'O', 'N', 'D'],
};
const weekdays = {
  long: [
    'sunnudagur',
    'mánudagur',
    'þriðjudagur',
    'miðvikudagur',
    'fimmtudagur',
    'föstudagur',
    'laugardagur',
  ],
  short: ['sun.', 'mán.', 'þri.', 'mið.', 'fim.', 'fös.', 'lau.'],
  narrow: ['S', 'M', 'Þ', 'M', 'F', 'F', 'L'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatIcelandicDateFallback(
  date: Date,
  options: Intl.DateTimeFormatOptions = {},
) {
  const { dateStyle, timeStyle, ...parts } = options;
  const hasFields = Boolean(
    parts.weekday ||
    parts.year ||
    parts.month ||
    parts.day ||
    parts.hour ||
    parts.minute ||
    parts.second ||
    parts.timeZoneName ||
    parts.era,
  );
  const defaultDate = !hasFields && !dateStyle && !timeStyle;
  const year = parts.year ?? (dateStyle || defaultDate ? 'numeric' : undefined);
  const month =
    parts.month ??
    (dateStyle === 'full' || dateStyle === 'long'
      ? 'long'
      : dateStyle === 'medium'
        ? 'short'
        : dateStyle || defaultDate
          ? 'numeric'
          : undefined);
  const day = parts.day ?? (dateStyle || defaultDate ? 'numeric' : undefined);
  const weekday = parts.weekday ?? (dateStyle === 'full' ? 'long' : undefined);
  const hour = parts.hour ?? (timeStyle ? 'numeric' : undefined);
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
  const fmt = new Intl.DateTimeFormat('en-US', {
    calendar: 'gregory',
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
  const extracted = Object.fromEntries(
    fmt.formatToParts(date).map(({ type, value }) => [type, value]),
  );
  const wordMonth = month === 'long' || month === 'short' || month === 'narrow';
  const displayMonth =
    wordMonth && extracted.month
      ? months[month][Number(extracted.month) - 1]
      : extracted.month;
  const displayWeekday =
    weekday && weekdays[weekday][weekdayTokens.indexOf(extracted.weekday)];
  const dateFields = [
    wordMonth && extracted.day ? extracted.day + '.' : extracted.day,
    displayMonth,
    extracted.year,
  ]
    .filter(Boolean)
    .join(wordMonth ? ' ' : '.');
  const dateText = [displayWeekday, dateFields].filter(Boolean).join(', ');
  const clock = [extracted.hour, extracted.minute, extracted.second]
    .filter(Boolean)
    .join(':');
  const period =
    extracted.dayPeriod === 'AM'
      ? 'f.h.'
      : extracted.dayPeriod === 'PM'
        ? 'e.h.'
        : undefined;
  const timeText = [
    [clock, period].filter(Boolean).join(' '),
    extracted.timeZoneName,
  ]
    .filter(Boolean)
    .join(', ');
  return [dateText, timeText]
    .filter(Boolean)
    .join(dateStyle && timeStyle ? ' kl. ' : ', ');
}
