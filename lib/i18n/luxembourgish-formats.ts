// Some Chromium/native ICU builds omit Luxembourgish locale data.
// Gregorian names and punctuation follow Unicode CLDR's lb locale.
const locale = 'lb-LU';
export const needsLuxembourgishNumberFallback = () =>
  Intl.NumberFormat.supportedLocalesOf(locale).length === 0;
export const needsLuxembourgishDateFallback = () =>
  Intl.DateTimeFormat.supportedLocalesOf(locale).length === 0;

export function formatLuxembourgishNumberFallback(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  return new Intl.NumberFormat('en-US', { numberingSystem: 'latn', ...options })
    .formatToParts(value)
    .map(({ type, value: part }) =>
      type === 'group' ? '.' : type === 'decimal' ? ',' : part,
    )
    .join('');
}

const months = {
  long: [
    'Januar',
    'Februar',
    'Mäerz',
    'Abrëll',
    'Mee',
    'Juni',
    'Juli',
    'August',
    'September',
    'Oktober',
    'November',
    'Dezember',
  ],
  short: [
    'Jan',
    'Feb',
    'Mäe',
    'Abr',
    'Mee',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Okt',
    'Nov',
    'Dez',
  ],
  narrow: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
};
const weekdays = {
  long: [
    'Sonndeg',
    'Méindeg',
    'Dënschdeg',
    'Mëttwoch',
    'Donneschdeg',
    'Freideg',
    'Samschdeg',
  ],
  short: ['Son', 'Méi', 'Dën', 'Mët', 'Don', 'Fre', 'Sam'],
  narrow: ['S', 'M', 'D', 'M', 'D', 'F', 'S'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatLuxembourgishDateFallback(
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
  const { year: y, day: d } = extracted;
  const dateFields = wordMonth
    ? [d && `${d}.`, displayMonth, y].filter(Boolean).join(' ')
    : [d, displayMonth, y].filter(Boolean).join('.') +
      (!y && d && displayMonth ? '.' : '');
  const dateText = [displayWeekday, dateFields].filter(Boolean).join(', ');
  const clock = [extracted.hour, extracted.minute, extracted.second]
    .filter(Boolean)
    .join(':');
  const timeText = [clock, extracted.dayPeriod, extracted.timeZoneName]
    .filter(Boolean)
    .join(' ');
  return [dateText, timeText].filter(Boolean).join(' ');
}
