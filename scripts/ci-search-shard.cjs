/* global __dirname */
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const shard = process.argv[2] || '';
assert.match(shard, /^[1-4]$|^--plan$/, 'Choose shard 1–4 or --plan');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'lib/i18n/registry.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
});
const registryExports = {};
vm.runInNewContext(outputText, { exports: registryExports });
const locales = Object.keys(registryExports.localeRegistry).sort();
assert.ok(locales.length >= 4, 'Expected at least four registry entries');
assert.ok(
  locales.every((locale) => /^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(locale)),
  'Unexpected locale code in the registry',
);

const partitions = Array.from({ length: 4 }, (_, n) =>
  locales.filter((_, index) => index % 4 === n),
);
assert.deepEqual(partitions.flat().sort(), locales, 'Invalid locale partition');

function run(selected) {
  const title = (locale) =>
    `finds every authored ${locale} synonym in another UI language`;
  const pattern = `^finds every authored (?:${selected.join('|')}) synonym in another UI language$`;
  const directory = fs.mkdtempSync(
    path.join(os.tmpdir(), 'cresum-search-shard-'),
  );
  const report = path.join(directory, 'jest.json');
  try {
    const result = spawnSync(
      process.execPath,
      [
        require.resolve('jest/bin/jest'),
        '--runInBand',
        '--runTestsByPath',
        'lib/__tests__/exercise-search-authored-synonyms.test.ts',
        '--testNamePattern',
        pattern,
        '--json',
        '--outputFile',
        report,
      ],
      { cwd: root, stdio: 'inherit' },
    );
    if (result.error) throw result.error;
    assert.equal(result.status, 0, 'Jest failed');
    const data = JSON.parse(fs.readFileSync(report, 'utf8'));
    assert.equal(
      data.testResults.length,
      1,
      'Expected the one exhaustive suite',
    );
    const assertions = data.testResults[0].assertionResults;
    assert.deepEqual(
      assertions.map((entry) => entry.fullName).sort(),
      locales.map(title).sort(),
      'All exhaustive suite titles must correspond exactly to registry locales',
    );
    assert.deepEqual(
      assertions
        .filter((entry) => entry.status === 'passed')
        .map((entry) => entry.fullName)
        .sort(),
      selected.map(title).sort(),
      'The selected locale titles must each pass exactly once',
    );
    console.log(`Verified shard ${shard}/4: ${selected.join(', ')}`);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

if (shard === '--plan') {
  console.log(JSON.stringify({ locales, partitions }, null, 2));
} else {
  run(partitions[Number(shard) - 1]);
}
