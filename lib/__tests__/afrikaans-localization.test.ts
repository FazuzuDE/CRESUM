import {
  formatEntryNumber,
  formatLocaleTag,
  formatNumber,
} from '../i18n/format';
import { resolveLocale } from '../i18n/registry';
import {
  exerciseSearchScore,
  prepareExerciseQuery,
  searchEquipment,
} from '../i18n/search/engine';

it('selects Afrikaans and uses a decimal comma without changing the saved value', () => {
  expect(resolveLocale('system', ['af-ZA', 'en-US'])).toBe('af');
  expect(formatLocaleTag('af')).toBe('af-ZA');
  expect(formatEntryNumber('af', '12.5')).toBe('12,5');
  expect(formatNumber('af', 12345.6)).toBe('12\u00a0345,6');
});

it('keeps fuzzy Afrikaans matches local and exposes exact names across languages', () => {
  const name = prepareExerciseQuery(
    'teenoorgestelde arm en beenstrek op hande en knieë',
  );
  expect(exerciseSearchScore('bird-dog', name, 'af')).toBeGreaterThan(0);
  expect(exerciseSearchScore('bird-dog', name, 'en')).toBe(1);
  const partial = prepareExerciseQuery(
    'teenoorgestelde arm en beenstrek op hande en knie',
  );
  expect(exerciseSearchScore('bird-dog', partial, 'af')).toBeGreaterThan(0);
  expect(exerciseSearchScore('bird-dog', partial, 'en')).toBe(0);
  const oldName = prepareExerciseQuery('cable chest fly');
  expect(exerciseSearchScore('cable-chest-fly', oldName, 'en')).toBe(1001);
});

it('finds exact Afrikaans equipment names in every picker, and fuzzy ones only in Afrikaans', () => {
  const ids = (query: string, locale?: 'af' | 'en') =>
    searchEquipment(query, locale).map(({ id }) => id);
  for (const locale of ['af', 'en', undefined] as const) {
    expect(ids('ski oefentoestel', locale)).toContain('ski-erg-machine');
    expect(ids('trisepstou', locale)).toContain('rope');
  }
  expect(ids('ski oefentoe', 'af')).toContain('ski-erg-machine');
  expect(ids('ski oefentoe', 'en')).not.toContain('ski-erg-machine');
  expect(ids('ski oefentoe')).not.toContain('ski-erg-machine');
});
