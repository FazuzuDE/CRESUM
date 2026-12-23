/* global __dirname */
// Development-only browser checks. Never imported by the application.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { parse } = require('@babel/parser');

function expandCatalog(catalog) {
  const expandLiteral = (part) => {
    const extended = part.replace(
      /[aeiouyAEIOUYаеёиоуыэюяАЕЁИОУЫЭЮЯієїІЄЇäöüÄÖÜàâæéèêëîïôœùûÿÀÂÆÉÈÊËÎÏÔŒÙÛŸ]/g,
      (letter) => `${letter}ː${letter}`,
    );
    // Repeat words where the vowel expansion does not cover the script.
    return extended === part
      ? part.replace(/\p{L}[\p{L}\p{M}]*/gu, (word) => `${word} ${word}`)
      : extended;
  };
  const expand = (text) =>
    `⟦${text.replace(/{{[^}]+}}|[^{}]+/g, (part) =>
      part.startsWith('{{') ? part : expandLiteral(part),
    )}⟧`;
  return Object.fromEntries(
    Object.entries(catalog).map(([key, value]) => [
      key,
      typeof value === 'string'
        ? expand(value)
        : Object.fromEntries(
            Object.entries(value).map(([form, text]) => [form, expand(text)]),
          ),
    ]),
  );
}

function prepareQaBundle(source, catalogs) {
  if (!catalogs) return source;
  const modules = parse(source).program.body.filter(
    (node) => node.expression?.callee?.name === '__d',
  );
  const find = (name) => {
    const matches = modules.filter((node) =>
      source.slice(node.start, node.end).includes(`"${name}"`),
    );
    assert.equal(matches.length, 1, `Expected one ${name} module`);
    return matches[0];
  };
  const module = find('catalogs');
  const id = module.expression.arguments[1].value;
  const code = `__d(function(g,r,i,a,m,e,d){Object.defineProperty(e,"__esModule",{value:true});e.catalogs=${JSON.stringify(catalogs)}},${id},[]);`;
  return source.slice(0, module.start) + code + source.slice(module.end);
}

function assertQaPlan(raw) {
  const state = JSON.parse(raw);
  const matches = state.templates.filter(
    (template) => template.name === 'QA-localized-plan',
  );
  assert.equal(matches.length, 1, 'Exactly one named QA plan');
  const plan = matches[0];
  assert.deepEqual(
    plan.exerciseIds,
    ['dumbbell-lateral-raise'],
    'Exact exercise identity',
  );
  assert.deepEqual(
    plan.plannedExercises,
    [{ exerciseId: 'dumbbell-lateral-raise', sets: 4, weight: '12.5' }],
    'Exact planned exercise',
  );
  assert.equal(
    state.activeWorkout,
    null,
    'Plan editing never starts a workout',
  );
  assert.deepEqual(state.history, [], 'Plan editing never creates History');
}

function qaModuleLoader(root) {
  const ts = require('typescript');
  const vm = require('node:vm');
  const cache = new Map();
  const i18n = path.join(root, 'lib/i18n') + path.sep;
  const workoutTime = path.join(root, 'lib/workout-time.ts');
  const load = (file) => {
    if (!file.startsWith(i18n) && file !== workoutTime)
      throw Error('QA catalog import outside approved modules');
    if (cache.has(file)) return cache.get(file);
    const text = fs.readFileSync(file, 'utf8');
    const compiled = ts.transpileModule(text, {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    }).outputText;
    const exports = {};
    cache.set(file, exports);
    vm.runInNewContext(compiled, {
      exports,
      require: (name) => {
        if (!name.startsWith('.')) throw Error('External QA catalog import');
        return load(path.resolve(path.dirname(file), name + '.ts'));
      },
    });
    return exports;
  };
  return load;
}

function readCatalogs(root, load = qaModuleLoader(root)) {
  const registry = load(path.join(root, 'lib/i18n/registry.ts')).localeRegistry;
  const { catalogs } = load(path.join(root, 'lib/i18n/messages.ts'));
  assert.deepEqual(
    Object.keys(catalogs).sort(),
    Object.keys(registry).sort(),
    'Rendered catalogs must match the locale registry',
  );
  return catalogs;
}

const widths = [320, 390];
const textModes = [false, true];

function qaMatrix(locales) {
  return locales.flatMap((locale) =>
    widths.flatMap((width) =>
      textModes.map((expanded) => ({ locale, width, expanded })),
    ),
  );
}

function assertQaMatrix(expected, results) {
  const key = ({ locale, width, expanded }) =>
    JSON.stringify([locale, width, expanded]);
  const pending = new Set(expected.map(key));
  assert.equal(pending.size, expected.length, 'Duplicate matrix configuration');
  for (const result of results)
    assert.ok(
      pending.delete(key(result)),
      `Unexpected or duplicate scenario: ${key(result)}`,
    );
  assert.deepEqual([...pending], [], 'Missing matrix scenarios');
}

function completedExercises(exercises) {
  const saved = structuredClone(exercises);
  for (const exercise of saved) {
    delete exercise.originalPrescription;
    delete exercise.plannedRestSeconds;
    delete exercise.restOverrideSeconds;
    for (const set of exercise.sets) {
      delete set.plannedWeight;
      delete set.plannedReps;
    }
  }
  return saved;
}

