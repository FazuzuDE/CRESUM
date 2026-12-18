// Some reduced ICU builds return root or English Azerbaijani date/number data.
// Gregorian names and Latin number symbols follow Azerbaijani CLDR 48:
// https://github.com/unicode-org/cldr-json/tree/48.0.0/cldr-json
export const azerbaijaniLocaleTag = 'az-Latn-AZ';
const dateProbe = Date.UTC(2026, 11, 17, 12);
const dateFallback = new WeakMap<typeof Intl.DateTimeFormat, boolean>();
const numberFallback = new WeakMap<typeof Intl.NumberFormat, boolean>();

export function needsAzerbaijaniDateFallback() {
  const intl = Intl.DateTimeFormat;
  const cached = dateFallback.get(intl);
  if (cached !== undefined) return cached;
  const month = new intl(azerbaijaniLocaleTag, {
    month: 'long',
    timeZone: 'UTC',
  }).format(dateProbe);
  const weekday = new intl(azerbaijaniLocaleTag, {
    weekday: 'long',
    timeZone: 'UTC',
  }).format(dateProbe);
  const needed = month !== 'dekabr' || weekday !== 'cümə axşamı';
  dateFallback.set(intl, needed);
  return needed;
}

export function needsAzerbaijaniNumberFallback() {
  const intl = Intl.NumberFormat;
  const cached = numberFallback.get(intl);
  if (cached !== undefined) return cached;
  const needed = new intl(azerbaijaniLocaleTag).format(12345.6) !== '12.345,6';
  numberFallback.set(intl, needed);
  return needed;
}

const units: Record<string, readonly [short: string, long: string]> = {
  kilometer: ['km', 'kilometr'],
  meter: ['m', 'metr'],
  mile: ['mil', 'mil'],
  foot: ['ft', 'fut'],
  minute: ['dəq', 'dəqiqə'],
  second: ['san', 'saniyə'],
  hour: ['saat', 'saat'],
  kilogram: ['kq', 'kiloqram'],
  pound: ['lb', 'funt'],
};

export function formatAzerbaijaniNumberFallback(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  const name = options?.style === 'unit' ? options.unit : undefined;
  const unit = name === undefined ? undefined : units[name];
  const base = unit ? { ...options, style: 'decimal' as const } : options;
  const pieces = new Intl.NumberFormat('en-US', base).formatToParts(value);
  const text = pieces
    .map(({ type, value: part }) =>
      type === 'group' ? '.' : type === 'decimal' ? ',' : part,
    )
    .join('');
  return unit
    ? text + ' ' + unit[options?.unitDisplay === 'long' ? 1 : 0]
    : text;
}

const months = {
  long: [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avqust',
    'sentyabr',
    'oktyabr',
    'noyabr',
    'dekabr',
  ],
  short: [
    'yan',
    'fev',
    'mar',
    'apr',
    'may',
    'iyn',
    'iyl',
    'avq',
    'sen',
    'okt',
    'noy',
    'dek',
  ],
  narrow: Array.from({ length: 12 }, (_, i) => String(i + 1)),
};
const weekdays = {
  long: [
    'bazar',
    'bazar ertəsi',
    'çərşənbə axşamı',
    'çərşənbə',
    'cümə axşamı',
    'cümə',
    'şənbə',
  ],
  short: ['B.', 'B.E.', 'Ç.A.', 'Ç.', 'C.A.', 'C.', 'Ş.'],
  narrow: ['7', '1', '2', '3', '4', '5', '6'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = (part = '') => (part ? part.padStart(2, '0') : '');

export function formatAzerbaijaniDateFallback(
  date: Date,
  options: Intl.DateTimeFormatOptions = {},
) {
  const { dateStyle, timeStyle, ...parts } = options;
  const defaultDate = !(
    dateStyle ||
    timeStyle ||
    parts.weekday ||
    parts.era ||
    parts.year ||
    parts.month ||
    parts.day ||
    parts.hour ||
    parts.minute ||
    parts.second ||
    parts.fractionalSecondDigits ||
    parts.timeZoneName
  );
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
  const hourCycle =
    parts.hour12 === true
      ? 'h12'
      : parts.hour12 === false
        ? 'h23'
        : (parts.hourCycle ?? 'h23');
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone: parts.timeZone,
    calendar: 'gregory',
    numberingSystem: 'latn',
    year,
    month: month ? 'numeric' : undefined,
    day,
    weekday: weekday ? 'short' : undefined,
    hour,
    hourCycle,
    minute,
    second,
    fractionalSecondDigits: parts.fractionalSecondDigits,
    timeZoneName:
      parts.timeZoneName ??
      (timeStyle === 'full'
        ? 'long'
        : timeStyle === 'long'
          ? 'short'
          : undefined),
    era: parts.era,
  });
  const val = Object.fromEntries(
    f.formatToParts(date).map(({ type, value }) => [type, value]),
  );
  const monthIndex = Number(val.month) - 1;
  const word = month === 'long' || month === 'short' || month === 'narrow';
  const displayMonth = !month
    ? ''
    : word
      ? months[month][monthIndex]
      : day || year || month === '2-digit'
        ? pad(val.month)
        : val.month;
  const displayWeekday = weekday
    ? weekdays[weekday][weekdayTokens.indexOf(val.weekday)]
    : '';
  const dayValue = day
    ? day === '2-digit' || (month && !word)
      ? pad(val.day)
      : val.day
    : '';
  const era = val.era === 'BC' ? 'e.ə.' : val.era === 'AD' ? 'b.e.' : val.era;
  let dateText = [dayValue, displayMonth, val.year]
    .filter(Boolean)
    .join(word ? ' ' : '.');
  dateText = [dateText, displayWeekday].filter(Boolean).join(', ');
  if (era) dateText = [dateText, era].filter(Boolean).join(' ');
  const clock = [
    hour === '2-digit'
      ? pad(val.hour)
      : val.hour
        ? String(Number(val.hour))
        : '',
    minute ? pad(val.minute) : val.minute,
    second ? pad(val.second) : val.second,
  ]
    .filter(Boolean)
    .join(':');
  const meridiem =
    val.dayPeriod === 'AM'
      ? 'AM'
      : val.dayPeriod === 'PM'
        ? 'PM'
        : val.dayPeriod;
  const zone =
    val.timeZoneName === 'Coordinated Universal Time'
      ? 'Koordinasiya edilmiş ümumdünya vaxtı'
      : val.timeZoneName;
  const time = [
    clock + (val.fractionalSecond ? `,${val.fractionalSecond}` : ''),
    meridiem,
    zone,
  ]
    .filter(Boolean)
    .join(' ');
  const join =
    dateStyle === 'long' && timeStyle
      ? ' at '
      : dateStyle === 'full' && timeStyle
        ? '/'
        : ', ';
  return [dateText, time].filter(Boolean).join(join);
}
