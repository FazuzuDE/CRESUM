// Pin Afghan Pashto Gregorian dates and Eastern Arabic digits; reduced ICU may lack ps.
const locale = 'ps-AF';
const numbers = new WeakMap<typeof Intl.NumberFormat, boolean>();
const dates = new WeakMap<typeof Intl.DateTimeFormat, boolean>();
const localDigits = (text: string, system = 'arabext') => {
  if (system !== 'arabext') return text;
  return text.replace(/[0-9]/g, (digit) => {
    return String.fromCharCode(0x06f0 + Number(digit));
  });
};

export function formatPashtoNumber(
  value: number,
  options: Intl.NumberFormatOptions = {},
) {
  const intl = Intl.NumberFormat;
  let supported = numbers.get(intl);
  if (supported === undefined) {
    supported =
      new intl(locale, { numberingSystem: 'arabext' }).format(12345.6) ===
      '۱۲٬۳۴۵٫۶';
    numbers.set(intl, supported);
  }
  const system = options.numberingSystem ?? 'arabext';
  if (supported) {
    const nativeOptions = { numberingSystem: 'arabext', ...options };
    return new intl(locale, nativeOptions).format(value);
  }
  return new intl('en-US', { ...options, numberingSystem: 'latn' })
    .formatToParts(value)
    .map(({ type, value: part }) => {
      if (type === 'group') return system === 'arabext' ? '٬' : '.';
      if (type === 'decimal') return system === 'arabext' ? '٫' : ',';
      if (type === 'percentSign') return system === 'arabext' ? '٪' : '%';
      if (type === 'minusSign') return system === 'arabext' ? '‎-‎' : '‎−';
      if (['integer', 'fraction', 'exponentInteger'].includes(type))
        return localDigits(part, system);
      return part;
    })
    .join('');
}
const monthKeys = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const months = {
  long: 'جنوري فېبروري مارچ اپریل مۍ جون جولای اګست سپتمبر اکتوبر نومبر دسمبر'.split(
    ' ',
  ),
  short:
    'جنوري فبروري مارچ اپریل مۍ جون جولای اګست سپتمبر اکتوبر نومبر دسمبر'.split(
      ' ',
    ),
  narrow: 'ج ف 3 4 5 6 7 8 9 10 11 12'.split(' '),
};
const weekdayKeys = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');
const weekdays = {
  long: 'يونۍ دونۍ درېنۍ څلرنۍ پينځنۍ جمعه اونۍ'.split(' '),
  short: 'يونۍ دونۍ درېنۍ څلرنۍ پينځنۍ جمعه اونۍ'.split(' '),
  narrow: 'يون دون درې څل پين جمع اون'.split(' '),
};
const gregory = { calendar: 'gregory', numberingSystem: 'arabext' } as const;

