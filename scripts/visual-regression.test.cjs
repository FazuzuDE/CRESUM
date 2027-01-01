const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { PNG } = require('pngjs');
const {
  compareReceipts,
  createCaptureReceipt,
  digest,
} = require('./visual-regression.cjs');

function setup(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cresum-visual-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const png = (file, change = () => {}) => {
    const image = new PNG({ width: 4, height: 3 });
    image.data.fill(255);
    change(image.data);
    const bytes = PNG.sync.write(image, { colorType: 6 });
    fs.writeFileSync(path.join(root, file), bytes);
    return digest(bytes);
  };
  const screen = {
    id: 'workout',
    fixture: 'synthetic-01',
    locale: 'de',
    theme: 'raw',
    platform: 'web',
    environment: 'Chromium; linux; DPR=1',
    width: 4,
    height: 3,
    reference: 'docs/handoff/approved.png',
    referenceSha256: 'c'.repeat(64),
  };
  const baseline = {
    schema: 1,
    kind: 'approved-baseline',
    commit: 'a'.repeat(40),
    synthetic: true,
    approval: 'synthetic test only',
    channelTolerance: 5,
    maxChangedPixels: 0,
    screens: [{ ...screen, file: 'old.png', sha256: png('old.png') }],
  };
  const candidate = {
    schema: 1,
    kind: 'capture',
    commit: 'b'.repeat(40),
    synthetic: true,
    screens: [{ ...screen, file: 'new.png', sha256: png('new.png') }],
  };
  const compare = () => {
    for (const [file, value] of [
      ['baseline.json', baseline],
      ['candidate.json', candidate],
    ])
      fs.writeFileSync(path.join(root, file), JSON.stringify(value));
    return compareReceipts(
      path.join(root, 'baseline.json'),
      path.join(root, 'candidate.json'),
    );
  };
  const replace = (change) => {
    candidate.screens[0].sha256 = png('new.png', change);
  };
  return { root, baseline, candidate, compare, replace };
}

test('identical PNGs pass; tiny channel changes are tolerated', (t) => {
  const { compare, replace } = setup(t);
  assert.equal(compare().pass, true);
  replace((data) => {
    data[8] = 250;
  });
  assert.equal(compare().results[0].changedPixels, 0);
});

test('visible pixel change fails and reports exact bounding box', (t) => {
  const { compare, replace } = setup(t);
  replace((data) => {
    data[4] = 100;
    data[40] = 0;
  });
  const result = compare();
  assert.equal(result.pass, false);
  assert.equal(result.results[0].changedPixels, 2);
  assert.equal(result.results[0].maxDelta, 255);
  assert.deepEqual(result.results[0].bounds, {
    xMin: 1,
    yMin: 0,
    xMax: 2,
    yMax: 2,
  });
});

test('only approved baseline tolerance can allow pixel changes', (t) => {
  const { compare, replace, baseline, candidate } = setup(t);
  replace((data) => {
    data[0] = 0;
  });
  candidate.maxChangedPixels = 12;
  assert.equal(compare().pass, false);
  baseline.maxChangedPixels = 1;
  assert.equal(compare().pass, true);
});

test('reject non-comparable theme, locale, renderer and fixture', (t) => {
  const { compare, candidate } = setup(t);
  for (const [key, value] of [
    ['theme', 'light'],
    ['locale', 'ru'],
    ['fixture', 'other'],
    ['platform', 'ios'],
    ['environment', 'another renderer'],
    ['referenceSha256', 'd'.repeat(64)],
  ]) {
    const previous = candidate.screens[0][key];
    candidate.screens[0][key] = value;
    assert.throws(compare, /non-comparable/);
    candidate.screens[0][key] = previous;
  }
});

test('fails closed on missing, unexpected or duplicate screens', (t) => {
  const { compare, candidate } = setup(t);
  const old = candidate.screens[0];
  candidate.screens = [];
  assert.throws(compare, /At least one screenshot/);
  candidate.screens = [{ ...old, id: 'another' }];
  assert.throws(compare, /Missing or unexpected screenshots/);
  candidate.screens = [old, old];
  assert.throws(compare, /Duplicate screenshot ID/);
});

test('fails closed on invalid image hash, dimensions and transparency', (t) => {
  const { compare, replace, baseline, candidate } = setup(t);
  const oldHash = candidate.screens[0].sha256;
  candidate.screens[0].sha256 = 'f'.repeat(64);
  assert.throws(compare, /hash mismatch/);
  candidate.screens[0].sha256 = oldHash;
  baseline.screens[0].width = 5;
  candidate.screens[0].width = 5;
  assert.throws(compare, /width mismatch/);
  baseline.screens[0].width = 4;
  candidate.screens[0].width = 4;
  replace((data) => {
    data[3] = 0;
  });
  assert.throws(compare, /must be opaque/);
});

test('requires a separately reviewed baseline and synthetic fixtures', (t) => {
  const { compare, baseline, candidate } = setup(t);
  baseline.approval = '';
  assert.throws(compare, /Explicit review reference/);
  baseline.approval = 'fixture';
  candidate.synthetic = false;
  assert.throws(compare, /synthetic QA data/);
});

test('receipt cannot read images outside its directory', (t) => {
  const { compare, candidate, root } = setup(t);
  candidate.screens[0].file = path.resolve(root, 'new.png');
  assert.throws(compare, /relative PNG file/);
});

test('capture fingerprints supplied screenshots without approving them', (t) => {
  const { root, candidate, compare } = setup(t);
  const old = candidate.screens[0].sha256;
  delete candidate.screens[0].sha256;
  const descriptor = path.join(root, 'descriptor.json');
  fs.writeFileSync(descriptor, JSON.stringify(candidate));
  const result = createCaptureReceipt(descriptor);
  assert.equal(result.kind, 'capture');
  assert.equal(result.screens[0].sha256, old);
  assert.equal(result.approval, undefined);
  assert.throws(compare, /hash mismatch/);
  candidate.screens = result.screens;
  assert.equal(compare().pass, true);
});

test('illustrative zero hashes are not valid capture provenance', (t) => {
  const { baseline, candidate, compare } = setup(t);
  candidate.commit = '0'.repeat(40);
  assert.throws(compare, /Exact source commit/);
  candidate.commit = 'b'.repeat(40);
  baseline.screens[0].referenceSha256 = '0'.repeat(64);
  assert.throws(compare, /Approved visual reference and hash/);
});

// Core action receipts are part of the existing visual QA check.
require('./core-action-regression.test.cjs');
