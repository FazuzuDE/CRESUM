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
    const sizes = [
      [398, 918],
      [374, 700],
      [320, 640],
    ];
    for (const [index, [width, height]] of sizes
      .flatMap((size) => [size, size])
      .entries()) {
      const captureDir = path.join(
        out,
        String(width),
        index % 2 ? 'repeat' : 'first',
      );
      fs.mkdirSync(captureDir, { recursive: true });
      const context = await browser.newContext({
        viewport: { width, height },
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
        {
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
        function readGeometry(expected = 8) {
          return page.evaluate(
            ({ rulerLabel, repsLabel, expected }) => {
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
              const repCenters = centersFor(String(expected));
              const beforeCenters = centersFor(String(expected - 1));
              const afterCenters = centersFor(String(expected + 1));
              const repsPass = Boolean(
                visible(band) &&
                visible(repBox) &&
                repCenters.some(
                  (center) =>
                    Math.abs(center - (band.y + band.bottom) / 2) <= 2,
                ) &&
                (expected === 1 ||
                  beforeCenters.some((center) => center < band.y)) &&
                (expected === 100 ||
                  afterCenters.some((center) => center > band.bottom)),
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
                  value: String(expected),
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
            { rulerLabel, repsLabel, expected },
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
            Math.abs(boundsBefore.y - (height - 356)) <= 1 &&
            Math.abs(boundsBefore.height - 356) <= 1 &&
            boundsBefore.y + boundsBefore.height <= height + 1,
          'Compact plan editor must leave the underlying plan visibly present',
        );
        const planBounds = await plan.boundingBox();
        assert.ok(
          planBounds && planBounds.height >= height - 68,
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
              box.x + box.width <= width + 1 &&
              box.y + box.height <= height + 1 &&
              box.width >= 44 &&
              box.height >= 44,
            `${label} must be fully reachable inside the visible panel`,
          );
        }
        const byName = (name) =>
          page.getByRole('button', { name, exact: true });
        const hide = byName(catalog['library.hideKeyboard']);
        // The localized action and state belong to the button, not its SVG.
        async function verifyIcon(button, open) {
          assert.equal(
            await button.getAttribute('aria-expanded'),
            String(open),
          );
          const glyph = button.locator('svg');
          assert.ok(await glyph.isVisible());
          assert.equal(await glyph.getAttribute('aria-hidden'), 'true');
          assert.equal(
            (await glyph.locator('path').getAttribute('d')).includes(
              'M3 3l18 18',
            ),
            open,
          );
          const box = await button.boundingBox();
          assert.ok(
            box &&
              box.width >= 44 &&
              box.height >= 44 &&
              box.y + box.height <= height + 1,
          );
        }
        async function checkLayout() {
          const targets = [
            details,
            close,
            keyboardMode,
            save,
            ruler,
            page.getByRole('slider', { name: repsLabel, exact: true }),
            byName(catalog['stack.pick']),
            page.getByRole('heading', { name: 'Разминка 1', exact: true }),
          ];
          const boxes = [];
          for (const control of targets) {
            const box = await control.boundingBox();
            assert.ok(
              box &&
                box.x >= 0 &&
                box.y >= boundsBefore.y &&
                box.x + box.width <= width + 1 &&
                box.y + box.height <= height + 1,
              'Clipping ' + control + JSON.stringify(box),
            );
            for (const other of boxes)
              assert.ok(
                box.x + box.width <= other.x + 1 ||
                  other.x + other.width <= box.x + 1 ||
                  box.y + box.height <= other.y + 1 ||
                  other.y + other.height <= box.y + 1,
                'Overlap ' + control,
              );
            boxes.push(box);
          }
          assert.ok(
            boxes[2].x < boxes[3].x &&
              boxes[4].x < boxes[5].x &&
              boxes[4].y < boxes[6].y &&
              boxes[6].y < boxes[2].y,
          );
          return boxes;
        }
        // A stable screenshot alone can miss a missing card or detached heading.
        const cards = [];
        for (const [id, label, fill, border] of [
          ['weight', 'Вес, кг', 'rgb(41, 46, 28)', 'rgb(217, 252, 83)'],
          ['reps', 'Повторы', 'rgb(24, 25, 23)', 'rgb(72, 74, 64)'],
        ]) {
          const card = page.getByTestId('raw-plan-' + id + '-card');
          const box = await card.boundingBox();
          const style = await card.evaluate((node) => {
            const css = getComputedStyle(node);
            return [css.backgroundColor, css.borderTopColor, css.borderRadius];
          });
          assert.deepEqual(style, [fill, border, '14px']);
          assert.ok(box && box.y === height - 264 && box.height === 116);
          // The picker can render its own SVG outside the caption.
          const caption = card.getByText(label, { exact: true });
          const title = await caption.boundingBox();
          const icon = await caption.locator('..').locator('svg').boundingBox();
          assert.ok(
            title &&
              icon &&
              title.y > box.y &&
              icon.y > box.y &&
              icon.x >= box.x &&
              icon.x + icon.width <= title.x &&
              title.x + title.width <= box.x + box.width,
          );
          cards.push({ id, box, title, icon, style });
        }
        assert.equal(cards[0].box.width, cards[1].box.width);
        assert.equal(cards[1].box.x - cards[0].box.x - cards[0].box.width, 10);
        const controls = await checkLayout();
        const checkFooter = async () => {
          const link = await byName(catalog['stack.pick']).boundingBox();
          const action = await save.boundingBox();
          assert.ok(
            link &&
              action &&
              link.height >= 44 &&
              action.height >= 56 &&
              link.y + link.height <= action.y &&
              action.y + action.height <= height,
          );
          assert.ok(
            await byName(catalog['stack.pick']).evaluate((node) => {
              const box = node.getBoundingClientRect();
              return node.contains(
                document.elementFromPoint(
                  box.x + box.width / 2,
                  box.bottom - 2,
                ),
              );
            }),
            'Plate action clipped at bottom',
          );
        };
        await checkFooter();

        const visits = [];
        async function roundTrip(expected, edit, file) {
          await verifyIcon(keyboardMode, false);
          await keyboardMode.click();
          await verifyIcon(hide, true);
          await checkFooter();
          if (edit) {
            await byName(repsLabel).click();
            for (const digit of String(expected)) await byName(digit).click();
          }
          if (file === 'return-1.png')
            await page.screenshot({
              path: path.join(captureDir, 'keypad.png'),
              animations: 'disabled',
              scale: 'css',
            });
          await hide.click();
          // First read after the action. Never wait for a missing wheel row.
          const before = await readGeometry(expected);
          assert.ok(before.pass, 'Immediate return ' + JSON.stringify(before));
          const png = file
            ? await page.screenshot({
                path: path.join(captureDir, file),
                animations: 'disabled',
                caret: 'hide',
                scale: 'css',
              })
            : null;
          const after = await readGeometry(expected);
          assert.ok(after.pass, 'After return ' + JSON.stringify(after));
          await verifyIcon(keyboardMode, false);
          assert.deepEqual(await checkLayout(), controls);
          visits.push({
            expected,
            before,
            after,
            file,
            sha256: png ? digest(png) : undefined,
          });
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
        await roundTrip(8, false, 'return-1.png');
        await roundTrip(8, false, 'return-2.png');
        assert.equal(
          visits[0].sha256,
          visits[1].sha256,
          'Two keypad returns must match',
        );
        assert.equal(
          visits[0].sha256,
          digest(fs.readFileSync(path.join(captureDir, file))),
          'Return must match the initial view',
        );
        for (const count of [1, 12, 99, 100, 8]) await roundTrip(count, true);
        const geometry = {
          controls,
          cards,
          visits,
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
              width,
              height,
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
        // A 44pt target that wraps onto the next line is still a layout bug.
        // Inspect both stepper pairs in one layout pass, not separate trials.
        const adjusters = [
          ['entry.decreaseWeight', 'entry.increaseWeight'],
          ['entry.decreaseReps', 'entry.increaseReps'],
        ];
        for (const [minusKey, plusKey] of adjusters) {
          const minus = panel.getByRole('button', {
            name: catalog[minusKey],
            exact: true,
          });
          const plus = panel.getByRole('button', {
            name: catalog[plusKey],
            exact: true,
          });
          await minus.scrollIntoViewIfNeeded();
          const [a, b] = await Promise.all([
            minus.boundingBox(),
            plus.boundingBox(),
          ]);
          assert.ok(
            a &&
              b &&
              Math.abs(a.y - b.y) <= 0.5 &&
              [a, b].every(
                (box) =>
                  box.width >= 44 &&
                  box.height >= 44 &&
                  box.x >= 0 &&
                  box.x + box.width <= width + 1,
              ),
            'Keep both stepper targets in the same row: ' +
              JSON.stringify({ minusKey, a, b }),
          );
        }
        await page.screenshot({
          path: path.join(captureDir, 'details-step.png'),
          animations: 'disabled',
          scale: 'css',
        });
        await logControls('before collapse');
        await details.click();
        await roundTrip(12, true);
        await close.click();
        await warmup.waitFor({ state: 'visible' });
        assert.notEqual(await plan.getAttribute('aria-hidden'), 'true');
        await warmup.click();
        await keyboardMode.click();
        for (const digit of '18,55') await byName(digit).click();
        await hide.click();
        assert.equal(await ruler.getAttribute('aria-valuetext'), '18,55');
        assert.ok(
          await ruler.evaluate((track) => {
            const weight = track.previousElementSibling;
            const ticks = [...track.firstElementChild.children]
              .map((node) => node.lastElementChild)
              .filter((node) => node?.textContent);
            return (
              weight.textContent === '18,55' &&
              ticks.length > 0 &&
              ticks.every(
                (label) =>
                  label.getBoundingClientRect().top >=
                  weight.getBoundingClientRect().bottom + 2,
              )
            );
          }),
          'Precise weight must clear ruler labels',
        );
        await close.click();
        await warmup.click();
        await roundTrip(12, true);
        await save.click();
        await page
          .getByRole('button', { name: /^1 Разминка 18 .+ × 12$/ })
          .waitFor({ state: 'visible' });
        assert.notEqual(await plan.getAttribute('aria-hidden'), 'true');
        // Exercise neighboring sheets after the repeatability captures.
        const checkPopup = async (container, file) => {
          const box = await container.boundingBox();
          assert.ok(
            box &&
              box.x >= 0 &&
              box.y >= 0 &&
              box.x + box.width <= width + 1 &&
              box.y + box.height <= height + 1,
            file,
          );
          assert.ok(
            await container.evaluate(
              (node) => node.scrollWidth <= node.clientWidth + 1,
            ),
            file,
          );
          await page.screenshot({
            path: path.join(captureDir, file),
            animations: 'disabled',
            scale: 'css',
          });
        };
        await page
          .getByRole('button', { name: /^1 Разминка 18 .+ × 12$/ })
          .click();
        await byName(catalog['stack.pick']).click();
        const plates = page.getByTestId('plate-chain-sheet');
        await plates.waitFor();
        const dismiss = plates.getByRole('button', {
          name: catalog['library.close'],
          exact: true,
        });
        const dismissBox = await dismiss.boundingBox();
        assert.ok(
          dismissBox &&
            dismissBox.width >= 44 &&
            dismissBox.x + dismissBox.width <= width - 12,
          'Plate header must keep the entire close target inside its padding',
        );
        // The segmented highlight is animated by Reanimated rather than a
        // CSS animation. Wait for it to align with each selected button.
        await page.waitForFunction(
          (labels) =>
            labels.every((label) => {
              const button = [...document.querySelectorAll('button')].find(
                (node) =>
                  node.getAttribute('aria-label') === label &&
                  node.getAttribute('aria-pressed') === 'true',
              );
              const indicator =
                button?.parentElement &&
                [...button.parentElement.children].find(
                  (node) =>
                    getComputedStyle(node).position === 'absolute' &&
                    getComputedStyle(node).pointerEvents === 'none',
                );
              if (!indicator) return false;
              const a = button.getBoundingClientRect();
              const b = indicator.getBoundingClientRect();
              return (
                Math.abs(a.x - b.x) <= 1 && Math.abs(a.width - b.width) <= 1
              );
            }),
          [catalog['stack.manual'], catalog['stack.marks']],
        );
        await checkPopup(plates, 'plates.png');
        await dismiss.click();
        await close.click();
        const dialog = page.getByTestId('glass-dialog-panel');
        await page
          .getByText(catalog['workout.warmupRest'], { exact: true })
          .click();
        const rows = await dialog
          .getByTestId('picker-viewport')
          .evaluate((node) => {
            const viewport = node.getBoundingClientRect();
            return [...node.querySelectorAll('*')]
              .filter((el) => {
                if (el.children.length || !el.textContent) return false;
                const box = el.getBoundingClientRect();
                const center = box.y + box.height / 2;
                return center > viewport.top && center < viewport.bottom;
              })
              .map((el) => el.textContent);
          });
        assert.deepEqual(rows, ['01:15', '01:30', '01:45']);
        await checkPopup(dialog, 'rest.png');
        await byName(catalog['common.cancel']).click();
        await page
          .getByTestId('raw-plan-header')
          .getByRole('button', { name: catalog['setPlan.choose'], exact: true })
          .click();
        await byName(catalog['setPlan.add']).click();
        const equipment = page
          .getByRole('button', { name: /^Фильтр оборудования/ })
          .last();
        // A trial click can scroll the list while its modal is sliding in.
        await equipment.waitFor();
        await page.waitForFunction(() =>
          document
            .getAnimations()
            .every(
              (animation) =>
                animation.playState !== 'running' ||
                animation.effect?.getTiming().iterations === Infinity,
            ),
        );
        await equipment.evaluate((button) => {
          // Full-bleed rows must cancel exactly the list's responsive inset.
          for (let el = button.parentElement; el; el = el.parentElement) {
            if (
              el.clientWidth === innerWidth &&
              el.scrollWidth > el.clientWidth
            )
              throw Error(
                `Library overflows horizontally: ${el.scrollWidth} > ${el.clientWidth}`,
              );
          }
        });
        const [left, right] = await page
          .getByRole('button', { name: /^Фильтр (мышц|оборудования):/ })
          .evaluateAll((nodes) =>
            nodes
              .map((node) => node.getBoundingClientRect().toJSON())
              .sort((a, b) => a.x - b.x),
          );
        assert.ok(
          left &&
            right &&
            left.y === right.y &&
            left.height >= 44 &&
            right.height >= 44 &&
            left.x >= 0 &&
            left.x + left.width <= right.x &&
            right.x + right.width <= width,
          'Keep both filters on the same row: ' +
            JSON.stringify({ left, right }),
        );
        // The modal's safe-area inset may settle after the initial row
        // geometry measurement when Reduce Motion disables its slide. Test
        // the actual scroll offset, at a nonzero position, not screen Y.
        const libraryOffset = () =>
          equipment.evaluate(async (button) => {
            let scroll = button.parentElement;
            while (
              scroll &&
              !(
                ['auto', 'scroll'].includes(
                  getComputedStyle(scroll).overflowY,
                ) && scroll.scrollHeight > scroll.clientHeight
              )
            )
              scroll = scroll.parentElement;
            if (!scroll) throw Error('Library scroll container missing');
            let previous = -1;
            let stable = 0;
            for (let frame = 0; frame < 60; frame++) {
              await new Promise((resolve) => requestAnimationFrame(resolve));
              const offset = scroll.scrollTop;
              stable = offset === previous && offset > 0 ? stable + 1 : 0;
              if (stable >= 3) return offset;
              previous = offset;
            }
            throw Error('Nonzero library scroll offset did not settle');
          });
        await equipment.hover();
        await page.mouse.wheel(0, 75);
        const beforeFilter = await libraryOffset();
        await equipment.click();
        await checkPopup(dialog, 'equipment-filter.png');
        await byName(catalog['common.cancel']).click();
        await equipment.waitFor();
        assert.equal(
          await libraryOffset(),
          beforeFilter,
          'Opening and closing the picker must preserve the actual library scroll offset',
        );
        // Keep History's fixture separate from the preceding approved plan
        // captures; use a synthetic copy only after those checks finish.
        const historyState = structuredClone(syntheticState);
        const saved = structuredClone(historyState.activeWorkout);
        saved.id = 'visual-qa-saved';
        saved.name = 'Тестовая тренировка';
        saved.startedAt = clock - 86_400_000 - 600_000;
        saved.finishedAt = clock - 86_400_000;
        saved.exercises = saved.exercises.map((exercise) => ({
          ...exercise,
          id: exercise.id + '-saved',
          sets: [
            {
              ...exercise.sets[0],
              id: exercise.sets[0].id + '-saved',
              completedAt: saved.finishedAt - 1000,
            },
          ],
        }));
        historyState.history = [saved];
        await page.evaluate((state) => {
          localStorage.setItem('fitflow_state_v1', JSON.stringify(state));
        }, historyState);
        await page.reload();
        await page
          .getByRole('tab', { name: catalog['history.title'], exact: true })
          .click();
        await byName(catalog['history.filter']).click();
        await page
          .getByRole('radio', { name: catalog['filter.range'] })
          .click();
        for (const [field, trigger, month] of [
          ['from', /^С ·/, 'ноябрь'],
          ['to', /^По ·/, 'декабрь'],
        ]) {
          await page.getByRole('button', { name: trigger }).click();
          await dialog
            .getByRole('heading', {
              name: catalog[
                field === 'from' ? 'filter.fromDate' : 'filter.toDate'
              ],
              exact: true,
            })
            .waitFor();
          await page.evaluate(() => document.fonts.ready);
          // The virtualized year column may mount preceding rows after the
          // selected row. Observe the settled rows without scrolling them.
          const yearWheel = dialog.getByRole('slider', {
            name: catalog['date.year'],
            exact: true,
          });
          for (const year of ['2024', '2025', '2026', '2027', '2028'])
            await yearWheel
              .getByText(year, { exact: true })
              .waitFor({ state: 'visible' });
          const dayWheel = dialog.getByRole('slider', {
            name: catalog['date.day'],
            exact: true,
          });
          const monthWheel = dialog.getByRole('slider', {
            name: catalog['date.month'],
            exact: true,
          });
          for (const day of field === 'from'
            ? ['23', '24', '25', '26', '27']
            : ['1', '2', '3'])
            await dayWheel
              .getByText(day, { exact: true })
              .waitFor({ state: 'visible' });
          for (const entry of field === 'from'
            ? ['сентябрь', 'октябрь', 'ноябрь', 'декабрь']
            : ['октябрь', 'ноябрь', 'декабрь'])
            await monthWheel
              .getByText(entry, { exact: true })
              .waitFor({ state: 'visible' });
          const checkMonth = async (label) => {
            const metrics = await monthWheel
              .getByText(label, { exact: true })
              .evaluate((node) => {
                const range = document.createRange();
                range.selectNodeContents(node);
                return {
                  width: node.getBoundingClientRect().width,
                  textWidth: range.getBoundingClientRect().width,
                  client: node.clientWidth,
                  scroll: node.scrollWidth,
                };
              });
            assert.ok(
              metrics.textWidth <= metrics.width + 1 &&
                metrics.scroll <= metrics.client + 1,
              'Selected localized month must remain readable: ' +
                JSON.stringify({ month: label, metrics }),
            );
          };
          await checkMonth(month);
          for (const key of ['common.done', 'filter.back']) {
            const action = dialog.getByRole('button', {
              name: catalog[key],
              exact: true,
            });
            const box = await action.boundingBox();
            assert.ok(
              box &&
                box.width >= 44 &&
                box.height >= 44 &&
                box.x >= 0 &&
                box.x + box.width <= width + 1 &&
                box.y >= 0 &&
                box.y + box.height <= height + 1,
              key,
            );
          }
          await checkPopup(dialog, 'date-' + field + '.png');
          const checkLongMonth = width === 320 && field === 'from';
          if (checkLongMonth) {
            // September is longer than December in Russian. Select the real
            // row and verify the full label and exact committed calendar date.
            await monthWheel.getByText('сентябрь', { exact: true }).click();
            await page.waitForFunction((label) => {
              const wheel = [
                ...document.querySelectorAll('[role=slider]'),
              ].find((node) => node.getAttribute('aria-label') === label);
              const row =
                wheel &&
                [...wheel.querySelectorAll('div')].find(
                  (node) =>
                    node.textContent === 'сентябрь' &&
                    node.children.length === 0,
                );
              if (!row || Number(getComputedStyle(row).opacity) < 0.99)
                return false;
              const a = row.getBoundingClientRect(),
                b = wheel.getBoundingClientRect();
              return Math.abs(a.y + a.height / 2 - b.y - b.height / 2) <= 1;
            }, catalog['date.month']);
            await checkMonth('сентябрь');
            await checkPopup(dialog, 'date-september.png');
          }
          await dialog
            .getByRole('button', { name: catalog['common.done'], exact: true })
            .click();
          if (checkLongMonth) {
            await dialog
              .getByRole('button', { name: /^С · 25\.09\.2026$/ })
              .waitFor();
          }
        }
        await byName(catalog['common.cancel']).click();
        // Exercise direct Raw entry separately from the embedded Set plan.
        const live = structuredClone(syntheticState);
        const station = live.activeWorkout.exercises[0];
        station.libraryId = 'barbell-back-squat';
        station.name = 'Barbell Back Squat';
        station.muscle = 'Quadriceps';
        station.sets = [
          { id: 'live-1', weight: '60', reps: '6', completedAt: clock - 60000 },
          { id: 'live-2', weight: '', reps: '6' },
          { id: 'live-3', weight: '', reps: '6' },
        ];
        await page.evaluate((state) => {
          localStorage.setItem('fitflow_state_v1', JSON.stringify(state));
        }, live);
        await page.reload();
        await page
          .getByRole('tab', { name: catalog['raw.gym'], exact: true })
          .click();
        const activeValues = page.getByTestId('raw-set-value');
        await activeValues.first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        // Values now open their picker directly. The row heading opens
        // the complete editor in its idle state.
        const openLiveSet = page
          .getByTestId('gym-active')
          .getByRole('button', { name: 'Подход 2', exact: true });
        assert.deepEqual(await activeValues.allInnerTexts(), ['—', '6']);
        await openLiveSet.click();
        await panel.waitFor({ timeout: 5000 });
        await page.waitForFunction(() =>
          document
            .getAnimations()
            .every(
              (animation) =>
                animation.playState !== 'running' ||
                animation.effect?.getTiming().iterations === Infinity,
            ),
        );
        await panel
          .getByRole('heading', { name: 'Подход 2', exact: true })
          .waitFor();
        const liveBox = await panel.boundingBox();
        assert.equal(liveBox.height, 320);
        assert.equal(liveBox.y, height - 320);
        await page.getByTestId('raw-workout-background-blur').waitFor();
        for (const name of ['weight', 'reps']) {
          await panel.getByTestId('raw-plan-' + name + '-card').waitFor();
        }
        assert.equal(await details.getAttribute('aria-expanded'), 'false');
        assert.equal(await byName(catalog['entry.applyIncomplete']).count(), 0);
        await verifyIcon(keyboardMode, false);
        const idleWeight = panel.getByTestId('raw-direct-weight-value');
        const idleReps = panel.getByTestId('raw-direct-reps-value');
        const repsWheel = panel.getByRole('slider', {
          name: repsLabel,
          exact: true,
        });
        await idleWeight.waitFor();
        await idleReps.waitFor();
        assert.equal(await idleReps.innerText(), '6');
        assert.equal(await ruler.count(), 0, 'No ruler before touch');
        assert.equal(
          await repsWheel.count(),
          0,
          'No repetition wheel before touch',
        );
        await checkPopup(panel, 'active-set.png');
        await keyboardMode.click();
        await verifyIcon(hide, true);
        for (const digit of '35') await byName(digit).click();
        await checkPopup(panel, 'active-keypad.png');
        await hide.click();
        await verifyIcon(keyboardMode, false);
        await idleWeight.waitFor();
        assert.equal(await idleWeight.innerText(), '35');
        assert.equal(await ruler.count(), 0, 'Keypad return is idle');
        assert.equal(await idleReps.innerText(), '6');
        assert.equal(
          await repsWheel.count(),
          0,
          'Keypad return keeps reps idle',
        );
        assert.equal((await panel.boundingBox()).height, 320);
        for (const [field, sign] of [
          ['Weight', 'decrease'],
          ['Weight', 'increase'],
          ['Reps', 'decrease'],
          ['Reps', 'increase'],
        ]) {
          const box = await panel
            .getByRole('button', {
              name: catalog['entry.' + sign + field],
              exact: true,
            })
            .boundingBox();
          assert.ok(
            box && box.width >= 44 && box.height >= 44,
            'Idle step touch target',
          );
        }
        await checkPopup(panel, 'active-value.png');
        await idleWeight.click();
        await ruler.waitFor();
        assert.equal(await ruler.getAttribute('aria-valuetext'), '35');
        const wide = page.getByTestId('active-weight-panel');
        const bounds = await wide.boundingBox();
        assert.equal(bounds.width, width);
        assert.equal(bounds.y + bounds.height, height);
        assert.equal(await idleReps.count(), 0, 'Isolate the weight draft');
        assert.equal(await repsWheel.count(), 0);
        assert.equal(
          await ruler.getByText('35', { exact: true }).count(),
          0,
          'The central tick must not repeat the weight above the needle',
        );
        assert.ok(await save.isEnabled());
        await checkPopup(wide, 'active-ruler.png');
        // Retain the approved circular stepper affordance against the glass
        // sheet. Sample unobstructed fill and adjacent panel at equal height;
        // this is a fixture regression check, not a WCAG contrast claim.
        const stepperPixels = PNG.sync.read(
          await page.screenshot({ animations: 'disabled', scale: 'css' }),
        );
        const pixel = (x, y) => {
          const index =
            (Math.floor(y) * stepperPixels.width + Math.floor(x)) * 4;
          return stepperPixels.data.subarray(index, index + 3);
        };
        for (const [sign, side] of [
          ['decrease', 1],
          ['increase', -1],
        ]) {
          const stepButton = await wide
            .getByRole('button', {
              name: catalog['entry.' + sign + 'Weight'],
              exact: true,
            })
            .boundingBox();
          assert.ok(
            stepButton && stepButton.width >= 44 && stepButton.height >= 44,
          );
          const x = stepButton.x + stepButton.width / 2;
          const y = stepButton.y + stepButton.height / 4;
          const fill = pixel(x, y);
          const background = pixel(x + side * (stepButton.width / 2 + 10), y);
          assert.ok(
            Math.max(
              ...fill.map((channel, i) => Math.abs(channel - background[i])),
            ) >= 8,
            'Circular weight stepper must remain distinct from the settled sheet: ' +
              sign,
          );
        }

        const liveRulerBox = await ruler.boundingBox();
        assert.ok(
          liveRulerBox &&
            liveRulerBox.height >= 44 &&
            liveRulerBox.width === width,
        );
        const cx = liveRulerBox.x + liveRulerBox.width / 2;
        const cy = liveRulerBox.y + liveRulerBox.height / 2;
        await page.mouse.move(cx, cy);
        await page.mouse.down();
        await page.mouse.move(cx - 20, cy, { steps: 4 });
        await page.mouse.up();
        assert.equal(await ruler.getAttribute('aria-valuetext'), '37,5');
        const drag = async (dx) => {
          await page.mouse.move(cx, cy);
          await page.mouse.down();
          await page.mouse.move(cx + dx, cy, { steps: 10 });
          await page.mouse.up();
        };
        await drag(60);
        assert.equal(await ruler.getAttribute('aria-valuetext'), '30');
        await drag(-60);
        assert.equal(await ruler.getAttribute('aria-valuetext'), '37,5');
        await save.click();
        await idleWeight.waitFor();
        assert.equal(await idleWeight.innerText(), '37,5');
        assert.equal(await ruler.count(), 0, 'Save returns to the editor');
        await panel
          .getByRole('button', {
            name: catalog['entry.decreaseWeight'],
            exact: true,
          })
          .click();
        assert.equal(await idleWeight.innerText(), '35');
        assert.equal((await panel.boundingBox()).height, 320);
        await panel
          .getByRole('button', {
            name: catalog['entry.increaseReps'],
            exact: true,
          })
          .click();
        assert.equal(await idleReps.innerText(), '7');
        await panel
          .getByRole('button', {
            name: catalog['entry.decreaseReps'],
            exact: true,
          })
          .click();
        assert.equal(await idleReps.innerText(), '6');
        await idleReps.click();
        await repsWheel.waitFor();
        assert.equal((await panel.boundingBox()).height, 356);
        assert.equal(await idleWeight.innerText(), '35');
        assert.equal(await ruler.count(), 0, 'Only touched reps opens');
        assert.equal(await repsWheel.getAttribute('aria-valuetext'), '6');
        const visibleReps = await repsWheel.evaluate((node) => {
          const viewport = node.getBoundingClientRect();
          return [...node.querySelectorAll('div')]
            .filter((row) => {
              if (row.children.length || !row.textContent) return false;
              const rect = row.getBoundingClientRect();
              const center = rect.y + rect.height / 2;
              return center > viewport.top && center < viewport.bottom;
            })
            .map((row) => row.textContent);
        });
        assert.deepEqual(visibleReps, ['5', '6', '7']);
        await checkPopup(panel, 'active-reps.png');
        await repsWheel.getByText('7', { exact: true }).click();
        await idleReps.waitFor();
        assert.equal(await idleReps.innerText(), '7');
        assert.equal(await repsWheel.count(), 0, 'Selection closes reps wheel');
        assert.equal((await panel.boundingBox()).height, 320);
        await panel
          .getByRole('button', {
            name: catalog['entry.decreaseReps'],
            exact: true,
          })
          .click();
        assert.equal(await idleReps.innerText(), '6');
        for (const exit of ['outside', 'cross', 'down']) {
          await idleWeight.click();
          await drag(-40);
          assert.equal(await ruler.getAttribute('aria-valuetext'), '40');
          if (exit === 'outside')
            await page.mouse.click(width / 2, bounds.y - 33);
          if (exit === 'cross')
            await wide
              .getByRole('button', {
                name: catalog['library.close'],
                exact: true,
              })
              .click();
          if (exit === 'down') {
            await page.mouse.move(width / 2, bounds.y + 16);
            await page.mouse.down();
            await page.mouse.move(width / 2, bounds.y + 120, { steps: 14 });
            await page.mouse.up();
          }
          await idleWeight.waitFor({ timeout: 4000 });
          assert.equal(await idleWeight.innerText(), '35');
        }
        await details.click();
        const liveWheel = panel.getByRole('slider', {
          name: repsLabel,
          exact: true,
        });
        const neighbors = await liveWheel.evaluate((node) => {
          const viewport = node.getBoundingClientRect();
          return [...node.querySelectorAll('div')]
            .filter((row) => {
              if (row.children.length || !row.textContent) return false;
              const rect = row.getBoundingClientRect();
              const center = rect.y + rect.height / 2;
              return center > viewport.top && center < viewport.bottom;
            })
            .map((row) => row.textContent);
        });
        assert.deepEqual(neighbors, ['5', '6', '7']);
        await checkPopup(panel, 'active-options.png');
        for (const key of [
          'entry.copyPrevious',
          'plates.title',
          'quick.title',
          'entry.applyIncomplete',
        ]) {
          await panel
            .getByRole('button', { name: catalog[key], exact: true })
            .waitFor({ timeout: 4000 });
        }
        const stepAction = panel.getByRole('button', {
          name: catalog['stack.weightStep'],
          exact: true,
        });
        const target = await stepAction.boundingBox();
        assert.ok(target && target.width >= 44 && target.height >= 44);
        assert.ok(
          await stepAction.evaluate((button) => {
            const rect = button.getBoundingClientRect();
            return [rect.top + 1, rect.bottom - 1].every((y) =>
              button.contains(
                document.elementFromPoint(rect.x + rect.width / 2, y),
              ),
            );
          }),
          'The entire step action must be reachable before scrolling on ' +
            width,
        );
        await stepAction.click();
        await checkPopup(plates, 'active-step.png');
        await plates
          .getByRole('button', {
            name: catalog['entry.stepWeight']
              .replace('{{step}}', '5')
              .replace('{{weightUnit}}', catalog['progress.kg']),
            exact: true,
          })
          .click();
        await plates
          .getByRole('button', { name: catalog['stack.save'], exact: true })
          .click();
        await panel.waitFor();
        await details.click();
        await idleWeight.waitFor();
        assert.equal(await idleWeight.innerText(), '35');
        assert.equal(await ruler.count(), 0, 'Options return to idle');
        await panel
          .getByRole('button', {
            name: catalog['entry.increaseWeight'],
            exact: true,
          })
          .click();
        assert.equal(await idleWeight.innerText(), '40');
        await panel
          .getByRole('button', {
            name: catalog['entry.decreaseWeight'],
            exact: true,
          })
          .click();
        assert.equal(await idleWeight.innerText(), '35');
        assert.equal(
          await repsWheel.count(),
          0,
          'Options return keeps reps idle',
        );
        assert.equal(await idleReps.innerText(), '6');
        assert.equal((await panel.boundingBox()).height, 320);
        await close.click();
        await panel.waitFor({ state: 'hidden' });
        assert.equal(await activeValues.first().innerText(), '—');
        await openLiveSet.click();
        await keyboardMode.click();
        for (const digit of '35') await byName(digit).click();
        await save.click();
        await panel.waitFor({ state: 'hidden' });
        assert.deepEqual(await activeValues.allInnerTexts(), ['35', '6']);
        assert.deepEqual(failures, []);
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
    const results = sizes.map(([width, height], i) => {
      const [a, b] = captures.slice(2 * i, 2 * i + 2);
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
      return {
        width,
        height,
        hashA,
        hashB,
        drift,
        geometry: { first: a.geometry, second: b.geometry },
        geometryPass: a.geometry.pass && b.geometry.pass,
      };
    });
    fs.writeFileSync(
      path.join(out, 'report.json'),
      JSON.stringify(
        {
          commit,
          clock,
          exportSha256,
          bundleHashes,
          synthetic: true,
          acceptedBaseline: false,
          results,
        },
        null,
        2,
      ) + '\n',
    );
    for (const result of results) {
      assert.ok(result.geometryPass, 'Geometry mismatch at ' + result.width);
      assert.ok(result.drift.pass, 'Repeat capture differs at ' + result.width);
      assert.equal(result.hashA, result.hashB);
    }
    console.log(
      'Visual capture ready; candidate only, not an accepted baseline.',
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
