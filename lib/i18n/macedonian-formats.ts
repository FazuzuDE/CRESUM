// Reduced ICU builds can resolve mk-MK to English even when Intl exists.
const locale = 'mk-MK';
const numbers = new WeakMap<typeof Intl.NumberFormat, boolean>();
const dates = new WeakMap<typeof Intl.DateTimeFormat, boolean>();

export function formatMacedonianNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  const intl = Intl.NumberFormat;
  let supported = numbers.get(intl);
  if (supported === undefined) {
    supported = new intl(locale).format(12345.6) === '12.345,6';
    numbers.set(intl, supported);
  }
  if (supported) return new intl(locale, options).format(value);
  const parts = new intl('en-US', options).formatToParts(value);
  return parts
    .map(({ type, value: part }) => {
      if (type === 'group') return '.';
      if (type === 'decimal') return ',';
      if (type === 'percentSign') return '\u00a0%';
      return part;
    })
    .join('');
}

const monthKeys = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const months = {
  long: 'јануари февруари март април мај јуни јули август септември октомври ноември декември'.split(
    ' ',
  ),
  short: 'јан. фев. мар. апр. мај јун. јул. авг. сеп. окт. ное. дек.'.split(
    ' ',
  ),
};
const weekdayKeys = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');
const weekdays = {
  long: 'недела понеделник вторник среда четврток петок сабота'.split(' '),
  short: 'нед. пон. вто. сре. чет. пет. саб.'.split(' '),
};
const gregory = { calendar: 'gregory', numberingSystem: 'latn' } as const;

export function formatMacedonianDate(
  epochMs: number,
  options: Intl.DateTimeFormatOptions = {},
) {
  const intl = Intl.DateTimeFormat;
  let supported = dates.get(intl);
  if (supported === undefined) {
    supported =
      new intl(locale, { ...gregory, month: 'long', timeZone: 'UTC' }).format(
        Date.UTC(2026, 11, 21, 12),
      ) === 'декември';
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
        : hasDateStyle
          ? 'numeric'
          : undefined);
  const weekday = fields.weekday ?? (dateStyle === 'full' ? 'long' : undefined);
  const year = fields.year ?? (hasDateStyle ? 'numeric' : undefined);
  const day = fields.day ?? (hasDateStyle ? 'numeric' : undefined);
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
    .join(monthIndex >= 0 ? ' ' : '.');
  const era = p.era === 'BC' ? 'пр.н.е.' : p.era === 'AD' ? 'н.е.' : p.era;
  const dateText = [
    dayName,
    [date, p.year ? 'г.' : '', era].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join(', ');
  const clock =
    [p.hour, p.minute, p.second].filter(Boolean).join(':') +
    (p.fractionalSecond ? ',' + p.fractionalSecond : '');
  const period =
    p.dayPeriod?.toLowerCase() === 'am'
      ? 'претпл.'
      : p.dayPeriod?.toLowerCase() === 'pm'
        ? 'попл.'
        : undefined;
  const zone =
    p.timeZoneName === 'Coordinated Universal Time'
      ? 'Координирано универзално време'
      : p.timeZoneName;
  const time = [clock, period, zone].filter(Boolean).join(' ');
  return [dateText, time]
    .filter(Boolean)
    .join(dateStyle && dateStyle !== 'short' ? ', во ' : ', ');
}
