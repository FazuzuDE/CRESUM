// Chromium and some native runtimes omit Basque date and number data.
const locale = 'eu-ES';

export function needsBasqueNumberFallback() {
  return Intl.NumberFormat.supportedLocalesOf(locale).length === 0;
}

export function needsBasqueDateFallback() {
  return Intl.DateTimeFormat.supportedLocalesOf(locale).length === 0;
}

export function formatBasqueNumberFallback(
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
    'urtarrila',
    'otsaila',
    'martxoa',
    'apirila',
    'maiatza',
    'ekaina',
    'uztaila',
    'abuztua',
    'iraila',
    'urria',
    'azaroa',
    'abendua',
  ],
  short: [
    'urt.',
    'ots.',
    'mar.',
    'api.',
    'mai.',
    'eka.',
    'uzt.',
    'abu.',
    'ira.',
    'urr.',
    'aza.',
    'abe.',
  ],
  narrow: ['U', 'O', 'M', 'A', 'M', 'E', 'U', 'A', 'I', 'U', 'A', 'A'],
};
const weekdays = {
  long: [
    'igandea',
    'astelehena',
    'asteartea',
    'asteazkena',
    'osteguna',
    'ostirala',
    'larunbata',
  ],
  short: ['ig.', 'al.', 'ar.', 'az.', 'og.', 'or.', 'lr.'],
  narrow: ['I', 'A', 'A', 'A', 'O', 'O', 'L'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatBasqueDateFallback(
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
        : dateStyle || defaultDate
          ? 'numeric'
          : undefined);
  const day = parts.day ?? (dateStyle || defaultDate ? 'numeric' : undefined);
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
    ? [
        y && `${y}(e)ko`,
        displayMonth && month === 'long' && d
          ? `${displayMonth}ren`
          : displayMonth,
        d && `${d}(a)`,
      ]
        .filter(Boolean)
        .join(' ')
    : [y, displayMonth, d].filter(Boolean).join('/');
  const dateText = [dateFields, displayWeekday].filter(Boolean).join(', ');
  const clock = [extracted.hour, extracted.minute, extracted.second]
    .filter(Boolean)
    .join(':');
  const timeText = [clock, extracted.dayPeriod, extracted.timeZoneName]
    .filter(Boolean)
    .join(' ');
  return dateText && timeText
    ? `${dateText} (${timeText})`
    : dateText || timeText;
}
