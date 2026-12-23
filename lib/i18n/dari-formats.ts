const locale = 'fa-AF';
const gregory = { calendar: 'gregory', numberingSystem: 'arabext' } as const;
const nativeDates = new WeakMap<typeof Intl.DateTimeFormat, boolean>();
const nativeNumbers = new WeakMap<typeof Intl.NumberFormat, boolean>();
const digits = (value: string, system = 'arabext') => {
  if (system !== 'arabext') return value;
  return value.replace(/[0-9]/g, (digit) => {
    return String.fromCharCode(0x06f0 + Number(digit));
  });
};
const months = {
  long: [
    'جنوری',
    'فبروری',
    'مارچ',
    'اپریل',
    'می',
    'جون',
    'جولای',
    'اگست',
    'سپتمبر',
    'اکتوبر',
    'نومبر',
    'دسمبر',
  ],
  short: [
    'جنو',
    'فبروری',
    'مارچ',
    'اپریل',
    'می',
    'جون',
    'جول',
    'اگست',
    'سپتمبر',
    'اکتوبر',
    'نومبر',
    'دسم',
  ],
  narrow: 'ج ف م ا م ج ج ا س ا ن د'.split(' '),
};
const weekdays = 'یکشنبه دوشنبه سه‌شنبه چهارشنبه پنجشنبه جمعه شنبه'.split(' ');
const narrowWeekdays = 'ی د س چ پ ج ش'.split(' ');

export function formatDariNumber(
  value: number,
  options: Intl.NumberFormatOptions = {},
) {
  const intl = Intl.NumberFormat;
  let native = nativeNumbers.get(intl);
  if (native === undefined) {
    native =
      new intl(locale, { numberingSystem: 'arabext' }).format(12345.6) ===
      '۱۲٬۳۴۵٫۶';
    nativeNumbers.set(intl, native);
  }
  if (native) {
    const nativeOptions = { numberingSystem: 'arabext', ...options };
    return new intl(locale, nativeOptions).format(value);
  }
  const system = options.numberingSystem ?? 'arabext';
  return new intl('en-US', { ...options, numberingSystem: 'latn' })
    .formatToParts(value)
    .map(({ type, value: part }) => {
      if (type === 'minusSign') return '‎−';
      if (type === 'group') return system === 'arabext' ? '٬' : ',';
      if (type === 'decimal') return system === 'arabext' ? '٫' : '.';
      if (type === 'percentSign') return system === 'arabext' ? '٪' : '%';
      if (['integer', 'fraction', 'exponentInteger'].includes(type))
        return digits(part, system);
      return part;
    })
    .join('');
}

export function formatDariDate(
  epochMs: number,
  options: Intl.DateTimeFormatOptions = {},
) {
  const intl = Intl.DateTimeFormat;
  let native = nativeDates.get(intl);
  if (native === undefined) {
    native =
      new intl(locale, { ...gregory, month: 'long', timeZone: 'UTC' }).format(
        Date.UTC(2026, 11, 23),
      ) === 'دسمبر';
    nativeDates.set(intl, native);
  }
  if (native) {
    return new intl(locale, { ...gregory, ...options }).format(epochMs);
  }

  const { dateStyle, timeStyle, ...fields } = options;
  // Preserve Afghan vocabulary, even if ICU only supports Iranian Persian.
  const monthNumber = Number(
    new intl('en-US', {
      calendar: 'gregory',
      numberingSystem: 'latn',
      month: 'numeric',
      timeZone: fields.timeZone,
    }).format(epochMs),
  );
  const month = monthNumber - 1;
  const monthWidth =
    fields.month ??
    (dateStyle === 'medium'
      ? 'short'
      : dateStyle === 'long' || dateStyle === 'full'
        ? 'long'
        : undefined);
  const localMonth =
    monthWidth === 'long' || monthWidth === 'short' || monthWidth === 'narrow'
      ? months[monthWidth][month]
      : undefined;
  const explicitDateFields = !dateStyle && Boolean(fields.month && fields.day);
  if (
    !explicitDateFields &&
    new intl('fa', { ...gregory, month: 'long', timeZone: 'UTC' }).format(
      Date.UTC(2026, 11, 23),
    ) === 'دسامبر'
  ) {
    return new intl('fa', { ...gregory, ...options })
      .formatToParts(epochMs)
      .map(({ type, value }) =>
        type === 'month' && localMonth ? localMonth : value,
      )
      .join('');
  }

  // A fully reduced ICU can lack Persian too. Read canonical parts in English
  // and reproduce the localized Gregorian display without changing stored time.
  const parts = new intl('en-US', {
    ...gregory,
    ...fields,
    dateStyle,
    timeStyle,
    hourCycle: fields.hourCycle ?? 'h23',
    numberingSystem: 'latn',
  }).formatToParts(epochMs);
  const p = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const weekdayNumber = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ].indexOf(
    new intl('en-US', {
      weekday: 'long',
      timeZone: fields.timeZone,
    }).format(epochMs),
  );
  const dayName = p.weekday
    ? (fields.weekday === 'narrow' ? narrowWeekdays : weekdays)[weekdayNumber]
    : undefined;
  const displayedMonth = localMonth ?? p.month;
  const fullYear =
    dateStyle === 'short'
      ? new intl('en-US', {
          calendar: 'gregory',
          year: 'numeric',
          numberingSystem: 'latn',
          timeZone: fields.timeZone,
        }).format(epochMs)
      : p.year;
  const date =
    dateStyle === 'short'
      ? [fullYear, p.month?.padStart(2, '0'), p.day?.padStart(2, '0')].join('/')
      : dateStyle
        ? [dayName, p.day, displayedMonth, p.year].filter(Boolean).join(' ')
        : [
            dayName,
            [displayedMonth, p.day, p.year]
              .filter(Boolean)
              .join(localMonth ? ' ' : '/'),
          ]
            .filter(Boolean)
            .join(', ');
  const clock = [p.hour, p.minute, p.second].filter(Boolean).join(':');
  const period =
    p.dayPeriod?.toLowerCase() === 'am'
      ? 'ق.ظ.'
      : p.dayPeriod?.toLowerCase() === 'pm'
        ? 'ب.ظ.'
        : p.dayPeriod;
  const zone =
    p.timeZoneName === 'Coordinated Universal Time'
      ? 'زمان هماهنگ جهانی'
      : p.timeZoneName;
  const zoneLabel = zone && '(' + zone + ')';
  const time = [clock, period, zoneLabel].filter(Boolean).join(' ');
  const separator =
    dateStyle === 'long' || dateStyle === 'full'
      ? ' ساعت '
      : dateStyle === 'medium'
        ? '، '
        : ', ';
  return digits(
    [date, time].filter(Boolean).join(separator),
    fields.numberingSystem,
  );
}
