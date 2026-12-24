// Welsh Gregorian names/patterns from Unicode CLDR cy.
const months = {
  long: [
    'Ionawr',
    'Chwefror',
    'Mawrth',
    'Ebrill',
    'Mai',
    'Mehefin',
    'Gorffennaf',
    'Awst',
    'Medi',
    'Hydref',
    'Tachwedd',
    'Rhagfyr',
  ],
  short: [
    'Ion',
    'Chwef',
    'Maw',
    'Ebr',
    'Mai',
    'Meh',
    'Gor',
    'Awst',
    'Medi',
    'Hyd',
    'Tach',
    'Rhag',
  ],
  narrow: ['I', 'Ch', 'M', 'E', 'M', 'M', 'G', 'A', 'M', 'H', 'T', 'Rh'],
};
const weekdays = {
  long: [
    'Dydd Sul',
    'Dydd Llun',
    'Dydd Mawrth',
    'Dydd Mercher',
    'Dydd Iau',
    'Dydd Gwener',
    'Dydd Sadwrn',
  ],
  short: ['Sul', 'Llun', 'Maw', 'Mer', 'Iau', 'Gwe', 'Sad'],
  narrow: ['S', 'Ll', 'M', 'M', 'I', 'G', 'S'],
};
const sample = new Date(Date.UTC(2026, 1, 7, 12));
export function needsWelshDateFallback() {
  const format = new Intl.DateTimeFormat('cy-GB', {
    month: 'long',
    weekday: 'long',
    timeZone: 'UTC',
  });
  const parts = format.formatToParts(sample);
  return (
    !/^cy(?:-|$)/i.test(format.resolvedOptions().locale) ||
    !parts.some((p) => p.type === 'month' && p.value === 'Chwefror') ||
    !parts.some((p) => p.type === 'weekday' && p.value === 'Dydd Sadwrn')
  );
}
export function formatWelshDateFallback(
  date: Date,
  options: Intl.DateTimeFormatOptions = {},
): string {
  const { dateStyle, timeStyle, ...parts } = options;
  // en-GB shares Welsh numeric date order and 24-hour conventions. Extract
  // civil calendar indices in the caller's time zone, not UTC by assumption.
  const indexes = new Intl.DateTimeFormat('en-GB', {
    timeZone: parts.timeZone,
    calendar: 'gregory',
    numberingSystem: 'latn',
    month: 'numeric',
    weekday: 'short',
  }).formatToParts(date);
  const monthIndex = Number(indexes.find((p) => p.type === 'month')?.value) - 1;
  const weekdayIndex = [
    'Sun',
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
  ].indexOf(indexes.find((p) => p.type === 'weekday')?.value ?? '');
  const monthStyle =
    parts.month ??
    (dateStyle === 'full' || dateStyle === 'long'
      ? 'long'
      : dateStyle === 'medium'
        ? 'short'
        : undefined);
  const weekdayStyle =
    parts.weekday ?? (dateStyle === 'full' ? 'long' : undefined);
  return new Intl.DateTimeFormat('en-GB', {
    calendar: 'gregory',
    numberingSystem: 'latn',
    ...parts,
    dateStyle,
    timeStyle,
  })
    .formatToParts(date)
    .map((p) => {
      if (
        p.type === 'month' &&
        (monthStyle === 'long' ||
          monthStyle === 'short' ||
          monthStyle === 'narrow')
      )
        return months[monthStyle][monthIndex] ?? p.value;
      if (p.type === 'weekday' && weekdayStyle)
        return weekdays[weekdayStyle][weekdayIndex] ?? p.value;
      if (
        p.type === 'year' &&
        (parts.year === '2-digit' || dateStyle === 'short')
      )
        return p.value.slice(-2);
      if (p.type === 'dayPeriod') return p.value.toUpperCase();
      if (p.type === 'literal') return p.value.replace(/\u202f/g, ' ');
      return p.value;
    })
    .join('');
}
