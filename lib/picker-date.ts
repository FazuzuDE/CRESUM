import {
  formatIrishDateFallback,
  needsIrishDateFallback,
} from './i18n/irish-formats';
import {
  formatKazakhDateFallback,
  needsKazakhDateFallback,
} from './i18n/kazakh-formats';
import {
  formatUzbekDateFallback,
  needsUzbekDateFallback,
  uzbekLocaleTag,
} from './i18n/uzbek-formats';
import {
  formatIcelandicDateFallback,
  needsIcelandicDateFallback,
} from './i18n/icelandic-formats';
import {
  formatBelarusianDateFallback,
  needsBelarusianDateFallback,
} from './i18n/belarusian-formats';
import {
  formatAlbanianDateFallback,
  needsAlbanianDateFallback,
} from './i18n/albanian-formats';

import {
  formatGeorgianDateFallback,
  needsGeorgianDateFallback,
} from './i18n/georgian-formats';
import {
  formatArmenianDateFallback,
  needsArmenianDateFallback,
} from './i18n/armenian-formats';
import {
  formatAzerbaijaniDateFallback,
  needsAzerbaijaniDateFallback,
} from './i18n/azerbaijani-formats';

/** Local calendar dates; never use Date's special 1900 offset for years 1–99. */
export function calendarTime(year: number, month: number, day: number) {
  const date = new Date(0);
  date.setFullYear(year, month, day);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}
const minimumDate = calendarTime(1, 0, 1);
const maximumDate = calendarTime(9999, 11, 31);
export function projectDatePicker(
  value: number,
  minimum = minimumDate,
  maximum = maximumDate,
  locale?: string,
) {
  const date = new Date(Math.min(maximum, Math.max(minimum, value)));
  const year = date.getFullYear(),
    month = date.getMonth(),
    day = date.getDate();
  const useIrishFallback =
    (locale === 'ga' || locale === 'ga-IE') && needsIrishDateFallback();
  const useArmenianFallback =
    locale !== undefined &&
    /^hy(?:-armn)?(?:-[a-z]{2}|-\d{3})?$/i.test(locale) &&
    needsArmenianDateFallback();
  const useAzerbaijaniFallback =
    locale !== undefined &&
    /^az(?:-latn)?(?:-[a-z]{2}|-\d{3})?$/i.test(locale) &&
    needsAzerbaijaniDateFallback();
  const useGeorgianFallback =
    locale !== undefined &&
    /^ka(?:-geor)?(?:-[a-z]{2}|-\d{3})?$/i.test(locale) &&
    needsGeorgianDateFallback();
  const firstYear = new Date(minimum).getFullYear();
  const lastYear = new Date(maximum).getFullYear();
  const useUzbekFallback =
    (locale === 'uz' ||
      locale === 'uz-UZ' ||
      locale === 'uz-Latn' ||
      locale === uzbekLocaleTag) &&
    needsUzbekDateFallback();
  return {
    columns: [
      Array.from(
        { length: new Date(calendarTime(year, month + 1, 0)).getDate() },
        (_, i) => String(i + 1),
      ),
      Array.from({ length: 12 }, (_, i) => {
        const date = new Date(2000, i, 1);
        if (useArmenianFallback)
          return formatArmenianDateFallback(date, { month: 'long' });
        if (useAzerbaijaniFallback)
          return formatAzerbaijaniDateFallback(date, { month: 'long' });
        if (useGeorgianFallback)
          return formatGeorgianDateFallback(date, { month: 'long' });
        if (useIrishFallback)
          return formatIrishDateFallback(date, { month: 'long' });
        if (
          (locale === 'kk' || locale === 'kk-KZ') &&
          needsKazakhDateFallback()
        )
          return formatKazakhDateFallback(date, { month: 'long' });
        if (
          (locale === 'is' || locale === 'is-IS') &&
          needsIcelandicDateFallback()
        )
          return formatIcelandicDateFallback(date, { month: 'long' });
        if (
          (locale === 'be' || locale === 'be-BY') &&
          needsBelarusianDateFallback()
        )
          return formatBelarusianDateFallback(date, { month: 'long' });
        if (useUzbekFallback)
          return formatUzbekDateFallback(date, { month: 'long' });
        return (locale === 'sq' || locale === 'sq-AL') &&
          needsAlbanianDateFallback()
          ? formatAlbanianDateFallback(date, { month: 'long' })
          : date.toLocaleDateString(locale, { month: 'long' });
      }),
      Array.from({ length: lastYear - firstYear + 1 }, (_, i) =>
        String(firstYear + i),
      ),
    ],
    selected: [day - 1, month, year - firstYear],
  };
}
export function changePickerDate(
  value: number,
  component: number,
  row: number,
  minimum = minimumDate,
  maximum = maximumDate,
) {
  const current = new Date(Math.min(maximum, Math.max(minimum, value)));
  const year =
    component === 2
      ? new Date(minimum).getFullYear() + row
      : current.getFullYear();
  const month = component === 1 ? row : current.getMonth();
  const day = component === 0 ? row + 1 : current.getDate();
  const days = new Date(calendarTime(year, month + 1, 0)).getDate();
  return Math.min(
    maximum,
    Math.max(minimum, calendarTime(year, month, Math.min(day, days))),
  );
}
export function formatPickerDate(value: number) {
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getFullYear()).padStart(4, '0')}`;
}
