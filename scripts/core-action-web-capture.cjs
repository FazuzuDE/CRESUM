// Optional developer-only browser capture. Runtime code and CI scheduling are unchanged.
// Run against a clean source checkout and freshly export that exact revision.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { createServer } = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {
  validateCoreActionReceipt,
  pairedSchedule,
} = require('./core-action-regression.cjs');
const args = process.argv.slice(2);
const paired = args[0] === '--paired';
assert.equal(
  args.length,
  paired ? 4 : 3,
  'Usage: node scripts/core-action-web-capture.cjs SOURCE FRESH_EXPORT RECEIPT.json | --paired BASELINE_CHECKOUT CANDIDATE_CHECKOUT FRESH_OUTPUT',
);
assert.ok(process.env.PLAYWRIGHT_MODULE, 'Provision Playwright explicitly');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const playwrightVersion = require(
  path.join(
    path.dirname(require.resolve(process.env.PLAYWRIGHT_MODULE)),
    'package.json',
  ),
).version;
const attempts = paired ? 30 : 3;
const waveSize = paired ? 3 : 1;
const output = paired ? path.resolve(args[3]) : null;
if (paired) {
  assert.ok(!fs.existsSync(output), 'Use a fresh output directory');
  fs.mkdirSync(output, { recursive: true });
}
const targets = (
  paired
    ? [
        {
          label: 'baseline',
          source: args[1],
          root: path.join(output, 'baseline-export'),
          receiptPath: path.join(output, 'baseline.json'),
        },
        {
          label: 'candidate',
          source: args[2],
          root: path.join(output, 'candidate-export'),
          receiptPath: path.join(output, 'candidate.json'),
        },
      ]
    : [
        {
          label: 'single',
          source: args[0],
          root: path.resolve(args[1]),
          receiptPath: path.resolve(args[2]),
        },
      ]
).map((target) => {
  target.source = fs.realpathSync(target.source);
  target.git = (...gitArgs) =>
    execFileSync('git', gitArgs, {
      cwd: target.source,
      encoding: 'utf8',
    }).trim();
  assert.equal(
    target.git('status', '--porcelain', '--untracked-files=normal'),
    '',
    'Source checkout must be clean',
  );
  target.commit = target.git('rev-parse', 'HEAD');
  target.tree = target.git('rev-parse', 'HEAD^{tree}');
  target.fixturePath = path.join(
    target.source,
    'scripts/visual-web-fixture.json',
  );
  target.fixtureDigest = createHash('sha256')
    .update(fs.readFileSync(target.fixturePath))
    .digest('hex');
  assert.ok(!fs.existsSync(target.root), 'Use a fresh export directory');
  assert.ok(
    !fs.existsSync(target.receiptPath) &&
      !fs.existsSync(target.receiptPath + '.partial'),
    'Do not overwrite a receipt',
  );
  return target;
});
const fixtureDigest = targets[0].fixtureDigest;
assert.ok(
  targets.every((t) => t.fixtureDigest === fixtureDigest),
  'Fixture differs between source revisions',
);
if (paired)
  assert.notEqual(
    targets[0].commit,
    targets[1].commit,
    'Compare distinct source revisions',
  );
