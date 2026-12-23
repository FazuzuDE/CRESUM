// CLDR default numbering system for Divehi is latn; use this explicit
// fallback on runtimes without dv number formatting. Gregorian month/day
// names require linguistic review and are not implemented here yet.
export const divehiLocaleTag = 'dv-MV';
export const divehiNativeName = 'ދިވެހިބަސް';
export const divehiDirection = 'rtl' as const;

export function formatDivehiNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  const hasLocale =
    Intl.NumberFormat.supportedLocalesOf(divehiLocaleTag).length > 0;
  return new Intl.NumberFormat(hasLocale ? divehiLocaleTag : 'en-US', {
    numberingSystem: 'latn',
    ...options,
  }).format(value);
}

// CLDR cardinal category: one iff n = 1 (absolute numeric value).
export function divehiCardinal(count: number): 'one' | 'other' {
  return Math.abs(count) === 1 ? 'one' : 'other';
}

export function acceptsDivehiDeviceTag(tag: string) {
  const segments = tag.toLowerCase().split('-');
  return (
    segments[0] === 'dv' &&
    (!/^[a-z]{4}$/.test(segments[1] ?? '') || segments[1] === 'thaa')
  );
}

// Gregorian spellings sourced from Maldives government notices; see
// docs/localization-dv-calendar-terms.json. Full spellings are
// intentionally reused for abbreviated fields pending abbreviation review.
const months = [
  'ޖެނުއަރީ',
  'ފެބްރުއަރީ',
  'މާރޗް',
  'އޭޕްރީލް',
  'މެއި',
  'ޖޫން',
  'ޖުލައި',
  'އޯގަސްޓް',
  'ސެޕްޓެންބަރު',
  'އޮކްޓޫބަރު',
  'ނޮވެމްބަރު',
  'ޑިސެމްބަރު',
];
const weekdays = ['އާދީއްތަ', 'ހޯމަ', 'އަންގާރަ', 'ބުދަ', 'ބުރާސްފަތި', 'ހުކުރު', 'ހޮނިހިރު'];
const monthKeys = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const weekdayKeys = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');

export function formatDivehiDate(
  epochMs: number,
  options: Intl.DateTimeFormatOptions = {},
) {
  const intl = Intl.DateTimeFormat;
  const { dateStyle, timeStyle, ...fields } = options;
  const gregory = { calendar: 'gregory', numberingSystem: 'latn' } as const;
  const localeSupported = intl.supportedLocalesOf(divehiLocaleTag).length > 0;
  if (localeSupported) {
    const localized = new intl(divehiLocaleTag, { ...gregory, ...options });
    // Modern ICU may support tag metadata while retaining root month names.
    const monthCheck = new intl(divehiLocaleTag, {
      month: 'long',
      timeZone: 'UTC',
      ...gregory,
    }).format(Date.UTC(2026, 0, 1));
    if (/\p{Script=Thaana}/u.test(monthCheck)) return localized.format(epochMs);
  }
  const month =
    fields.month ??
    (dateStyle === 'full' || dateStyle === 'long'
      ? 'long'
      : dateStyle === 'medium'
        ? 'short'
        : dateStyle === 'short'
          ? '2-digit'
          : undefined);
  const weekday = fields.weekday ?? (dateStyle === 'full' ? 'long' : undefined);
  const hasDateStyle = Boolean(dateStyle);
  const display = new intl('en-GB', {
    ...gregory,
    ...fields,
    year:
      fields.year ??
      (hasDateStyle
        ? dateStyle === 'short'
          ? '2-digit'
          : 'numeric'
        : undefined),
    day: fields.day ?? (hasDateStyle ? 'numeric' : undefined),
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
    hourCycle: fields.hourCycle ?? 'h23',
    timeZoneName:
      fields.timeZoneName ??
      (timeStyle === 'long'
        ? 'short'
        : timeStyle === 'full'
          ? 'long'
          : undefined),
  }).formatToParts(epochMs);
  return display
    .map((part) => {
      if (part.type === 'month' && monthKeys.includes(part.value)) {
        return months[monthKeys.indexOf(part.value)];
      }
      if (part.type === 'weekday' && weekdayKeys.includes(part.value)) {
        return weekdays[weekdayKeys.indexOf(part.value)];
      }
      return part.value;
    })
    .join('');
}
