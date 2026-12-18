// Some reduced ICU builds return root or English Armenian date/number data.
// Gregorian names and Latin number symbols follow Armenian CLDR 48:
// https://github.com/unicode-org/cldr-json/tree/48.0.0/cldr-json
export const armenianLocaleTag = 'hy-AM';
const dateProbe = Date.UTC(2026, 11, 17, 12);
const dateFallback = new WeakMap<typeof Intl.DateTimeFormat, boolean>();
const numberFallback = new WeakMap<typeof Intl.NumberFormat, boolean>();

export function needsArmenianDateFallback() {
  const intl = Intl.DateTimeFormat;
  const cached = dateFallback.get(intl);
  if (cached !== undefined) return cached;
  const month = new intl(armenianLocaleTag, {
    month: 'long',
    timeZone: 'UTC',
  }).format(dateProbe);
  const weekday = new intl(armenianLocaleTag, {
    weekday: 'long',
    timeZone: 'UTC',
  }).format(dateProbe);
  const needed = month !== 'դեկտեմբեր' || weekday !== 'հինգշաբթի';
  dateFallback.set(intl, needed);
  return needed;
}

export function needsArmenianNumberFallback() {
  const intl = Intl.NumberFormat;
  const cached = numberFallback.get(intl);
  if (cached !== undefined) return cached;
  const needed =
    new intl(armenianLocaleTag).format(12345.6) !== '12\u00a0345,6';
  numberFallback.set(intl, needed);
  return needed;
}

const units: Record<
  string,
  readonly [short: string, long: string, narrow?: string]
> = {
  kilometer: [' կմ', ' կիլոմետր'],
  meter: [' մ', ' մետր'],
  mile: [' մղ', ' մղոն'],
  foot: [' ֆտ', ' ֆուտ', '′'],
  minute: [' ր', ' րոպե', 'ր'],
  second: [' վրկ', ' վայրկյան', ' վ'],
  hour: [' ժ', ' ժամ', 'ժ'],
  kilogram: [' կգ', ' կիլոգրամ'],
  pound: [' ֆունտ', ' ֆունտ', '#'],
};

export function formatArmenianNumberFallback(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  const name = options?.style === 'unit' ? options.unit : undefined;
  const unit = name === undefined ? undefined : units[name];
  const base = unit ? { ...options, style: 'decimal' as const } : options;
  // Armenian default grouping begins at 10,000. Preserve explicit Intl policy.
  const pieces = new Intl.NumberFormat('en-US', {
    useGrouping: 'min2',
    ...base,
  }).formatToParts(value);
  const text = pieces
    .map(({ type, value: part }) =>
      type === 'group'
        ? '\u00a0'
        : type === 'decimal'
          ? ','
          : type === 'nan'
            ? 'ՈչԹ'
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
    'հունվար',
    'փետրվար',
    'մարտ',
    'ապրիլ',
    'մայիս',
    'հունիս',
    'հուլիս',
    'օգոստոս',
    'սեպտեմբեր',
    'հոկտեմբեր',
    'նոյեմբեր',
    'դեկտեմբեր',
  ],
  genitive: [
    'հունվարի',
    'փետրվարի',
    'մարտի',
    'ապրիլի',
    'մայիսի',
    'հունիսի',
    'հուլիսի',
    'օգոստոսի',
    'սեպտեմբերի',
    'հոկտեմբերի',
    'նոյեմբերի',
    'դեկտեմբերի',
  ],
  short: [
    'հնվ',
    'փտվ',
    'մրտ',
    'ապր',
    'մյս',
    'հնս',
    'հլս',
    'օգս',
    'սեպ',
    'հոկ',
    'նոյ',
    'դեկ',
  ],
  narrow: [...'ՀՓՄԱՄՀՀՕՍՀՆԴ'],
};
const weekdays = {
  long: [
    'կիրակի',
    'երկուշաբթի',
    'երեքշաբթի',
    'չորեքշաբթի',
    'հինգշաբթի',
    'ուրբաթ',
    'շաբաթ',
  ],
  short: ['կիր', 'երկ', 'երք', 'չրք', 'հնգ', 'ուր', 'շբթ'],
  narrow: [...'ԿԵԵՉՀՈՇ'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = (part = '') => (part ? part.padStart(2, '0') : '');

export function formatArmenianDateFallback(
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
      ? (month === 'long' && day ? months.genitive : months[month])[monthIndex]
      : day || month === '2-digit'
        ? pad(val.month)
        : val.month;
  const displayWeekday = weekday
    ? weekdays[weekday][weekdayTokens.indexOf(val.weekday)]
    : '';
  const dayValue = day
    ? day === '2-digit' ||
      (month && !word) ||
      dateStyle === 'long' ||
      dateStyle === 'medium'
      ? pad(val.day)
      : val.day
    : '';
  const era = val.era === 'BC' ? 'մ.թ.ա.' : val.era === 'AD' ? 'մ.թ.' : val.era;
  let dateText: string;
  if (dateStyle === 'full') {
    dateText = `${val.year} թ. ${displayMonth} ${dayValue}, ${displayWeekday}`;
  } else if (word && day) {
    dateText = year
      ? [`${dayValue} ${displayMonth}`, `${val.year} թ.`].join(', ')
      : month === 'long'
        ? `${displayMonth} ${dayValue}`
        : `${dayValue} ${displayMonth}`;
  } else if (word && year) {
    dateText = `${val.year} ${month === 'long' ? 'թ․' : 'թ.'} ${displayMonth}`;
  } else {
    dateText = [dayValue, displayMonth, val.year].filter(Boolean).join('.');
  }
  if (dateStyle !== 'full')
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
      ? 'Համաշխարհային կոորդինացված ժամանակ'
      : val.timeZoneName;
  const time = [
    meridiem,
    clock + (val.fractionalSecond ? `.${val.fractionalSecond}` : ''),
    zone,
  ]
    .filter(Boolean)
    .join(' ');
  return [dateText, time].filter(Boolean).join(', ');
}
