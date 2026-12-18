import { createTranslator } from '../i18n/engine';
import {
  formatEntryNumber,
  formatLocaleTag,
  formatNumber,
} from '../i18n/format';
import { isAppLocale, resolveLocale } from '../i18n/registry';

it('selects one Filipino pack for both existing system language tags', () => {
  for (const tag of ['fil-PH', 'tl-PH', 'TL-ph', 'fil-Latn-PH'])
    expect(resolveLocale('system', [tag, 'de-DE'])).toBe('fil');
  for (const tag of ['ceb-PH', 'fil-Tglg-PH'])
    expect(resolveLocale('system', [tag, 'de-DE'])).toBe('de');
  expect(resolveLocale('system', ['en-PH', 'de-DE'])).toBe('en');
  expect(resolveLocale('de', ['tl-PH'])).toBe('de');
  expect(isAppLocale('fil')).toBe(true);
  expect(isAppLocale('tl')).toBe(false);
});

it('renders Filipino count forms in the app translator and uses Filipino formatting', () => {
  const t = createTranslator('fil', {
    'history.completedSets': {
      one: 'FIL_ONE {{count, number}}',
      other: 'FIL_OTHER {{count, number}}',
    },
  });
  for (const count of [0, 1, 2, 3, 10])
    expect(t('history.completedSets', { count })).toBe(`FIL_ONE ${count}`);
  for (const count of [4, 14])
    expect(t('history.completedSets', { count })).toBe(`FIL_OTHER ${count}`);
  expect(formatLocaleTag('fil')).toBe('fil-PH');
  expect(formatEntryNumber('fil', '12.5')).toBe('12.5');
  expect(formatNumber('fil', 12345.6)).toBe('12,345.6');
});
