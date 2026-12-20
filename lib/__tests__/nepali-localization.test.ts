import { searchLocalizedExercises } from '../i18n/catalog';
import {
  formatDate,
  formatLocaleTag,
  formatNumber,
  normalizeDecimalInput,
} from '../i18n/format';
import { localeRegistry, resolveLocale } from '../i18n/registry';
import { searchAliases } from '../i18n/search/aliases';
import { searchEquipment } from '../i18n/search/engine';

it('selects Devanagari Nepali, including from the system locale', () => {
  for (const tag of ['ne', 'ne-NP', 'ne-Deva-NP', 'ne-IN'])
    expect(resolveLocale('system', [tag, 'en-GB'])).toBe('ne');
  expect(resolveLocale('system', ['ne-Latn-NP', 'en-GB'])).toBe('en');
  expect(localeRegistry.ne.direction).toBe('ltr');
});

it('formats Nepali digits and Gregorian dates and accepts both keyboards', () => {
  expect(formatLocaleTag('ne')).toBe('ne-NP');
  expect(formatNumber('ne', 123456.5)).toBe('१,२३,४५६.५');
  expect(normalizeDecimalInput('१२.५')).toBe('12.5');
  expect(normalizeDecimalInput('12.5')).toBe('12.5');
  expect(
    formatDate('ne', Date.UTC(2026, 11, 20, 12), {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }),
  ).toMatch(/२०२६/);
});

it('covers every Nepali catalog search group', () => {
  const { exercise, equipment, muscle } = searchAliases.ne;
  expect(Object.keys(exercise)).toHaveLength(136);
  expect(Object.keys(equipment)).toHaveLength(77);
  expect(Object.keys(muscle)).toHaveLength(17);
  expect(exercise['cable-rope-face-pull']).toHaveLength(8);
  expect(exercise['machine-hack-squat']).toHaveLength(3);
});

it.each([
  ['फराकिलो पकडको पुलडाउन', 'lat-pulldown-wide-pronated-bar'],
  ['भर्टिकल खुट्टा प्रेस', 'vertical-leg-press'],
  ['डिपका समानान्तर बार', 'parallel-bar-dip'],
  ['काउन्टरवेट डिप', 'assisted-dip-machine'],
])('ranks the exact Nepali alternative %s', (query, id) => {
  expect(searchLocalizedExercises({ query }, 'ne')[0]?.id).toBe(id);
});

it('finds a Nepali cable attachment offline', () => {
  expect(
    searchEquipment('त्रिकोणे रो ह्यान्डल', 'ne').map(({ id }) => id),
  ).toContain('v-handle');
});
