import { searchLocalizedExercises } from '../i18n/catalog';
import {
  formatDate,
  formatEntryNumber,
  formatLocaleTag,
  formatNumber,
} from '../i18n/format';
import { isAppLocale, resolveLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { searchEquipment } from '../i18n/search/engine';

it('selects only the Cyrillic Mongolian catalog for matching device preferences', () => {
  for (const tag of ['mn', 'mn-MN', 'mn-Cyrl-MN'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('mn');
  for (const tag of ['mn-Mong-MN', 'mn-Mong-CN', 'mn-CN'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('en');
  expect(resolveLocale('mn', ['en-GB'])).toBe('mn');
  expect(isAppLocale('mn')).toBe(true);
});

it('formats Mongolian decimal inputs and Gregorian dates', () => {
  expect(formatLocaleTag('mn')).toBe('mn-MN');
  expect(formatNumber('mn', 12345.6)).toBe('12,345.6');
  expect(formatEntryNumber('mn', '12.5')).toBe('12.5');
  expect(
    formatDate('mn', Date.UTC(2026, 11, 19, 12), {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }),
  ).toMatch(/12-р сар/);
});

it('covers every Mongolian search group and required named variants', () => {
  const { exercise, equipment, muscle } = searchAliases.mn;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  expect(exercise['cable-rope-face-pull']).toHaveLength(8);
  expect(exercise['machine-hack-squat']).toHaveLength(3);
});

it.each([
  ['газраас штанг таталт', 'barbell-deadlift'],
  ['штангтай румын дээдлифт', 'barbell-romanian-deadlift'],
  ['турникт дүүжлээд өвдөг өргөх', 'hanging-knee-raise'],
  ['капитан сандал дээр өвдөг өргөх', 'captains-chair-knee-raise'],
  ['нүүр рүү трос татах', 'cable-rope-face-pull'],
])('ranks %s as the intended exercise', (query, id) => {
  expect(searchLocalizedExercises({ query }, 'mn')[0]?.id).toBe(id);
});

it('matches local equipment terms without leaking them into older indexes', () => {
  const ids = (q: string, locale: 'mn' | 'en') =>
    searchEquipment(q, locale).map(({ id }) => id);
  expect(ids('гийр', 'mn')).toContain('kettlebell');
  expect(ids('турник', 'mn')).toContain('pull-up-bar');
  expect(ids('dasgalyn uyan tuuz', 'mn')).toContain('resistance-band');
  expect(ids('dasgalyn uyan tuuz', 'en')).toContain('resistance-band');
  expect(ids('dasgalyn uyan', 'mn')).toContain('resistance-band');
  expect(ids('dasgalyn uyan', 'en')).not.toContain('resistance-band');
  expect(searchEquipment('трицепсийн олс').map(({ id }) => id)).toContain(
    'rope',
  );
});
