// Optional developer-only browser capture. Runtime code and CI scheduling are unchanged.
// Run against a clean source checkout and freshly export that exact revision.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { createServer } = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { validateCoreActionReceipt } = require('./core-action-regression.cjs');
const [sourceArg, exportArg, receiptArg] = process.argv.slice(2);
if (!sourceArg || !exportArg || !receiptArg || process.argv.length !== 5) {
  console.error(
    'Usage: PLAYWRIGHT_MODULE=/absolute/path/to/playwright [CHROMIUM_EXECUTABLE=/path/to/chromium] node scripts/core-action-web-capture.cjs SOURCE_CHECKOUT FRESH_EXPORT_DIR RECEIPT.json',
  );
  process.exit(1);
}
assert.ok(process.env.PLAYWRIGHT_MODULE, 'Provision Playwright explicitly');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const playwrightVersion = require(
  path.join(
    path.dirname(require.resolve(process.env.PLAYWRIGHT_MODULE)),
    'package.json',
  ),
).version;
const source = fs.realpathSync(sourceArg);
const root = path.resolve(exportArg);
const receiptPath = path.resolve(receiptArg);
const git = (...args) =>
  execFileSync('git', args, { cwd: source, encoding: 'utf8' }).trim();
assert.equal(
  git('status', '--porcelain', '--untracked-files=no'),
  '',
  'Source checkout must be clean',
);
const commit = git('rev-parse', 'HEAD');
const tree = git('rev-parse', 'HEAD^{tree}');
assert.ok(!fs.existsSync(root), 'Use a fresh export directory');
assert.ok(!fs.existsSync(receiptPath), 'Do not overwrite a receipt');
const { clock, syntheticState } = require(
  path.join(source, 'scripts/visual-web-fixture.json'),
);
const fixtureDigest = createHash('sha256')
  .update(fs.readFileSync(path.join(source, 'scripts/visual-web-fixture.json')))
  .digest('hex');
