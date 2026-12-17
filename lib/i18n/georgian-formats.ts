// Some ICU builds advertise Georgian but return placeholder months, English
// weekdays and root number symbols. Probe output before using CLDR 48 data.
// https://github.com/unicode-org/cldr-json/tree/48.0.0/cldr-json
export const georgianLocaleTag = 'ka-GE';
const testDate = new Date(Date.UTC(2026, 11, 17, 12));
const numberSupport = new WeakMap<typeof Intl.NumberFormat, boolean>();
const dateSupport = new WeakMap<typeof Intl.DateTimeFormat, boolean>();

export function needsGeorgianNumberFallback() {
  const intl = Intl.NumberFormat;
  const cached = numberSupport.get(intl);
  if (cached !== undefined) return cached;
  const needed =
    new intl(georgianLocaleTag).format(12345.6) !== '12\u00a0345,6';
  numberSupport.set(intl, needed);
  return needed;
}

export function needsGeorgianDateFallback() {
  const intl = Intl.DateTimeFormat;
  const cached = dateSupport.get(intl);
  if (cached !== undefined) return cached;
  const month = new intl(georgianLocaleTag, {
    month: 'long',
    timeZone: 'UTC',
  }).format(testDate);
  const full = new intl(georgianLocaleTag, {
    dateStyle: 'full',
    timeZone: 'UTC',
  }).format(testDate);
  const needed = month !== 'დეკემბერი' || !full.includes('ხუთშაბათი');
  dateSupport.set(intl, needed);
  return needed;
}

const units: Record<
  string,
  readonly [short: string, long: string, narrow?: string]
> = {
  kilometer: [' კმ', ' კილომეტრი'],
  meter: [' მ', ' მეტრი', 'მ'],
  mile: [' მილი', ' მილი'],
  foot: [' ფტ', ' ფუტი'],
  minute: [' წთ', ' წუთი', 'წთ'],
  second: [' წმ', ' წამი', 'წმ'],
  hour: [' სთ', ' საათი', 'სთ'],
  kilogram: [' კგ', ' კილოგრამი', 'კგ'],
  pound: [' ფნტ', ' ფუნტი'],
};

export function formatGeorgianNumberFallback(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  const name = options?.style === 'unit' ? options.unit : undefined;
  const unit = name === undefined ? undefined : units[name];
  // Retain Intl rounding, sign display, fraction options and percent scaling.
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
            ? 'არ\u00a0არის\u00a0რიცხვი'
            : part,
    )
    .join('');
  return unit
    ? text +
        (options?.unitDisplay === 'long'
          ? unit[1]
          : options?.unitDisplay === 'narrow'
            ? (unit[2] ?? unit[0])
            : unit[0])
    : text;
}

const months = {
  long: [
    'იანვარი',
    'თებერვალი',
    'მარტი',
    'აპრილი',
    'მაისი',
    'ივნისი',
    'ივლისი',
    'აგვისტო',
    'სექტემბერი',
    'ოქტომბერი',
    'ნოემბერი',
    'დეკემბერი',
  ],
  short: [
    'იან',
    'თებ',
    'მარ',
    'აპრ',
    'მაი',
    'ივნ',
    'ივლ',
    'აგვ',
    'სექ',
    'ოქტ',
    'ნოე',
    'დეკ',
  ],
  narrow: [...'ითმამიიასონდ'],
};

const weekdays = {
  long: [
    'კვირა',
    'ორშაბათი',
    'სამშაბათი',
    'ოთხშაბათი',
    'ხუთშაბათი',
    'პარასკევი',
    'შაბათი',
  ],
  short: ['კვი', 'ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ'],
  narrow: [...'კოსოხპშ'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad2 = (value: string | undefined) => value?.padStart(2, '0');

export function formatGeorgianDateFallback(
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
        : dateStyle === 'short'
          ? '2-digit'
          : defaultDate
            ? 'numeric'
            : undefined);
  const day =
    parts.day ??
    (dateStyle === 'full' || dateStyle === 'short'
      ? '2-digit'
      : dateStyle || defaultDate
        ? 'numeric'
        : undefined);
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
  // Intl resolves the civil date within the supplied time zone before local
  // names and patterns are substituted. Do not shift saved workout time twice.
  const formatter = new Intl.DateTimeFormat('en-US', {
    calendar: 'gregory',
    numberingSystem: 'latn',
    timeZone: parts.timeZone,
    year,
    month: month ? 'numeric' : undefined,
    day: day && 'numeric',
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
  const displayDay = day === '2-digit' ? pad2(result.day) : result.day;
  const displayWeekday =
    weekday && weekdays[weekday][weekdayTokens.indexOf(result.weekday)];
  const displayMonth =
    wordMonth && result.month
      ? months[month][Number(result.month) - 1]
      : month === '2-digit'
        ? pad2(result.month)
        : result.month;
  const era =
    result.era === 'BC'
      ? parts.era === 'long'
        ? 'ძველი წელთაღრიცხვით'
        : 'ძვ. წ.'
      : result.era
        ? parts.era === 'long'
          ? 'ახალი წელთაღრიცხვით'
          : 'ახ. წ.'
        : '';
  let dateText = '';
  if (wordMonth) {
    dateText = [displayDay, displayMonth].filter(Boolean).join(' ');
    if (result.year)
      dateText += (month === 'short' ? '. ' : ', ') + result.year;
  } else if (result.month) {
    dateText = [displayDay, displayMonth, result.year]
      .filter(Boolean)
      .join('.');
  } else if (result.day && result.year) {
    dateText = result.year + ' (დღე: ' + result.day + ')';
  } else dateText = result.year || displayDay || '';
  if (era) dateText = [dateText, era].filter(Boolean).join(' ');
  dateText =
    displayWeekday && result.day && !result.month && !result.year
      ? [dateText, displayWeekday].filter(Boolean).join(', ')
      : [displayWeekday, dateText].filter(Boolean).join(', ');
  const clock = [result.hour, result.minute, result.second]
    .filter(Boolean)
    .join(':');
  const zone =
    result.timeZoneName === 'Coordinated Universal Time'
      ? 'მსოფლიო კოორდინირებული დრო'
      : result.timeZoneName;
  const time = [
    clock + (result.fractionalSecond ? ',' + result.fractionalSecond : ''),
    result.dayPeriod,
    zone,
  ]
    .filter(Boolean)
    .join(' ');
  return [dateText, time].filter(Boolean).join(', ');
}