export function formatPashtoDate(
  epochMs: number,
  options: Intl.DateTimeFormatOptions = {},
) {
  const intl = Intl.DateTimeFormat;
  let supported = dates.get(intl);
  if (supported === undefined) {
    supported =
      new intl(locale, { ...gregory, month: 'long', timeZone: 'UTC' }).format(
        Date.UTC(2026, 11, 21, 12),
      ) === 'دسمبر';
    dates.set(intl, supported);
  }
  if (supported)
    return new intl(locale, { ...gregory, ...options }).format(epochMs);

  const { dateStyle, timeStyle, ...fields } = options;
  const defaultDate =
    !dateStyle &&
    !timeStyle &&
    !fields.year &&
    !fields.month &&
    !fields.day &&
    !fields.weekday &&
    !fields.hour &&
    !fields.minute &&
    !fields.second &&
    !fields.era &&
    !fields.timeZoneName &&
    !fields.dayPeriod &&
    !fields.fractionalSecondDigits;
  const hasDateStyle = dateStyle || defaultDate;
  const month =
    fields.month ??
    (dateStyle === 'full' || dateStyle === 'long'
      ? 'long'
      : dateStyle === 'medium'
        ? 'short'
        : dateStyle === 'short'
          ? '2-digit'
          : hasDateStyle
            ? 'numeric'
            : undefined);
  const weekday = fields.weekday ?? (dateStyle === 'full' ? 'long' : undefined);
  const year = fields.year ?? (hasDateStyle ? 'numeric' : undefined);
  const day = fields.day ?? (hasDateStyle ? '2-digit' : undefined);
  const parts = new intl('en-GB', {
    calendar: 'gregory',
    ...fields,
    numberingSystem: 'latn',
    year,
    day,
    month:
      month === 'long' || month === 'short' || month === 'narrow'
        ? 'short'
        : month,
    weekday: weekday ? 'short' : undefined,
    hour: fields.hour ?? (timeStyle ? '2-digit' : undefined),
    minute: fields.minute ?? (timeStyle ? '2-digit' : undefined),
    second:
      fields.second ??
      (timeStyle && timeStyle !== 'short' ? '2-digit' : undefined),
    timeZoneName:
      fields.timeZoneName ??
      (timeStyle === 'full'
        ? 'long'
        : timeStyle === 'long'
          ? 'short'
          : undefined),
  }).formatToParts(epochMs);
  const p = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const rawMonth = p.month ?? '';
  const monthKey = rawMonth === 'Sept' ? 'Sep' : rawMonth;
  const monthIndex = monthKeys.indexOf(monthKey);
  const displayMonth =
    monthIndex < 0
      ? month === 'numeric' && p.month
        ? String(Number(p.month))
        : p.month
      : month === 'narrow'
        ? months.narrow[monthIndex]
        : months[month === 'long' ? 'long' : 'short'][monthIndex];
  const weekdayIndex = weekdayKeys.indexOf(p.weekday ?? '');
  const dayName =
    weekdayIndex < 0
      ? p.weekday
      : weekday === 'narrow'
        ? weekdays.narrow[weekdayIndex]
        : weekdays[weekday === 'long' ? 'long' : 'short'][weekdayIndex];
  const displayDay = day === 'numeric' && p.day ? String(Number(p.day)) : p.day;
  const date = [p.year, displayMonth, displayDay]
    .filter(Boolean)
    .join(monthIndex >= 0 ? ' ' : dateStyle === 'short' ? '/' : '-');
  const dateWithEra = [date, p.era].filter(Boolean).join(' ');
  let dateText = [dayName, dateWithEra].filter(Boolean).join(', ');
  if (dateStyle === 'full') {
    dateText = [
      dayName,
      p.year && 'د ' + p.year,
      displayMonth && 'د ' + displayMonth,
      displayDay,
    ]
      .filter(Boolean)
      .join(' ');
  }
  const shortHour = options.hour12 && p.hour && fields.hour !== '2-digit';
  const hour = shortHour ? String(Number(p.hour)) : p.hour;
  const fraction = p.fractionalSecond ? ',' + p.fractionalSecond : '';
  const clock = [hour, p.minute, p.second].filter(Boolean).join(':') + fraction;
  const period =
    p.dayPeriod?.toLowerCase() === 'am'
      ? 'غ.م.'
      : p.dayPeriod?.toLowerCase() === 'pm'
        ? 'غ.و.'
        : p.dayPeriod;
  const zone =
    p.timeZoneName === 'Coordinated Universal Time'
      ? 'همغږى نړیوال وخت'
      : p.timeZoneName;
  const zoneLabel = zone && '(' + zone + ')';
  const time = [clock, period, zoneLabel].filter(Boolean).join(' ');
  const longDate = dateStyle === 'long' || dateStyle === 'full';
  const separator = longDate ? ' په ' : ' ';
  const result = [dateText, time].filter(Boolean).join(separator);
  return localDigits(result, options.numberingSystem);
}