const { clock, syntheticState } = require(targets[0].fixturePath);
for (const target of targets) {
  execFileSync(
    path.join(target.source, 'node_modules/.bin/expo'),
    ['export', '--platform', 'web', '--clear', '--output-dir', target.root],
    {
      cwd: target.source,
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
  assert.equal(target.git('rev-parse', 'HEAD'), target.commit);
  assert.equal(
    target.git('status', '--porcelain', '--untracked-files=normal'),
    '',
  );
}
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
function serve(root) {
  return createServer((req, res) => {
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
      if (!fp.startsWith(root + '/') || !fs.statSync(fp).isFile())
        throw Error();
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
        'cache-control',
        uri.pathname.startsWith('/_expo/') ||
          uri.pathname.startsWith('/assets/')
          ? 'public, max-age=3600, immutable'
          : 'no-store',
      );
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
}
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
  for (const target of targets) {
    target.exportSha256 = exportDigest(target.root);
    target.server = serve(target.root);
    await new Promise((r) => target.server.listen(0, '127.0.0.1', r));
    target.origin = 'http://127.0.0.1:' + target.server.address().port;
  }
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    headless: true,
    args: [
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
      '--no-proxy-server',
    ],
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
  for (const target of targets)
    target.receipt = {
      schema: 1,
      synthetic: true,
      commit: target.commit,
      provenance: {
        tree: target.tree,
        exportSha256: target.exportSha256,
        fixtureDigest,
      },
      context: {
        fixture: 'p0-barbell-squat-shoulder-press-v1',
        fixtureDigest,
        schedule: paired
          ? pairedSchedule
          : '3 attempts per case; fresh isolated page per attempt; timed actions strictly sequential',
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
      for (const target of targets)
        target.receipt.cases[id] = { readyState, expectedOutcome, samples: [] };
      for (let batch = 0; batch < attempts; batch += waveSize) {
        const sequence = [];
        for (
          let attempt = batch;
          attempt < Math.min(batch + waveSize, attempts);
          attempt++
        )
          for (const target of attempt % 2 ? [...targets].reverse() : targets)
            sequence.push({ attempt, target });
        const prepared = await Promise.all(
          sequence.map(async ({ attempt, target }) => {
            const origin = target.origin;
            const samples = target.receipt.cases[id].samples;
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
            const p = await context.newPage();
            await context.route(
              (url) =>
                url.origin !== origin &&
                !['data:', 'blob:'].includes(url.protocol),
              (route) => route.abort(),
            );
            p.on('request', (req) => {
              const url = new URL(req.url());
              if (
                url.origin !== origin &&
                !['data:', 'blob:'].includes(url.protocol)
              )
                errors.push('Unexpected request: ' + url.origin);
            });
            await p.addInitScript((s) => {
              localStorage.clear();
              sessionStorage.clear();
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
            }, seeded);
            p.on('pageerror', (e) => errors.push(e.message));
            await p.clock.setFixedTime(new Date(clock));
            const by = (name) => p.getByRole('button', { name, exact: true });
            await p.goto(origin, { waitUntil: 'domcontentloaded' });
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
                JSON.parse(localStorage.getItem('fitflow_state_v1'))
                  .activeWorkout,
            );
            if (
              initial.exercises[0].sets[0].completedAt !== clock - 60000 ||
              initial.exercises[0].sets[1].completedAt !== undefined ||
              initial.exercises[0].sets[1].weight !== '60' ||
              initial.currentExerciseIndex !== 0
            )
              throw Error('wrong initial state');
            const cdp = await context.newCDPSession(p);
            await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
            return { target, attempt, context, p, errors, by, cdp, samples };
          }),
        );
        for (const {
          target,
          attempt,
          context,
          p,
          errors,
          by,
          cdp,
          samples,
        } of prepared) {
          await p.bringToFront();
          await cdp.send('Page.setWebLifecycleState', { state: 'active' });
          await p.evaluate(
            () =>
              new Promise((r) =>
                requestAnimationFrame(() => requestAnimationFrame(r)),
              ),
          );
          // Observe the causal path separately from automation overhead; delegate storage writes unchanged.
          await p.evaluate(() => {
            const capture = { clicks: [], writes: [] };
            window.__coreMeasurement = capture;
            document.addEventListener(
              'click',
              () => capture.clicks.push(performance.now()),
              true,
            );
            const set = Storage.prototype.setItem;
            Storage.prototype.setItem = function (key, value) {
              const result = set.call(this, key, value);
              if (key === 'fitflow_state_v1')
                capture.writes.push(performance.now());
              return result;
            };
          });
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
          const diagnostics = await p.evaluate(() => {
            const c = window.__coreMeasurement;
            return {
              clickCount: c.clicks.length,
              storageWrites: c.writes.length,
              firstClickToLastWriteMs:
                c.clicks.length && c.writes.length
                  ? Math.round(c.writes.at(-1) - c.clicks[0])
                  : null,
              lastClickToLastWriteMs:
                c.clicks.length && c.writes.length
                  ? Math.round(c.writes.at(-1) - c.clicks.at(-1))
                  : null,
            };
          });
          samples.push({
            elapsedMs,
            diagnostics,
            actions,
            verified,
            observedOutcome,
            ...(failure ? { failure } : {}),
          });
          console.log(
            target.label,
            id,
            attempt + 1,
            JSON.stringify(samples.at(-1)),
          );
          const partial = target.receiptPath + '.partial';
          fs.writeFileSync(
            partial + '.tmp',
            JSON.stringify(target.receipt, null, 2) + '\n',
          );
          fs.renameSync(partial + '.tmp', partial);
          if (!verified)
            console.log('FAIL STATE', await p.locator('body').innerText());
          await context.close();
        }
      }
    }
    for (const target of targets) {
      assert.equal(target.git('rev-parse', 'HEAD'), target.commit);
      assert.equal(
        target.git('status', '--porcelain', '--untracked-files=normal'),
        '',
      );
      validateCoreActionReceipt(target.receipt);
      fs.writeFileSync(
        target.receiptPath,
        JSON.stringify(target.receipt, null, 2) + '\n',
        { flag: 'wx' },
      );
    }
  } finally {
    await browser.close();
    for (const target of targets) target.server?.close();
  }
})().catch((e) => {
  console.error(e);
  for (const target of targets) target.server?.close();
  process.exitCode = 1;
});
