// Some ICU builds recognize Uzbek but use placeholder dates and root number
// symbols. Probe output before using the narrowly scoped CLDR 48 fallbacks.
// https://github.com/unicode-org/cldr-json/tree/48.0.0/cldr-json
export const uzbekLocaleTag = 'uz-Latn-UZ';
const testDate = new Date(Date.UTC(2026, 11, 17, 12));
const numberSupport = new WeakMap<typeof Intl.NumberFormat, boolean>();
const dateSupport = new WeakMap<typeof Intl.DateTimeFormat, boolean>();

export function needsUzbekNumberFallback() {
  const intl = Intl.NumberFormat;
  const cached = numberSupport.get(intl);
  if (cached !== undefined) return cached;
  const needed = new intl(uzbekLocaleTag).format(12345.6) !== '12\u00a0345,6';
  numberSupport.set(intl, needed);
  return needed;
}

export function needsUzbekDateFallback() {
  const intl = Intl.DateTimeFormat;
  const cached = dateSupport.get(intl);
  if (cached !== undefined) return cached;
  const month = new intl(uzbekLocaleTag, {
    month: 'long',
    timeZone: 'UTC',
  }).format(testDate);
  const full = new intl(uzbekLocaleTag, {
    dateStyle: 'full',
    timeZone: 'UTC',
  }).format(testDate);
  const needed = month !== 'Dekabr' || !full.includes('payshanba');
  dateSupport.set(intl, needed);
  return needed;
}

// Short and long names of units used in workout/progress views.
const units: Record<string, readonly [short: string, long: string]> = {
  kilometer: ['km', 'kilometr'],
  meter: ['m', 'metr'],
  mile: ['mil', 'mil'],
  foot: ['fut', 'fut'],
  minute: ['daq.', 'daqiqa'],
  second: ['son.', 'soniya'],
  hour: ['soat', 'soat'],
  kilogram: ['kg', 'kilogramm'],
  pound: ['funt', 'funt'],
};

export function formatUzbekNumberFallback(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  const name = options?.style === 'unit' ? options.unit : undefined;
  const unit = name === undefined ? undefined : units[name];
  // Use Intl for fraction rounding, signs, percent scaling, currency and
  // grouping. Only localized typography/known unit names are replaced.
  const text = new Intl.NumberFormat(
    'en-US',
    unit ? { ...options, style: 'decimal' } : options,
  )
    .formatToParts(value)
    .map(({ type, value: part }) =>
      type === 'group'
        ? '\u00a0'
        : type === 'decimal'
          ? ','
          : type === 'nan'
            ? 'son\u00a0emas'
            : part,
    )
    .join('');
  return unit
    ? text +
        ' ' +
        (name === 'second' && options?.unitDisplay === 'narrow'
          ? 's'
          : unit[options?.unitDisplay === 'long' ? 1 : 0])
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
    'avgust',
    'sentabr',
    'oktabr',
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
    'avg',
    'sen',
    'okt',
    'noy',
    'dek',
  ],
  narrow: [...'YFMAMIIASOND'],
};
const weekdays = {
  long: [
    'yakshanba',
    'dushanba',
    'seshanba',
    'chorshanba',
    'payshanba',
    'juma',
    'shanba',
  ],
  short: ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'],
  narrow: [...'YDSCPJS'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad2 = (value: string | undefined) => value?.padStart(2, '0');

export function formatUzbekDateFallback(
  date: Date,
  options: Intl.DateTimeFormatOptions = {},
) {
  const { dateStyle, timeStyle, ...parts } = options;
  const defaultDate = !(
    dateStyle ||
    timeStyle ||
    parts.weekday ||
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
  const hourCycle =
    parts.hour12 === true
      ? 'h12'
      : parts.hour12 === false
        ? 'h23'
        : (parts.hourCycle ?? 'h23');
  const twelveHours = hourCycle === 'h11' || hourCycle === 'h12';
  const wordMonth = month === 'long' || month === 'short' || month === 'narrow';
  // The chosen calendar/time zone is applied before substituting strings; this
  // also honors workout wall-time rendering via an already-shifted UTC value.
  const formatter = new Intl.DateTimeFormat('en-US', {
    calendar: 'gregory',
    numberingSystem: 'latn',
    timeZone: parts.timeZone,
    year,
    month: month ? 'numeric' : undefined,
    day,
    weekday: weekday ? 'short' : undefined,
    hour: hour && (!twelveHours ? '2-digit' : hour),
    hourCycle,
    minute,
    second,
    fractionalSecondDigits: parts.fractionalSecondDigits,
    timeZoneName,
    era: parts.era ? 'short' : undefined,
  });
  const result = Object.fromEntries(
    formatter.formatToParts(date).map(({ type, value }) => [type, value]),
  );
  const weekdayText =
    weekday && weekdays[weekday][weekdayTokens.indexOf(result.weekday)];
  const standaloneMonth = month && !day && !year && !weekday;
  const monthText =
    wordMonth && result.month
      ? months[month][Number(result.month) - 1]
      : pad2(result.month);
  const era =
    result.era === 'BC'
      ? parts.era === 'long'
        ? 'miloddan avvalgi'
        : 'm.a.'
      : result.era
        ? 'milodiy'
        : '';
  let dateText = '';
  if (standaloneMonth) {
    dateText = monthText ? monthText[0].toUpperCase() + monthText.slice(1) : '';
  } else if (wordMonth) {
    dateText = [[result.day, monthText].filter(Boolean).join('-'), result.year]
      .filter(Boolean)
      .join(', ');
  } else if (result.month) {
    dateText = [pad2(result.day), monthText, result.year]
      .filter(Boolean)
      .join(era || !result.day ? '.' : '/');
  } else if (result.day && result.year) {
    dateText = result.year + ' (kun: ' + result.day + ')';
  } else dateText = result.year || result.day || '';
  if (era) dateText = [dateText, era].filter(Boolean).join(' ');
  dateText =
    weekdayText && result.day && !result.month && !result.year
      ? [dateText, weekdayText].filter(Boolean).join(', ')
      : [weekdayText, dateText].filter(Boolean).join(', ');

  const shownHour =
    (timeStyle === 'full' || timeStyle === 'long') && !twelveHours
      ? result.hour?.replace(/^0(?=\d)/, '')
      : result.hour;
  const time = [shownHour, result.minute, result.second]
    .filter(Boolean)
    .join(':');
  const period =
    result.dayPeriod === 'AM' ? 'TO' : result.dayPeriod === 'PM' ? 'TK' : '';
  const zone =
    result.timeZoneName === 'Coordinated Universal Time'
      ? 'Koordinatali universal vaqt'
      : result.timeZoneName;
  const timeText = [
    time + (result.fractionalSecond ? ',' + result.fractionalSecond : ''),
    period,
    zone ? '(' + zone + ')' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return [dateText, timeText].filter(Boolean).join(', ');
}