execFileSync(
  path.join(source, 'node_modules/.bin/expo'),
  ['export', '--platform', 'web', '--clear', '--output-dir', root],
  {
    cwd: source,
    stdio: 'inherit',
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
function exportDigest(dir) {
  const hash = createHash('sha256');
  const walk = (folder) => {
    for (const entry of fs
      .readdirSync(folder, { withFileTypes: true })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.isFile())
        hash.update(
          path.relative(dir, file) +
            '\0' +
            createHash('sha256').update(fs.readFileSync(file)).digest('hex') +
            '\n',
        );
      else throw Error('Unexpected non-file in export');
    }
  };
  walk(dir);
  return hash.digest('hex');
}
const exportSha256 = exportDigest(root);
const server = createServer((req, res) => {
  try {
    const uri = new URL(req.url, 'http://localhost');
    const fp = fs.realpathSync(
      path.resolve(
        root,
        '.' +
          decodeURIComponent(
            uri.pathname === '/' ? '/index.html' : uri.pathname,
          ),
      ),
    );
    if (!fp.startsWith(root + '/') || !fs.statSync(fp).isFile()) throw Error();
    const mime = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.jpg': 'image/jpeg',
      '.woff2': 'font/woff2',
      '.ttf': 'font/ttf',
      '.svg': 'image/svg+xml',
      '.wav': 'audio/wav',
    };
    res.setHeader(
      'content-type',
      mime[path.extname(fp)] || 'application/octet-stream',
    );
    fs.createReadStream(fp).pipe(res);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
const state = structuredClone(syntheticState);
const w = state.activeWorkout;
const station = w.exercises[0];
station.libraryId = 'barbell-back-squat';
station.name = 'Barbell Back Squat';
station.muscle = 'Quadriceps';
station.sets = [
  { id: 'p0-1', weight: '60', reps: '6', completedAt: clock - 60000 },
  { id: 'p0-2', weight: '60', reps: '6' },
  { id: 'p0-3', weight: '60', reps: '6' },
];
w.exercises.push({
  id: 'p0-exercise-2',
  libraryId: 'machine-shoulder-press',
  name: 'Machine Shoulder Press',
  muscle: 'Shoulders',
  sets: [
    { id: 'p0-4', weight: '20', reps: '8' },
    { id: 'p0-5', weight: '20', reps: '8' },
  ],
});
state.templates[0].exerciseIds = [
  'barbell-back-squat',
  'machine-shoulder-press',
];
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    headless: true,
  });
  const definitions = {
    'record-working-set': [
      'Raw Gym, active p0-2 60 kg × 6, rest stopped',
      'p0-2 completed once at 60 kg × 6; p0-1 unchanged',
    ],
    'change-weight': [
      'Raw Gym, active p0-2 60 kg × 6, step 2.5 kg, rest stopped',
      'p0-2 62.5 kg × 6, incomplete; p0-1 unchanged',
    ],
    'start-rest-manual': [
      'Raw Focus, p0-1 recorded, rest deadline expired, 90 sec duration',
      'rest deadline now + 90 sec; no additional set completed',
    ],
    'switch-exercise': [
      'Raw Gym, current visual-qa-exercise, two exercises, rest stopped',
      'second exercise selected; p0-1 unchanged',
    ],
    'start-rest-automatic': [
      'Raw Gym, active p0-2 60 kg × 6, 90 sec rest configured',
      'p0-2 completed, rest deadline now + 90 sec and tracking p0-2',
    ],
  };
  const receipt = {
    schema: 1,
    synthetic: true,
    commit,
    provenance: { tree, exportSha256, fixtureDigest },
    context: {
      fixture: 'p0-barbell-squat-shoulder-press-v1',
      fixtureDigest,
      captureNode: process.version,
      playwrightVersion,
      platform: 'web',
      device: 'local executor headless Chromium',
      os: process.platform + ' ' + require('node:os').release(),
      renderer: 'Chromium ' + browser.version(),
      theme: 'raw dark',
      locale: 'ru-RU',
      viewport: '398x918 DPR1',
      refreshRate: 'headless; no physical refresh rate',
      inputMode: 'mouse click / direct nudge',
      timerState: 'per-case stopped or expired; configured 90 sec',
      automaticRest: 'applicable',
      measurementMethod:
        'Node performance.now before first click through verified persisted state and visible result; fixed app clock; includes Playwright latency',
    },
    cases: {},
  };
  try {
    for (const [id, [readyState, expectedOutcome]] of Object.entries(
      definitions,
    )) {
      const samples = [];
      receipt.cases[id] = { readyState, expectedOutcome, samples };
      for (let attempt = 0; attempt < 3; attempt++) {
        const seeded = structuredClone(state);
        if (id === 'start-rest-manual')
          seeded.activeWorkout.restEndsAt = clock - 1000;
        const context = await browser.newContext({
          viewport: { width: 398, height: 918 },
          deviceScaleFactor: 1,
          locale: 'ru-RU',
          timezoneId: 'UTC',
          reducedMotion: 'reduce',
        });
        const errors = [];
        await context.route('**/*', (route) =>
          route
            .request()
            .url()
            .startsWith(origin + '/') ||
          route.request().url().startsWith('data:')
            ? route.continue()
            : route.abort(),
        );
        await context.addInitScript((s) => {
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
            localStorage.setItem('fitflow_state_v1', JSON.stringify(s));
          }
        }, seeded);
        const p = await context.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        await p.clock.setFixedTime(new Date(clock));
        const by = (name) => p.getByRole('button', { name, exact: true });
        await p.goto(origin);
        await p.getByRole('tab', { name: 'Зал', exact: true }).click();
        await p.getByTestId('gym-active').waitFor({ timeout: 15000 });
        await p.evaluate(() => document.fonts.ready);
        if (id === 'start-rest-manual') {
          await by('Режим фокусировки').click();
          await by('Начать заново').waitFor({ timeout: 5000 });
        } else await by('Завершить подход 2').waitFor({ timeout: 5000 });
        // Ready-state validation: persisted first set and target values, no prior accidental completion.
        const initial = await p.evaluate(
          () =>
            JSON.parse(localStorage.getItem('fitflow_state_v1')).activeWorkout,
        );
        if (
          initial.exercises[0].sets[0].completedAt !== clock - 60000 ||
          initial.exercises[0].sets[1].completedAt !== undefined ||
          initial.exercises[0].sets[1].weight !== '60' ||
          initial.currentExerciseIndex !== 0
        )
          throw Error('wrong initial state');
        const actions = [];
        const t = performance.now();
        const tap = async (n) => {
          actions.push(n);
          await by(n).click({ timeout: 5000 });
        };
        let verified = false,
          failure,
          observedOutcome;
        try {
          if (id === 'record-working-set' || id === 'start-rest-automatic') {
            await tap('Завершить подход 2');
            await p.waitForFunction(
              ({ clock, auto }) => {
                const w = JSON.parse(
                  localStorage.getItem('fitflow_state_v1'),
                ).activeWorkout;
                const [first, second, third] = w.exercises[0].sets;
                return (
                  first.completedAt === clock - 60000 &&
                  second.completedAt === clock &&
                  second.weight === '60' &&
                  second.reps === '6' &&
                  third.completedAt === undefined &&
                  (!auto ||
                    (w.restEndsAt === clock + 90000 &&
                      w.restTrackingSetId === 'p0-2'))
                );
              },
              { clock, auto: id === 'start-rest-automatic' },
              { timeout: 5000 },
            );
            await p
              .getByText('01:30', { exact: true })
              .first()
              .waitFor({ timeout: 5000 });
          } else if (id === 'change-weight') {
            await tap('Увеличить вес');
            await p.waitForFunction(
              (clock) => {
                const w = JSON.parse(
                  localStorage.getItem('fitflow_state_v1'),
                ).activeWorkout;
                const [first, second] = w.exercises[0].sets;
                return (
                  first.completedAt === clock - 60000 &&
                  first.weight === '60' &&
                  second.weight === '62.5' &&
                  second.reps === '6' &&
                  second.completedAt === undefined
                );
              },
              clock,
              { timeout: 5000 },
            );
            await p.waitForFunction(
              () =>
                document.querySelector('[data-testid=raw-set-value]')
                  ?.textContent === '62,5',
              null,
              { timeout: 5000 },
            );
          } else if (id === 'switch-exercise') {
            await tap('Выбор тренажёра');
            await tap('Жим над головой в тренажёре');
            await p.waitForFunction(
              (clock) => {
                const w = JSON.parse(
                  localStorage.getItem('fitflow_state_v1'),
                ).activeWorkout;
                return (
                  w.currentExerciseIndex === 1 &&
                  w.exercises[0].sets[0].completedAt === clock - 60000 &&
                  w.exercises[0].sets[1].completedAt === undefined
                );
              },
              clock,
              { timeout: 5000 },
            );
            await p
              .getByText('УПРАЖНЕНИЕ 2 / 2', { exact: true })
              .waitFor({ timeout: 5000 });
          } else {
            await tap('Начать заново');
            await p.waitForFunction(
              (clock) => {
                const w = JSON.parse(
                  localStorage.getItem('fitflow_state_v1'),
                ).activeWorkout;
                return (
                  w.restEndsAt === clock + 90000 &&
                  w.exercises[0].sets[0].completedAt === clock - 60000 &&
                  w.exercises[0].sets[1].completedAt === undefined
                );
              },
              clock,
              { timeout: 5000 },
            );
            await p
              .getByText('01:30', { exact: true })
              .first()
              .waitFor({ timeout: 5000 });
          }
          if (errors.length) throw Error(errors.join(';'));
          verified = true;
          observedOutcome = expectedOutcome;
        } catch (e) {
          failure = String(e.message).slice(0, 200);
          observedOutcome = 'Expected outcome not verified';
        }
        const elapsedMs = Math.round(performance.now() - t);
        samples.push({
          elapsedMs,
          actions,
          verified,
          observedOutcome,
          ...(failure ? { failure } : {}),
        });
        console.log(id, attempt + 1, JSON.stringify(samples.at(-1)));
        if (!verified)
          console.log('FAIL STATE', await p.locator('body').innerText());
        await context.close();
      }
    }
    assert.equal(git('rev-parse', 'HEAD'), commit);
    assert.equal(git('status', '--porcelain', '--untracked-files=no'), '');
    validateCoreActionReceipt(receipt);
    fs.writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n', {
      flag: 'wx',
    });
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  server.close();
  process.exitCode = 1;
});
