// Reduced ICU builds can resolve tk-TM to English even when Intl exists.
const locale = 'tk-TM';
const numbers = new WeakMap<typeof Intl.NumberFormat, boolean>();
const dates = new WeakMap<typeof Intl.DateTimeFormat, boolean>();

export function formatTurkmenNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  const intl = Intl.NumberFormat;
  let supported = numbers.get(intl);
  if (supported === undefined) {
    supported = new intl(locale).format(12345.6) === '12\u00a0345,6';
    numbers.set(intl, supported);
  }
  if (supported) return new intl(locale, options).format(value);
  const parts = new intl('en-US', options).formatToParts(value);
  return parts
    .map(({ type, value: part }) => {
      if (type === 'group') return '\u00a0';
      if (type === 'decimal') return ',';
      return part;
    })
    .join('');
}

const monthKeys = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const months = {
  long: 'Ýanwar Fewral Mart Aprel Maý Iýun Iýul Awgust Sentýabr Oktýabr Noýabr Dekabr'.split(
    ' ',
  ),
  short: 'Ýan Few Mar Apr Maý Iýun Iýul Awg Sen Okt Noý Dek'.split(' '),
};
const weekdayKeys = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');
const weekdays = {
  long: 'Ýekşenbe Duşenbe Sişenbe Çarşenbe Penşenbe Anna Şenbe'.split(' '),
  short: 'Ýek Duş Siş Çar Pen Ann Şen'.split(' '),
};
const gregory = { calendar: 'gregory', numberingSystem: 'latn' } as const;

export function formatTurkmenDate(
  epochMs: number,
  options: Intl.DateTimeFormatOptions = {},
) {
  const intl = Intl.DateTimeFormat;
  let supported = dates.get(intl);
  if (supported === undefined) {
    supported =
      new intl(locale, { ...gregory, month: 'long', timeZone: 'UTC' }).format(
        Date.UTC(2026, 11, 21, 12),
      ) === 'Dekabr';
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
  const day =
    fields.day ??
    (dateStyle === 'short' ? '2-digit' : hasDateStyle ? 'numeric' : undefined);
  const parts = new intl('en-GB', {
    ...gregory,
    ...fields,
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
  const monthIndex = monthKeys.indexOf(p.month ?? '');
  const displayMonth =
    monthIndex < 0
      ? month === 'numeric' && p.month
        ? String(Number(p.month))
        : p.month
      : month === 'narrow'
        ? months.long[monthIndex][0]
        : months[month === 'long' ? 'long' : 'short'][monthIndex];
  const weekdayIndex = weekdayKeys.indexOf(p.weekday ?? '');
  const dayName =
    weekdayIndex < 0
      ? p.weekday
      : weekday === 'narrow'
        ? weekdays.long[weekdayIndex][0]
        : weekdays[weekday === 'long' ? 'long' : 'short'][weekdayIndex];
  const displayDay = day === 'numeric' && p.day ? String(Number(p.day)) : p.day;
  const date = [displayDay, displayMonth, p.year]
    .filter(Boolean)
    .map((text) => (displayDay ? text.toLowerCase() : text))
    .join(monthIndex >= 0 ? ' ' : '.');
  const dateText = [date, p.era, date ? dayName?.toLowerCase() : dayName]
    .filter(Boolean)
    .join(' ');
  const clock =
    [p.hour, p.minute, p.second].filter(Boolean).join(':') +
    (p.fractionalSecond ? ',' + p.fractionalSecond : '');
  const period =
    p.dayPeriod === 'am' || p.dayPeriod === 'AM'
      ? 'go.öň'
      : p.dayPeriod === 'pm' || p.dayPeriod === 'PM'
        ? 'go.soň'
        : p.dayPeriod;
  const zone =
    p.timeZoneName === 'Coordinated Universal Time' || p.timeZoneName === 'GMT'
      ? 'UTC'
      : p.timeZoneName;
  const time = [clock, period, zone].filter(Boolean).join(' ');
  return [dateText, time]
    .filter(Boolean)
    .join(dateStyle === 'long' || dateStyle === 'full' ? ' sagat ' : ', ');
}
