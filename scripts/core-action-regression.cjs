/* Development QA only. Compare synthetic, independently captured action
 * receipts. Never infer native performance from web or mocked tests. */
const assert = require('node:assert/strict');
const fs = require('node:fs');

const requiredCases = [
  'record-working-set',
  'change-weight',
  'start-rest-manual',
  'switch-exercise',
];
const optionalCase = 'start-rest-automatic';
const contextFields = [
  'fixture',
  'platform',
  'device',
  'os',
  'renderer',
  'theme',
  'locale',
  'viewport',
  'refreshRate',
  'inputMode',
  'timerState',
  'automaticRest',
  'measurementMethod',
];

function nonempty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validate(receipt) {
  assert.equal(receipt?.schema, 1, 'Expected schema 1');
  assert.equal(receipt.synthetic, true, 'Use only synthetic profiles');
  assert.match(receipt.commit, /^[a-f0-9]{40}$/, 'Exact source SHA required');
  assert.ok(receipt.context && typeof receipt.context === 'object');
  for (const field of contextFields) {
    assert.ok(nonempty(receipt.context[field]), 'Missing context: ' + field);
  }
  assert.ok(
    [
      'web',
      'ios-device',
      'android-device',
      'ios-simulator',
      'android-emulator',
    ].includes(receipt.context.platform),
    'Identify the actual platform, not a mocked renderer',
  );
  assert.ok(
    ['applicable', 'not-applicable'].includes(receipt.context.automaticRest),
    'Specify whether automatic rest is applicable',
  );
  assert.ok(receipt.cases && typeof receipt.cases === 'object');
  assert.equal(
    Object.hasOwn(receipt.cases, optionalCase),
    receipt.context.automaticRest === 'applicable',
    'Automatic rest applicability must match the measured actions',
  );
  for (const id of requiredCases) {
    assert.ok(
      Object.hasOwn(receipt.cases, id),
      'Missing mandatory action: ' + id,
    );
  }
  for (const [id, scenario] of Object.entries(receipt.cases)) {
    assert.ok(
      requiredCases.includes(id) || id === optionalCase,
      'Unknown action: ' + id,
    );
    assert.ok(nonempty(scenario.readyState), 'Missing ready state: ' + id);
    assert.ok(
      nonempty(scenario.expectedOutcome),
      'Missing expected outcome: ' + id,
    );
    assert.ok(
      Array.isArray(scenario.samples) && scenario.samples.length >= 3,
      'At least three repeated attempts: ' + id,
    );
    for (const sample of scenario.samples) {
      assert.ok(
        Number.isFinite(sample.elapsedMs) && sample.elapsedMs >= 0,
        'Invalid elapsed time: ' + id,
      );
      assert.ok(
        Array.isArray(sample.actions) && sample.actions.every(nonempty),
        'Record each intentional action: ' + id,
      );
      assert.ok(
        typeof sample.verified === 'boolean',
        'Outcome verification required: ' + id,
      );
      assert.ok(
        nonempty(sample.observedOutcome),
        'Observed outcome required: ' + id,
      );
      if (sample.verified) {
        assert.ok(
          id === optionalCase || sample.actions.length > 0,
          'Manual action cannot be verified without user input: ' + id,
        );
        assert.equal(
          sample.observedOutcome,
          scenario.expectedOutcome,
          'Verified outcome mismatch: ' + id,
        );
      } else {
        assert.ok(nonempty(sample.failure), 'Failure evidence required: ' + id);
      }
    }
  }
}

function summarize(samples) {
  const successful = samples.filter((sample) => sample.verified);
  const stats = (values) => {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return {
      median:
        sorted.length % 2
          ? sorted[middle]
          : (sorted[middle - 1] + sorted[middle]) / 2,
      max: sorted[sorted.length - 1],
    };
  };
  return {
    attempts: samples.length,
    failures: samples.length - successful.length,
    failedAttempts: samples.flatMap((sample, index) =>
      sample.verified
        ? []
        : [
            {
              attempt: index + 1,
              elapsedMs: sample.elapsedMs,
              actionCount: sample.actions.length,
              observedOutcome: sample.observedOutcome,
              failure: sample.failure,
            },
          ],
    ),
    elapsedMs: stats(successful.map((sample) => sample.elapsedMs)),
    actionCount: stats(successful.map((sample) => sample.actions.length)),
  };
}

// A 30-pair AB/BA capture has an explicit common chronological pairing.
// This diagnostic is not an acceptance threshold or a substitute for native QA.
const pairedSchedule =
  '30 pairs per case; AB/BA alternating; fresh isolated page per attempt; preparation waves of six; other tabs frozen, timed actions strictly sequential';