async function main() {
  const http = require('node:http');
  const { execFileSync } = require('node:child_process');
  const root = path.resolve(__dirname, '..');
  const { version } = require(path.join(root, 'app.json')).expo;
  const displayVersion = version.replace(/\.(\d)$/, '.0$1');
  const option = (name, fallback) => {
    const index = process.argv.indexOf(name);
    return index < 0 ? fallback : process.argv[index + 1];
  };
  const exportDir = path.resolve(option('--export-dir', 'dist'));
  const outputDir = path.resolve(
    option('--output-dir', '.tools/localization-web-qa/browser'),
  );
  const captureScreenshots = !process.argv.includes('--no-screenshots');
  const traceOnFailure = process.argv.includes('--trace-on-failure');
  const selectedCases = option('--cases', '').split(',').filter(Boolean);
  const caseName = ({ locale, width, expanded }) =>
    `${locale}:${width}:${expanded ? 'expanded' : 'normal'}`;
  const screenshotLocale = option('--screenshot-locale', '');
  const screenshotScreens = option('--screenshot-screens', '')
    .split(',')
    .filter(Boolean);
  const entryDir = path.join(exportDir, '_expo/static/js/web');
  const entries = fs
    .readdirSync(entryDir)
    .filter((v) => /^entry-.*\.js$/.test(v));
  assert.equal(entries.length, 1, 'Export exactly one web entry first');
  const entry = path.join(entryDir, entries[0]);
  const scripts = fs
    .readdirSync(entryDir)
    .filter((file) => file.endsWith('.js'));
  const bundles = scripts.map((name) => {
    const file = path.join(entryDir, name);
    return { file, source: fs.readFileSync(file, 'utf8') };
  });
  const findBundle = (name) => {
    const matches = bundles.filter(({ source }) =>
      source.includes(`"${name}"`),
    );
    assert.equal(matches.length, 1, `Expected one exported bundle for ${name}`);
    return matches[0];
  };
  const registryBundle = findBundle('localeRegistry');
  const catalogBundle = findBundle('catalogs');
  const hash = (content) =>
    crypto.createHash('sha256').update(content).digest('hex');
  const originalHash = hash(fs.readFileSync(entry));
  const originalBundleHashes = Object.fromEntries(
    [registryBundle, catalogBundle].map(({ file, source }) => [
      file,
      hash(source),
    ]),
  );
  const load = qaModuleLoader(root);
  const catalogs = readCatalogs(root, load);
  const { localeRegistry } = load(path.join(root, 'lib/i18n/registry.ts'));
  const locales = Object.keys(localeRegistry);
  const fullMatrix = qaMatrix(locales);
  const matrix = selectedCases.length
    ? fullMatrix.filter((entry) => selectedCases.includes(caseName(entry)))
    : fullMatrix;
  if (selectedCases.length)
    assert.equal(
      matrix.length,
      selectedCases.length,
      'Unknown or duplicate case',
    );
  const aliases = load(
    path.join(root, 'lib/i18n/search/aliases.ts'),
  ).searchAliases;
  const { formatDate, formatEntryNumber, formatLocaleTag, formatNumber } = load(
    path.join(root, 'lib/i18n/format.ts'),
  );
  const expandedCatalogs = Object.fromEntries(
    Object.entries(catalogs).map(([locale, value]) => [
      locale,
      expandCatalog(value),
    ]),
  );
  const expanded = prepareQaBundle(catalogBundle.source, expandedCatalogs);
  fs.mkdirSync(outputDir, { recursive: true });
  const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  let expandedMode = false;
  const server = http.createServer((request, response) => {
    try {
      const relative = decodeURIComponent(
        new URL(request.url, 'http://qa').pathname,
      );
      const file = path.resolve(
        exportDir,
        '.' + (relative === '/' ? '/index.html' : relative),
      );
      if (!file.startsWith(exportDir + path.sep)) throw Error('Outside export');
      const types = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.ttf': 'font/ttf',
        '.png': 'image/png',
      };
      response.setHeader(
        'Content-Type',
        types[path.extname(file)] || 'application/octet-stream',
      );
      response.end(
        file === catalogBundle.file && expandedMode
          ? expanded
          : fs.readFileSync(file),
      );
    } catch {
      response.writeHead(404);
      response.end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await playwright.chromium
    .launch({
      ...(process.env.CHROMIUM_PATH
        ? { executablePath: process.env.CHROMIUM_PATH }
        : {}),
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    })
    .catch((error) => {
      server.close();
      throw error;
    });
  const report = {
    commit: execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: root,
      encoding: 'utf8',
    }).trim(),
    exportSha256: originalHash,
    localizationBundleHashes: Object.fromEntries(
      Object.entries(originalBundleHashes).map(([file, digest]) => [
        path.basename(file),
        digest,
      ]),
    ),
    browser: browser.version(),
    qaOnlyRegistryOverride: false,
    qaMutatedProductionFiles: false,
    matrix,
    results: [],
  };
  try {
    for (const expand of textModes) {
      expandedMode = expand;
      const scenarios = matrix.filter(({ expanded }) => expanded === expand);
      const runScenario = async ({ locale, width }) => {
        const taiwan = locale === 'zh-Hant';
        const bokmal = locale === 'nb';
        const finnish = locale === 'fi';
        const danish = locale === 'da';
        const czech = locale === 'cs';
        const croatian = locale === 'hr';
        const slovak = locale === 'sk';
        const bulgarian = locale === 'bg';
        const serbian = locale === 'sr-Cyrl' || locale === 'sr-Latn';
        const lithuanian = locale === 'lt';
        const slovenian = locale === 'sl';
        const estonian = locale === 'et';
        const latvian = locale === 'lv';
        const albanian = locale === 'sq';
        const catalan = locale === 'ca';

        // Irish locale/browser evidence (#549 extension)
        const irish = locale === 'ga';
        const uzbek = locale === 'uz';
        const georgian = locale === 'ka';
        const armenian = locale === 'hy';
        const azerbaijani = locale === 'az';
        const caucasus = georgian || armenian || azerbaijani;
        const scriptFixture = georgian
          ? ['georgian', 'ka-Geor-GE', 'ka-Latn-GE', 'ქართული']
          : armenian
            ? ['armenian', 'hy-Armn-AM', 'hy-Latn-AM', 'Հայերեն']
            : ['azerbaijani', 'az-Latn-AZ', 'az-Cyrl-AZ', 'Azərbaycan dili'];
        const [scriptLabel, deviceTag, unsupportedTag, nativeName] =
          scriptFixture;
        const kazakh = locale === 'kk';
        const icelandic = locale === 'is';
        const belarusian = locale === 'be';
        const portuguese = locale === 'pt-PT' || locale === 'pt-BR';
        const regionalLocale =
          bokmal ||
          finnish ||
          danish ||
          czech ||
          portuguese ||
          croatian ||
          slovak ||
          serbian ||
          estonian ||
          latvian ||
          albanian ||
          catalan ||
          irish ||
          uzbek ||
          caucasus ||
          kazakh ||
          icelandic ||
          belarusian ||
          lithuanian ||
          slovenian ||
          bulgarian;
        const hebrew = locale === 'he';
        const persian = locale === 'fa' || locale === 'fa-AF';
        const verifyRtlRoundTrip = [
          'te',
          'ta',
          'ur',
          'he',
          'fa',
          'fa-AF',
        ].includes(locale);
        const offlineWorkout =
          (verifyRtlRoundTrip && locale !== 'ur') || taiwan || regionalLocale;
        const context = await browser.newContext({
          viewport: { width, height: 850 },
          locale: caucasus
            ? deviceTag
            : taiwan || regionalLocale || persian
              ? formatLocaleTag(locale)
              : locale,
        });
        if (traceOnFailure)
          await context.tracing.start({ screenshots: true, snapshots: true });
        const result = {
          locale,
          width,
          expanded: expand,
          screens: [],
          errors: [],
          network: [],
        };
        const synonym = aliases[locale].exercise['dumbbell-lateral-raise'][0];
        result.searchSynonym = synonym;
        const numberLocale = (value) => formatNumber(locale, value);
        const page = await context.newPage();
        page.setDefaultTimeout(persian ? 30000 : 12000);
        page.on('pageerror', (error) => result.errors.push(error.message));
        await context.route('**/*', (route) => {
          const url = route.request().url();
          if (url.startsWith(origin + '/') || url.startsWith('data:'))
            return route.continue();
          result.network.push(url);
          return route.abort();
        });
        await context.addInitScript(
          (value) => {
            if (!localStorage.getItem('cresum_language_preference_v1'))
              localStorage.setItem(
                'cresum_language_preference_v1',
                JSON.stringify({ version: 1, preference: value }),
              );
          },
          (locale === 'th' || verifyRtlRoundTrip || taiwan || regionalLocale) &&
            !expand
            ? 'en'
            : locale,
        );
        const catalog = expand
          ? expandCatalog(catalogs[locale])
          : catalogs[locale];
        const text = (key, params = {}) => {
          assert.equal(typeof catalog[key], 'string', key);
          return catalog[key].replace(
            /{{(\w+)(,\s*number)?}}/g,
            (token, name, numeric) =>
              params[name] === undefined
                ? token
                : numeric
                  ? numberLocale(params[name])
                  : params[name],
          );
        };
        const contains = (value) =>
          new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        const button = (key, exact = true) =>
          page.getByRole('button', {
            name: exact ? text(key) : contains(text(key)),
            exact,
          });
        const capture = async (screen) => {
          await page.waitForFunction(() =>
            Array.from(
              document.querySelectorAll(
                '[data-testid^="tab-scene-"][aria-hidden="true"]',
              ),
            ).every((scene) => getComputedStyle(scene).visibility === 'hidden'),
          );
          const overflow = await page.evaluate(() => {
            const failures = [];
            if (document.body.scrollWidth > innerWidth + 1)
              failures.push('page overflow');
            for (const element of document.querySelectorAll(
              '[role="button"]',
            )) {
              const box = element.getBoundingClientRect();
              if (
                !box.width ||
                box.bottom < 0 ||
                box.top > innerHeight ||
                element.closest('[aria-hidden="true"]')
              )
                continue;
              let horizontal = false;
              for (
                let parent = element.parentElement;
                parent;
                parent = parent.parentElement
              ) {
                if (
                  ['auto', 'scroll'].includes(
                    getComputedStyle(parent).overflowX,
                  )
                )
                  horizontal = true;
              }
              if (
                !horizontal &&
                (box.left < -1 ||
                  box.right > innerWidth + 1 ||
                  element.scrollWidth > element.clientWidth + 2)
              )
                failures.push(element.innerText);
            }
            return failures;
          });
          assert.deepEqual(overflow, [], screen + ' horizontal clipping');
          if (
            captureScreenshots &&
            (!screenshotLocale || locale === screenshotLocale) &&
            (!screenshotScreens.length || screenshotScreens.includes(screen))
          )
            await page.screenshot({
              path: path.join(
                outputDir,
                `${locale}-${width}-${expand ? 'expanded' : 'normal'}-${screen}.png`,
              ),
            });
          result.screens.push(screen);
        };
        const selectLanguage = async (from, to, settings = false) => {
          const messages = catalogs[from];
          const language = messages['language.title'];
          await page
            .getByRole('button', {
              name:
                settings && caucasus
                  ? `${language} ${localeRegistry[from].nativeName}`
                  : language,
              exact: !settings || caucasus,
            })
            .click();
          const wheel = page.getByRole('slider', { name: language });
          const row = wheel
            .getByText(contains(localeRegistry[to].nativeName))
            .first();
          await wheel.waitFor();
          if (!(await row.count())) {
            const choices = [...locales].sort((a, b) =>
              localeRegistry[a].nativeName.localeCompare(
                localeRegistry[b].nativeName,
                'en',
              ),
            );
            const target = choices.indexOf(to);
            const rowHeight = (
              await page.getByTestId('wheel-selection-lines').boundingBox()
            )?.height;
            assert.ok(
              rowHeight && target >= 0,
              'Language wheel geometry and target',
            );
            // The cyclic list can still be applying its initial offset when
            // the slider becomes visible. Use the physical row and retry until
            // the desired logical row has been rendered.
            await row
              .waitFor({ state: 'attached', timeout: 700 })
              .catch(async () => {
                for (
                  let attempt = 0;
                  attempt < 3 && !(await row.count());
                  attempt++
                ) {
                  await wheel.evaluate(
                    (element, { target, rowHeight, count }) => {
                      const current = Math.round(element.scrollTop / rowHeight);
                      const cycle = Math.floor(current / count);
                      element.scrollTop = (cycle * count + target) * rowHeight;
                    },
                    { target, rowHeight, count: choices.length },
                  );
                  await row
                    .waitFor({ state: 'attached', timeout: 1000 })
                    .catch(() => {});
                }
              });
          }
          await row.click();
          await page
            .getByRole('button', {
              name: messages['common.done'],
              exact: true,
            })
            .click();
        };
        try {
          await page.goto(origin);

          if (caucasus) {
            assert.equal(
              await page.evaluate(() => navigator.language),
              deviceTag,
            );
            assert.equal(localeRegistry[locale].nativeName, nativeName);
            const unsupported = await browser.newContext({
              viewport: { width, height: 850 },
              locale: unsupportedTag,
            });
            try {
              await unsupported.route('**/*', (route) => {
                const url = route.request().url();
                if (url.startsWith(origin + '/') || url.startsWith('data:'))
                  return route.continue();
                result.network.push(url);
                return route.abort();
              });
              const comparison = await unsupported.newPage();
              comparison.setDefaultTimeout(12000);
              comparison.on('pageerror', (error) =>
                result.errors.push(error.message),
              );
              await comparison.goto(origin);
              assert.equal(
                await comparison.evaluate(() => navigator.language),
                unsupportedTag,
              );
              const english = expand ? expandedCatalogs.en : catalogs.en;
              await comparison
                .getByRole('textbox', {
                  name: english['onboarding.name'],
                  exact: true,
                })
                .waitFor();
              await comparison.waitForFunction(
                () => document.documentElement.lang === 'en',
              );
              result[scriptLabel + 'UnsupportedScriptFallback'] = [
                unsupportedTag,
                'en',
              ];
            } finally {
              await unsupported.close();
            }
          }

          if (uzbek) {
            assert.equal(
              await page.evaluate(() => navigator.language),
              'uz-Latn-UZ',
            );
            assert.equal(localeRegistry.uz.nativeName, 'Oʻzbekcha');
          }

          if (irish) {
            assert.equal(
              await page.evaluate(() => navigator.language),
              'ga-IE',
            );
            const englishIreland = await browser.newContext({
              viewport: { width, height: 850 },
              locale: 'en-IE',
            });
            try {
              await englishIreland.route('**/*', (route) => {
                const url = route.request().url();
                if (url.startsWith(origin + '/') || url.startsWith('data:'))
                  return route.continue();
                result.network.push(url);
                return route.abort();
              });
              const comparison = await englishIreland.newPage();
              comparison.setDefaultTimeout(12000);
              comparison.on('pageerror', (error) =>
                result.errors.push(error.message),
              );
              await comparison.goto(origin);
              const english = expand ? expandedCatalogs.en : catalogs.en;
              await comparison
                .getByRole('textbox', {
                  name: english['onboarding.name'],
                  exact: true,
                })
                .waitFor();
              assert.equal(
                await comparison.evaluate(() => navigator.language),
                'en-IE',
              );
              await comparison.waitForFunction(
                () => document.documentElement.lang === 'en',
              );
              result.englishIrelandSystemLocale = 'en';
            } finally {
              await englishIreland.close();
            }
          }
          if (locale === 'th' && !expand) {
            await page
              .getByRole('button', {
                name: catalogs.en['language.title'],
                exact: true,
              })
              .click();
            await page
              .getByRole('slider', { name: catalogs.en['language.title'] })
              .getByText(/🇹🇭.*ไทย/)
              .first()
              .click();
            await page
              .getByRole('button', {
                name: catalogs.en['common.done'],
                exact: true,
              })
              .click();
            await page.waitForFunction(
              () =>
                JSON.parse(
                  localStorage.getItem('cresum_language_preference_v1'),
                ).preference === 'th',
            );
            result.manualLanguageSelected = true;
          }
          if ((taiwan || regionalLocale) && !expand) {
            await selectLanguage('en', locale);
            await page
              .getByRole('textbox', {
                name: text('onboarding.name'),
                exact: true,
              })
              .waitFor();
            if (irish) {
              await page.waitForFunction(
                () =>
                  document.documentElement.lang === 'ga-IE' &&
                  JSON.parse(
                    localStorage.getItem('cresum_language_preference_v1'),
                  )?.preference === 'ga',
              );
              result.irishExplicitLanguagePicker = true;
            } else if (uzbek) {
              await page.waitForFunction(
                () =>
                  document.documentElement.lang === 'uz-Latn-UZ' &&
                  JSON.parse(
                    localStorage.getItem('cresum_language_preference_v1'),
                  )?.preference === 'uz',
              );
              result.uzbekExplicitLanguagePicker = 'Oʻzbekcha';
            } else if (caucasus) {
              await page.waitForFunction(
                ({ expected, code }) =>
                  document.documentElement.lang === expected &&
                  JSON.parse(
                    localStorage.getItem('cresum_language_preference_v1'),
                  )?.preference === code,
                { expected: formatLocaleTag(locale), code: locale },
              );
              result[scriptLabel + 'ExplicitLanguagePicker'] =
                localeRegistry[locale].nativeName;
            }
            await page.reload();
            await page
              .getByRole('textbox', {
                name: text('onboarding.name'),
                exact: true,
              })
              .waitFor();
            await button('language.title').click();
            await page
              .getByRole('button', { name: contains(text('language.system')) })
              .click();
            await button('common.done').click();
            await page.waitForFunction(
              () =>
                JSON.parse(
                  localStorage.getItem('cresum_language_preference_v1'),
                ).preference === 'system',
            );
            if (taiwan) result.taiwanDeviceLanguage = true;
            else if (bokmal) result.bokmalDeviceLanguage = true;
            else if (finnish) result.finnishDeviceLanguage = true;
            else if (danish) result.danishDeviceLanguage = true;
            else if (czech) result.czechDeviceLanguage = true;
            else if (
              slovak ||
              bulgarian ||
              serbian ||
              estonian ||
              latvian ||
              albanian ||
              catalan ||
              irish ||
              uzbek ||
              caucasus ||
              kazakh ||
              icelandic ||
              belarusian ||
              lithuanian ||
              slovenian
            ) {
              await page
                .getByRole('textbox', {
                  name: text('onboarding.name'),
                  exact: true,
                })
                .waitFor();
              if (serbian) result.serbianDeviceLanguage = true;
              else if (slovenian) result.slovenianDeviceLanguage = true;
              else if (estonian) result.estonianDeviceLanguage = true;
              else if (latvian) result.latvianDeviceLanguage = true;
              else if (albanian || icelandic)
                result[
                  (albanian ? 'albanian' : 'icelandic') + 'DeviceLanguage'
                ] = true;
              else if (belarusian) result.belarusianDeviceLanguage = true;
              else if (kazakh) result.kazakhDeviceLanguage = true;
              else if (catalan) result.catalanDeviceLanguage = true;
              else if (irish) {
                await page.waitForFunction(
                  () => document.documentElement.lang === 'ga-IE',
                );
                result.irishSystemLocale = 'ga-IE';
              } else if (uzbek) {
                await page.waitForFunction(
                  () => document.documentElement.lang === 'uz-Latn-UZ',
                );
                result.uzbekSystemLocale = 'uz-Latn-UZ';
              } else if (caucasus) {
                await page.waitForFunction(
                  ({ expected, code }) =>
                    document.documentElement.lang === expected,
                  { expected: formatLocaleTag(locale), code: locale },
                );
                result[scriptLabel + 'SystemLocale'] = formatLocaleTag(locale);
              } else if (lithuanian) result.lithuanianDeviceLanguage = true;
              else if (bulgarian) result.bulgarianDeviceLanguage = true;
              else result.slovakDeviceLanguage = true;
            } else if (croatian) result.croatianDeviceLanguage = true;
            else result.portugueseDeviceLanguage = true;
          }
          if (verifyRtlRoundTrip || danish || czech || portuguese) {
            const expectDirection = async (dir) => {
              const header = page.getByTestId('brand-header');
              await header.waitFor({ state: 'visible' });
              await page.waitForFunction(
                (expected) => {
                  const node = document.querySelector(
                    '[data-testid="brand-header"]',
                  );
                  return node && getComputedStyle(node).direction === expected;
                },
                dir,
                { polling: 100 },
              );
            };
            if (!expand) {
              await expectDirection('ltr');
              const alternate =
                offlineWorkout && !hebrew && !persian ? 'ur' : 'en';
              if (!danish && !czech && !portuguese)
                await selectLanguage('en', locale);
              if (portuguese) {
                const other = locale === 'pt-PT' ? 'pt-BR' : 'pt-PT';
                await selectLanguage(locale, other);
                await selectLanguage(other, locale);
                await page.reload();
                await page
                  .getByRole('textbox', {
                    name: text('onboarding.name'),
                    exact: true,
                  })
                  .waitFor();
              }
              await expectDirection(localeRegistry[locale].direction);
              await selectLanguage(locale, alternate);
              await expectDirection(localeRegistry[alternate].direction);
              await selectLanguage(alternate, locale);
              await expectDirection(localeRegistry[locale].direction);
              result.manualRtlRoundTrip = true;
            } else {
              await expectDirection(localeRegistry[locale].direction);
            }
            if (locale === 'ur') result.urduRtl = true;
            if (hebrew) result.hebrewRtl = true;
            if (persian) result.persianRtl = true;
            if (locale === 'te') result.teluguLtr = true;
            if (locale === 'ta') result.tamilLtr = true;
          }
          const nameInput = page.getByRole('textbox', {
            name: text('onboarding.name'),
            exact: true,
          });
          await nameInput.waitFor();
          await page.waitForFunction(
            (expected) => document.documentElement.lang === expected,
            formatLocaleTag(locale),
          );
          assert.equal(await button('onboarding.continue').isDisabled(), true);
          const tagline = await page.getByTestId('brand-tagline').boundingBox();
          const languageControl = await button('language.title').boundingBox();
          assert.ok(
            tagline && languageControl,
            'Onboarding header and language control',
          );
          assert.ok(
            tagline.x + tagline.width <= languageControl.x + 1 ||
              languageControl.x + languageControl.width <= tagline.x + 1,
            'Onboarding tagline clears the language control',
          );
          result.onboardingHeaderClear = true;
          await capture('onboarding-welcome');
          await nameInput.fill('QA Athlete');
          await button('onboarding.continue').click();
          await button('character.male').click();
          await capture('onboarding-character');
          await button('onboarding.continue').click();
          await button('onboarding.height').waitFor();
          await capture('onboarding-body');
          if (irish || armenian) {
            await button('onboarding.birth').click();
            const monthWheel = page.getByRole('slider', {
              name: text('date.month'),
              exact: true,
            });
            const month = await page.evaluate(() => new Date().getMonth());
            const expected = (
              armenian
                ? [
                    'հունվար',
                    'փետրվար',
                    'մարտ',
                    'ապրիլ',
                    'մայիս',
                    'հունիս',
                    'հուլիս',
                    'օգոստոս',
                    'սեպտեմբեր',
                    'հոկտեմբեր',
                    'նոյեմբեր',
                    'դեկտեմբեր',
                  ]
                : [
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
                  ]
            )[month];
            // React Native Web exposes the wheel label and rendered choices,
            // but ScrollView does not reflect accessibilityValue on this DOM.
            await monthWheel.waitFor();
            await monthWheel.getByText(expected, { exact: true }).waitFor();
            const screen = armenian ? 'armenian' : 'irish';
            result[screen + 'BirthdayWheel'] = expected;
            await capture(screen + '-birthday-wheel');
            await button('common.cancel').click();
            await monthWheel.waitFor({ state: 'hidden' });
          }
          if (taiwan) {
            await button('onboarding.birth').click();
            await page
              .getByRole('slider', { name: text('date.month'), exact: true })
              .waitFor();
            await capture('onboarding-birthday-wheel');
            await button('common.done').click();
            await button('onboarding.continue').click();
          } else await button('onboarding.skipForNow').click();
          await button('onboarding.findProgram', false).click();
          await capture('onboarding-goal');
          await button('onboarding.muscle', false).click();
          await button('onboarding.configureSchedule').waitFor();
          await capture('onboarding-program');
          await button('onboarding.configureSchedule').click();
          const done = button('common.done');
          assert.equal(await done.isDisabled(), true);
          await capture('onboarding-schedule');
          const weekday = (new Date().getDay() + 6) % 7;
          const selectedDays = [0, 2, 4].map(
            (offset) => (weekday + offset) % 7,
          );
          for (const day of selectedDays)
            await page.getByTestId(`program-weekday-${day}`).click();
          assert.equal(await done.isEnabled(), true);
          await done.click();
          await button('onboarding.welcomeOk').click();
          await page
            .getByRole('tab', { name: contains(text('nav.profile')) })
            .waitFor();
          const accepted = await page.evaluate(() => ({
            onboarding: JSON.parse(
              localStorage.getItem('cresum_onboarding_v1'),
            ),
            program: JSON.parse(
              localStorage.getItem('cresum_training_program_v1'),
            ),
            core: JSON.parse(localStorage.getItem('fitflow_state_v1')),
          }));
          assert.equal(accepted.onboarding.status, 'completed');
          if (taiwan) {
            assert.match(
              accepted.onboarding.answers.dateOfBirth,
              /^\d{4}-\d{2}-\d{2}$/,
            );
            result.taiwanSavedBirthday =
              accepted.onboarding.answers.dateOfBirth;
          }
          assert.equal(accepted.onboarding.answers.displayName, 'QA Athlete');
          assert.equal(accepted.onboarding.answers.artworkModel, 'male');
          assert.equal(accepted.onboarding.answers.goal, 'build_muscle');
          assert.equal(accepted.onboarding.answers.experience, 'beginner');
          assert.deepEqual(
            accepted.onboarding.answers.scheduleWeekdays,
            selectedDays,
          );
          assert.equal(accepted.program.pending, null);
          const assignment = accepted.program.assignment;
          assert.equal(assignment.program.id, 'starter-build-muscle');
          assert.equal(assignment.reducedFirstSession, false);
          assert.ok(assignment.templates.length > 0);
          for (const template of assignment.templates) {
            assert.deepEqual(
              accepted.core.templates.find((item) => item.id === template.id),
              template,
              'Accepted program templates match persisted Core',
            );
          }
          assert.equal(accepted.core.activeWorkout, null);
          assert.deepEqual(accepted.core.history, []);
          await page.reload();
          await page
            .getByRole('tab', { name: contains(text('nav.profile')) })
            .waitFor();
          const restored = await page.evaluate(() => ({
            onboarding: JSON.parse(
              localStorage.getItem('cresum_onboarding_v1'),
            ),
            program: JSON.parse(
              localStorage.getItem('cresum_training_program_v1'),
            ),
            core: JSON.parse(localStorage.getItem('fitflow_state_v1')),
          }));
          assert.deepEqual(
            restored,
            accepted,
            'Reload retains onboarding, assignment identity and templates',
          );
          result.onboarding = {
            goal: 'build_muscle',
            experience: 'beginner',
            reducedFirstSession: false,
            acceptedWithoutStartingWorkout: true,
            reloadUnchanged: true,
          };
          await capture('onboarding-reloaded');
          const planStart = (slot = 0) =>
            page.getByTestId('home-drag-primary').getByRole('button', {
              name: text('home.startNamed', {
                name: [
                  text('onboarding.muscle'),
                  text('onboarding.workoutIndex', { index: slot + 1 }),
                ].join(' · '),
              }),
              exact: true,
            });
          const moveToProgramDay = async (slotIndex) => {
            const day = new Date(`${assignment.startDate}T12:00:00`);
            day.setDate(
              day.getDate() + assignment.program.schedule[0][slotIndex].offset,
            );
            if (irish || persian) await page.clock.setSystemTime(day);
            else await page.clock.setFixedTime(day);
            await page.reload();
          };
          const readProgramState = () =>
            page.evaluate(() => ({
              onboarding: JSON.parse(
                localStorage.getItem('cresum_onboarding_v1'),
              ),
              program: JSON.parse(
                localStorage.getItem('cresum_training_program_v1'),
              ),
              core: JSON.parse(localStorage.getItem('fitflow_state_v1')),
            }));
          const assertProgramSession = (snapshot, slotIndex, reduced) => {
            const session = snapshot.core.activeWorkout;
            const template = assignment.templates[slotIndex];
            assert.equal(session.templateId, template.id);
            assert.equal(session.name, template.name);
            assert.equal(session.programSlot.assignmentId, assignment.id);
            assert.equal(session.programSlot.weekIndex, 0);
            assert.equal(session.programSlot.slotIndex, slotIndex);
            assert.deepEqual(
              session.exercises.map((item) => item.libraryId),
              template.exerciseIds,
            );
            session.exercises.forEach((exercise, index) => {
              const planned = template.plannedExercises[index];
              assert.equal(exercise.sets.length, reduced ? 1 : planned.sets);
              assert.deepEqual(
                exercise.target,
                planned.target,
                'Program targets retain exact authored values',
              );
              for (const set of exercise.sets) {
                assert.equal(set.weight, '', 'No working weight invented');
                assert.equal(
                  set.reps,
                  '',
                  'Targets are not logged repetitions',
                );
                assert.equal(set.completedAt, undefined);
              }
            });
            assert.deepEqual(
              snapshot.program,
              accepted.program,
              'Starting never mutates the assignment',
            );
            assert.deepEqual(snapshot.onboarding, accepted.onboarding);
            assert.deepEqual(
              snapshot.core.templates,
              accepted.core.templates,
              'Reduction never rewrites saved templates',
            );
            assert.deepEqual(snapshot.core.history, []);
            return session;
          };
          const discardProgramSession = async () => {
            await button('workout.discard').click();
            await button('workout.keepTraining').waitFor();
            await page
              .getByRole('dialog')
              .getByRole('button', {
                name: text('workout.discard'),
                exact: true,
              })
              .click();
            await button('workout.keepTraining').waitFor({ state: 'hidden' });
            assert.deepEqual(
              await readProgramState(),
              accepted,
              'Discard restores unchanged program/Core baseline',
            );
            await page
              .getByRole('tab', { name: contains(text('nav.home')) })
              .click();
          };
          await planStart().click();
          await page
            .getByRole('button', {
              name: text('workout.editWeight', { index: 1 }),
              exact: true,
            })
            .waitFor();
          const firstSnapshot = await readProgramState();
          const firstSession = assertProgramSession(firstSnapshot, 0, false);
          assert.equal(firstSession.programSlot.date, assignment.startDate);
          await capture('program-first-session');
          await page.reload();
          const programResume = page.getByRole('button', {
            name: text('home.resume', { name: firstSession.name }),
            exact: true,
          });
          await programResume.waitFor();
          assert.deepEqual(
            await readProgramState(),
            firstSnapshot,
            'Reload retains first session identity and targets',
          );
          await programResume.click();
          await button('workout.addSet').waitFor();
          await capture('program-first-resumed');
          await discardProgramSession();
          await button('onboarding.weeklySchedule').click();
          await page.getByRole('radio').nth(1).click();
          assert.equal(
            await page
              .getByRole('button', {
                name: text('plan.start', {
                  key: assignment.program.days[1].key,
                }),
                exact: true,
              })
              .count(),
            0,
            'A future slot cannot be started in advance',
          );
          await moveToProgramDay(1);
          await planStart(1).click();
          await button('workout.addSet').waitFor();
          const regularSnapshot = await readProgramState();
          const regularSession = assertProgramSession(
            regularSnapshot,
            1,
            false,
          );
          assert.notEqual(regularSession.id, firstSession.id);
          assert.ok(
            regularSession.exercises.some(
              (exercise) => exercise.sets.length > 1,
            ),
            'The next slot keeps its authored sets',
          );
          const secondDate = new Date(`${assignment.startDate}T12:00:00`);
          secondDate.setDate(secondDate.getDate() + 2);
          assert.equal(
            regularSession.programSlot.date,
            `${secondDate.getFullYear()}-${String(secondDate.getMonth() + 1).padStart(2, '0')}-${String(secondDate.getDate()).padStart(2, '0')}`,
          );
          await capture('program-next-session');
          await discardProgramSession();
          await capture('program-after-discard');
          await moveToProgramDay(0);
          result.programStart = {
            firstSlotSetsPerExercise: 1,
            laterSlotUsesAuthoredSets: true,
            targetsUnchanged: true,
            reloadIdentityRetained: true,
            noInventedWeightsOrHistory: true,
          };
          await capture('home');
          await page
            .getByRole('tab', { name: contains(text('nav.profile')) })
            .click();
          await button('profile.myWorkouts', false).waitFor();
          if (
            (locale === 'ta' || locale === 'hu' || taiwan || regionalLocale) &&
            !expand
          ) {
            const dataBeforeSwitch = await readProgramState();
            await selectLanguage(locale, 'en', true);
            await selectLanguage('en', locale, true);
            await page.waitForFunction(
              (expected) =>
                JSON.parse(
                  localStorage.getItem('cresum_language_preference_v1'),
                ).preference === expected,
              locale,
            );
            assert.deepEqual(await readProgramState(), dataBeforeSwitch);
            if (taiwan) result.taiwanSettingsSelection = true;
            else if (bokmal) result.bokmalSettingsSelection = true;
            else if (finnish) result.finnishSettingsSelection = true;
            else if (danish) result.danishSettingsSelection = true;
            else if (czech) result.czechSettingsSelection = true;
            else if (portuguese) result.portugueseSettingsSelection = true;
            else if (
              locale === 'hu' ||
              croatian ||
              slovak ||
              bulgarian ||
              serbian ||
              slovenian ||
              estonian ||
              latvian ||
              albanian ||
              catalan ||
              irish ||
              uzbek ||
              caucasus ||
              kazakh ||
              icelandic ||
              belarusian ||
              lithuanian
            ) {
              await page.reload();
              await page
                .getByRole('tab', { name: contains(text('nav.profile')) })
                .click();
              await button('profile.myWorkouts', false).waitFor();
              assert.deepEqual(await readProgramState(), dataBeforeSwitch);
              if (serbian) result.serbianSettingsSelectionPersists = true;
              else if (slovenian)
                result.slovenianSettingsSelectionPersists = true;
              else if (estonian)
                result.estonianSettingsSelectionPersists = true;
              else if (latvian) result.latvianSettingsSelectionPersists = true;
              else if (albanian || icelandic)
                result[
                  (albanian ? 'albanian' : 'icelandic') +
                    'SettingsSelectionPersists'
                ] = true;
              else if (belarusian)
                result.belarusianSettingsSelectionPersists = true;
              else if (kazakh) result.kazakhSettingsSelectionPersists = true;
              else if (catalan) result.catalanSettingsSelectionPersists = true;
              else if (irish) {
                await page.waitForFunction(
                  () => document.documentElement.lang === 'ga-IE',
                );
                result.irishSettingsSelectionPersists = true;
              } else if (uzbek) {
                await page.waitForFunction(
                  () =>
                    document.documentElement.lang === 'uz-Latn-UZ' &&
                    JSON.parse(
                      localStorage.getItem('cresum_language_preference_v1'),
                    )?.preference === 'uz',
                );
                result.uzbekSettingsSelectionPersists = true;
              } else if (caucasus) {
                await page.waitForFunction(
                  ({ expected, code }) =>
                    document.documentElement.lang === expected &&
                    JSON.parse(
                      localStorage.getItem('cresum_language_preference_v1'),
                    )?.preference === code,
                  { expected: formatLocaleTag(locale), code: locale },
                );
                result[scriptLabel + 'SettingsSelectionPersists'] = true;
              } else if (lithuanian)
                result.lithuanianSettingsSelectionPersists = true;
              else if (bulgarian)
                result.bulgarianSettingsSelectionPersists = true;
              else if (slovak) result.slovakSettingsSelectionPersists = true;
              else if (croatian)
                result.croatianSettingsSelectionPersists = true;
              else result.hungarianSettingsSelectionPersists = true;
            } else result.tamilSettingsSelection = true;
          }
          await page
            .getByText(text('profile.version', { version: displayVersion }), {
              exact: true,
            })
            .waitFor();
          await capture('profile');
          await button('profile.myWorkouts', false).click();
          await button('templates.create').waitFor();
          await capture('plans');
          await button('templates.create').click();
          await page
            .getByRole('textbox', { name: text('editor.name'), exact: true })
            .fill('QA-localized-plan');
          await button('editor.next').click();
          if (offlineWorkout) {
            await page
              .getByRole('textbox', {
                name: text('library.searchLabel'),
                exact: true,
              })
              .waitFor();
            await context.setOffline(true);
            assert.equal(await page.evaluate(() => navigator.onLine), false);
            if (taiwan || regionalLocale) {
              const query = page.getByRole('textbox', {
                name: text('library.searchLabel'),
                exact: true,
              });
              const queries = bulgarian
                ? [
                    ['мъртва тяга', 'barbell-deadlift'],
                    ['klek s shtanga', 'barbell-back-squat'],
                    ['ротари торсо', 'rotary-torso'],
                    [
                      'седяща гръбна екстензия на машина',
                      'machine-seated-back-extension',
                    ],
                    [
                      'обратни коремни преси',
                      'bodyweight-floor-reverse-crunch',
                    ],
                  ]
                : slovak
                  ? [
                      ['rotácia trupu na stroji', 'rotary-torso'],
                      [
                        'chrbtove extenzie na stroji',
                        'machine-seated-back-extension',
                      ],
                      ['drepy bez závažia', 'bodyweight-squat'],
                      ['výpady dozadu s činkami', 'dumbbell-reverse-lunge'],
                      [
                        'prinoženie na kladke v stoji',
                        'standing-cable-hip-adduction',
                      ],
                    ]
                  : croatian
                    ? [
                        ['obični čučnjevi bez težine', 'bodyweight-squat'],
                        ['obicni cucnjevi bez tezine', 'bodyweight-squat'],
                        [
                          'obrnuti iskoraci bez utega',
                          'bodyweight-reverse-lunge',
                        ],
                        [
                          'obrnuti iskoraci s bučicama',
                          'dumbbell-reverse-lunge',
                        ],
                        ['GHD pregib za stražnju ložu', 'glute-ham-raise'],
                      ]
                    : portuguese
                      ? locale === 'pt-PT'
                        ? [
                            ['passadeira', 'treadmill-walking'],
                            ['peso morto', 'barbell-deadlift'],
                            ['supino plano', 'barbell-bench-press'],
                            ['elevacoes na barra', 'pull-up'],
                            ['prensa de pernas', 'leg-press'],
                          ]
                        : [
                            ['esteira', 'treadmill-walking'],
                            ['levantamento terra', 'barbell-deadlift'],
                            ['supino reto', 'barbell-bench-press'],
                            ['prensa de pernas', 'leg-press'],
                          ]
                      : czech
                        ? [
                            ['dřep', 'barbell-back-squat'],
                            ['drep', 'barbell-back-squat'],
                            ['bench press', 'barbell-bench-press'],
                            ['tlak na lavici', 'barbell-bench-press'],
                            ['leg press', 'leg-press'],
                            ['tlak nohama', 'leg-press'],
                            ['běžecký pás', 'treadmill-walking'],
                            ['bezecky pas', 'treadmill-walking'],
                          ]
                        : danish
                          ? [
                              ['bænkpres', 'barbell-bench-press'],
                              ['baenkpres', 'barbell-bench-press'],
                              ['håndvægte', 'dumbbell-lateral-raise'],
                              ['haandvaegte', 'dumbbell-lateral-raise'],
                              ['løbebånd', 'treadmill-walking'],
                              ['loebebaand', 'treadmill-walking'],
                              ['benpres', 'leg-press'],
                              ['motionscykel', 'upright-stationary-bike'],
                            ]
                          : finnish
                            ? [
                                ['JALKAPRÄSSI', 'leg-press'],
                                ['ylätalja', 'lat-pulldown'],
                                ['KUNTOPYORA', 'upright-stationary-bike'],
                                [
                                  'ylätaljaveto V-kahvalla',
                                  'lat-pulldown-close-neutral-v-handle',
                                ],
                              ]
                            : bokmal
                              ? [
                                  ['KNEBØY', 'barbell-back-squat'],
                                  ['nedtrekk', 'lat-pulldown'],
                                  ['beinpress', 'leg-press'],
                                  [
                                    'nedtrekk med V-håndtak',
                                    'lat-pulldown-close-neutral-v-handle',
                                  ],
                                ]
                              : [
                                  ['槓鈴臥推', 'barbell-bench-press'],
                                  [
                                    '三角握把下拉',
                                    'lat-pulldown-close-neutral-v-handle',
                                  ],
                                  ['跑步機', 'treadmill-walking'],
                                ];
              let localizedQueries = serbian
                ? [
                    ['мртво дизање', 'barbell-deadlift'],
                    ['mrtvo dizanje', 'barbell-deadlift'],
                    ['cucanj sa sipkom na ledjima', 'barbell-back-squat'],
                    ['GHD подизање', 'glute-ham-raise'],
                    ['obrnuti trbusnjak', 'bodyweight-floor-reverse-crunch'],
                  ]
                : icelandic
                  ? [
                      ['hnebeygja an loda', 'bodyweight-squat'],
                      ['andlitstog með kaðli', 'cable-rope-face-pull'],
                    ]
                  : albanian
                    ? [
                        ['mbledhje pa pesha', 'bodyweight-squat'],
                        ['ngritje ne GHD', 'glute-ham-raise'],
                        [
                          'perkulje barku e kundert me ngritje legeni',
                          'bodyweight-floor-reverse-crunch',
                        ],
                      ]
                    : latvian
                      ? [['pietupieni bez svara', 'bodyweight-squat']]
                      : estonian
                        ? [
                            ['kükk', 'bodyweight-squat'],
                            ['kukk', 'bodyweight-squat'],
                            ['joutomme', 'barbell-deadlift'],
                            ['Rumeenia jõutõmme', 'barbell-romanian-deadlift'],
                            ['ühe jalaga jõutõmme', 'single-leg-dumbbell-rdl'],
                            ['lamades surumine', 'barbell-bench-press'],
                          ]
                        : lithuanian
                          ? [
                              ['mirties trauka', 'barbell-deadlift'],
                              [
                                'rumuniska trauka su stanga',
                                'barbell-romanian-deadlift',
                              ],
                              [
                                'rumuniska mirties trauka viena koja su hanteliais',
                                'single-leg-dumbbell-rdl',
                              ],
                              [
                                'stangos spaudimas gulint',
                                'barbell-bench-press',
                              ],
                              [
                                'pritupimas su stanga ant peciu',
                                'barbell-back-squat',
                              ],
                            ]
                          : slovenian
                            ? [
                                ['počepi', 'bodyweight-squat'],
                                ['pocepi', 'bodyweight-squat'],
                                ['bolgarski pocepi', 'bulgarian-split-squat'],
                                [
                                  'potisk s palico na ravni klopi',
                                  'barbell-bench-press',
                                ],
                                [
                                  'posevni potisk s palico',
                                  'incline-barbell-bench-press',
                                ],
                                [
                                  'obratni trebusnjaki',
                                  'bodyweight-floor-reverse-crunch',
                                ],
                              ]
                            : queries;
              if (belarusian)
                localizedQueries = [
                  'barbell-deadlift',
                  'bodyweight-squat',
                  'bodyweight-floor-reverse-crunch',
                ].map((id) => [aliases.be.exercise[id][0], id]);
              if (kazakh)
                localizedQueries = [
                  'barbell-deadlift',
                  'bodyweight-squat',
                  'bodyweight-floor-reverse-crunch',
                ].map((id) => [aliases.kk.exercise[id][0], id]);
              if (hebrew)
                localizedQueries = [
                  ['סקוואט ללא משקולות', 'bodyweight-squat'],
                  ['סְקְוָואט ללא משקולות', 'bodyweight-squat'],
                  [
                    aliases.he.exercise['barbell-deadlift'][0],
                    'barbell-deadlift',
                  ],
                ];
              if (catalan)
                localizedQueries = [
                  ['fons en barres paralleles', 'parallel-bar-dip'],
                  [
                    aliases.ca.exercise['barbell-deadlift'][0],
                    'barbell-deadlift',
                  ],
                  [
                    aliases.ca.exercise['bodyweight-squat'][0],
                    'bodyweight-squat',
                  ],
                ];
              if (irish) {
                const term = 'síneadh tríchinn anuas ón ulóg ard';
                const id = 'cable-triceps-pushdown';
                assert.ok(
                  aliases.ga.exercise[id].includes(term),
                  'Exact Irish exercise alias',
                );
                localizedQueries = [[term, id]];
              }
              if (uzbek) {
                const term = 'Smitda qiya koʻkrak pressi';
                const id = 'incline-smith-machine-press';
                assert.ok(
                  aliases.uz.exercise[id].includes(term),
                  'Exact Uzbek exercise alias',
                );
                localizedQueries = [
                  term,
                  term.replaceAll('ʻ', "'"),
                  term.replaceAll('ʻ', '’'),
                ].map((query) => [query, id]);
              }
              if (caucasus) {
                const id = 'incline-smith-machine-press';
                const title = catalogs[locale]['catalog.exercise.' + id];
                const term = aliases[locale].exercise[id].find(
                  (candidate) => candidate !== title,
                );
                assert.ok(
                  term,
                  'A localized exercise synonym distinct from the label',
                );
                localizedQueries = [[term, id]];
              }
              for (const [term, exercise] of localizedQueries) {
                await query.fill(term);
                await page
                  .getByRole('button', {
                    name: text('library.techniqueFor', {
                      name: text(`catalog.exercise.${exercise}`),
                    }),
                    exact: true,
                  })
                  .first()
                  .waitFor();
              }
              if (taiwan) result.taiwanOfflineSearch = true;
              else if (bokmal) result.bokmalOfflineSearch = true;
              else if (finnish) result.finnishOfflineSearch = true;
              else if (danish) result.danishOfflineSearch = true;
              else if (czech) result.czechOfflineSearch = true;
              else if (serbian) result.serbianOfflineSearch = true;
              else if (hebrew) result.hebrewOfflineSearch = true;
              else if (slovenian) result.slovenianOfflineSearch = true;
              else if (estonian) result.estonianOfflineSearch = true;
              else if (latvian) result.latvianOfflineSearch = true;
              else if (albanian || icelandic)
                result[
                  (albanian ? 'albanian' : 'icelandic') + 'OfflineSearch'
                ] = true;
              else if (belarusian) result.belarusianOfflineSearch = true;
              else if (kazakh) result.kazakhOfflineSearch = true;
              else if (catalan) result.catalanOfflineSearch = true;
              else if (irish)
                result.irishOfflineExerciseSearch = localizedQueries[0];
              else if (uzbek)
                result.uzbekOfflineExerciseSearch = localizedQueries;
              else if (caucasus)
                result[scriptLabel + 'OfflineExerciseSearch'] =
                  localizedQueries;
              else if (lithuanian) result.lithuanianOfflineSearch = true;
              else if (bulgarian) result.bulgarianOfflineSearch = true;
              else if (slovak) result.slovakOfflineSearch = true;
              else if (croatian) result.croatianOfflineSearch = true;
              else result.portugueseOfflineSearch = true;
            }
          }
          await page
            .getByRole('textbox', {
              name: text('library.searchLabel'),
              exact: true,
            })
            .fill(synonym);
          if (
            [
              'fi',
              'nb',
              'nl',
              'sv',
              'th',
              'ur',
              'te',
              'ta',
              'zh-Hant',
              'hr',
              'sk',
              'bg',
              'sr-Cyrl',
              'sr-Latn',
              'lt',
              'sl',
            ].includes(locale)
          ) {
            const all = text('library.all');
            const dumbbell = text('catalog.equipment.dumbbell');
            const equipmentFilter = (label) =>
              page.getByRole('button', {
                name: text('library.filterEquipment', { label }),
                exact: true,
              });
            await equipmentFilter(all).click();
            await page
              .getByRole('slider', {
                name: text('library.equipment'),
                exact: true,
              })
              .getByText(dumbbell, { exact: true })
              .first()
              .click();
            await button('common.done').click();
            await equipmentFilter(dumbbell).waitFor();
            result.searchEquipment = 'dumbbell';
          }
          await page
            .getByRole('button', {
              name: text('library.addName', {
                name: text('catalog.exercise.dumbbell-lateral-raise'),
              }),
              exact: true,
            })
            .scrollIntoViewIfNeeded();
          await capture('library');
          const coreBeforeGuide = await page.evaluate(() =>
            localStorage.getItem('fitflow_state_v1'),
          );
          await page
            .getByRole('button', {
              name: text('library.techniqueFor', {
                name: text('catalog.exercise.dumbbell-lateral-raise'),
              }),
              exact: true,
            })
            .click();
          await button('technique.close').waitFor();
          await capture('technique');
          for (const field of ['setup', 'movement', 'checks']) {
            const keys = Object.keys(catalog).filter((key) =>
              key.startsWith(`guide.dumbbell-lateral-raise.${field}.`),
            );
            assert.ok(
              keys.length > 0,
              'Technique section has authored guidance',
            );
            for (const key of keys) {
              await page
                .getByText(contains(text(key)))
                .scrollIntoViewIfNeeded();
            }
            await capture(`technique-${field}`);
          }
          await button('technique.mistakes').click();
          assert.equal(
            await button('technique.mistakes').getAttribute('aria-expanded'),
            'true',
          );
          const mistakeKeys = Object.keys(catalog).filter((key) =>
            key.startsWith('guide.dumbbell-lateral-raise.mistakes.'),
          );
          assert.ok(mistakeKeys.length > 0);
          for (const key of mistakeKeys)
            await page.getByText(contains(text(key))).scrollIntoViewIfNeeded();
          await capture('technique-mistakes');
          await button('technique.sources').click();
          assert.equal(
            await button('technique.sources').getAttribute('aria-expanded'),
            'true',
          );
          await capture('technique-sources');
          await button('technique.showFinish').click();
          assert.equal(
            await button('technique.showFinish').getAttribute('aria-pressed'),
            'true',
          );
          await page
            .getByRole('button', {
              name: text('technique.expand'),
              exact: true,
            })
            .last()
            .click();
          await button('technique.closeViewer').waitFor();
          const viewer = page
            .getByRole('dialog')
            .filter({ has: button('technique.closeViewer') });
          assert.equal(
            await viewer
              .getByRole('button', {
                name: text('technique.showFinish'),
                exact: true,
              })
              .getAttribute('aria-pressed'),
            'true',
          );
          await capture('technique-viewer-finish');
          await viewer
            .getByRole('button', {
              name: text('technique.showStart'),
              exact: true,
            })
            .click();
          assert.equal(
            await viewer
              .getByRole('button', {
                name: text('technique.showStart'),
                exact: true,
              })
              .getAttribute('aria-pressed'),
            'true',
          );
          await capture('technique-viewer-start');
          await button('technique.closeViewer').click();
          await button('technique.closeViewer').waitFor({ state: 'hidden' });
          assert.equal(
            await button('technique.showStart').getAttribute('aria-pressed'),
            'true',
          );
          assert.equal(
            await button('technique.mistakes').getAttribute('aria-expanded'),
            'true',
          );
          assert.equal(
            await button('technique.sources').getAttribute('aria-expanded'),
            'true',
          );
          await button('technique.close').click();
          await button('technique.close').waitFor({ state: 'hidden' });
          assert.equal(
            await page
              .getByRole('textbox', {
                name: text('library.searchLabel'),
                exact: true,
              })
              .inputValue(),
            synonym,
          );
          assert.equal(
            await page.evaluate(() => localStorage.getItem('fitflow_state_v1')),
            coreBeforeGuide,
            'Guide/viewer never write Core',
          );
          result.technique = {
            guideId: 'dumbbell-lateral-raise',
            mistakes: mistakeKeys.length,
            phaseRetained: true,
            searchRetained: true,
            coreUnchanged: true,
          };
          await page
            .getByRole('button', {
              name: text('library.addName', {
                name: text('catalog.exercise.dumbbell-lateral-raise'),
              }),
              exact: true,
            })
            .click();
          await page
            .getByRole('textbox', { name: text('editor.sets'), exact: true })
            .fill('4');
          await page
            .getByRole('textbox', {
              name: text('editor.weightLabel'),
              exact: true,
            })
            .fill(numberLocale(12.5));
          await capture('exercise');
          await button('editor.addExercise').click();
          await button('editor.save').waitFor();
          if (irish || uzbek || caucasus) {
            const id = 'dumbbell';
            const queryText = caucasus
              ? aliases[locale].equipment[id].find(
                  (candidate) =>
                    candidate !== catalogs[locale]['catalog.equipment.' + id],
                )
              : uzbek
                ? 'Qoʻl ganteli'
                : 'meáchan láimhe';
            assert.ok(
              queryText,
              'A localized equipment synonym distinct from the label',
            );
            assert.ok(
              aliases[locale].equipment[id].includes(queryText),
              'Exact localized equipment alias',
            );
            await button('equipment.catalog').click();
            const input = page.getByRole('textbox', {
              name: text('equipment.searchPrompt'),
              exact: true,
            });
            const item = page.getByTestId('catalog-' + id);
            await item.waitFor({ state: 'attached' });
            const other = page.getByTestId('catalog-treadmill-machine');
            await other.waitFor({ state: 'attached' });
            const queries = uzbek
              ? [
                  queryText,
                  queryText.replaceAll('ʻ', "'"),
                  queryText.replaceAll('ʻ', '’'),
                ]
              : [queryText];
            for (const term of queries) {
              if (caucasus) {
                // ScreenModal initially focuses Back. Wait for that handoff
                // before entering text, otherwise it can steal search focus.
                await page
                  .getByRole('dialog')
                  .filter({ has: input })
                  .last()
                  .getByRole('button', {
                    name: text('equipment.cancel'),
                    exact: true,
                  })
                  .evaluate((element) => {
                    if (document.activeElement === element) return;
                    return new Promise((resolve) => {
                      element.addEventListener('focus', resolve, {
                        once: true,
                      });
                      setTimeout(resolve, 750);
                    });
                  });
                await input.click();
                await input.fill(term);
              } else await input.fill(term);
              await other.waitFor({ state: 'hidden' });
              assert.equal(await input.inputValue(), term);
              await item.scrollIntoViewIfNeeded();
              await item.waitFor();
              assert.equal(
                await item.getAttribute('aria-label'),
                text('catalog.equipment.dumbbell'),
              );
            }
            if (uzbek) result.uzbekOfflineEquipmentSearch = { queries, id };
            else if (caucasus)
              result[scriptLabel + 'OfflineEquipmentSearch'] = { queries, id };
            else result.irishOfflineEquipmentSearch = [queryText, id];
            await page
              .getByRole('dialog')
              .filter({ has: input })
              .last()
              .getByRole('button', {
                name: text('equipment.cancel'),
                exact: true,
              })
              .click();
            await input.waitFor({ state: 'hidden' });
          }
          await button('editor.cancel').click();
          await button('editor.keep').waitFor();
          await capture('discard');
          await button('editor.keep').click();
          await button('editor.save').click();
          await page.getByText('QA-localized-plan', { exact: true }).waitFor();
          await capture('saved');
          const raw = await page.evaluate(() =>
            localStorage.getItem('fitflow_state_v1'),
          );
          assertQaPlan(raw);
          const state = () =>
            page.evaluate(() =>
              JSON.parse(localStorage.getItem('fitflow_state_v1')),
            );
          // Fault only the real browser persistence boundary, never app logic.
          const failNextWrite = () =>
            page.evaluate(() => {
              const original = Storage.prototype.setItem;
              window.__cresumQaFaultConsumed = false;
              Storage.prototype.setItem = function (key, value) {
                if (this === localStorage && key === 'fitflow_state_v1') {
                  Storage.prototype.setItem = original;
                  window.__cresumQaFaultConsumed = true;
                  throw Error('QA_STORAGE_FAILURE');
                }
                return original.call(this, key, value);
              };
            });
          const assertFailureConsumed = async () => {
            assert.equal(
              await page.evaluate(() => window.__cresumQaFaultConsumed),
              true,
              'The real Core write must consume the injected failure',
            );
            assert.equal(
              await page
                .getByText('QA_STORAGE_FAILURE', { exact: false })
                .count(),
              0,
              'Internal diagnostics stay out of visible UI',
            );
          };
          const namedButton = (key, params) =>
            page.getByRole('button', {
              name: text(key, params),
              exact: true,
            });
          const editFirst = namedButton('workout.editWeight', { index: 1 });
          const exactWeight = page.getByRole('textbox', {
            name: text('entry.exactWeight'),
            exact: true,
          });
          const exactReps = page.getByRole('textbox', {
            name: text('entry.exactReps'),
            exact: true,
          });
          await page
            .getByRole('button', { name: 'QA-localized-plan', exact: true })
            .click();
          await button('sharing.start').click();
          await editFirst.waitFor();
          const started = await state();
          const session = started.activeWorkout;
          assert.equal(session.name, 'QA-localized-plan');
          assert.equal(session.exercises.length, 1);
          assert.equal(
            session.exercises[0].libraryId,
            'dumbbell-lateral-raise',
          );
          assert.equal(session.exercises[0].name, 'Dumbbell Lateral Raise');
          assert.equal(session.exercises[0].sets.length, 4);
          await capture('workout');

          // Cancel discards only the draft, never the persisted session values.
          await editFirst.click();
          await button('entry.useKeypad').click();
          await exactWeight.fill('99,5');
          await exactReps.fill(numberLocale(7));
          if (locale === 'ur') {
            for (const input of [exactWeight, exactReps]) {
              assert.ok(
                await input.evaluate((element) => {
                  const field = element.getBoundingClientRect();
                  const row = element.parentElement.getBoundingClientRect();
                  return (
                    field.width > 0 &&
                    field.left >= row.left - 1 &&
                    field.right <= row.right + 1
                  );
                }),
                'Keep both exact numeric inputs inside the RTL row',
              );
            }
            result.urduNumericFieldsVisible = true;
          }
          await capture('set-draft');
          await button('entry.cancelLabel').click();
          await exactWeight.waitFor({ state: 'hidden' });
          assert.deepEqual(await state(), started, 'Cancel preserves Core');

          await editFirst.click();
          await button('entry.useKeypad').click();
          const manualWeight =
            portuguese ||
            catalan ||
            hebrew ||
            kazakh ||
            [
              'cs',
              'da',
              'fi',
              'nb',
              'nl',
              'sv',
              'th',
              'ur',
              'te',
              'ta',
              'zh-Hant',
              'hr',
              'sk',
              'bg',
              'sr-Cyrl',
              'sr-Latn',
              'lt',
              'et',
              'lv',
              'sq',
              'is',
              'be',
              'sl',
            ].includes(locale)
              ? 62.5
              : 12.5;
          const manualReps = 8;
          const manualVolumeKg = manualWeight * manualReps;
          const entryLocale = locale === 'th' ? 'th-TH-u-nu-thai' : locale;
          const asciiDigitCase =
            offlineWorkout &&
            (!regionalLocale ||
              danish ||
              czech ||
              portuguese ||
              croatian ||
              slovak ||
              bulgarian ||
              serbian ||
              slovenian ||
              estonian ||
              latvian ||
              albanian ||
              catalan ||
              kazakh ||
              icelandic ||
              belarusian ||
              lithuanian) &&
            width === 390;
          const weightInput =
            uzbek || caucasus
              ? width === 390
                ? '12.5'
                : '12,5'
              : taiwan && !asciiDigitCase
                ? '６２．５'
                : asciiDigitCase
                  ? String(manualWeight)
                  : formatNumber(entryLocale, manualWeight);
          const repsInput =
            taiwan && !asciiDigitCase
              ? '８'
              : asciiDigitCase
                ? String(manualReps)
                : formatNumber(entryLocale, manualReps);
          if (taiwan)
            result.taiwanInput = { weight: weightInput, reps: repsInput };
          if (regionalLocale && !irish && !uzbek && !caucasus) {
            assert.equal(
              weightInput,
              (danish ||
                czech ||
                portuguese ||
                croatian ||
                slovak ||
                bulgarian ||
                serbian ||
                slovenian ||
                estonian ||
                latvian ||
                albanian ||
                catalan ||
                kazakh ||
                icelandic ||
                belarusian ||
                lithuanian) &&
                asciiDigitCase
                ? '62.5'
                : '62,5',
            );
            assert.equal(repsInput, '8');
            const input = { weight: weightInput, reps: repsInput };
            if (bokmal) result.bokmalInput = input;
            else if (finnish) result.finnishInput = input;
            else if (danish) result.danishInput = input;
            else if (czech) result.czechInput = input;
            else if (croatian) result.croatianInput = input;
            else if (slovak) result.slovakInput = input;
            else if (serbian) result.serbianInput = input;
            else if (slovenian) result.slovenianInput = input;
            else if (estonian) result.estonianInput = input;
            else if (latvian) result.latvianInput = input;
            else if (albanian || icelandic)
              result[(albanian ? 'albanian' : 'icelandic') + 'Input'] = input;
            else if (belarusian) result.belarusianInput = input;
            else if (kazakh) result.kazakhInput = input;
            else if (catalan) result.catalanInput = input;
            else if (lithuanian) result.lithuanianInput = input;
            else if (bulgarian) result.bulgarianInput = input;
            else result.portugueseInput = input;
          }
          if (irish) {
            assert.equal(weightInput, '12.5');
            assert.equal(repsInput, '8');
            result.irishInput = { weight: weightInput, reps: repsInput };
          } else if (uzbek) {
            assert.equal(numberLocale(12.5), '12,5');
            assert.equal(formatEntryNumber('uz', '12.5'), '12,5');
            assert.equal(repsInput, '8');
            result.uzbekInput = { weight: weightInput, reps: repsInput };
          } else if (caucasus) {
            assert.equal(numberLocale(12.5), '12,5');
            assert.equal(formatEntryNumber(locale, '12.5'), '12,5');
            assert.equal(repsInput, '8');
            result[scriptLabel + 'Input'] = {
              weight: weightInput,
              reps: repsInput,
            };
          }
          if (locale === 'te')
            result.teluguInput = { weight: weightInput, reps: repsInput };
          if (locale === 'ta') {
            assert.equal(weightInput, asciiDigitCase ? '62.5' : '௬௨.௫');
            assert.equal(repsInput, asciiDigitCase ? '8' : '௮');
            result.tamilInput = { weight: weightInput, reps: repsInput };
          }
          if (azerbaijani) {
            await context.grantPermissions([
              'clipboard-read',
              'clipboard-write',
            ]);
            await exactReps.fill(repsInput);
            await page.evaluate(() =>
              navigator.clipboard.writeText('12.345,6'),
            );
            await exactWeight.fill('');
            await exactWeight.press('Control+V');
            await page.waitForFunction(
              (label) =>
                document.querySelector(`input[aria-label="${label}"]`)
                  ?.value === '12.345,6',
              text('entry.exactWeight'),
            );
            assert.ok(await button('entry.saveValues').isDisabled());
            assert.deepEqual(
              await state(),
              started,
              'Grouped paste preserves Core',
            );
            result.azerbaijaniRejectedGroupedPaste = true;
          }
          await exactWeight.fill(weightInput);
          await exactReps.fill(repsInput);
          await failNextWrite();
          await button('entry.saveValues').click();
          await exactWeight.waitFor({ state: 'hidden' });
          await button('workout.retrySaveLoad').waitFor();
          await assertFailureConsumed();
          await page
            .getByText(text('error.workoutUnsaved'), { exact: true })
            .waitFor();
          assert.deepEqual(
            await state(),
            started,
            'Failed set write preserves durable Core',
          );
          await capture('set-save-error');
          await button('workout.retrySaveLoad').click();
          await button('workout.retrySaveLoad').waitFor({ state: 'hidden' });
          const entered = await state();
          assert.deepEqual(entered.activeWorkout.exercises[0].sets[0], {
            ...session.exercises[0].sets[0],
            weight: String(manualWeight),
            reps: String(manualReps),
            entered: true,
          });
          if (irish)
            result.irishPersistedDecimal =
              entered.activeWorkout.exercises[0].sets[0].weight;
          if (uzbek) {
            const savedWeight =
              entered.activeWorkout.exercises[0].sets[0].weight;
            assert.equal(savedWeight, '12.5');
            await editFirst.getByText('12,5', { exact: true }).waitFor();
            result.uzbekPersistedDecimal = savedWeight;
            result.uzbekDisplayedDecimal = '12,5';
          }
          if (caucasus) {
            const savedWeight =
              entered.activeWorkout.exercises[0].sets[0].weight;
            assert.equal(savedWeight, '12.5');
            await editFirst.getByText('12,5', { exact: true }).waitFor();
            result[scriptLabel + 'PersistedDecimal'] = savedWeight;
            result[scriptLabel + 'DisplayedDecimal'] = '12,5';
          }
          const completeFirstSet = page.getByRole('checkbox', {
            name: text('workout.completeNamed', { index: 1 }),
            exact: true,
          });
          await failNextWrite();
          await completeFirstSet.click();
          await assertFailureConsumed();
          await page
            .getByRole('dialog')
            .getByText(text('workout.setWriteFailed', { index: 1 }), {
              exact: true,
            })
            .waitFor();
          assert.deepEqual(
            await state(),
            entered,
            'Failed completion keeps the durable draft',
          );
          assert.equal(await completeFirstSet.textContent(), '!');
          await button('common.retry').click();
          await button('workout.skipRest').waitFor();
          const resting = await state();
          const first = resting.activeWorkout.exercises[0].sets[0];
          assert.equal(first.weight, String(manualWeight));
          assert.equal(first.reps, String(manualReps));
          assert.equal(typeof first.completedAt, 'number');
          assert.equal(typeof resting.activeWorkout.restEndsAt, 'number');
          assert.equal(resting.activeWorkout.id, session.id);
          assert.deepEqual(resting.history, []);
          await capture('rest');
          if (irish) {
            const label = page.getByRole('heading', {
              name: text('workout.restActive'),
              exact: true,
            });
            const timer = await label
              .locator('..')
              .locator('[aria-label]')
              .elementHandle();
            assert.ok(timer, 'Visible rest timer');
            const before = await timer.evaluate((node) => node.innerText);
            await page.waitForFunction(
              ({ node, previous }) => node.innerText !== previous,
              { node: timer, previous: before },
              { timeout: 5000 },
            );
            const after = await timer.evaluate((node) => node.innerText);
            const seconds = (value) => {
              assert.match(value, /^\d+:\d{2}$/, 'Rest timer format');
              const [minutes, secs] = value.split(':').map(Number);
              return minutes * 60 + secs;
            };
            assert.ok(
              seconds(after) < seconds(before),
              'Rest timer counts down',
            );
            result.irishRestTimer = { before, after };
            await timer.dispose();
          }

          await button('workout.discard').click();
          await button('workout.keepTraining').waitFor();
          await capture('workout-discard-cancel');
          await button('workout.keepTraining').click();
          await editFirst.waitFor();
          assert.deepEqual(
            await state(),
            resting,
            'Discard cancel preserves Core',
          );

          if (!offlineWorkout) {
            await page.reload();
            const resume = namedButton('home.resume', {
              name: 'QA-localized-plan',
            });
            await resume.waitFor();
            assert.deepEqual(
              await state(),
              resting,
              'Reload preserves session and rest deadline',
            );
            await capture('resume');
            await resume.click();
            await button('workout.skipRest').waitFor();
            await capture('recovered-rest');
            assert.deepEqual(await state(), resting, 'Resume preserves Core');
          }
          await button('workout.finish').click();
          await button('workout.keepTraining').waitFor();
          await capture('finish-cancel');
          await button('workout.keepTraining').click();
          await button('workout.finish').waitFor();
          assert.deepEqual(
            await state(),
            resting,
            'Finish cancel preserves Core',
          );
          await button('workout.finish').click();
          await failNextWrite();
          await button('workout.finishSave').click();
          await page
            .getByText(text('error.workoutSave'), { exact: false })
            .first()
            .waitFor();
          await assertFailureConsumed();
          assert.deepEqual(
            await state(),
            resting,
            'Failed Finish preserves active workout',
          );
          await capture('finish-save-error');
          await button('common.retry').evaluate((retry) => {
            retry.click();
            retry.click();
          });
          await button('common.done').waitFor();
          const finished = await state();
          assert.equal(finished.activeWorkout, null);
          assert.equal(
            finished.history.length,
            1,
            'Finish creates exactly one record',
          );
          const savedWorkout = finished.history[0];
          assert.equal(savedWorkout.id, session.id);
          assert.equal(typeof savedWorkout.finishedAt, 'number');
          assert.ok(savedWorkout.finishedAt >= session.startedAt);
          const { finishedAt, finishTimeContext, ...savedSession } =
            savedWorkout;
          assert.deepEqual(
            finishTimeContext,
            await page.evaluate(
              (at) => ({
                utcOffsetMinutes: -new Date(at).getTimezoneOffset(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              }),
              finishedAt,
            ),
            'Finish captures the device time zone',
          );
          const expectedSession = structuredClone(resting.activeWorkout);
          // Finish clears active-only timers, rest preferences and supersets.
          for (const key of [
            'restEndsAt',
            'baseRestSeconds',
            'setTypeRestSeconds',
            'restTrackingSetId',
            'supersets',
          ])
            delete expectedSession[key];
          assert.deepEqual(
            savedSession,
            {
              ...expectedSession,
              exercises: completedExercises(expectedSession.exercises),
            },
            'Exact saved workout',
          );
          assert.deepEqual(
            finished.templates,
            started.templates,
            'Plans unchanged',
          );
          await capture('finished');
          await button('common.done').click();
          const openHistory = namedButton('history.open', {
            name: 'QA-localized-plan',
          });
          await openHistory.click();
          await button('history.back').waitFor();
          const expectedSet = text('history.set', {
            index: 1,
            weight: formatEntryNumber(locale, String(manualWeight)),
            weightUnit: text('progress.kg'),
            reps: formatEntryNumber(locale, String(manualReps)),
          });
          await page.getByText(contains(expectedSet)).waitFor();
          await capture('history-detail');
          if (offlineWorkout) {
            assert.equal(await page.evaluate(() => navigator.onLine), false);
            if (locale === 'te') result.teluguOfflineHistoryVerified = true;
            if (locale === 'ta') result.tamilOfflineHistoryVerified = true;
            if (taiwan) result.taiwanOfflineHistoryVerified = true;
            if (bokmal) result.bokmalOfflineHistoryVerified = true;
            if (finnish) result.finnishOfflineHistoryVerified = true;
            if (danish) result.danishOfflineHistoryVerified = true;
            if (czech) result.czechOfflineHistoryVerified = true;
            if (portuguese) result.portugueseOfflineHistoryVerified = true;
            if (irish) result.irishOfflineHistoryVerified = true;
            if (uzbek) {
              assert.ok(expectedSet.includes('12,5'));
              result.uzbekOfflineHistoryVerified = true;
            }
            if (caucasus) {
              assert.ok(expectedSet.includes('12,5'));
              result[scriptLabel + 'OfflineHistoryVerified'] = true;
            }
            await context.setOffline(false);
          }
          await page.reload();
          await page
            .getByRole('tab', { name: contains(text('nav.progress')) })
            .click();
          await openHistory.click();
          await button('history.back').waitFor();
          await page.getByText(contains(expectedSet)).waitFor();
          assert.deepEqual(
            await state(),
            finished,
            'Reload never duplicates History',
          );
          await capture('history-reloaded');
          // Delete a second active workout, preserving the completed first one.
          await page
            .getByRole('tab', { name: contains(text('nav.profile')) })
            .click();
          await button('profile.myWorkouts', false).click();
          await page
            .getByRole('button', { name: 'QA-localized-plan', exact: true })
            .click();
          await button('sharing.start').click();
          await editFirst.waitFor();
          const second = await state();
          assert.notEqual(second.activeWorkout.id, session.id);
          assert.deepEqual(second.history, finished.history);
          await button('workout.discard').click();
          await button('workout.keepTraining').waitFor();
          await failNextWrite();
          const confirmDiscard = page.getByRole('dialog').getByRole('button', {
            name: text('workout.discard'),
            exact: true,
          });
          await confirmDiscard.click();
          await page
            .getByText(text('error.workoutDiscard'), { exact: false })
            .first()
            .waitFor();
          await assertFailureConsumed();
          assert.deepEqual(
            await state(),
            second,
            'Failed discard preserves active workout',
          );
          await capture('discard-error');
          await confirmDiscard.click();
          await button('workout.keepTraining').waitFor({ state: 'hidden' });
          const discarded = await state();
          assert.equal(discarded.activeWorkout, null);
          assert.deepEqual(
            discarded.history,
            finished.history,
            'Discard preserves History',
          );
          assert.deepEqual(
            discarded.templates,
            finished.templates,
            'Discard preserves plans',
          );
          await capture('discarded');
          await page.reload();
          await page
            .getByRole('tab', { name: contains(text('nav.progress')) })
            .click();
          await openHistory.click();
          await button('history.back').waitFor();
          assert.deepEqual(
            await state(),
            discarded,
            'Discard survives reload without History duplication',
          );
          await capture('discard-reloaded-history');
          result.workout = {
            completedSets: 1,
            plannedSets: 4,
            weight: first.weight,
            reps: first.reps,
            reloadPreservedRestDeadline: !offlineWorkout,
            historyRecords: finished.history.length,
            setWriteRetry: true,
            finishWriteRetry: true,
            discardWriteRetry: true,
            discardedSessionAbsentAfterReload: true,
          };
          await button('history.back').click();
          await page
            .getByRole('tab', { name: contains(text('nav.progress')) })
            .click();
          await button('progress.muscles').waitFor();
          await page
            .getByRole('heading', {
              name: text('progress.estimated'),
              exact: true,
            })
            .locator('..')
            .getByText(text('catalog.exercise.dumbbell-lateral-raise'), {
              exact: true,
            })
            .waitFor();
          result.localizedProgressRecord = true;
          await capture('progress');
          if (
            croatian ||
            slovak ||
            bulgarian ||
            serbian ||
            estonian ||
            latvian ||
            lithuanian ||
            slovenian
          ) {
            await page
              .getByRole('button', { name: 'CRESUM Wrapped', exact: true })
              .click();
            const matchDate = contains(
              text('wrapped.asOf').split('{{date}}')[0],
            );
            const asOf = page.getByText(matchDate).last();
            await asOf.waitFor();
            const dateLine = (await asOf.innerText()).trim();
            assert.ok(
              dateLine.length >
                text('wrapped.asOf').split('{{date}}')[0].length,
            );
            const exportLabel =
              text('wrapped.export') + ' · ' + text('stats.workouts');
            const exportControl = page.getByRole('button', {
              name: exportLabel,
              exact: true,
            });
            await capture('wrapped');
            const download = page.waitForEvent('download');
            await exportControl.click();
            const file = await download;
            assert.equal(file.suggestedFilename(), 'cresum-wrapped.svg');
            const svg = fs.readFileSync(await file.path(), 'utf8');
            assert.ok(svg.includes(dateLine));
            assert.ok(svg.includes(text('stats.workouts')));
            assert.ok(!svg.includes(text('progress.estimated')));
            if (serbian) result.serbianWrappedExport = true;
            else if (slovenian) result.slovenianWrappedExport = true;
            else if (estonian) result.estonianWrappedExport = true;
            else if (latvian) result.latvianWrappedExport = true;
            else if (lithuanian) result.lithuanianWrappedExport = true;
            else if (bulgarian) result.bulgarianWrappedExport = true;
            else if (slovak) result.slovakWrappedExport = true;
            else result.croatianWrappedExport = true;
            await button('library.back').click();
          }
          await button('progress.muscles').click();
          await capture('muscles');
          if (locale === 'ur') {
            const labels = page.getByTestId('muscle-view-labels');
            const front = await labels
              .getByText(text('muscle.front'), { exact: true })
              .boundingBox();
            const back = await labels
              .getByText(text('muscle.back'), { exact: true })
              .boundingBox();
            assert.ok(
              front && back && front.x < back.x,
              'Keep labels below the front and back artwork',
            );
            result.anatomyLabelsAligned = true;
          }
          await page
            .getByRole('tab', { name: contains(text('nav.home')) })
            .click();
          if (
            verifyRtlRoundTrip ||
            taiwan ||
            portuguese ||
            albanian ||
            catalan ||
            irish ||
            uzbek ||
            caucasus ||
            kazakh ||
            icelandic ||
            belarusian
          ) {
            await button('home.openCalendar').click();
            if (catalan) {
              const formatted = formatDate(
                'ca',
                await page.evaluate(() => Date.now()),
                {
                  month: 'long',
                  year: 'numeric',
                },
              );
              await page
                .getByRole('heading', { name: formatted, exact: true })
                .waitFor();
              result.catalanCalendar = formatted;
            }
            if (hebrew) {
              const formatted = formatDate(
                'he',
                await page.evaluate(() => Date.now()),
                {
                  month: 'long',
                  year: 'numeric',
                },
              );
              await page
                .getByRole('heading', { name: formatted, exact: true })
                .waitFor();
              result.hebrewCalendar = formatted;
            }
            if (persian) {
              const formatted = formatDate(
                locale,
                await page.evaluate(() => Date.now()),
                {
                  month: 'long',
                  year: 'numeric',
                },
              );
              await page
                .getByRole('heading', { name: formatted, exact: true })
                .waitFor();
              result.persianGregorianCalendar = formatted;
            }
            if (kazakh) {
              const formatted = formatDate(
                'kk',
                await page.evaluate(() => Date.now()),
                {
                  month: 'long',
                  year: 'numeric',
                },
              );
              await page
                .getByRole('heading', { name: formatted, exact: true })
                .waitFor();
              result.kazakhCalendar = formatted;
            }
            if (portuguese) {
              const month = await page.evaluate(
                (locale) =>
                  new Intl.DateTimeFormat(locale, {
                    month: 'long',
                    year: 'numeric',
                  }).format(new Date()),
                locale,
              );
              await page
                .getByRole('heading', { name: month, exact: true })
                .waitFor();
              result.portugueseCalendar = true;
            }
            if (albanian || icelandic || belarusian) {
              const formatted = formatDate(
                locale,
                await page.evaluate(() => Date.now()),
                {
                  month: 'long',
                  year: 'numeric',
                },
              );
              await page
                .getByRole('heading', { name: formatted, exact: true })
                .waitFor();
              result[
                (belarusian
                  ? 'belarusian'
                  : albanian
                    ? 'albanian'
                    : 'icelandic') + 'Calendar'
              ] = formatted;
            }
            const previousMonth = button('calendar.previous');
            const nextMonth = button('calendar.next');
            const previousBox = await previousMonth.boundingBox();
            const nextBox = await nextMonth.boundingBox();
            assert.ok(
              previousBox &&
                nextBox &&
                (localeRegistry[locale].direction === 'rtl'
                  ? previousBox.x > nextBox.x
                  : previousBox.x < nextBox.x),
              'Calendar navigation follows the selected layout direction',
            );
            if (irish || uzbek || caucasus) {
              const { year, month } = await page.evaluate(() => {
                const now = new Date();
                return { year: now.getFullYear(), month: now.getMonth() };
              });
              const heading = (index) =>
                page.getByRole('heading', {
                  name: formatDate(locale, Date.UTC(year, index, 15), {
                    month: 'long',
                    year: 'numeric',
                    timeZone: 'UTC',
                  }),
                  exact: true,
                });
              await heading(month).waitFor();
              if (month === 11) {
                await previousMonth.click();
                await heading(10).waitFor();
                await nextMonth.click();
              } else {
                for (let index = month + 1; index <= 11; index++) {
                  await nextMonth.click();
                  await heading(index).waitFor();
                }
              }
              const december = page.getByRole('heading', {
                name: georgian
                  ? 'დეკემბერი, ' + year
                  : armenian
                    ? year + ' թ․ դեկտեմբեր'
                    : uzbek
                      ? new RegExp('^dekabr, ' + year + '$', 'i')
                      : azerbaijani
                        ? 'dekabr ' + year
                        : 'Nollaig ' + year,
                exact: true,
              });
              await december.waitFor();
              if (armenian) {
                const decemberCell = page
                  .getByRole('button', { name: /դեկտեմբերի/ })
                  .first();
                await decemberCell.waitFor();
                result.armenianCalendarFullDate =
                  await decemberCell.getAttribute('aria-label');
              }
              if (uzbek)
                result.uzbekDecemberCalendar = await december.innerText();
              else if (caucasus)
                result[scriptLabel + 'DecemberCalendar'] =
                  await december.innerText();
              else result.irishDecemberCalendar = await december.innerText();
              await capture(
                caucasus
                  ? scriptLabel + '-december'
                  : uzbek
                    ? 'uzbek-december'
                    : 'irish-december',
              );
              for (let index = 10; index >= month; index--) {
                await previousMonth.click();
                await heading(index).waitFor();
              }
              await heading(month).waitFor();
              if (uzbek) result.uzbekCalendarMonthRestored = true;
              else if (caucasus)
                result[scriptLabel + 'CalendarMonthRestored'] = true;
              else result.irishCalendarMonthRestored = true;
            } else {
              await previousMonth.click();
              await nextMonth.click();
            }
            await capture('calendar');
            await button('calendar.close').click();
            if (locale === 'ur') result.rtlCalendar = true;
            if (locale === 'te') result.teluguCalendar = true;
            if (locale === 'ta') result.tamilCalendar = true;
            if (taiwan) result.taiwanCalendar = true;
          }
          await planStart().click();
          await button('workout.addSet').waitFor();
          const plannedStartState = await state();
          const plannedSession = plannedStartState.activeWorkout;
          assert.equal(plannedSession.programSlot.slotIndex, 0);
          assert.equal(plannedSession.programSlot.assignmentId, assignment.id);
          assert.deepEqual(
            plannedSession.exercises.map(({ libraryId }) => libraryId),
            assignment.templates[0].exerciseIds,
          );
          const expectedLogged = structuredClone(plannedSession.exercises);
          let completedSets = 0;
          let workoutVolumeKg = 0;
          const plannedSetCount = expectedLogged.reduce(
            (count, exercise) => count + exercise.sets.length,
            0,
          );
          const enteredReps = numberLocale(10);
          for (const [index, exercise] of expectedLogged.entries()) {
            const weight =
              exercise.libraryId === 'bodyweight-step-up' ? 0 : 12.5;
            for (const [setIndex, set] of exercise.sets.entries()) {
              const bilateral = set.otherSideReps !== undefined;
              await namedButton('workout.editWeight', {
                index: setIndex + 1,
              }).click();
              await button('entry.useKeypad').click();
              await exactWeight.fill(numberLocale(weight));
              await page
                .getByRole('textbox', {
                  name: text(bilateral ? 'entry.exactLeft' : 'entry.exactReps'),
                  exact: true,
                })
                .fill(enteredReps);
              if (bilateral)
                await page
                  .getByRole('textbox', {
                    name: text('entry.exactRight'),
                    exact: true,
                  })
                  .fill(enteredReps);
              await button('entry.saveValues').click();
              await exactWeight.waitFor({ state: 'hidden' });
              await page
                .getByRole('checkbox', {
                  name: text('workout.completeNamed', { index: setIndex + 1 }),
                  exact: true,
                })
                .click();
              completedSets += 1;
              workoutVolumeKg += weight * (bilateral ? 20 : 10);
              await button(
                completedSets < plannedSetCount
                  ? 'workout.skipRest'
                  : 'workout.finishSave',
              ).waitFor();
              const active = (await state()).activeWorkout;
              const logged = active.exercises[index].sets[setIndex];
              assert.equal(typeof logged.completedAt, 'number');
              if (completedSets < plannedSetCount) {
                const expectedRest =
                  exercise.restOverrideSeconds ??
                  plannedSession.restOverrideSeconds ??
                  exercise.plannedRestSeconds ??
                  exercise.target?.restMin ??
                  plannedSession.baseRestSeconds ??
                  plannedSession.restDurationSeconds;
                assert.equal(
                  active.restEndsAt,
                  logged.completedAt + expectedRest * 1000,
                );
                set.plannedRestAfterSeconds = expectedRest;
              }
              Object.assign(set, {
                weight: String(weight),
                reps: '10',
                entered: true,
                completedAt: logged.completedAt,
                ...(bilateral ? { otherSideReps: '10' } : {}),
              });
              assert.deepEqual(
                active.exercises[index],
                exercise,
                'Logging retains exercise identity and targets',
              );
              if (completedSets < plannedSetCount) {
                await button('workout.skipRest').click();
                await button('workout.skipRest').waitFor({ state: 'hidden' });
              }
            }
            await capture(`program-recorded-${index + 1}`);
          }
          assert.equal(completedSets, plannedSetCount);
          const allRecorded = await state();
          assert.deepEqual(allRecorded.activeWorkout.exercises, expectedLogged);
          assert.deepEqual(
            allRecorded.history,
            discarded.history,
            'Recording never creates premature History',
          );
          await button('workout.finishSave').click();
          await button('workout.keepTraining').waitFor();
          await page
            .getByRole('dialog')
            .getByText(text('workout.finishFull'), { exact: true })
            .waitFor();
          await capture('program-finish-confirmation');
          await page
            .getByRole('dialog')
            .getByRole('button', {
              name: text('workout.finishSave'),
              exact: true,
            })
            .click();
          await button('common.done').waitFor();
          const plannedFinished = await state();
          assert.equal(plannedFinished.activeWorkout, null);
          assert.equal(plannedFinished.history.length, 2);
          const completedProgram = plannedFinished.history[0];
          assert.equal(completedProgram.id, plannedSession.id);
          assert.deepEqual(
            completedProgram.exercises,
            completedExercises(expectedLogged),
          );
          assert.deepEqual(
            completedProgram.programSlot,
            plannedSession.programSlot,
          );
          assert.ok(completedProgram.finishedAt >= plannedSession.startedAt);
          assert.deepEqual(
            plannedFinished.history.slice(1),
            discarded.history,
            'Earlier manual History remains exact',
          );
          assert.deepEqual(plannedFinished.templates, discarded.templates);
          await button('common.done').click();
          if (irish || uzbek || caucasus) {
            // Mount Progress fresh so the per-minute cutoff sees the newly saved workout.
            await page.reload();
            await page
              .getByRole('tab', { name: contains(text('nav.progress')) })
              .click();
            await button('progress.muscles').waitFor();
          }
          const mass = (kg) => ({
            value:
              kg >= 1000
                ? formatNumber(locale, kg / 1000, {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 3,
                  })
                : numberLocale(kg),
            weightUnit:
              kg >= 1000
                ? text('home.tonnes', { value: '' })
                    .replace(/[\u2068\u2069]/g, '')
                    .trim()
                : text('progress.kg'),
          });
          const combinedMass = mass(workoutVolumeKg + manualVolumeKg);
          await page
            .getByText(`${combinedMass.value} ${combinedMass.weightUnit}`, {
              exact: false,
            })
            .first()
            .waitFor();
          await capture('program-progress-total');
          await page
            .getByText(
              text('volume.viewAll', { period: text('progress.period.1M') }),
              { exact: true },
            )
            .click();
          await button('volume.close').waitFor();
          await page
            .getByText(text('progress.valueKg', mass(workoutVolumeKg)), {
              exact: true,
            })
            .waitFor();
          await capture('program-workout-volume');
          await button('volume.close').click();
          const plannedHistory = namedButton('history.open', {
            name: plannedSession.name,
          });
          await plannedHistory.click();
          await button('history.back').waitFor();
          await page
            .getByText(
              contains(
                text('history.set', {
                  index: 1,
                  weight: formatEntryNumber(locale, '12.5'),
                  weightUnit: text('progress.kg'),
                  reps: formatEntryNumber(locale, '10'),
                }),
              ),
            )
            .first()
            .waitFor();
          if (
            expectedLogged.some(({ sets }) =>
              sets.some(({ otherSideReps }) => otherSideReps !== undefined),
            )
          )
            await page
              .getByText(
                contains(
                  text('history.bilateralSet', {
                    index: 1,
                    weight: formatEntryNumber(locale, '12.5'),
                    weightUnit: text('progress.kg'),
                    reps: formatEntryNumber(locale, '10'),
                    other: formatEntryNumber(locale, '10'),
                  }),
                ),
              )
              .waitFor();
          await capture('program-completed-history');
          await page
            .getByRole('tab', { name: contains(text('nav.home')) })
            .click();
          await button('onboarding.weeklySchedule').click();
          const firstSlot = page.getByRole('radio').nth(0);
          await firstSlot.waitFor();
          assert.ok(
            (await firstSlot.innerText()).includes(text('plan.completed')),
            'Finished program slot is marked completed',
          );
          await firstSlot.click();
          assert.equal(
            await page
              .getByRole('button', {
                name: text('plan.start', {
                  key: assignment.program.days[0].key,
                }),
                exact: true,
              })
              .count(),
            0,
            'Completed slot cannot be started again from the plan action',
          );
          await capture('program-completed-slot');
          await moveToProgramDay(1);
          await planStart(1).click();
          await button('workout.addSet').waitFor();
          const afterCompletionStart = (await state()).activeWorkout;
          assert.equal(afterCompletionStart.programSlot.slotIndex, 1);
          assert.deepEqual(
            afterCompletionStart.programSlot,
            regularSession.programSlot,
          );
          assert.deepEqual(
            afterCompletionStart.exercises.map(
              (exercise) => exercise.libraryId,
            ),
            assignment.templates[1].exerciseIds,
            'Following slot retains every authored exercise in order',
          );
          afterCompletionStart.exercises.forEach((exercise, index) =>
            assert.equal(
              exercise.sets.length,
              assignment.templates[1].plannedExercises[index].sets,
            ),
          );
          await capture('program-following-slot');
          await button('workout.discard').click();
          await button('workout.keepTraining').waitFor();
          await page
            .getByRole('dialog')
            .getByRole('button', {
              name: text('workout.discard'),
              exact: true,
            })
            .click();
          await button('workout.keepTraining').waitFor({ state: 'hidden' });
          assert.deepEqual(
            await state(),
            plannedFinished,
            'Discarding following slot retains completed program History',
          );
          await page.reload();
          await page
            .getByRole('tab', { name: contains(text('nav.profile')) })
            .waitFor();
          assert.deepEqual(
            await state(),
            plannedFinished,
            'Reload retains exactly two History records',
          );
          await button('onboarding.weeklySchedule').click();
          assert.ok(
            (await page.getByRole('radio').nth(0).innerText()).includes(
              text('plan.completed'),
            ),
          );
          assert.deepEqual(
            (await readProgramState()).program,
            accepted.program,
            'Completion never rewrites authored program',
          );
          await capture('program-completion-reloaded');
          result.programCompletion = {
            completedExercises: expectedLogged.length,
            completedSets,
            workoutVolumeKg,
            combinedVolumeKg: workoutVolumeKg + manualVolumeKg,
            historyRecords: 2,
            completedSlotRetained: true,
            nextSlotUsesAuthoredSets: true,
          };
          assert.deepEqual(result.errors, [], 'Browser runtime errors');
          assert.deepEqual(result.network, [], 'Unexpected external requests');
          result.pass = true;
        } catch (error) {
          result.pass = false;
          result.failure = error.message;
          await page
            .screenshot({
              path: path.join(
                outputDir,
                `${locale}-${width}-${expand ? 'expanded' : 'normal'}-failure.png`,
              ),
            })
            .catch((captureError) => {
              result.failureScreenshot = captureError.message;
            });
        } finally {
          if (traceOnFailure) {
            const failureTrace = `${caseName({ locale, width, expanded: expand }).replaceAll(':', '-')}-trace.zip`;
            await context.tracing
              .stop(
                result.pass
                  ? {}
                  : {
                      path: path.join(outputDir, failureTrace),
                    },
              )
              .then(() => {
                if (!result.pass) result.failureTrace = failureTrace;
              })
              .catch((error) => {
                result.traceError = error.message;
              });
          }
          report.results.push(result);
          console.log(
            locale,
            width,
            expand ? 'expanded' : 'normal',
            result.pass ? 'PASS' : result.failure,
          );
          await context.close();
        }
      };
      const workers = Math.min(4, scenarios.length);
      let next = 0;
      await Promise.allSettled(
        Array.from({ length: workers }, async () => {
          while (next < scenarios.length) await runScenario(scenarios[next++]);
        }),
      ).then((outcomes) => {
        for (const outcome of outcomes)
          if (outcome.status === 'rejected') throw outcome.reason;
      });
    }
  } finally {
    await browser.close();
    server.close();
    assert.equal(hash(fs.readFileSync(entry)), originalHash);
    for (const [file, digest] of Object.entries(originalBundleHashes))
      assert.equal(hash(fs.readFileSync(file)), digest);
    report.byLocale = Object.fromEntries(
      locales.map((locale) => {
        const runs = report.results.filter(
          (result) => result.locale === locale,
        );
        return [
          locale,
          {
            passed: runs.filter((run) => run.pass).length,
            expected: matrix.filter((entry) => entry.locale === locale).length,
          },
        ];
      }),
    );
    fs.writeFileSync(
      path.join(outputDir, 'report.json'),
      JSON.stringify(report, null, 2) + '\n',
    );
  }
  assertQaMatrix(matrix, report.results);
  assert.ok(
    report.results.every((result) => result.pass),
    'Localization browser smoke failed; inspect report.json',
  );
}

module.exports = {
  prepareQaBundle,
  expandCatalog,
  assertQaPlan,
  readCatalogs,
  qaMatrix,
  assertQaMatrix,
};
if (require.main === module)
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
