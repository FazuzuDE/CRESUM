// Some limited ICU runtimes advertise Kazakh but return root data. Probe
// rendered values, not supportedLocalesOf, before routing to this fallback.
const locale = 'kk-KZ';
const testDate = new Date(Date.UTC(2026, 11, 16, 12));
let numberFallback: boolean | undefined;
let dateFallback: boolean | undefined;
export const needsKazakhNumberFallback = () =>
  (numberFallback ??=
    new Intl.NumberFormat(locale).format(12345.6) !== '12\u00a0345,6');
export const needsKazakhDateFallback = () =>
  (dateFallback ??=
    new Intl.DateTimeFormat(locale, {
      month: 'long',
      timeZone: 'UTC',
    }).format(testDate) !== 'Желтоқсан' ||
    new Intl.DateTimeFormat(locale, {
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(testDate) !== '16 желтоқсан');

const unitNames: Record<string, readonly [short: string, long: string]> = {
  kilometer: ['км', 'километр'],
  meter: ['м', 'метр'],
  mile: ['миль', 'миль'],
  foot: ['фут', 'фут'],
  minute: ['мин', 'минут'],
  second: ['с', 'секунд'],
  hour: ['сағ', 'сағат'],
  kilogram: ['кг', 'килограмм'],
  pound: ['фунт', 'фунт'],
};

export function formatKazakhNumberFallback(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  const unit =
    options?.style === 'unit' && options.unit ? unitNames[options.unit] : null;
  // Retain Intl rounding, sign display, fraction options and percent scaling.
  // Formatting the number without an English unit also avoids width-dependent
  // English spacing; Kazakh app units use a space even in narrow mode.
  const parts = new Intl.NumberFormat(
    'en-US',
    unit ? { ...options, style: 'decimal' } : options,
  ).formatToParts(value);
  const number = parts
    .map(({ type, value: part }) =>
      type === 'group' ? '\u00a0' : type === 'decimal' ? ',' : part,
    )
    .join('');
  return unit
    ? number + ' ' + unit[options?.unitDisplay === 'long' ? 1 : 0]
    : number;
}

const months = {
  long: [
    'қаңтар',
    'ақпан',
    'наурыз',
    'сәуір',
    'мамыр',
    'маусым',
    'шілде',
    'тамыз',
    'қыркүйек',
    'қазан',
    'қараша',
    'желтоқсан',
  ],
  short: [
    'қаң.',
    'ақп.',
    'нау.',
    'сәу.',
    'мам.',
    'мау.',
    'шіл.',
    'там.',
    'қыр.',
    'қаз.',
    'қар.',
    'жел.',
  ],
  narrow: ['Қ', 'А', 'Н', 'С', 'М', 'М', 'Ш', 'Т', 'Қ', 'Қ', 'Қ', 'Ж'],
};
const weekdays = {
  long: [
    'жексенбі',
    'дүйсенбі',
    'сейсенбі',
    'сәрсенбі',
    'бейсенбі',
    'жұма',
    'сенбі',
  ],
  short: ['жс', 'дс', 'сс', 'ср', 'бс', 'жм', 'сб'],
  narrow: ['Ж', 'Д', 'С', 'С', 'Б', 'Ж', 'С'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad2 = (value: string | undefined) => value?.padStart(2, '0');

export function formatKazakhDateFallback(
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
          ? '2-digit'
          : undefined);
  const day =
    parts.day ??
    (dateStyle === 'short' || dateStyle === 'medium' || defaultDate
      ? '2-digit'
      : dateStyle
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
  const compact = Boolean(month && !wordMonth && (year || day));
  let monthLabel = wordMonth
    ? months[month][Number(extracted.month) - 1]
    : compact || month === '2-digit'
      ? pad2(extracted.month)
      : extracted.month;
  if (monthLabel && month === 'long' && !year && !day)
    monthLabel = monthLabel[0].toUpperCase() + monthLabel.slice(1);
  const dayLabel =
    compact || day === '2-digit' ? pad2(extracted.day) : extracted.day;
  const yearLabel = extracted.year;
  const dateFields = wordMonth
    ? [yearLabel ? yearLabel + ' ж.' : undefined, dayLabel, monthLabel]
        .filter(Boolean)
        .join(' ')
    : [dayLabel, monthLabel, yearLabel].filter(Boolean).join('.');
  const weekdayLabel =
    weekday && weekdays[weekday][weekdayTokens.indexOf(extracted.weekday)];
  const dateText = [dateFields, weekdayLabel]
    .filter(Boolean)
    .join(month && !day && !year ? ' ' : ', ');
  const hourLabel =
    extracted.hour &&
    (hour === '2-digit' || (!minute && !second && !extracted.dayPeriod))
      ? pad2(extracted.hour)
      : extracted.hour && hour === 'numeric'
        ? String(Number(extracted.hour))
        : extracted.hour;
  const clock = [hourLabel, extracted.minute, extracted.second]
    .filter(Boolean)
    .join(':');
  const zone =
    extracted.timeZoneName === 'Coordinated Universal Time'
      ? 'Дүниежүзілік үйлестірілген уақыт'
      : extracted.timeZoneName;
  const time = [clock, extracted.dayPeriod, zone].filter(Boolean).join(' ');
  return [dateText, time].filter(Boolean).join(', ');
}
