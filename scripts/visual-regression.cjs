// Development-only screenshot comparison. Never imported by the application.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { Buffer } = require('node:buffer');
const path = require('node:path');
const crypto = require('node:crypto');
const { PNG } = require('pngjs');

const SHA = /^[a-f0-9]{64}$/;
const COMMIT = /^[a-f0-9]{40}$/;
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const MAX_PIXELS = 12000000;
const IDENTIFIER = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,159}$/;
const THEMES = ['light', 'dark', 'limeTempo', 'raw'];
const PLATFORMS = ['web', 'ios', 'android'];

function digest(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function imageBytes(directory, entry) {
  assert.ok(entry && typeof entry.file === 'string', 'PNG file required');
  assert.ok(
    !path.isAbsolute(entry.file) && entry.file.endsWith('.png'),
    'Use a relative PNG file',
  );
  const root = fs.realpathSync(directory);
  const target = fs.realpathSync(path.resolve(root, entry.file));
  assert.ok(
    target.startsWith(root + path.sep),
    'PNG must stay inside its receipt directory',
  );
  const stat = fs.statSync(target);
  assert.ok(
    stat.isFile() && stat.size <= MAX_IMAGE_BYTES,
    'Unsupported PNG size',
  );
  return fs.readFileSync(target);
}

function imageData(directory, entry) {
  const bytes = imageBytes(directory, entry);
  assert.ok(
    SHA.test(entry.sha256) && digest(bytes) === entry.sha256,
    'PNG hash mismatch',
  );
  assert.ok(
    bytes.length >= 33 &&
      bytes
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
    'Invalid PNG signature',
  );
  assert.equal(bytes.toString('ascii', 12, 16), 'IHDR', 'Missing PNG header');
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  assert.ok(
    width > 0 && height > 0 && width * height <= MAX_PIXELS,
    'Unsupported PNG dimensions',
  );
  assert.equal(bytes[24], 8, 'Only 8-bit screenshots supported');
  assert.ok(
    [2, 6].includes(bytes[25]) && bytes[28] === 0,
    'Use non-interlaced RGB/RGBA screenshots',
  );
  const png = PNG.sync.read(bytes);
  assert.equal(png.width, width);
  assert.equal(png.height, height);
  return png;
}

function readReceipt(file, expectedKind) {
  const stat = fs.statSync(file);
  assert.ok(
    stat.isFile() && stat.size <= 1024 * 1024,
    'Unsupported receipt size',
  );
  const receipt = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(receipt.schema, 1);
  assert.equal(receipt.kind, expectedKind);
  assert.ok(
    COMMIT.test(receipt.commit) && !/^0+$/.test(receipt.commit),
    'Exact source commit required',
  );
  assert.equal(receipt.synthetic, true, 'Use synthetic QA data only');
  if (expectedKind === 'approved-baseline') {
    assert.ok(
      typeof receipt.approval === 'string' &&
        receipt.approval.trim().length > 0,
      'Explicit review reference required',
    );
    assert.ok(
      Number.isInteger(receipt.channelTolerance) &&
        receipt.channelTolerance >= 0 &&
        receipt.channelTolerance <= 32,
      'Invalid channel tolerance',
    );
    assert.ok(
      Number.isInteger(receipt.maxChangedPixels) &&
        receipt.maxChangedPixels >= 0,
      'Invalid changed-pixel allowance',
    );
  }
  assert.ok(
    Array.isArray(receipt.screens) &&
      receipt.screens.length > 0 &&
      receipt.screens.length <= 100,
    'At least one screenshot required',
  );
  const seen = new Set();
  for (const screen of receipt.screens) {
    for (const key of ['id', 'fixture', 'locale'])
      assert.ok(
        typeof screen[key] === 'string' && IDENTIFIER.test(screen[key]),
        'Invalid screenshot identity',
      );
    assert.ok(!seen.has(screen.id), 'Duplicate screenshot ID');
    seen.add(screen.id);
    assert.ok(THEMES.includes(screen.theme), 'Unknown theme');
    assert.ok(PLATFORMS.includes(screen.platform), 'Unknown platform');
    assert.ok(
      typeof screen.environment === 'string' &&
        screen.environment.trim().length > 0 &&
        screen.environment.length <= 300,
      'Exact renderer, OS, device and scale required',
    );
    assert.ok(
      Number.isInteger(screen.width) &&
        screen.width > 0 &&
        Number.isInteger(screen.height) &&
        screen.height > 0 &&
        screen.width * screen.height <= MAX_PIXELS,
      'Unsupported dimensions',
    );
    assert.ok(
      typeof screen.reference === 'string' &&
        screen.reference.length > 0 &&
        SHA.test(screen.referenceSha256) &&
        !/^0+$/.test(screen.referenceSha256),
      'Approved visual reference and hash required',
    );
  }
  return receipt;
}

// A capture receipt fingerprints actual supplied PNG bytes. It is not approval,
// and cannot generate or overwrite a baseline.
function createCaptureReceipt(descriptorPath) {
  const descriptor = readReceipt(descriptorPath, 'capture');
  const directory = path.dirname(descriptorPath);
  return {
    ...descriptor,
    screens: descriptor.screens.map((screen) => {
      const entry = {
        ...screen,
        sha256: digest(imageBytes(directory, screen)),
      };
      const png = imageData(directory, entry);
      assert.equal(png.width, entry.width, 'Screenshot receipt width mismatch');
      assert.equal(
        png.height,
        entry.height,
        'Screenshot receipt height mismatch',
      );
      return entry;
    }),
  };
}

function comparePixels(a, b, channelTolerance, maxChangedPixels) {
  assert.equal(a.width, b.width, 'Screenshot widths differ');
  assert.equal(a.height, b.height, 'Screenshot heights differ');
  const count = a.width * a.height;
  assert.equal(a.data.length, count * 4);
  assert.equal(b.data.length, count * 4);
  assert.ok(
    maxChangedPixels <= count,
    'Changed-pixel allowance exceeds image size',
  );
  let changed = 0;
  let maxDelta = 0;
  let xMin = a.width;
  let yMin = a.height;
  let xMax = -1;
  let yMax = -1;
  for (let pixel = 0; pixel < count; pixel++) {
    const off = pixel * 4;
    // Screenshots must be opaque. Comparing different transparency or
    // backgrounds would give misleading results.
    assert.equal(a.data[off + 3], 255, 'Baseline screenshot must be opaque');
    assert.equal(b.data[off + 3], 255, 'Candidate screenshot must be opaque');
    const delta = Math.max(
      Math.abs(a.data[off] - b.data[off]),
      Math.abs(a.data[off + 1] - b.data[off + 1]),
      Math.abs(a.data[off + 2] - b.data[off + 2]),
    );
    maxDelta = Math.max(maxDelta, delta);
    if (delta <= channelTolerance) continue;
    changed++;
    const x = pixel % a.width;
    const y = Math.floor(pixel / a.width);
    xMin = Math.min(xMin, x);
    yMin = Math.min(yMin, y);
    xMax = Math.max(xMax, x);
    yMax = Math.max(yMax, y);
  }
  return {
    changedPixels: changed,
    totalPixels: count,
    changedRatio: changed / count,
    maxDelta,
    bounds: changed ? { xMin, yMin, xMax, yMax } : null,
    pass: changed <= maxChangedPixels,
  };
}

function compareReceipts(baselinePath, candidatePath) {
  const baseline = readReceipt(baselinePath, 'approved-baseline');
  const candidate = readReceipt(candidatePath, 'capture');
  assert.deepEqual(
    candidate.screens.map((s) => s.id).sort(),
    baseline.screens.map((s) => s.id).sort(),
    'Missing or unexpected screenshots',
  );
  const byId = new Map(candidate.screens.map((screen) => [screen.id, screen]));
  const results = baseline.screens.map((screen) => {
    const other = byId.get(screen.id);
    for (const key of [
      'fixture',
      'locale',
      'theme',
      'platform',
      'environment',
      'width',
      'height',
      'reference',
      'referenceSha256',
    ])
      assert.equal(
        other[key],
        screen[key],
        screen.id + ': non-comparable ' + key,
      );
    const a = imageData(path.dirname(baselinePath), screen);
    const b = imageData(path.dirname(candidatePath), other);
    for (const png of [a, b]) {
      assert.equal(
        png.width,
        screen.width,
        'Screenshot receipt width mismatch',
      );
      assert.equal(
        png.height,
        screen.height,
        'Screenshot receipt height mismatch',
      );
    }
    return {
      id: screen.id,
      theme: screen.theme,
      platform: screen.platform,
      locale: screen.locale,
      ...comparePixels(
        a,
        b,
        baseline.channelTolerance,
        baseline.maxChangedPixels,
      ),
    };
  });
  return {
    schema: 1,
    baselineCommit: baseline.commit,
    candidateCommit: candidate.commit,
    baselineApproval: baseline.approval,
    channelTolerance: baseline.channelTolerance,
    maxChangedPixels: baseline.maxChangedPixels,
    pass: results.every((result) => result.pass),
    results,
  };
}

module.exports = {
  comparePixels,
  compareReceipts,
  createCaptureReceipt,
  digest,
};

if (require.main === module) {
  try {
    assert.equal(process.argv.length, 4, 'Expected exactly two arguments');
    if (process.argv[2] === 'capture') {
      console.log(
        JSON.stringify(createCaptureReceipt(process.argv[3]), null, 2),
      );
    } else {
      const report = compareReceipts(process.argv[2], process.argv[3]);
      console.log(JSON.stringify(report, null, 2));
      if (!report.pass) process.exitCode = 1;
    }
  } catch (error) {
    console.error('Visual comparison blocked:', error.message);
    process.exitCode = 1;
  }
}
