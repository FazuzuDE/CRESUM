const assert = require('node:assert/strict');
const { test } = require('node:test');
const {
  compareCoreActions,
  pairedSchedule,
} = require('./core-action-regression.cjs');

const cases = [
  'record-working-set',
  'change-weight',
  'start-rest-manual',
  'switch-exercise',
];
function receipt(sha = 'a') {
  return {
    schema: 1,
    synthetic: true,
    commit: sha.repeat(40),
    context: {
      fixture: 'synthetic-two-exercises-v1',
      platform: 'web',
      device: 'local desktop',
      os: 'Linux',
      renderer: 'Chromium',
      theme: 'raw',
      locale: 'ru',
      viewport: '398x918 DPR1',
      refreshRate: '60 Hz',
      inputMode: 'keypad',
      timerState: 'manual rest',
      automaticRest: 'not-applicable',
      measurementMethod: 'monotonic ready-to-verified outcome',
    },
    cases: Object.fromEntries(
      cases.map((id) => [
        id,
        {
          readyState: 'ready ' + id,
          expectedOutcome: 'verified ' + id,
          samples: [100, 120, 140].map((elapsedMs) => ({
            elapsedMs,
            actions: ['tap', 'confirm'],
            verified: true,
            observedOutcome: 'verified ' + id,
          })),
        },
      ]),
    ),
  };
}

test('reports paired measurements without claiming acceptance', () => {
  const report = compareCoreActions(receipt(), receipt('b'));
  assert.equal(report.reviewRequired, false);
  assert.equal(report.acceptance, 'not-established');
  assert.equal(report.results.length, 4);
  assert.deepEqual(report.results[0].baseline.elapsedMs, {
    median: 120,
    max: 140,
  });
  assert.deepEqual(report.results[0].deltas.actionCount, { median: 0, max: 0 });
});

test('flags slower tails and extra actions independently, even if median is unchanged', () => {
  const candidate = receipt('b');
  const samples = candidate.cases['record-working-set'].samples;
  samples[2].elapsedMs = 160;
  samples[2].actions.push('extra tap');
  const result = compareCoreActions(receipt(), candidate);
  assert.equal(result.reviewRequired, true);
  assert.deepEqual(result.results[0].flags, [
    'elapsedMs-increase',
    'actionCount-increase',
  ]);
  assert.deepEqual(result.results[0].deltas.elapsedMs, { median: 0, max: 20 });
});

test('failed attempts are visible and cannot become fast success', () => {
  const candidate = receipt('b');
  const samples = candidate.cases['change-weight'].samples;
  samples.forEach((s) => {
    s.verified = false;
    s.observedOutcome = 'unchanged';
    s.failure = 'not applied';
    s.elapsedMs = 1;
  });
  const result = compareCoreActions(receipt(), candidate).results[1];
  assert.equal(result.candidate.failures, 3);
  assert.equal(result.candidate.elapsedMs, null);
  assert.deepEqual(result.flags, ['failed-attempts']);
});

test('rejects incomparable contexts, starts, outcomes and attempt counts', () => {
  const baseline = receipt();
  for (const mutate of [
    (r) => {
      r.context.theme = 'dark';
    },
    (r) => {
      r.context.platform = 'ios-device';
    },
    (r) => {
      r.cases['record-working-set'].readyState = 'already saved';
    },
    (r) => {
      r.cases['record-working-set'].expectedOutcome = 'different';
    },
    (r) => {
      r.cases['record-working-set'].samples.push(
        r.cases['record-working-set'].samples[0],
      );
    },
  ]) {
    const r = receipt('b');
    mutate(r);
    assert.throws(() => compareCoreActions(baseline, r));
  }
});

test('rejects missing action, invalid data, false outcome and non-synthetic receipt', () => {
  for (const mutate of [
    (r) => {
      delete r.cases['switch-exercise'];
    },
    (r) => {
      r.cases['change-weight'].samples[0].elapsedMs = Infinity;
    },
    (r) => {
      r.cases['change-weight'].samples[0].observedOutcome = 'unchanged';
    },
    (r) => {
      r.cases['change-weight'].samples[0].verified = false;
    },
    (r) => {
      r.cases['change-weight'].samples.pop();
    },
    (r) => {
      r.synthetic = false;
    },
    (r) => {
      r.cases['change-weight'].samples[0].actions = [];
    },
  ]) {
    const r = receipt('b');
    mutate(r);
    assert.throws(() => compareCoreActions(receipt(), r));
  }
});

