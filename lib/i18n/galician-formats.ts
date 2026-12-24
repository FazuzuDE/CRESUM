// Galician (gl-ES): CLDR 48 Gregorian terms and Latin-number separators.
// https://github.com/unicode-org/cldr-json/tree/48.0.0/cldr-json
export const galicianLocaleTag = 'gl-ES';

export function needsGalicianNumberFallback() {
  const intl = Intl.NumberFormat;
  return (
    !intl.supportedLocalesOf(galicianLocaleTag).length ||
    new intl(galicianLocaleTag).format(1234.5) !== '1.234,5'
  );
}

export function needsGalicianDateFallback() {
  const intl = Intl.DateTimeFormat;
  return (
    !intl.supportedLocalesOf(galicianLocaleTag).length ||
    new intl(galicianLocaleTag, { month: 'long', timeZone: 'UTC' }).format(
      Date.UTC(2026, 0, 1),
    ) !== 'xaneiro'
  );
}

export function formatGalicianNumberFallback(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  return new Intl.NumberFormat('en-US', { numberingSystem: 'latn', ...options })
    .formatToParts(value)
    .map(({ type, value: part }) =>
      type === 'group'
        ? '.'
        : type === 'decimal'
          ? ','
          : type === 'percentSign'
            ? '\u00a0%'
            : part,
    )
    .join('');
}

const months = {
  long: [
    'xaneiro',
    'febreiro',
    'marzo',
    'abril',
    'maio',
    'xuño',
    'xullo',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'decembro',
  ],
  short: [
    'xan.',
    'feb.',
    'mar.',
    'abr.',
    'maio',
    'xuño',
    'xul.',
    'ago.',
    'set.',
    'out.',
    'nov.',
    'dec.',
  ],
  narrow: [
    'x.',
    'f.',
    'm.',
    'a.',
    'm.',
    'x.',
    'x.',
    'a.',
    's.',
    'o.',
    'n.',
    'd.',
  ],
};
const weekdays = {
  long: ['domingo', 'luns', 'martes', 'mércores', 'xoves', 'venres', 'sábado'],
  short: ['dom.', 'luns', 'mar.', 'mér.', 'xov.', 'ven.', 'sáb.'],
  narrow: ['d.', 'l.', 'm.', 'm.', 'x.', 'v.', 's.'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatGalicianDateFallback(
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
  const year =
    parts.year ??
    (dateStyle === 'short'
      ? '2-digit'
      : dateStyle || defaultDate
        ? 'numeric'
        : undefined);
  const month =
    parts.month ??
    (dateStyle === 'full' || dateStyle === 'long'
      ? 'long'
      : dateStyle === 'medium'
        ? 'short'
        : dateStyle === 'short'
          ? '2-digit'
          : defaultDate
            ? 'numeric'
            : undefined);
  const day =
    parts.day ??
    (dateStyle === 'short'
      ? '2-digit'
      : dateStyle || defaultDate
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
  const extracted = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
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
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  );
  const wordMonth = month === 'long' || month === 'short' || month === 'narrow';
  const displayMonth =
    wordMonth && extracted.month
      ? months[month][Number(extracted.month) - 1]
      : extracted.month;
  const displayWeekday =
    weekday && weekdays[weekday][weekdayTokens.indexOf(extracted.weekday)];
  const { year: y, day: d } = extracted;
  const dayMonth = wordMonth
    ? [d, displayMonth].filter(Boolean).join(' de ')
    : [d, displayMonth].filter(Boolean).join('/');
  const dateFields = [dayMonth, y]
    .filter(Boolean)
    .join(wordMonth ? ' de ' : '/');
  const era =
    extracted.era === 'BC'
      ? 'a.C.'
      : extracted.era === 'AD'
        ? 'd.C.'
        : extracted.era;
  const dateWithEra = [dateFields, era].filter(Boolean).join(' ');
  const dateText = [displayWeekday, dateWithEra].filter(Boolean).join(', ');
  const clock = [extracted.hour, extracted.minute, extracted.second]
    .filter(Boolean)
    .join(':');
  const period =
    extracted.dayPeriod === 'AM'
      ? 'a.m.'
      : extracted.dayPeriod === 'PM'
        ? 'p.m.'
        : extracted.dayPeriod;
  const timeText = [clock, period, extracted.timeZoneName]
    .filter(Boolean)
    .join(' ');
  return [dateText, timeText].filter(Boolean).join(', ');
}
