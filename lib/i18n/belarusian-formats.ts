// Some ICU builds claim be-BY support but return root data (62.5 and M12).
// Probe the actual data, not just Intl's supported locale list.
const locale = 'be-BY';
let numberFallback: boolean | undefined;
let dateFallback: boolean | undefined;
export const needsBelarusianNumberFallback = () =>
  (numberFallback ??= new Intl.NumberFormat(locale).format(1.5) !== '1,5');
export const needsBelarusianDateFallback = () =>
  (dateFallback ??=
    new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2026, 11, 16, 12)),
    ) !== 'снежань');

export function formatBelarusianNumberFallback(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  // Intl handles rounding before we check for a four-digit integer.
  const parts = new Intl.NumberFormat('en-US', options).formatToParts(value);
  const grouping = options?.useGrouping;
  const minTwo =
    grouping == null ||
    String(grouping) === 'auto' ||
    String(grouping) === 'min2';
  const intDigits = parts
    .filter((p) => p.type === 'integer')
    .map((p) => p.value)
    .join('').length;
  return parts
    .map(({ type, value: part }) =>
      type === 'group'
        ? minTwo && intDigits < 5
          ? ''
          : '\u00a0'
        : type === 'decimal'
          ? ','
          : part,
    )
    .join('');
}

const standalone = {
  long: [
    'студзень',
    'люты',
    'сакавік',
    'красавік',
    'май',
    'чэрвень',
    'ліпень',
    'жнівень',
    'верасень',
    'кастрычнік',
    'лістапад',
    'снежань',
  ],
  short: [
    'сту',
    'лют',
    'сак',
    'кра',
    'май',
    'чэр',
    'ліп',
    'жні',
    'вер',
    'кас',
    'ліс',
    'сне',
  ],
  narrow: ['с', 'л', 'с', 'к', 'м', 'ч', 'л', 'ж', 'в', 'к', 'л', 'с'],
};
const inDate = {
  long: [
    'студзеня',
    'лютага',
    'сакавіка',
    'красавіка',
    'мая',
    'чэрвеня',
    'ліпеня',
    'жніўня',
    'верасня',
    'кастрычніка',
    'лістапада',
    'снежня',
  ],
  short: [
    'сту',
    'лют',
    'сак',
    'кра',
    'мая',
    'чэр',
    'ліп',
    'жні',
    'вер',
    'кас',
    'ліс',
    'сне',
  ],
  narrow: standalone.narrow,
};
const weekdays = {
  long: [
    'нядзеля',
    'панядзелак',
    'аўторак',
    'серада',
    'чацвер',
    'пятніца',
    'субота',
  ],
  short: ['нд', 'пн', 'аў', 'ср', 'чц', 'пт', 'сб'],
  narrow: ['н', 'п', 'а', 'с', 'ч', 'п', 'с'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function formatBelarusianDateFallback(
  date: Date,
  options: Intl.DateTimeFormatOptions = {},
) {
  const { dateStyle, timeStyle, ...parts } = options;
  const defaultDate =
    !dateStyle &&
    !timeStyle &&
    ![
      parts.year,
      parts.month,
      parts.day,
      parts.weekday,
      parts.hour,
      parts.minute,
      parts.second,
      parts.timeZoneName,
      parts.era,
    ].some(Boolean);
  const year =
    parts.year ??
    (dateStyle === 'short'
      ? '2-digit'
      : dateStyle || defaultDate
        ? 'numeric'
        : undefined);
  const month =
    parts.month ??
    (dateStyle === 'long' || dateStyle === 'full'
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
    numberingSystem: 'latn',
    timeZone: parts.timeZone,
    hourCycle: parts.hourCycle ?? 'h23',
    hour12: parts.hour12,
    weekday: weekday ? 'short' : undefined,
    year,
    month: month ? 'numeric' : undefined,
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
  const numericDate = Boolean(
    extracted.day && extracted.month && extracted.year,
  );
  const labelMonth = wordMonth
    ? (day ? inDate : standalone)[month][Number(extracted.month) - 1]
    : month === '2-digit' || numericDate
      ? extracted.month?.padStart(2, '0')
      : extracted.month;
  const labelDay =
    numericDate && !wordMonth ? extracted.day?.padStart(2, '0') : extracted.day;
  const dateFields = [
    labelDay,
    labelMonth,
    wordMonth && extracted.day && extracted.year
      ? extracted.year + ' г.'
      : extracted.year,
  ]
    .filter(Boolean)
    .join(wordMonth ? ' ' : '.');
  const labelWeekday =
    weekday && weekdays[weekday][weekdayTokens.indexOf(extracted.weekday)];
  const dateText = (
    weekday && extracted.day && !extracted.month && !extracted.year
      ? [dateFields, labelWeekday]
      : [labelWeekday, dateFields]
  )
    .filter(Boolean)
    .join(', ');
  const clock = [extracted.hour, extracted.minute, extracted.second]
    .filter(Boolean)
    .join(':');
  const time = [clock, extracted.dayPeriod, extracted.timeZoneName]
    .filter(Boolean)
    .join(' ');
  return [dateText, time]
    .filter(Boolean)
    .join(dateStyle && timeStyle ? ' у ' : ', ');
}