function metricSummary(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return {
    median:
      sorted.length % 2
        ? sorted[middle]
        : (sorted[middle - 1] + sorted[middle]) / 2,
    p90: sorted[Math.ceil(sorted.length * 0.9) - 1],
    max: sorted.at(-1),
  };
}
function pairedMetric(before, after) {
  const deltas = after.map((v, i) => v - before[i]);
  const slower = deltas.filter((v) => v > 0).length;
  const faster = deltas.filter((v) => v < 0).length;
  const n = slower + faster;
  // Exact one-sided binomial tail on the non-tied signs (n <= 30).
  let mass = 2 ** -n;
  let tail = slower === 0 ? mass : 0;
  for (let k = 1; k <= n; k++) {
    mass *= (n - k + 1) / k;
    if (k >= slower) tail += mass;
  }
  const medianDelta = metricSummary(deltas).median;
  return {
    baseline: metricSummary(before),
    candidate: metricSummary(after),
    medianPairedDelta: medianDelta,
    slower,
    faster,
    tied: deltas.length - n,
    oneSidedSignP: Math.min(1, tail),
    slowerSignal: medianDelta > 0 && tail < 0.01,
  };
}
function pairedDiagnostics(before, after) {
  assert.equal(before.length, 30, 'Paired series must include all 30 attempts');
  if ([...before, ...after].some((s) => !s.verified))
    return {
      complete: false,
      reason: 'Failed attempts; do not infer timing from selected successes',
    };
  const duration = (samples) => samples.map((s) => s.elapsedMs);
  const writeDuration = (samples) =>
    samples.map((s) => {
      const d = s.diagnostics;
      return d &&
        d.clickCount === s.actions.length &&
        d.storageWrites === 1 &&
        Number.isFinite(d.lastClickToLastWriteMs) &&
        d.lastClickToLastWriteMs >= 0
        ? d.lastClickToLastWriteMs
        : null;
    });
  const left = writeDuration(before),
    right = writeDuration(after);
  return {
    complete: true,
    elapsedMs: pairedMetric(duration(before), duration(after)),
    lastClickToLastWriteMs: [...left, ...right].every((v) => v !== null)
      ? pairedMetric(left, right)
      : null,
  };
}

function compareCoreActions(baseline, candidate) {
  validate(baseline);
  validate(candidate);
  assert.notEqual(
    baseline.commit,
    candidate.commit,
    'Compare distinct source revisions',
  );
  assert.deepEqual(
    candidate.context,
    baseline.context,
    'Measurement context differs',
  );
  assert.deepEqual(
    Object.keys(candidate.cases).sort(),
    Object.keys(baseline.cases).sort(),
    'Measurement actions differ',
  );
  const results = Object.entries(baseline.cases).map(([id, before]) => {
    const after = candidate.cases[id];
    assert.equal(
      after.readyState,
      before.readyState,
      'Starting state differs: ' + id,
    );
    assert.equal(
      after.expectedOutcome,
      before.expectedOutcome,
      'Expected outcome differs: ' + id,
    );
    assert.equal(
      after.samples.length,
      before.samples.length,
      'Attempt count differs: ' + id,
    );
    const left = summarize(before.samples);
    const right = summarize(after.samples);
    const flags = [];
    if (left.failures || right.failures) flags.push('failed-attempts');
    const deltas = {};
    for (const metric of ['elapsedMs', 'actionCount']) {
      if (!left[metric] || !right[metric]) {
        deltas[metric] = null;
        continue;
      }
      deltas[metric] = {
        median: right[metric].median - left[metric].median,
        max: right[metric].max - left[metric].max,
      };
      if (deltas[metric].median > 0 || deltas[metric].max > 0)
        flags.push(metric + '-increase');
    }
    return {
      id,
      baseline: left,
      candidate: right,
      deltas,
      flags,
      ...(baseline.context.schedule === pairedSchedule
        ? { paired: pairedDiagnostics(before.samples, after.samples) }
        : {}),
    };
  });
  return {
    baseline: baseline.commit,
    candidate: candidate.commit,
    context: baseline.context,
    results,
    reviewRequired: results.some((result) => result.flags.length > 0),
    // Numerical changes are review evidence, not an approved performance budget.
    acceptance: 'not-established',
  };
}

module.exports = {
  compareCoreActions,
  validateCoreActionReceipt: validate,
  pairedSchedule,
};

if (require.main === module) {
  try {
    assert.equal(
      process.argv.length,
      4,
      'Usage: node scripts/core-action-regression.cjs BASELINE.json CANDIDATE.json',
    );
    const [baseline, candidate] = process.argv
      .slice(2)
      .map((file) => JSON.parse(fs.readFileSync(file, 'utf8')));
    const report = compareCoreActions(baseline, candidate);
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    if (report.reviewRequired) process.exitCode = 2;
  } catch (error) {
    process.stderr.write(String(error.message) + '\n');
    process.exitCode = 1;
  }
}
