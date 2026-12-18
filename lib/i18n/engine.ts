import 'intl-pluralrules';
import type { WeightUnit } from '../weight-units';
import { createInstance } from 'i18next';
import { catalogs, type MessageCatalog, type Translate } from './messages';
import type { AppLocale } from './registry';
import {
  displayNumberingSystem,
  formatLocaleTag,
  formatNumber,
} from './format';
// UI callers receive only a translation function, never the mutable engine.
// Share one engine per locale instead of rebuilding its resources per component.
const translators = new Map<string, Translate>();
function flatten(catalog: MessageCatalog): Record<string, string> {
  return Object.fromEntries(
    Object.entries(catalog).flatMap(([key, value]) =>
      typeof value === 'string'
        ? [[key, value]]
        : Object.entries(value).map(([category, text]) => [
            `${key}_${category}`,
            text!,
          ]),
    ),
  );
}
export function metricTonneLabel(locale: AppLocale) {
  // The existing localized template includes optional bidi isolates around the number.
  return catalogs[locale]['home.tonnes']
    .replace(/\{\{value\}\}|[\u2068\u2069]/g, '')
    .trim();
}
export function createTranslator(
  locale: AppLocale,
  overrides?: MessageCatalog,
  weightUnit: WeightUnit = 'kg',
): Translate {
  const cacheKey = locale + '-' + weightUnit;
  const unit = weightUnit === 'kg' ? catalogs[locale]['progress.kg'] : 'lb';
  if (!overrides) {
    const cached = translators.get(cacheKey);
    if (cached) return cached;
  }
  const engine = createInstance();
  void engine.init({
    lng: locale,
    fallbackLng: 'en',
    initAsync: false,
    keySeparator: false,
    returnEmptyString: false,
    resources: {
      en: { translation: flatten(catalogs.en) },
      [locale]: { translation: flatten({ ...catalogs[locale], ...overrides }) },
    },
    interpolation: {
      escapeValue: false,
      defaultVariables: {
        weightUnit: unit,
        weightUnitUpper: unit.toUpperCase(),
      },
    },
  });
  // Pin locale-specific presentation digits across CLDR/runtime defaults. Raw numbers and
  // plural selection remain numeric; exact editable strings are never rounded here.
  const numberingSystem = displayNumberingSystem(locale);
  if (numberingSystem)
    engine.services.formatter?.addCached('number', (_, options) => {
      const formatter = new Intl.NumberFormat(formatLocaleTag(locale), {
        ...options,
        numberingSystem,
      });
      return (value: number) => formatter.format(value);
    });
  if (
    locale === 'sq' ||
    locale === 'is' ||
    locale === 'be' ||
    locale === 'kk' ||
    locale === 'uz' ||
    locale === 'ka' ||
    locale === 'az'
  )
    engine.services.formatter?.addCached(
      'number',
      (_, options) => (value: number) => formatNumber(locale, value, options),
    );
  const translate = ((key: string, options?: Record<string, unknown>) =>
    engine.t(key, options)) as Translate;
  if (!overrides) translators.set(cacheKey, translate);
  return translate;
}
