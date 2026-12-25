/* global __dirname */
// Development-only pilot. Run from a clean CRESUM checkout with an offline
// synthetic Expo web export and an explicitly provisioned Playwright module.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const os = require('node:os');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { URL } = require('node:url');
const {
  comparePixels,
  createCaptureReceipt,
  digest,
} = require('./visual-regression.cjs');
const { PNG } = require('pngjs');
const { readCatalogs } = require('./localization-web-qa.cjs');

const { clock, syntheticState } = require('./visual-web-fixture.json');

const contentTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
};

function createServer(exportDir) {
  return http.createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const relative = url.pathname === '/' ? '/index.html' : url.pathname;
      const file = fs.realpathSync(
        path.resolve(exportDir, '.' + decodeURIComponent(relative)),
      );
      assert.ok(file.startsWith(exportDir + path.sep));
      assert.ok(fs.statSync(file).isFile());
      res.setHeader(
        'content-type',
        contentTypes[path.extname(file)] || 'application/octet-stream',
      );
      res.end(fs.readFileSync(file));
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const git = (...args) =>
    execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  assert.equal(
    git('status', '--porcelain', '--untracked-files=no'),
    '',
    'Tracked source must be clean',
  );
  const commit = git('rev-parse', 'HEAD');
  const catalog = readCatalogs(root).ru;
  assert.equal(
    catalog['raw.gym'],
    'Зал',
    'Raw workout tab label must match the shipped catalog',
  );
  const exportPath = path.resolve(root, '.tools/visual-web-export');
  assert.ok(!fs.existsSync(exportPath), 'Use a fresh export directory');
  const expo = path.join(root, 'node_modules/.bin/expo');
  assert.ok(fs.existsSync(expo), 'Install locked dependencies first');
  try {
    execFileSync(
      expo,
      ['export', '--platform', 'web', '--clear', '--output-dir', exportPath],
      {
        cwd: root,
        stdio: ['ignore', 'pipe', 'pipe'],
        maxBuffer: 8 * 1024 * 1024,
        env: {
          ...process.env,
          CI: '1',
          EXPO_NO_TELEMETRY: '1',
          EXPO_NO_DOTENV: '1',
          EXPO_PUBLIC_SUPABASE_URL: 'disabled',
          EXPO_PUBLIC_SUPABASE_ANON_KEY: 'disabled',
          EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'disabled',
        },
      },
    );
    console.log('Expo web export completed.');
  } catch (error) {
    console.error(
      String(error.stdout || '').slice(-4000),
      String(error.stderr || '').slice(-4000),
    );
    throw error;
  }
  assert.equal(git('rev-parse', 'HEAD'), commit);
  assert.equal(git('status', '--porcelain', '--untracked-files=no'), '');
  const exportDir = fs.realpathSync(exportPath);
  const out = path.resolve(root, '.tools/visual-web-capture');
  assert.ok(!fs.existsSync(out), 'Use a fresh capture directory');
  fs.mkdirSync(out, { recursive: true });
  const reference = 'docs/handoff/raw-v2-gallery/v11-07-edit-set.jpg';
  const referenceSha256 = digest(fs.readFileSync(path.join(root, reference)));
  const entryDir = path.join(exportDir, '_expo/static/js/web');
  const entries = fs
    .readdirSync(entryDir)
    .filter((name) => /^entry-.*\.js$/.test(name));
  assert.equal(entries.length, 1, 'Expected one exported web entry');
  const exportSha256 = digest(fs.readFileSync(path.join(entryDir, entries[0])));
  const bundleHashes = Object.fromEntries(
    fs
      .readdirSync(entryDir)
      .filter((name) => name.endsWith('.js'))
      .sort()
      .map((name) => [
        name,
        digest(fs.readFileSync(path.join(entryDir, name))),
      ]),
  );
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const server = createServer(exportDir);
  let browser;
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const origin = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ headless: true });
    const captures = [];
    let narrowReachability = false;
    const narrowCaptures = [];
    for (let attempt = 0; attempt < 3; attempt++) {
      const narrow = attempt === 2;
      const captureDir =
        attempt === 0 ? out : path.join(out, narrow ? 'narrow' : 'repeat');
      if (attempt) fs.mkdirSync(captureDir);
      const context = await browser.newContext({
        viewport: narrow
          ? { width: 374, height: 700 }
          : { width: 398, height: 918 },
        deviceScaleFactor: 1,
        locale: 'ru-RU',
        timezoneId: 'UTC',
        reducedMotion: 'reduce',
      });
      const failures = [];
      await context.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith(origin + '/') || url.startsWith('data:'))
          return route.continue();
        failures.push('External request');
        return route.abort();
      });
      const page = await context.newPage();
      page.on('pageerror', (error) =>
        failures.push(
          'Browser runtime error: ' + String(error.message).slice(0, 300),
        ),
      );
      page.on('response', (response) => {
        if (response.status() >= 400)
          failures.push('HTTP ' + response.status());
      });
      await page.clock.setFixedTime(new Date(clock));
      await context.addInitScript((state) => {
        if (!localStorage.getItem('visual-qa-seeded')) {
          localStorage.setItem('visual-qa-seeded', '1');
          localStorage.setItem('cresum.homeDesign.v1', 'raw');
          localStorage.setItem('cresum.colorScheme', 'dark');
          localStorage.setItem(
            'cresum_language_preference_v1',
            JSON.stringify({ version: 1, preference: 'ru' }),
          );
          localStorage.setItem(
            'cresum_onboarding_v1',
            JSON.stringify({
              version: 1,
              status: 'completed',
              step: 'complete',
              answers: { weightPreference: 'kg' },
            }),
          );
          localStorage.setItem('fitflow_state_v1', JSON.stringify(state));
        }
      }, syntheticState);
      try {
        await page.goto(origin);
        await page
          .getByRole('tab', { name: catalog['raw.gym'], exact: true })
          .click();
        await page
          .getByTestId('raw-set-value')
          .first()
          .waitFor({ state: 'visible' });
        await page
          .getByRole('button', { name: 'План подходов', exact: true })
          .click();
        await page
          .getByRole('heading', { name: 'Подходы', exact: true })
          .waitFor({ state: 'visible' });
        const warmup = page.getByRole('button', {
          name: /^1 Разминка 18 .+ × 8$/,
        });
        if (!narrow) {
          // Start each synthetic capture at the top using a real scroll gesture.
          // Wait for fonts/layout before selecting a row; do not mutate the DOM.
          await page.evaluate(() => document.fonts.ready);
          const scroll = page.getByTestId('raw-plan-scroll');
          await scroll.hover();
          await page.mouse.wheel(0, -2000);
          await page.waitForFunction(
            () =>
              document.querySelector('[data-testid="raw-plan-scroll"]')
                ?.scrollTop === 0,
          );
          await warmup.scrollIntoViewIfNeeded();
          assert.equal(await scroll.evaluate((node) => node.scrollTop), 0);
        }
        const rulerLabel = catalog['entry.weightHeading'].replace(
          '{{weightUnitUpper}}',
          catalog['progress.kg'].toUpperCase(),
        );
        const repsLabel = catalog['entry.repsHeading'];
        await warmup.click();
        if (narrow) {
          const plan = page.getByTestId('raw-plan-content');
          const panel = page.getByTestId('raw-plan-entry-panel');
          await panel.waitFor({ state: 'visible' });
          assert.equal(await plan.getAttribute('aria-hidden'), 'true');
          const save = page.getByRole('button', {
            name: catalog['entry.saveValues'],
            exact: true,
          });
          const cancel = page.getByRole('button', {
            name: catalog['entry.cancelLabel'],
            exact: true,
          });
          const keypad = page.getByRole('button', {
            name: catalog['entry.useKeypad'],
            exact: true,
          });
          assert.ok(await save.isEnabled());
          await page.evaluate(() => document.fonts.ready);
          // Check both returns immediately. Waiting for the digit itself would
          // hide a blank frame while the selected row is being mounted.
          const readNarrowSelection = async () => {
            const { ruler, reps } = await readGeometry();
            return { ruler, reps };
          };
          for (const file of ['narrow.png', 'narrow-repeat.png']) {
            await keypad.click();
            await page
              .getByRole('button', {
                name: catalog['stack.ruler'],
                exact: true,
              })
              .click();
            const before = await readNarrowSelection();
            const png = await page.screenshot({
              path: path.join(captureDir, file),
              animations: 'disabled',
              caret: 'hide',
              scale: 'css',
            });
            const after = await readNarrowSelection();
            narrowCaptures.push({ file, sha256: digest(png), before, after });
            for (const state of [before, after]) {
              assert.ok(
                state.ruler.pass && state.reps.pass,
                'Narrow keypad return must show centered 18 kg × 8 with adjacent rows: ' +
                  JSON.stringify(state),
              );
            }
          }
          assert.equal(
            narrowCaptures[0].sha256,
            narrowCaptures[1].sha256,
            'Repeated narrow keypad returns must render identically',
          );
          assert.equal(
            await page.evaluate(
              () => document.body.scrollWidth <= innerWidth + 1,
            ),
            true,
          );
          await cancel.click();
          await page
            .getByRole('button', { name: /^1 Разминка 18 .+ × 8$/ })
            .waitFor({ state: 'visible' });
          assert.notEqual(await plan.getAttribute('aria-hidden'), 'true');
          assert.deepEqual(failures, []);
          narrowReachability = true;
          continue;
        }
        await page
          .getByRole('heading', { name: 'Разминка 1', exact: true })
          .waitFor({ state: 'visible' });
        const plan = page.getByTestId('raw-plan-content');
        const panel = page.getByTestId('raw-plan-entry-panel');
        assert.equal(await plan.getAttribute('aria-hidden'), 'true');
        await panel.waitFor({ state: 'visible' });
        assert.equal(
          await page
            .getByTestId('raw-plan-scroll')
            .evaluate((node) => node.scrollTop),
          0,
          'Opening the editor must preserve the initial visible plan position',
        );
        const close = page.getByRole('button', {
          name: catalog['entry.cancelLabel'],
          exact: true,
        });
        await close.waitFor({ state: 'visible' });
        const details = page.getByRole('button', {
          name: catalog['workout.setType'],
          exact: true,
        });
        assert.equal(await details.getAttribute('aria-expanded'), 'false');
        const keyboardMode = page.getByRole('button', {
          name: catalog['entry.useKeypad'],
          exact: true,
        });
        await keyboardMode.waitFor({ state: 'visible' });
        const save = page.getByRole('button', {
          name: catalog['entry.saveValues'],
          exact: true,
        });
        await save.waitFor({ state: 'visible' });
        // The confirmation mark is a decorative sibling of the localized label.
        await save
          .getByText(catalog['stack.save'], { exact: true })
          .waitFor({ state: 'visible' });
        assert.ok(await save.isEnabled(), 'Selected set must be saveable');
        const ruler = page.getByRole('slider', {
          name: rulerLabel,
          exact: true,
        });
        await ruler.waitFor({ state: 'visible' });
        assert.equal(
          await ruler.getAttribute('aria-valuetext'),
          '18',
          'Horizontal ruler must select exactly 18 kg',
        );
        await page
          .getByRole('slider', { name: repsLabel, exact: true })
          .waitFor({ state: 'visible' });
        await page
          .getByTestId('wheel-selection-lines')
          .waitFor({ state: 'visible' });

        // Observe the actual visible ruler value, needle/tick alignment and
        // repetitions selection independently, in one DOM read. WeightRuler
        // renders the translated track first and its fixed needle last; the
        // selected weight text is the sibling immediately before the ruler.
        // No assumption that 18 itself is a labeled major graduation.
        function readGeometry() {
          return page.evaluate(
            ({ rulerLabel, repsLabel }) => {
              const sliders = [...document.querySelectorAll('[role="slider"]')];
              const ruler = sliders.find(
                (element) => element.getAttribute('aria-label') === rulerLabel,
              );
              const band = document
                .querySelector('[data-testid="wheel-selection-lines"]')
                ?.getBoundingClientRect();
              const reps = sliders.find(
                (element) => element.getAttribute('aria-label') === repsLabel,
              );
              const rect = (element) => element?.getBoundingClientRect();
              const visible = (box) =>
                box &&
                box.width > 0 &&
                box.height > 0 &&
                box.x >= -1 &&
                box.y >= -1 &&
                box.right <= innerWidth + 1 &&
                box.bottom <= innerHeight + 1;
              const planHeader = document.querySelector(
                '[data-testid="raw-plan-header"]',
              );
              const exerciseTitle = document.querySelector(
                '[data-testid="raw-plan-exercise-title"]',
              );
              const exercise = document.querySelector(
                '[data-testid="raw-plan-exercise"]',
              );
              const planPanel = document.querySelector(
                '[data-testid="raw-plan-entry-panel"]',
              );
              const blur = document.querySelector(
                '[data-testid="raw-plan-background-blur"]',
              );
              const headerBox = rect(planHeader);
              const exerciseBox = rect(exercise);
              const titleBox = rect(exerciseTitle);
              const panelBox = rect(planPanel);
              const blurBox = rect(blur);
              const lineBoxes = exerciseTitle
                ? (() => {
                    const range = document.createRange();
                    range.selectNodeContents(exerciseTitle);
                    return Array.from(range.getClientRects());
                  })()
                : [];
              const backdropFilter = blur
                ? getComputedStyle(blur).backdropFilter
                : '';
              const titlePass = Boolean(
                visible(headerBox) &&
                visible(exerciseBox) &&
                visible(titleBox) &&
                panelBox &&
                titleBox.y >= headerBox.bottom - 1 &&
                titleBox.bottom <= panelBox.y + 1 &&
                titleBox.y >= exerciseBox.y - 1 &&
                titleBox.bottom <= exerciseBox.bottom + 1 &&
                lineBoxes.length > 0 &&
                lineBoxes.every(
                  (box) =>
                    visible(box) &&
                    box.y >= headerBox.bottom - 1 &&
                    box.bottom <= exerciseBox.bottom + 1,
                ),
              );
              const blurPass = Boolean(
                visible(blurBox) &&
                blurBox.width >= innerWidth - 1 &&
                blurBox.height >= innerHeight - 1 &&
                /blur\([1-9][0-9.]*px\)/.test(backdropFilter) &&
                getComputedStyle(blur).pointerEvents === 'none',
              );
              const rulerBox = rect(ruler);
              const needle = rect(ruler?.lastElementChild);
              const weightText = ruler?.previousElementSibling;
              const weightBox = rect(weightText);
              const xCenter = (box) => box.x + box.width / 2;
              const tickCenters = Array.from(
                ruler?.firstElementChild?.children || [],
              )
                .map((division) => rect(division.firstElementChild))
                .filter(
                  (box) =>
                    visible(box) &&
                    rulerBox &&
                    xCenter(box) >= rulerBox.x &&
                    xCenter(box) <= rulerBox.right,
                )
                .map(xCenter);
              const weightPass = Boolean(
                visible(rulerBox) &&
                visible(needle) &&
                visible(weightBox) &&
                ruler.getAttribute('aria-valuetext') === '18' &&
                weightText.textContent.trim() === '18' &&
                Math.abs(xCenter(weightBox) - xCenter(rulerBox)) <= 2 &&
                Math.abs(xCenter(needle) - xCenter(rulerBox)) <= 2 &&
                tickCenters.some(
                  (center) => Math.abs(center - xCenter(needle)) <= 2,
                ),
              );
              const repBox = rect(reps);
              const centersFor = (value) =>
                reps
                  ? [...reps.querySelectorAll('*')]
                      .filter(
                        (element) =>
                          !element.children.length &&
                          element.textContent.trim() === value,
                      )
                      .map(rect)
                      .filter(visible)
                      .map((box) => box.y + box.height / 2)
                      .filter(
                        (center) =>
                          repBox &&
                          center >= repBox.y &&
                          center <= repBox.bottom,
                      )
                  : [];
              const repCenters = centersFor('8');
              const beforeCenters = centersFor('7');
              const afterCenters = centersFor('9');
              const repsPass = Boolean(
                visible(band) &&
                visible(repBox) &&
                repCenters.some(
                  (center) =>
                    Math.abs(center - (band.y + band.bottom) / 2) <= 2,
                ) &&
                beforeCenters.some((center) => center < band.y) &&
                afterCenters.some((center) => center > band.bottom),
              );
              return {
                ruler: {
                  value: ruler?.getAttribute('aria-valuetext') || null,
                  text: weightText?.textContent.trim() || null,
                  center: rulerBox ? xCenter(rulerBox) : null,
                  needle: needle ? xCenter(needle) : null,
                  tickCenters,
                  pass: weightPass,
                },
                reps: {
                  value: '8',
                  centers: repCenters,
                  beforeCenters,
                  afterCenters,
                  band: band ? { top: band.y, bottom: band.bottom } : null,
                  pass: repsPass,
                },
                planHeading: {
                  title: exerciseTitle?.textContent.trim() || null,
                  headerBottom: headerBox?.bottom ?? null,
                  top: titleBox?.y ?? null,
                  bottom: titleBox?.bottom ?? null,
                  lines: lineBoxes.map((box) => ({
                    top: box.y,
                    bottom: box.bottom,
                  })),
                  pass: titlePass,
                },
                backdrop: {
                  filter: backdropFilter,
                  pass: blurPass,
                },
                pass: weightPass && repsPass && titlePass && blurPass,
              };
            },
            { rulerLabel, repsLabel },
          );
        }
        // Wait for fonts/layout before measuring and preserve both the
        // before/after geometry observations for the reviewer.
        await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
        });
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            [...document.images]
              .filter((image) => image.getBoundingClientRect().width > 0)
              .map((image) => image.decode()),
          );
          if (document.body.scrollWidth > innerWidth + 1)
            throw Error('Horizontal page overflow');
        });
        assert.deepEqual(failures, []);
        const boundsBefore = await panel.boundingBox();
        assert.ok(
          boundsBefore &&
            Math.abs(boundsBefore.y - 562) <= 1 &&
            Math.abs(boundsBefore.height - 356) <= 1 &&
            boundsBefore.y + boundsBefore.height <= 919,
          'Compact plan editor must leave the underlying plan visibly present',
        );
        const planBounds = await plan.boundingBox();
        assert.ok(
          planBounds && planBounds.height >= 850,
          'The real plan remains mounted behind the editor',
        );
        for (const [label, control] of [
          ['Details', details],
          ['Close', close],
          ['Keyboard', keyboardMode],
          ['Save', save],
        ]) {
          const box = await control.boundingBox();
          assert.ok(
            box &&
              box.x >= 0 &&
              box.y >= boundsBefore.y &&
              box.x + box.width <= 399 &&
              box.y + box.height <= 919,
            `${label} must be fully reachable inside the visible panel`,
          );
        }
        const geometryBefore = await readGeometry();
        const file = 'v11-edit-set-raw-ru.png';
        await page.screenshot({
          path: path.join(captureDir, file),
          animations: 'disabled',
          caret: 'hide',
          scale: 'css',
        });
        assert.deepEqual(failures, []);
        const geometryAfter = await readGeometry();
        const geometry = {
          before: geometryBefore,
          after: geometryAfter,
          planPanel: boundsBefore,
          underlyingPlan: planBounds,
          pass: geometryBefore.pass && geometryAfter.pass,
        };
        const descriptor = {
          schema: 1,
          kind: 'capture',
          commit,
          synthetic: true,
          screens: [
            {
              id: 'v11-edit-warmup-ruler-raw-ru',
              fixture:
                'v11-edit-warmup-ruler-v1-' +
                digest(JSON.stringify(syntheticState)),
              locale: 'ru',
              theme: 'raw',
              platform: 'web',
              environment:
                'Chromium ' +
                browser.version() +
                ' / ' +
                os.platform() +
                ' ' +
                os.release() +
                ' ' +
                os.arch() +
                ' / DPR=1 / UTC / reduced-motion / fixed time',
              width: 398,
              height: 918,
              reference,
              referenceSha256,
              file,
            },
          ],
        };
        const descriptorPath = path.join(captureDir, 'descriptor.json');
        fs.writeFileSync(
          descriptorPath,
          JSON.stringify(descriptor, null, 2) + '\n',
        );
        const receipt = createCaptureReceipt(descriptorPath);
        fs.writeFileSync(
          path.join(captureDir, 'candidate.json'),
          JSON.stringify(receipt, null, 2) + '\n',
        );
        captures.push({
          receipt,
          image: path.join(captureDir, file),
          geometry,
        });
        assert.equal(
          digest(fs.readFileSync(path.join(entryDir, entries[0]))),
          exportSha256,
        );
        for (const [name, hash] of Object.entries(bundleHashes))
          assert.equal(
            digest(fs.readFileSync(path.join(entryDir, name))),
            hash,
          );
        // Confirm the earlier approved type and all secondary controls remain
        // reachable, then return to the exact compact state before cancellation.
        const logControls = async (stage) => {
          const box = await details.evaluate((button) => {
            const ancestors = [];
            for (
              let node = button;
              node && ancestors.length < 8;
              node = node.parentElement
            ) {
              const rect = node.getBoundingClientRect();
              const style = getComputedStyle(node);
              ancestors.push({
                tag: node.tagName,
                rect: {
                  x: rect.x,
                  y: rect.y,
                  width: rect.width,
                  height: rect.height,
                },
                overflow: style.overflow,
                scrollTop: node.scrollTop,
                transform: style.transform,
              });
            }
            return {
              viewport: { width: innerWidth, height: innerHeight },
              ancestors,
            };
          });
          console.log(
            'CRESUM_VISUAL_CONTROLS ' +
              JSON.stringify({
                stage,
                panel: await panel.boundingBox(),
                close: await close.boundingBox(),
                keyboard: await keyboardMode.boundingBox(),
                details: box,
              }),
          );
        };
        await logControls('before expand');
        await details.click();
        assert.equal(await details.getAttribute('aria-expanded'), 'true');
        assert.equal(
          await page
            .getByRole('button', {
              name: catalog['workout.setWarmup'],
              exact: true,
            })
            .getAttribute('aria-pressed'),
          'true',
        );
        await logControls('before collapse');
        await details.click();
        await keyboardMode.click();
        await page
          .getByRole('button', { name: catalog['stack.ruler'], exact: true })
          .click();
        await close.click();
        await page
          .getByRole('button', { name: /^1 Разминка 18 .+ × 8$/ })
          .waitFor({ state: 'visible' });
        assert.notEqual(await plan.getAttribute('aria-hidden'), 'true');
        assert.equal(git('rev-parse', 'HEAD'), commit);
        assert.equal(git('status', '--porcelain', '--untracked-files=no'), '');
      } catch (error) {
        // The fixture is synthetic and cloud access is disabled. Print only
        // bounded visible labels and errors, never storage or request data.
        await page
          .screenshot({
            path: path.join(captureDir, 'failure.png'),
            animations: 'disabled',
            caret: 'hide',
            scale: 'css',
          })
          .catch(() => undefined);
        const diagnostic = await page
          .evaluate(() => ({
            title: document.title.slice(0, 160),
            body: (document.body?.innerText || '').slice(0, 1800),
            roles: [...document.querySelectorAll('[role]')]
              .slice(0, 60)
              .map((node) => [
                node.getAttribute('role'),
                (
                  node.getAttribute('aria-label') ||
                  node.textContent ||
                  ''
                ).slice(0, 100),
              ]),
          }))
          .catch(() => ({ unavailable: true }));
        console.error(
          'CRESUM_VISUAL_FAILURE ' +
            JSON.stringify({ diagnostic, errors: failures.slice(0, 20) }),
        );
        throw error;
      } finally {
        await context.close();
      }
    }
    const [a, b] = captures;
    const { sha256: hashA, ...metadataA } = a.receipt.screens[0];
    const { sha256: hashB, ...metadataB } = b.receipt.screens[0];
    assert.deepEqual(
      metadataA,
      metadataB,
      'Repeat capture metadata must match',
    );
    const drift = comparePixels(
      PNG.sync.read(fs.readFileSync(a.image)),
      PNG.sync.read(fs.readFileSync(b.image)),
      0,
      0,
    );
    fs.writeFileSync(
      path.join(out, 'report.json'),
      JSON.stringify(
        {
          commit,
          exportSha256,
          bundleHashes,
          synthetic: true,
          acceptedBaseline: false,
          hashA,
          hashB,
          drift,
          geometry: { first: a.geometry, second: b.geometry },
          geometryPass: a.geometry.pass && b.geometry.pass,
          narrowReachability,
          narrowCaptures,
        },
        null,
        2,
      ) + '\n',
    );
    console.log(
      'Visual capture ready; candidate only, not an accepted baseline.',
    );
    assert.ok(
      a.geometry.pass && b.geometry.pass,
      'Ruler/repetitions geometry mismatch; inspect both saved candidate screenshots and report.',
    );
    assert.ok(drift.pass, 'Repeat capture differs; inspect both images.');
    assert.ok(
      narrowReachability,
      'Narrow fallback controls must remain reachable.',
    );
  } finally {
    if (browser) await browser.close();
    if (server.listening) await new Promise((resolve) => server.close(resolve));
  }
}
if (require.main === module)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