test('automatic rest is separate from required manual rest and must match both receipts', () => {
  const baseline = receipt();
  const candidate = receipt('b');
  baseline.cases['start-rest-automatic'] = structuredClone(
    baseline.cases['start-rest-manual'],
  );
  assert.throws(
    () => compareCoreActions(baseline, candidate),
    /Automatic rest applicability/,
  );
  baseline.context.automaticRest = 'applicable';
  candidate.context.automaticRest = 'applicable';
  assert.throws(
    () => compareCoreActions(baseline, candidate),
    /Automatic rest applicability/,
  );
  candidate.cases['start-rest-automatic'] = structuredClone(
    baseline.cases['start-rest-automatic'],
  );
  assert.equal(compareCoreActions(baseline, candidate).results.length, 5);
});

test('CLI separates review-required from invalid and no-observed-increase receipts', (t) => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { spawnSync } = require('node:child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cresum-core-actions-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const baseline = path.join(dir, 'baseline.json');
  const candidate = path.join(dir, 'candidate.json');
  fs.writeFileSync(baseline, JSON.stringify(receipt()));
  const run = (data) => {
    fs.writeFileSync(candidate, JSON.stringify(data));
    return spawnSync(
      process.execPath,
      [require.resolve('./core-action-regression.cjs'), baseline, candidate],
      { encoding: 'utf8' },
    );
  };
  const clean = receipt('b');
  const equal = run(clean);
  assert.equal(equal.status, 0);
  assert.equal(JSON.parse(equal.stdout).acceptance, 'not-established');
  clean.cases['switch-exercise'].samples[0].actions.push('extra tap');
  const review = run(clean);
  assert.equal(review.status, 2);
  assert.equal(JSON.parse(review.stdout).reviewRequired, true);
  clean.context.locale = 'de';
  const invalid = run(clean);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Measurement context differs/);
  assert.equal(invalid.stdout, '');
});

function pairedReceipt(sha, duration, writeMs) {
  const r = receipt(sha);
  r.context.schedule = pairedSchedule;
  for (const c of Object.values(r.cases)) {
    c.samples = Array.from({ length: 30 }, (_, i) => ({
      ...c.samples[i % 3],
      elapsedMs: duration(i),
      diagnostics: {
        clickCount: 2,
        storageWrites: 1,
        lastClickToLastWriteMs: writeMs(i),
      },
    }));
  }
  return r;
}
test('30 paired attempts detect consistent slowdown, report tails and separate storage timing', () => {
  const base = pairedReceipt(
    'a',
    (i) => 100 + i,
    () => 10,
  );
  const next = pairedReceipt(
    'b',
    (i) => 105 + i,
    () => 10,
  );
  const p = compareCoreActions(base, next).results[0].paired;
  assert.equal(p.elapsedMs.medianPairedDelta, 5);
  assert.equal(p.elapsedMs.baseline.p90, 126);
  assert.equal(p.elapsedMs.slower, 30);
  assert.equal(p.elapsedMs.oneSidedSignP, 2 ** -30);
  assert.equal(p.elapsedMs.slowerSignal, true);
  assert.equal(p.lastClickToLastWriteMs.slowerSignal, false);
});
test('balanced paired differences do not establish slowdown; incomplete or mismatched diagnostics fail closed', () => {
  const base = pairedReceipt(
    'a',
    () => 100,
    () => 10,
  );
  const next = pairedReceipt(
    'b',
    (i) => (i % 2 ? 110 : 90),
    () => 12,
  );
  const result = () => compareCoreActions(base, next).results[0].paired;
  assert.equal(result().elapsedMs.slowerSignal, false);
  assert.equal(result().elapsedMs.tied, 0);
  assert.equal(result().lastClickToLastWriteMs.slowerSignal, true);
  next.cases[cases[0]].samples[0].diagnostics.storageWrites = 2;
  assert.equal(result().lastClickToLastWriteMs, null);
  next.cases[cases[0]].samples[0].verified = false;
  next.cases[cases[0]].samples[0].failure = 'not saved';
  assert.equal(result().complete, false);
  base.cases[cases[0]].samples.pop();
  next.cases[cases[0]].samples.pop();
  assert.throws(result, /30 attempts/);
});
