// Some reduced ICU builds have Irish plurals but return English dates.
// Gregorian month/weekday names and patterns: Unicode CLDR, locale ga.
// https://github.com/unicode-org/cldr-json/blob/48.0.0/cldr-json/cldr-dates-full/main/ga/ca-gregorian.json
const december = Date.UTC(2026, 11, 17);

export function needsIrishDateFallback() {
  const format = new Intl.DateTimeFormat('ga-IE', {
    month: 'long',
    timeZone: 'UTC',
  });
  return (
    !/^ga(?:-|$)/i.test(format.resolvedOptions().locale) ||
    format.format(december) !== 'Nollaig'
  );
}

const months = {
  long: [
    'Eanáir',
    'Feabhra',
    'Márta',
    'Aibreán',
    'Bealtaine',
    'Meitheamh',
    'Iúil',
    'Lúnasa',
    'Meán Fómhair',
    'Deireadh Fómhair',
    'Samhain',
    'Nollaig',
  ],
  short: [
    'Ean',
    'Feabh',
    'Márta',
    'Aib',
    'Beal',
    'Meith',
    'Iúil',
    'Lún',
    'MFómh',
    'DFómh',
    'Samh',
    'Noll',
  ],
  narrow: [...'EFMABMILMDSN'],
};

const weekdays = {
  long: [
    'Dé Domhnaigh',
    'Dé Luain',
    'Dé Máirt',
    'Dé Céadaoin',
    'Déardaoin',
    'Dé hAoine',
    'Dé Sathairn',
  ],
  short: ['Domh', 'Luan', 'Máirt', 'Céad', 'Déar', 'Aoine', 'Sath'],
  narrow: [...'DLMCDAS'],
};
const weekdayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatIrishDateFallback(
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
  // Extract civil date/time for the caller's zone with Intl; never derive it
  // from the UTC day or the viewer's offset. Workout history can pass an
  // already shifted wall-clock timestamp with timeZone: 'UTC'.
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: parts.timeZone,
    calendar: 'gregory',
    numberingSystem: 'latn',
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
    era: parts.era,
  });
  const extracted = Object.fromEntries(
    format.formatToParts(date).map(({ type, value }) => [type, value]),
  );

  const displayMonth =
    wordMonth && extracted.month
      ? months[month][Number(extracted.month) - 1]
      : month && (month === '2-digit' || dateStyle !== 'short')
        ? extracted.month?.padStart(2, '0')
        : extracted.month;
  const displayDay =
    day === '2-digit' || (!wordMonth && month && dateStyle !== 'short')
      ? extracted.day?.padStart(2, '0')
      : extracted.day;
  const displayWeekday =
    weekday && weekdays[weekday][weekdayTokens.indexOf(extracted.weekday)];
  const dateFields = [displayDay, displayMonth, extracted.year]
    .filter(Boolean)
    .join(wordMonth ? ' ' : '/');
  const dateText = [
    displayWeekday,
    dateFields,
    extracted.era === 'AD'
      ? 'AD'
      : extracted.era === 'BC'
        ? 'RC'
        : extracted.era,
  ]
    .filter(Boolean)
    .join(' ');

  const clock = [extracted.hour, extracted.minute, extracted.second]
    .filter(Boolean)
    .join(':');
  const period =
    extracted.dayPeriod === 'AM'
      ? 'r.n.'
      : extracted.dayPeriod === 'PM'
        ? 'i.n.'
        : undefined;
  const zone =
    extracted.timeZoneName === 'Coordinated Universal Time'
      ? 'Am Uilíoch Lárnach'
      : extracted.timeZoneName;
  const timeText = [
    clock +
      (extracted.fractionalSecond ? '.' + extracted.fractionalSecond : ''),
    period,
  ]
    .filter(Boolean)
    .join('\u202f');
  return [dateText, [timeText, zone].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(month === 'long' ? ' ag ' : ', ');
}
