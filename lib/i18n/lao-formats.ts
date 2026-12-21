// Some WebView/Chromium ICU builds omit Lao locale data.
const numbersSupported = new WeakMap<typeof Intl.NumberFormat, boolean>();
const datesSupported = new WeakMap<typeof Intl.DateTimeFormat, boolean>();
const probe = Date.UTC(2026, 11, 21, 12);
const latin = { numberingSystem: 'latn' } as const;

const units: Record<string, readonly [string, string, string?]> = {
  kilometer: ['ກິໂລແມັດ', 'ກມ'],
  meter: ['ແມັດ', 'ມ'],
  mile: ['ໄມລ໌', 'ໄມ'],
  foot: ['ຟຸດ', 'ຟ'],
  minute: ['ນາທີ', 'ນທ'],
  second: ['ວິນາທີ', 'ວິ'],
  hour: ['ຊົ່ວໂມງ', 'ຊມ'],
  kilogram: ['ກິໂລກຣາມ', 'ກິໂລ', 'ກລ'],
  pound: ['ປອນ', 'ປ'],
};

export function formatLaoNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
) {
  const intl = Intl.NumberFormat;
  let supported = numbersSupported.get(intl);
  if (supported === undefined) {
    supported = new intl('lo-LA', latin).format(1234.5) === '1.234,5';
    numbersSupported.set(intl, supported);
  }
  if (supported)
    return new intl('lo-LA', { ...latin, ...options }).format(value);
  const unit =
    options?.style === 'unit' && options.unit ? units[options.unit] : undefined;
  const base = unit ? { ...options, style: 'decimal' as const } : options;
  const formatted = new intl('en-US', { ...latin, ...base })
    .formatToParts(value)
    .map(({ type, value: part }) =>
      type === 'decimal' ? ',' : type === 'group' ? '.' : part,
    )
    .join('');
  if (!unit) return formatted;
  return (
    formatted +
    ' ' +
    (options?.unitDisplay === 'long'
      ? unit[0]
      : options?.unitDisplay === 'narrow'
        ? (unit[2] ?? unit[1])
        : unit[1])
  );
}

const monthKeys = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const months = {
  long: 'ມັງກອນ ກຸມພາ ມີນາ ເມສາ ພຶດສະພາ ມິຖຸນາ ກໍລະກົດ ສິງຫາ ກັນຍາ ຕຸລາ ພະຈິກ ທັນວາ'.split(
    ' ',
  ),
  short: 'ມ.ກ. ກ.ພ. ມ.ນ. ມ.ສ. ພ.ພ. ມິ.ຖ. ກ.ລ. ສ.ຫ. ກ.ຍ. ຕ.ລ. ພ.ຈ. ທ.ວ.'.split(
    ' ',
  ),
};
const weekdayKeys = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');
const weekdays = 'ອາທິດ ຈັນ ອັງຄານ ພຸດ ພະຫັດ ສຸກ ເສົາ'.split(' ');
const narrowWeekdays = 'ອາ ຈ ອ ພ ພຫ ສຸ ສ'.split(' ');

export function formatLaoDate(
  epochMs: number,
  options: Intl.DateTimeFormatOptions = {},
) {
  const intl = Intl.DateTimeFormat;
  let supported = datesSupported.get(intl);
  const gregorian = { ...latin, calendar: 'gregory' } as const;
  if (supported === undefined) {
    supported =
      new intl('lo-LA', {
        ...gregorian,
        month: 'long',
        timeZone: 'UTC',
      }).format(probe) === 'ທັນວາ';
    datesSupported.set(intl, supported);
  }
  if (supported)
    return new intl('lo-LA', { ...gregorian, ...options }).format(epochMs);

  const fallback: Intl.DateTimeFormatOptions = { ...gregorian, ...options };
  if (options.month === 'narrow') fallback.month = 'short';
  if (options.weekday === 'narrow') fallback.weekday = 'short';
  if (
    !options.dateStyle &&
    !options.timeStyle &&
    !options.year &&
    !options.month &&
    !options.day &&
    !options.weekday &&
    !options.hour &&
    !options.minute &&
    !options.second &&
    !options.era &&
    !options.timeZoneName &&
    !options.dayPeriod &&
    !options.fractionalSecondDigits
  ) {
    Object.assign(fallback, {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
  }
  return new intl('en-GB', fallback)
    .formatToParts(epochMs)
    .map(({ type, value }) => {
      if (type === 'weekday') {
        const index = weekdayKeys.indexOf(value.slice(0, 3));
        if (index >= 0)
          return options.weekday === 'narrow'
            ? narrowWeekdays[index]
            : options.weekday === 'long' || options.dateStyle === 'full'
              ? 'ວັນ' + weekdays[index]
              : weekdays[index];
      }
      if (type === 'month') {
        const index = monthKeys.indexOf(value.slice(0, 3));
        if (index >= 0)
          return options.month === 'narrow'
            ? String(index + 1)
            : options.month === 'long' ||
                options.dateStyle === 'long' ||
                options.dateStyle === 'full'
              ? months.long[index]
              : months.short[index];
      }
      if (
        (type === 'day' || type === 'month' || type === 'hour') &&
        options[type] !== '2-digit' &&
        /^0[0-9]$/.test(value)
      )
        return value.slice(1);
      if (type === 'dayPeriod' && /^(am|pm)$/i.test(value))
        return /am/i.test(value) ? 'ກ່ອນທ່ຽງ' : 'ຫຼັງທ່ຽງ';
      return value;
    })
    .join('');
}
